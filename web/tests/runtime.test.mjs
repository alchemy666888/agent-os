import assert from 'node:assert/strict'
import { createHash, randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'

const config = JSON.parse(await readFile('wrangler.jsonc', 'utf8'))
const origin = 'https://workspace.invalid'
const model = 'deepseek-flash'
const deepseekURL = 'https://api.deepseek.com/chat/completions'

test('workerd authenticates, only permits DeepSeek models and blocks redirects', {timeout: 30000}, async t => {
  const password = randomBytes(32).toString('hex')
  const bindings = {
    AUTH_USERNAME: 'test',
    AUTH_PASSWORD_HASH: createHash('sha256').update(password).digest('hex'),
    SESSION_SECRET: randomBytes(32).toString('hex')
  }
  for (const prefix of ['DEEPSEEK','ANTHROPIC','XAI']) {
    bindings[prefix + '_MODEL'] = model
    bindings[prefix + '_API_KEY'] = 'dummy-' + prefix
  }

  bindings.DEEPSEEK_MODEL = 'deepseek-v4-flash' // existing deployments
  const calls = []
  let redirect = false
  const worker = new Miniflare(convertV4MiniflareOptions({
    cf: false,
    name: config.name,
    modules: [config.main, 'web/worker/auth.mjs', 'web/worker/providers.mjs'].map(path => ({type:'ESModule', path})),
    compatibilityDate: config.compatibility_date,
    compatibilityFlags: config.compatibility_flags ?? [],
    bindings,
    ratelimits: Object.fromEntries(config.ratelimits.map(({name, ...rule}) => [name, rule])),
    // Intercept every outbound request, including unexpected destinations.
    async outboundService(request) {
      calls.push(request.url)
      if (redirect) return Response.redirect('https://elsewhere.invalid/', 307)
      const events = [{choices:[{delta:{content:'Hello'},finish_reason:'stop'}]},
        {choices:[],usage:{prompt_tokens:8,completion_tokens:2,prompt_cache_hit_tokens:3}}, '[DONE]']
      const body = events.map(event =>
        'data: ' + (typeof event === 'string' ? event : JSON.stringify(event)) + '\n\n').join('')
      return new Response(body, {headers:{'content-type':'text/event-stream'}})
    }
  }))
  t.after(() => worker.dispose())

  const chat = (provider, cookie = '', selected = model) => worker.dispatchFetch(origin + '/api/chat', {
    method: 'POST',
    headers: {origin, cookie, 'content-type':'application/json', 'x-agent-os':'reviewed'},
    body: JSON.stringify({provider, model:selected, prompt:'Hello'})
  })
  assert.equal((await chat('DeepSeek')).status, 401)
  assert.equal(calls.length, 0)
  const login = await worker.dispatchFetch(origin + '/login', {
    method: 'POST', redirect: 'manual',
    headers: {origin, 'content-type':'application/x-www-form-urlencoded'},
    body: new URLSearchParams({username:'test', password}).toString()
  })
  assert.equal(login.status, 303)
  const cookie = login.headers.get('set-cookie').split(';')[0]
  for (const provider of ['xAI','Claude']) assert.equal((await chat(provider,cookie)).status,409)
  assert.equal(calls.length,0)
  for (const selected of [model,'deepseek-v4-pro']) {
    const response = await chat('DeepSeek', cookie, selected)
    assert.equal(response.status, 200, selected)
    const frames = (await response.text()).trim().split('\n').map(JSON.parse)
    assert.deepEqual(frames, [{text:'Hello'}, {done:true, truncated:false, usage:{input:8,output:2,cached:3}}])
  }
  redirect = true
  const blocked = await chat('DeepSeek', cookie)
  assert.equal(blocked.status, 502)
  assert.equal(blocked.headers.get('location'), null)
  assert.deepEqual(calls, Array(3).fill(deepseekURL))
})
