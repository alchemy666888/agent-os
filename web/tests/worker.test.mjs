import test from 'node:test'
import assert from 'node:assert/strict'
import { createWorker } from '../worker/index.mjs'

const origin = 'https://example.invalid'
import {createHash, randomBytes} from 'node:crypto'
const owner = 'pilot'
const model = 'test-model'
const password = randomBytes(32).toString('hex')
const auth = {
  AUTH_USERNAME:owner, AUTH_PASSWORD_HASH:createHash('sha256').update(password).digest('hex'),
  SESSION_SECRET:randomBytes(32).toString('hex'), LOGIN_LIMIT:{limit:async()=>({success:true})}
}
function form(path='/login',fields={username:owner,password},headers={}) {
  return new Request(origin+path,{method:'POST',headers:{Origin:origin,...headers},body:new URLSearchParams(fields)})
}
const loggedIn = await createWorker().fetch(form(),auth)
const token = loggedIn.headers.get('set-cookie').split(';')[0]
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
function setup(mock=()=>stream(ok),enabled) {
  const calls = []
  const worker = createWorker(async req=>{
    calls.push(req)
    return mock(req)
  },enabled)
  const env = {
    ...auth,
    DEEPSEEK_API_KEY:'secret-value', DEEPSEEK_MODEL:model,
    CHAT_LIMIT:{ limit:async()=>({success:true}) },
    ASSETS:{ fetch:async()=>new Response('protected') }
  }
  const get = (path='/', cookie=token) => worker.fetch(new Request(origin+path,{
    headers:{cookie}
  }),env)
  const post = (data=payload, headers={}, cookie=token) => worker.fetch(new Request(origin+'/api/chat',{
    method:'POST',body:typeof data==='string'?data:JSON.stringify(data),
    headers:{cookie,'Content-Type':'application/json',Origin:origin,'X-Agent-OS':'reviewed',...headers}
  }),env)
  return {get,post,env,calls}
}

test('anonymous users see only login, protected requests require a valid session',async()=>{
  const {get,post,env,calls}=setup()
  assert.equal((await get('/','')).headers.get('location'),'/login')
  const login=await get('/login','')
  assert.match(await login.text(),/current-password/)
  assert.match(login.headers.get('cache-control'),/no-store/)
  for(const path of ['/app.js','/pricing.js','/api/session','/api/chat']) assert.equal((await get(path,'')).status,401)
  for(const bad of ['',token+'a',token.replace(/=./,'=0'),token.slice(0,-8)+'xxxxxxxx'])
    assert.equal((await post(payload,{},bad)).status,401)
  assert.equal(await (await get()).text(),'protected')
  for(const key of ['AUTH_USERNAME','AUTH_PASSWORD_HASH','SESSION_SECRET','LOGIN_LIMIT']){
    const original=env[key]
    delete env[key]
    assert.equal((await get()).status,503)
    env[key]=original
  }
  for(const key of ['AUTH_USERNAME','AUTH_PASSWORD_HASH','SESSION_SECRET']){
    const original=env[key]
    env[key]=randomBytes(32).toString('hex')
    assert.equal((await get('/api/session')).status,401)
    env[key]=original
  }
  assert.equal(calls.length,0)
})

test('login and logout are same-origin POSTs with secure cookies',async()=>{
  const {env}=setup()
  const worker=createWorker()
  assert.equal(loggedIn.status,303)
  assert.match(loggedIn.headers.get('set-cookie'),/^__Host-agent-os=.*; Path=\/; Secure; HttpOnly; SameSite=Strict; Max-Age=28800$/)
  for(const path of ['/login','/api/logout']){
    const cross=form(path,{}, {Origin:'https://wrong.invalid'})
    assert.equal((await worker.fetch(cross,env)).status,403)
  }
  const logout=await worker.fetch(form('/api/logout'),env)
  assert.equal(logout.status,204)
  assert.match(logout.headers.get('set-cookie'),/^__Host-agent-os=; .*Max-Age=0$/)
  assert.equal((await worker.fetch(new Request(origin+'/api/logout'),env)).status,405)
  for(const fields of [{username:'other',password},{username:owner,password:'0'.repeat(64)},{}]){
    const res=await worker.fetch(form('/login',fields),env)
    assert.equal(res.status,401)
    assert.equal(res.headers.get('set-cookie'),null)
  }
  assert.equal((await worker.fetch(form('/login',{password:'a'.repeat(3000)}),env)).status,400)
  env.LOGIN_LIMIT={limit:async()=>({success:false})}
  assert.equal((await worker.fetch(form(),env)).status,429)
})

test('sessions expire after eight hours and cannot cross origins',async t=>{
  const {get,env}=setup()
  const other=new Request('https://other.invalid/api/session',{headers:{cookie:token}})
  assert.equal((await createWorker().fetch(other,env)).status,401)
  t.mock.method(Date,'now',()=>Number(token.split('=')[1].split('.')[0]))
  assert.equal((await get('/api/session')).status,401)
})

