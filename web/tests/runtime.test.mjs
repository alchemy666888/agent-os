import assert from 'node:assert/strict'
import { createHash, randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'

const config = JSON.parse(await readFile('wrangler.jsonc', 'utf8'))
const origin = 'https://workspace.invalid'
const model = 'test-model'
const providers = [
  ['DeepSeek', 'DEEPSEEK', 'https://api.deepseek.com/chat/completions'],
  ['Claude', 'ANTHROPIC', 'https://api.anthropic.com/v1/messages'],
  ['xAI', 'XAI', 'https://api.x.ai/v1/chat/completions']
]

test('workerd authenticates, streams from all adapters and blocks redirects', {timeout: 30000}, async t => {
  const password = randomBytes(32).toString('hex')
  const bindings = {
    AUTH_USERNAME: 'test',
    AUTH_PASSWORD_HASH: createHash('sha256').update(password).digest('hex'),
    SESSION_SECRET: randomBytes(32).toString('hex')
  }
  for (const [, prefix] of providers) {
    bindings[prefix + '_MODEL'] = model
    bindings[prefix + '_API_KEY'] = 'dummy-' + prefix
  }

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
      const events = new URL(request.url).hostname === 'api.anthropic.com'
        ? [{type:'content_block_delta',delta:{type:'text_delta',text:'Hello'}},
           {type:'message_delta',delta:{stop_reason:'end_turn'}},{type:'message_stop'}]
        : [{choices:[{delta:{content:'Hello'},finish_reason:'stop'}]}, '[DONE]']
      const body = events.map(event =>
        'data: ' + (typeof event === 'string' ? event : JSON.stringify(event)) + '\n\n').join('')
      return new Response(body, {headers:{'content-type':'text/event-stream'}})
    }
  }))
  t.after(() => worker.dispose())

  const chat = (provider, cookie = '') => worker.dispatchFetch(origin + '/api/chat', {
    method: 'POST',
    headers: {origin, cookie, 'content-type':'application/json', 'x-agent-os':'reviewed'},
    body: JSON.stringify({provider, model, prompt:'Hello'})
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
  for (const [provider,, url] of providers) {
    const response = await chat(provider, cookie)
    assert.equal(response.status, 200, provider)
    assert.equal(calls.at(-1), url)
    const frames = (await response.text()).trim().split('\n').map(JSON.parse)
    assert.deepEqual(frames, [{text:'Hello'}, {done:true, truncated:false}])
  }
  redirect = true
  const blocked = await chat('DeepSeek', cookie)
  assert.equal(blocked.status, 502)
  assert.equal(blocked.headers.get('location'), null)
  assert.deepEqual(calls, [...providers.map(([, , url]) => url), providers[0][2]])
})
