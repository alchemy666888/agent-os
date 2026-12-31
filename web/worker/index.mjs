import { authenticated, authRoute, ready } from './auth.mjs'
import { configured, upstream, chatStream } from './providers.mjs'

const security = {
  'cache-control': 'private, no-store',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'x-robots-tag': 'noindex, nofollow',
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src data:; base-uri 'none'; object-src 'none'; form-action 'none'; frame-ancestors 'none'"
}
const json = (value, status = 200) => Response.json(value, { status, headers: security })
const fail = (status, error) => json({ error }, status)

async function readBody(request, limit) {
  const reader = request.body?.getReader()
  if (!reader) return null
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let size = 0, text = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) return text + decoder.decode()
    size += value.byteLength
    if (size > limit) {
      reader.cancel().catch(() => {})
      throw new RangeError()
    }
    text += decoder.decode(value, { stream: true })
  }
}

async function chat(request, env, routes, send) {
  if (request.method !== 'POST') return fail(405, 'POST required.')
  if (request.headers.get('origin') !== new URL(request.url).origin ||
      request.headers.get('x-agent-os') !== 'reviewed') return fail(403, 'Same-origin review required.')
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    return fail(415, 'Expected JSON.')
  let input
  try { input = JSON.parse(await readBody(request, 65536)) }
  catch (err) {
    return err instanceof RangeError ? fail(413, 'Shorten the prompt or start a new chat.') : fail(400, 'Invalid request.')
  }
  if (!input || typeof input.prompt !== 'string' || !input.prompt.trim() ||
      typeof input.model !== 'string' || typeof input.provider !== 'string' ||
      Object.keys(input).length !== 3) return fail(400, 'Expected provider, model and prompt.')
  const route = routes.find(r => r.provider === input.provider && r.model === input.model)
  if (!route) return fail(409, 'Provider or model unavailable. Refresh after saving your work.')
  if (!env.CHAT_LIMIT) return fail(503, 'Request limiter unavailable.')
  const limit = await env.CHAT_LIMIT.limit({ key: 'agent-os-owner' })
  if (!limit.success) return fail(429, 'Request limit reached. Wait a minute.')
  const controller = new AbortController()
  const cancel = () => controller.abort()
  if (request.signal.aborted) return fail(408, 'Request cancelled.')
  request.signal.addEventListener('abort', cancel, { once: true })
  AbortSignal.timeout(60000).addEventListener('abort', cancel, { once: true })
  try {
    const res = await send(upstream(route, input.prompt, controller.signal))
    if (!res.ok || !res.body || !res.headers.get('content-type')?.startsWith('text/event-stream')) {
      cancel()
      return res.status === 429 ? fail(429, 'Provider is busy. Try later.') : fail(502, 'Provider request failed.')
    }
    return new Response(chatStream(res.body, route, controller), {
      headers: { ...security, 'content-type': 'application/x-ndjson; charset=utf-8' }
    })
  } catch {
    return controller.signal.aborted ? fail(504, 'Response timed out.') : fail(502, 'Provider unavailable.')
  }
}

export function createWorker(send) {
  return {
    async fetch(request, env) {
      try {
        const { pathname, protocol } = new URL(request.url)
        if (protocol !== 'https:') return fail(403, 'HTTPS required.')
        if (!ready(env)) return fail(503, 'Authentication unavailable.')
        if (pathname === '/login' || pathname === '/api/logout')
          return await authRoute(request, env, security, readBody)
        if (!await authenticated(request, env)) {
          if (request.method === 'GET' && ['/', '/index.html'].includes(pathname))
            return new Response(null, {status:303, headers:{...security, location:'/login'}})
          return fail(401, 'Sign in required.')
        }
        if (pathname === '/api/chat') return await chat(request, env, configured(env), send)
        if (request.method !== 'GET' && request.method !== 'HEAD') return fail(405, 'Method not allowed.')
        if (pathname === '/api/session') {
          return json({ username: env.AUTH_USERNAME, providers: configured(env).map(({ provider, model }) => ({ provider, model })) })
        }
        if (!['/', '/index.html', '/app.js'].includes(pathname)) return fail(404, 'Not found.')
        const asset = await env.ASSETS.fetch(request)
        const response = new Response(asset.body, asset)
        for (const [k, v] of Object.entries(security)) response.headers.set(k, v)
        return response
      } catch {
        return fail(503, 'Service unavailable.')
      }
    }
  }
}

export default createWorker(requestWithOptions)
function requestWithOptions(request, options) { return fetch(request, options) }