test('session exposes configured model only and disallows unlisted assets',async()=>{
  const {get,env}=setup()
  env.XAI_API_KEY='another-secret'
  const response=await get('/api/session')
  assert.match(response.headers.get('cache-control'),/no-store/)
  assert.deepEqual(await response.json(),{username:owner,providers:[{provider:'DeepSeek',model}]})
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
    const {post,calls,env}=setup(undefined,[provider])
    env.XAI_MODEL=model
    env.XAI_API_KEY='secret-value'
    const response=await post({...payload,provider})
    const frames=(await response.text()).trim().split('\n').map(JSON.parse)
    assert.deepEqual(frames,[{text:'Hi'},{text:' 🌅'},{done:true,truncated:false}])
    assert.equal(calls.length,1)
    assert.equal(new URL(calls[0].url).hostname,host)
    assert.equal(calls[0].headers.get('authorization'),'Bearer secret-value')
    assert.equal(calls[0].redirect,'manual')
    assert.deepEqual((await calls[0].json()).messages,[{role:'user',content:payload.prompt}])
  }
})

test('Claude adapter maps text and truncation with its own credential',async()=>{
  const {post,calls,env}=setup(()=>stream([
    {type:'content_block_delta',delta:{type:'text_delta',text:'Answer'}},
    {type:'message_delta',delta:{stop_reason:'max_tokens'}},{type:'message_stop'}]),['Claude'])
  env.ANTHROPIC_MODEL=model
  env.ANTHROPIC_API_KEY='claude-key'
  const res=await post({...payload,provider:'Claude'})
  assert.deepEqual((await res.text()).trim().split('\n').map(JSON.parse),[{text:'Answer'},{done:true,truncated:true}])
  assert.equal(calls[0].headers.get('x-api-key'),'claude-key')
  assert.equal(calls[0].url,'https://api.anthropic.com/v1/messages')
})

test('provider redirects fail without forwarding credentials or exposing the destination',async()=>{
  const {post,calls}=setup(()=>Response.redirect('https://other.invalid/private',307))
  const res=await post()
  assert.equal(calls.length,1)
  assert.equal(calls[0].redirect,'manual')
  assert.equal(res.status,502)
  assert.equal(res.headers.get('location'),null)
  assert.deepEqual(await res.json(),{error:'Provider request failed.'})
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
  assert.equal(cfg.ratelimits[1].name,'LOGIN_LIMIT')
  assert.equal(cfg.ratelimits[0].name,'CHAT_LIMIT')
  assert.deepEqual((await fs.readdir(new URL('../public/',import.meta.url))).sort(),['_headers','app.js','index.html','pricing.js'])
})

test('V4 choices, thinking toggle, usage request and allowlist are server-controlled',async()=>{
  const {post,get,env,calls}=setup()
  const flash='deepseek-flash',pro='deepseek-v4-pro'
  assert.equal((await post({...payload,thinking:true})).status,400)
  env.DEEPSEEK_MODEL=flash
  env.XAI_MODEL=model
  env.XAI_API_KEY='dormant'
  assert.deepEqual((await (await get('/api/session')).json()).providers,
    [flash,pro].map(model=>({provider:'DeepSeek',model,thinkingSupported:true})))
  assert.equal((await post({...payload,model:pro,thinking:'enabled'})).status,400)
  assert.equal((await post({...payload,model:'unlisted'})).status,409)
  assert.equal(calls.length,0)
  for(const thinking of [true,false,undefined]){
    const res=await post({...payload,model:pro,thinking})
    assert.equal(res.status,200)
    await res.text()
    const body=await calls.at(-1).json()
    assert.equal(body.model,pro)
    assert.equal(body.stream_options.include_usage,true)
    assert.deepEqual(body.thinking,thinking===undefined?undefined:{type:thinking?'enabled':'disabled'})
  }
})

test('DeepSeek errors identify the cause without exposing provider response data',async()=>{
  for(const [status,pattern] of [[401,/API key/],[402,/balance/],[403,/permissions/],[429,/rate limit/]]){
    const {post}=setup(()=>new Response('private details',{status}))
    const res=await post()
    assert.equal(res.status,status===429?429:502)
    const message=(await res.json()).error
    assert.match(message,pattern)
    assert.doesNotMatch(message,/private details/)
  }
})

test('usage accepts only valid counts and drops private fields',async()=>{
  for(const [usage,expected] of [
    [{prompt_tokens:10,completion_tokens:3,prompt_cache_hit_tokens:11},{input:10,output:3}],
    [{prompt_tokens:10,completion_tokens:3,prompt_tokens_details:{cached_tokens:4},private:'hidden'},{input:10,output:3,cached:4}],
    [{prompt_tokens:-1,completion_tokens:2},undefined]
  ]){
    const {post}=setup(()=>stream([ok[1],{choices:[],usage},'[DONE]']))
    const frames=(await (await post()).text()).trim().split('\n').map(JSON.parse)
    assert.deepEqual(frames.at(-1).usage,expected)
  }
})

test('thinking-only truncation produces a safe error and no reasoning text',async()=>{
  const {post}=setup(()=>stream([
    {choices:[{delta:{reasoning_content:'hidden'},finish_reason:'length'}]}, '[DONE]'
  ]))
  const res=await post()
  const body=await res.text()
  assert.match(body,/Output limit reached/)
  assert.doesNotMatch(body,/hidden/)
})

test('legacy Flash configuration and open tabs dispatch the canonical model',async()=>{
  const {post,get,env,calls}=setup()
  env.DEEPSEEK_MODEL='deepseek-v4-flash'
  const session=await (await get('/api/session')).json()
  assert.deepEqual(session.providers.map(p=>p.model),['deepseek-flash','deepseek-v4-pro'])
  for(const model of ['deepseek-v4-flash','deepseek-flash']){
    const response=await post({...payload,model})
    assert.equal(response.status,200)
    await response.text()
    assert.equal((await calls.at(-1).json()).model,'deepseek-flash')
  }
})
