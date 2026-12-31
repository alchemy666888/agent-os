const encode = value => new TextEncoder().encode(value)
const hex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('')
const randomHex = /^[a-f0-9]{64}$/
const name = '__Host-agent-os'
const seconds = 8 * 3600
const cookie = (value, age) => `${name}=${value}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${age}`

export function ready(env) {
  return typeof env.AUTH_USERNAME === 'string' && /^[a-zA-Z0-9_.@+-]{1,128}$/.test(env.AUTH_USERNAME) &&
    randomHex.test(env.AUTH_PASSWORD_HASH) && randomHex.test(env.SESSION_SECRET) &&
    env.AUTH_PASSWORD_HASH !== env.SESSION_SECRET && !!env.LOGIN_LIMIT
}

async function credentials(input, env) {
  // The password is a generated 256-bit token. Never accept short human passwords.
  const password = input.get('password')
  if (!randomHex.test(password)) return false
  const hash = hex(await crypto.subtle.digest('SHA-256', encode(password)))
  let diff = 0
  for (let i = 0; i < hash.length; i++) diff |= hash.charCodeAt(i) ^ env.AUTH_PASSWORD_HASH.charCodeAt(i)
  return diff === 0 && input.get('username') === env.AUTH_USERNAME
}

async function session(env, origin, data) {
  const key = await crypto.subtle.importKey('raw', encode(env.SESSION_SECRET),
    { name:'HMAC', hash:'SHA-256' }, false, ['sign','verify'])
  const message = encode(JSON.stringify(['agent-os-v1', origin, env.AUTH_USERNAME, env.AUTH_PASSWORD_HASH, data]))
  return { key, message }
}

export async function authenticated(request, env) {
  const value = request.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))
  if (!value) return false
  const parts = /^(\d{13}\.[a-f0-9-]{36})\.([a-f0-9]{64})$/.exec(value.slice(name.length+1))
  if (!parts || Number(parts[1].split('.')[0]) <= Date.now()) return false
  const {key, message} = await session(env, new URL(request.url).origin, parts[1])
  const signature = Uint8Array.from(parts[2].match(/../g), b=>parseInt(b,16))
  return crypto.subtle.verify('HMAC', key, signature, message)
}

function page(headers, status = 200, error = '') {
  return new Response(`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sign in · Agent OS</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;background:#f8f7f2;color:#272723;font:16px system-ui}
main{width:min(400px,92vw);padding:clamp(24px,6vw,40px);background:white;border:1px solid #e5e3dc;border-radius:20px;box-shadow:0 12px 40px #3424110a}
b{display:flex;align-items:center;gap:10px}b:before{content:"";width:20px;height:20px;background:#e35826;border-radius:6px;transform:rotate(15deg)}
h1{font-size:28px;letter-spacing:-1px;margin:32px 0 8px}p{font-size:14px;color:#625f56;margin:0 0 24px}
label{font-size:14px;font-weight:600}input,button{font:inherit;padding:13px;width:100%;border:1px solid #d8d5cc;border-radius:9px;margin:7px 0 18px}
button{background:#272723;color:white;cursor:pointer;margin-bottom:0}button:hover{background:#433f39}
:focus-visible{outline:3px solid #e35826;outline-offset:2px}[role=alert]{color:#a32d10;margin:0 0 10px}
</style>
<main><b>Agent OS</b><h1>Sign in</h1><p>Continue to your private workspace.</p>
<form method="post" action="/login">
<label for="username">Username</label><input id="username" name="username" autocomplete="username" autocapitalize="none" required maxlength="128">
<label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="128">
${error ? '<p role="alert">'+error+'</p>' : ''}
<button>Sign in</button></form></main></html>`, {status, headers:{
    ...headers, 'content-type':'text/html; charset=utf-8', 'referrer-policy':'same-origin',
    'content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
  }})
}

export async function authRoute(request, env, headers, readBody) {
  const {origin, pathname} = new URL(request.url)
  if (pathname === '/login' && request.method === 'GET') return page(headers)
  if (request.method !== 'POST') return new Response(null,{status:405,headers})
  if (request.headers.get('origin') !== origin) return new Response(null,{status:403,headers})
  if (pathname === '/api/logout') {
    return new Response(null,{status:204,headers:{...headers,'set-cookie':cookie('',0)}})
  }
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/x-www-form-urlencoded')
    return new Response(null,{status:415,headers})
  const {success} = await env.LOGIN_LIMIT.limit({key:request.headers.get('cf-connecting-ip') || 'unknown'})
  if (!success) return page(headers,429,'Too many attempts. Try again in a minute.')
  let input
  try { input = new URLSearchParams(await readBody(request,2048)) }
  catch { return page(headers,400,'Invalid form. Try again.') }
  if (!await credentials(input,env)) return page(headers,401,'Incorrect username or password.')
  const data = (Date.now()+seconds*1000)+'.'+crypto.randomUUID()
  const {key,message} = await session(env,origin,data)
  const token = data+'.'+hex(await crypto.subtle.sign('HMAC',key,message))
  return new Response(null,{status:303,headers:{...headers,location:'/','set-cookie':cookie(token,seconds)}})
}
