import test from 'node:test'
import assert from 'node:assert/strict'
import { createWorker } from '../worker/index.mjs'

const origin = 'https://example.invalid'
const team = 'example.cloudflareaccess.com'
const owner = 'owner@example.invalid'
const aud = 'test-audience'
const model = 'test-model'
const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }
const pair = await crypto.subtle.generateKey({
  ...algorithm, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1])
}, true, ['sign','verify'])
const jwk = { ...await crypto.subtle.exportKey('jwk', pair.publicKey), kid: 'test' }
const now = Math.floor(Date.now()/1000)
const encode = obj => Buffer.from(JSON.stringify(obj)).toString('base64url')
async function sign(claims={}, head={}) {
  const message = encode({ kid: 'test', alg: 'RS256', ...head }) + '.' +
    encode({ iss: 'https://' + team, aud: [aud], exp: now+300, sub:'owner', email:owner, ...claims })
  const sig = await crypto.subtle.sign(algorithm, pair.privateKey, Buffer.from(message))
  return message + '.' + Buffer.from(sig).toString('base64url')
}
const token = await sign()
const payload = { provider: 'DeepSeek', model, prompt: 'Synthetic test' }
const ok = [ {choices:[{delta:{content:'Hi',reasoning_content:'hidden'}}]},
  {choices:[{delta:{content:' 🌅'},finish_reason:'stop'}]}, '[DONE]' ]
function stream(events) {
  const raw = events.map(e=>'data: '+(typeof e==='string'?e:JSON.stringify(e))+'\r\n\r\n').join('')
  const bytes = new TextEncoder().encode(raw)
  return new Response(new ReadableStream({
    start(c) {for(const b of bytes)c.enqueue(new Uint8Array([b]));c.close()}
  }),{headers:{'content-type':'text/event-stream'}})
}
function setup(mock=()=>stream(ok)) {
  const calls = []
  const worker = createWorker(async req=>{
    if (typeof req==='string') {
      assert.equal(req,'https://'+team+'/cdn-cgi/access/certs')
      return Response.json({keys:[jwk]})
    }
    calls.push(req)
    return mock(req)
  })
  const env = {
    ACCESS_TEAM_DOMAIN:team, ACCESS_AUD:aud, OWNER_EMAIL:owner,
    DEEPSEEK_API_KEY:'secret-value', DEEPSEEK_MODEL:model,
    CHAT_LIMIT:{ limit:async()=>({success:true}) },
    ASSETS:{ fetch:async()=>new Response('protected') }
  }
  const get = (path='/', jwt=token) => worker.fetch(new Request(origin+path,{
    headers:{'Cf-Access-Jwt-Assertion':jwt,'Cf-Access-Authenticated-User-Email':owner}
  }),env)
  const post = (data=payload, headers={}, jwt=token) => worker.fetch(new Request(origin+'/api/chat',{
    method:'POST',body:typeof data==='string'?data:JSON.stringify(data),
    headers:{'Cf-Access-Jwt-Assertion':jwt,'Content-Type':'application/json',Origin:origin,'X-Agent-OS':'reviewed',...headers}
  }),env)
  return {get,post,env,calls}
}

test('static assets and API require verified owner identity',async()=>{
  const {get,post,env,calls}=setup()
  for(const path of ['/','/app.js','/api/session','/api/chat']) assert.equal((await get(path,'')).status,401)
  for(const claims of [{iss:'https://other.invalid'},{aud:'wrong'},{exp:now-1},{nbf:now+300},{exp:null},{sub:''}]){
    assert.equal((await post(payload,{},await sign(claims))).status,401)
  }
  assert.equal((await get('/',await sign({email:'other@example.invalid'}))).status,403)
  assert.equal((await get('/','bad.token.format')).status,401)
  assert.equal((await get('/',await sign({},{kid:'other'}))).status,401)
  assert.equal((await get('/',await sign({},{alg:'none'}))).status,401)
  assert.equal((await get('/',token.slice(0,-8)+'xxxxxxxx')).status,401)
  assert.equal(await (await get()).text(),'protected')
  env.OWNER_EMAIL=''
  assert.equal((await get()).status,503)
  assert.equal(calls.length,0)
})

test('key service failure denies access and can recover',async()=>{
  let attempts=0
  const worker=createWorker(async()=>++attempts===1?new Response('',{status:503}):Response.json({keys:[jwk]}))
  const req=new Request(origin,{headers:{'Cf-Access-Jwt-Assertion':token}})
  const {env}=setup()
  for(const status of [503,200,200]) assert.equal((await worker.fetch(req,env)).status,status)
  assert.equal(attempts,2)
})

