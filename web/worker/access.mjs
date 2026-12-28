// Trust only the configured Access application. Never derive a key URL from the request.
const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }
const encoder = new TextEncoder()
const decoder = new TextDecoder('utf-8', { fatal: true })

function decode(value) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error('Malformed token')
  return Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0))
}

export function accessVerifier(requestKeys) {
  // Each isolate shares a short cache. Unknown IDs don't cause one fetch per request.
  let cache
  async function keysFor(issuer) {
    if (cache?.issuer === issuer && cache.until > Date.now()) return cache.pending
    const pending = (async () => {
      const res = await requestKeys(issuer + '/cdn-cgi/access/certs', {
        redirect: 'error', signal: AbortSignal.timeout(5000)
      })
      if (!res.ok) throw new Error('Unavailable keys')
      const { keys } = await res.json()
      if (!Array.isArray(keys) || !keys.length) throw new Error('Invalid keys')
      return keys
    })()
    cache = { issuer, pending, until: Date.now() + 300000 }
    try { return await pending }
    catch (error) {
      if (cache.pending === pending) cache = undefined
      throw error
    }
  }

  return async function verify(request, env) {
    const { ACCESS_TEAM_DOMAIN: domain, ACCESS_AUD: aud, OWNER_EMAIL: owner } = env
    if (!/^[a-z0-9][a-z0-9-]{0,62}\.cloudflareaccess\.com$/.test(domain) ||
        !aud?.trim() || !owner?.trim()) return { status: 503 }
    const token = request.headers.get('Cf-Access-Jwt-Assertion')
    if (!token || token.length > 16384) return { status: 401 }
    const issuer = 'https://' + domain
    try {
      const parts = token.split('.')
      if (parts.length !== 3) return { status: 401 }
      const [head, body, signature] = parts
      const { alg, kid, crit } = JSON.parse(decoder.decode(decode(head)))
      if (alg !== 'RS256' || typeof kid !== 'string' || !kid || crit) return { status: 401 }
      const keys = await keysFor(issuer).catch(() => null)
      if (!keys) return { status: 503 }
      const jwk = keys.find(k => k.kid === kid && k.kty === 'RSA' &&
        (!k.use || k.use === 'sig') && (!k.alg || k.alg === 'RS256'))
      if (!jwk) return { status: 401 }
      const key = await crypto.subtle.importKey('jwk', jwk, algorithm, false, ['verify'])
      const valid = await crypto.subtle.verify(algorithm, key, decode(signature), encoder.encode(head + '.' + body))
      if (!valid) return { status: 401 }

      const claims = JSON.parse(decoder.decode(decode(body)))
      const now = Date.now() / 1000
      if (claims.iss !== issuer || ![claims.aud].flat().includes(aud) ||
          !Number.isFinite(claims.exp) || claims.exp <= now ||
          (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > now)) ||
          (claims.iat !== undefined && (!Number.isFinite(claims.iat) || claims.iat > now + 60)) ||
          !claims.sub || typeof claims.sub !== 'string') return { status: 401 }
      if (typeof claims.email !== 'string' ||
          claims.email.toLowerCase() !== owner.trim().toLowerCase()) return { status: 403 }
      return { status: 200, email: claims.email }
    } catch { return { status: 401 } }
  }
}