test('session exposes configured model only and disallows unlisted assets',async()=>{
  const {get,env}=setup()
  env.XAI_API_KEY='another-secret'
  const response=await get('/api/session')
  assert.match(response.headers.get('cache-control'),/no-store/)
  assert.deepEqual(await response.json(),{email:owner,providers:[{provider:'DeepSeek',model}]})
  for(const path of ['/AGENTS.md','/Agent-OS-Private.json','/api/unknown']) assert.equal((await get(path)).status,404)
  assert.equal((await get('/api/chat')).status,405)
})

test('origin, media type, limits and fixed route validated before dispatch',async()=>{
  const {post,env,calls}=setup()
  for(const [data,h,status] of [[payload,{Origin:'https://other.invalid'},403],[payload,{'X-Agent-OS':''},403],
    [payload,{'Content-Type':'text/plain'},415],['{',{},400],[{...payload,url:origin},{},400],
    [{...payload,prompt:' '},{},400],[{...payload,model:'other'},{},409],
    [{...payload,provider:'Claude'},{},409],[{...payload,prompt:'界'.repeat(23000)},{},413]])
    assert.equal((await post(data,h)).status,status)
  env.CHAT_LIMIT.limit=async()=>({success:false})
  assert.equal((await post()).status,429)
  delete env.CHAT_LIMIT
  assert.equal((await post()).status,503)
  assert.equal(calls.length,0)
})

test('OpenAI-compatible streams split across bytes preserve Unicode and exclude private deltas',async()=>{
  for(const [provider,host] of [['DeepSeek','api.deepseek.com'],['xAI','api.x.ai']]){
    const {post,calls,env}=setup()
    env.XAI_MODEL=model
    env.XAI_API_KEY='secret-value'
    const response=await post({...payload,provider})
    const frames=(await response.text()).trim().split('\n').map(JSON.parse)
    assert.deepEqual(frames,[{text:'Hi'},{text:' 🌅'},{done:true,truncated:false}])
    assert.equal(calls.length,1)
    assert.equal(new URL(calls[0].url).hostname,host)
    assert.equal(calls[0].headers.get('authorization'),'Bearer secret-value')
    assert.equal(calls[0].redirect,'error')
    assert.deepEqual((await calls[0].json()).messages,[{role:'user',content:payload.prompt}])
  }
})

test('Claude adapter maps text and truncation with its own credential',async()=>{
  const {post,calls,env}=setup(()=>stream([
    {type:'content_block_delta',delta:{type:'text_delta',text:'Answer'}},
    {type:'message_delta',delta:{stop_reason:'max_tokens'}},{type:'message_stop'}]))
  env.ANTHROPIC_MODEL=model
  env.ANTHROPIC_API_KEY='claude-key'
  const res=await post({...payload,provider:'Claude'})
  assert.deepEqual((await res.text()).trim().split('\n').map(JSON.parse),[{text:'Answer'},{done:true,truncated:true}])
  assert.equal(calls[0].headers.get('x-api-key'),'claude-key')
  assert.equal(calls[0].url,'https://api.anthropic.com/v1/messages')
})

test('redacts upstream failures, never retries and marks interrupted streams',async()=>{
  for(const [mock,status] of [[()=>new Response('secret-value',{status:429}),429],
    [()=>new Response('secret-value',{status:401}),502],[()=>{throw Error('secret-value')},502],
    [()=>stream([ok[0]]),200],[()=>stream([{error:'secret-value'}]),200]]){
    const {post,calls}=setup(mock)
    const res=await post()
    assert.equal(res.status,status)
    const body=await res.text()
    assert.doesNotMatch(body,/secret-value/)
    assert.match(body,/"error"/)
    assert.equal(calls.length,1)
  }
})

test('cancelling a downstream stream aborts the upstream request',async()=>{
  const {post,calls}=setup(()=>new Response(new ReadableStream({}),{
    headers:{'content-type':'text/event-stream'}
  }))
  const res=await post()
  assert.equal(calls[0].signal.aborted,false)
  await res.body.cancel()
  assert.equal(calls[0].signal.aborted,true)
})

test('configuration sends every asset through authentication and keeps private files outside public output',async()=>{
  const fs=await import('node:fs/promises')
  const cfg=JSON.parse(await fs.readFile(new URL('../../wrangler.jsonc',import.meta.url),'utf8'))
  assert.deepEqual(cfg.assets,{directory:'./web/public',binding:'ASSETS',run_worker_first:true})
  assert.equal(cfg.preview_urls,false)
  assert.equal(cfg.ratelimits[0].name,'CHAT_LIMIT')
  assert.deepEqual((await fs.readdir(new URL('../public/',import.meta.url))).sort(),['_headers','app.js','index.html'])
})
