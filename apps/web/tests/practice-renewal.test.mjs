// Exercise the real Next auth proxy with synthetic backend/cookie fixtures.
// Practice may receive a renewal status, never an access or refresh token.
import { afterAll, beforeEach, describe, expect, mock, test } from 'bun:test'
import { NextRequest } from 'next/server'

let session = new Map()
mock.module('next/headers', () => ({ cookies: async () => ({ get: name => session.get(name) }) }))
mock.module('@services/config/config', () => ({ getConfig: () => 'http://api.test' }))
const originalFetch = globalThis.fetch
const calls = []
let backendStatus = 200, backendData, backendError = false, backendRaw = false
const access = 'synthetic-access-only', refresh = 'synthetic-refresh-only'
const rotatedAccess = 'synthetic-new-access', rotatedRefresh = 'synthetic-new-refresh'
globalThis.fetch = async (url, init) => {
  calls.push({ url: String(url), init })
  if (backendError) throw Error('synthetic network failure')
  return new Response(backendRaw ? String(backendData) : JSON.stringify(backendData), { status: backendStatus, headers: { 'content-type': 'application/json' } })
}
afterAll(() => { globalThis.fetch = originalFetch })
const { GET, POST, OPTIONS, PUT, DELETE } = await import('../app/api/auth/[...path]/route.ts')
const origin = 'https://practice.studytomy.com', path = 'https://lms.studytomy.com/api/auth/practice-renew'
const headers = { host: 'lms.studytomy.com', 'x-forwarded-host': 'lms.studytomy.com', 'x-forwarded-proto': 'https', origin, 'sec-fetch-site': 'same-site', 'x-practice-session': 'renew' }
function request(method = 'POST', overrides = {}, url = path) {
  return new NextRequest(url, { method, headers: { ...headers, ...overrides } })
}
function preflight(overrides = {}, url = path) {
  return OPTIONS(request('OPTIONS', { 'access-control-request-method': 'POST', 'access-control-request-headers': 'x-practice-session', ...overrides }, url))
}
function cookieLines(res) { return res.headers.getSetCookie() }
function assertPrivate(res, cors = true) {
  expect(res.headers.get('cache-control')).toBe('private, no-store')
  expect(res.headers.get('vary')).toContain('Origin')
  expect(res.headers.get('access-control-allow-origin')).toBe(cors ? origin : null)
  expect(res.headers.get('access-control-allow-credentials')).toBe(cors ? 'true' : null)
  expect(res.headers.get('access-control-expose-headers')).toBeNull()
}
beforeEach(() => {
  session = new Map([['LH_access', { value: access }], ['LH_refresh', { value: refresh }]])
  calls.length = 0
  backendStatus = 200
  backendError = false
  backendRaw = false
  backendData = { access_token: rotatedAccess, refresh_token: rotatedRefresh, user: { synthetic: true } }
})

describe('narrow same-site Practice renewal capability', () => {
  test('preflight authorises exactly POST and one custom header without backend or credentials', async () => {
    const res = await preflight({ 'access-control-request-headers': 'X-Practice-Session' })
    expect(res.status).toBe(204)
    assertPrivate(res)
    expect(res.headers.get('access-control-allow-methods')).toBe('POST, OPTIONS')
    expect(res.headers.get('access-control-allow-headers')).toBe('x-practice-session')
    expect(await res.text()).toBe('')
    expect(cookieLines(res)).toEqual([])
    expect(calls).toHaveLength(0)
  })

  for (const [label, overrides, url] of [
    ['hostile origin', { origin: 'https://evil.example' }],
    ['marketing origin', { origin: 'https://studytomy.com' }],
    ['prefix/suffix impostor', { origin: 'https://practice.studytomy.com.evil.example' }],
    ['insecure origin', { origin: 'http://practice.studytomy.com' }],
    ['null origin', { origin: 'null' }],
    ['wrong host', { host: 'other.studytomy.com' }],
    ['wrong forwarded host', { 'x-forwarded-host': 'other.studytomy.com' }],
    ['ambiguous forwarded host', { 'x-forwarded-host': 'lms.studytomy.com,evil.example' }],
    ['insecure forwarded protocol', { 'x-forwarded-proto': 'http' }],
    ['cross-site fetch', { 'sec-fetch-site': 'cross-site' }],
    ['forged cross-origin query', {}, path + '?next=https://evil.example'],
    ['insecure URL', {}, path.replace('https:', 'http:')],
  ]) {
    test(`rejects ${label} without CORS, cookies or backend access`, async () => {
      for (const result of [await POST(request('POST', overrides, url ?? path)), await preflight(overrides, url ?? path)]) {
        expect(result.status).toBe(403)
        assertPrivate(result, false)
        expect(await result.text()).toBe('')
        expect(cookieLines(result)).toEqual([])
      }
      expect(calls).toHaveLength(0)
    })
  }

  test('rejects missing custom header and unauthorized preflight methods/headers', async () => {
    const missing = new Headers(headers); missing.delete('x-practice-session')
    const missingOrigin = new Headers(headers); missingOrigin.delete('origin')
    const invalid = [await POST(new NextRequest(path, { method: 'POST', headers: missingOrigin })), await POST(new NextRequest(path, { method: 'POST', headers: missing })), await preflight({ 'access-control-request-method': 'GET' }), await preflight({ 'access-control-request-headers': 'x-practice-session,authorization' }), await preflight({ 'access-control-request-headers': '' }), await POST(request('POST', { authorization: 'Bearer synthetic' })), await POST(request('POST', { 'content-type': 'application/json' })), await POST(request('POST', { 'content-length': '12' })), await POST(request('POST', { 'transfer-encoding': 'chunked' }))]
    for (const res of invalid) { expect(res.status).toBe(403); assertPrivate(res, false); expect(cookieLines(res)).toEqual([]) }
    expect(calls).toHaveLength(0)
  })

  test('does not support GET, PUT or DELETE on the renewal operation', async () => {
    for (const [method, handle] of [['GET', GET], ['PUT', PUT], ['DELETE', DELETE]]) {
      const res = await handle(request(method)); expect(res.status).toBe(405); expect(res.headers.get('allow')).toBe('POST, OPTIONS'); assertPrivate(res, false)
    }
    expect(calls).toHaveLength(0)
  })

  test('does not grant the token-bearing generic refresh route cross-origin access', async () => {
    const generic = 'https://lms.studytomy.com/api/auth/refresh'
    const rejected = await POST(request('POST', {}, generic))
    expect(rejected.status).toBe(403)
    expect(rejected.headers.get('access-control-allow-origin')).toBeNull()
    expect(calls).toHaveLength(0)
    const option = await OPTIONS(request('OPTIONS', {}, generic))
    expect(option.status).toBe(204)
    expect(option.headers.get('access-control-allow-origin')).toBeNull()
    const sameOrigin = await GET(request('GET', { origin: 'https://lms.studytomy.com', 'sec-fetch-site': 'same-origin' }, generic))
    expect(sameOrigin.status).toBe(200)
    expect(sameOrigin.headers.get('access-control-allow-origin')).toBeNull()
    expect((await sameOrigin.json()).access_token).toBe(rotatedAccess)
  })
})

describe('actual renewal proxy response and cookie policy', () => {
  test('valid backend rotation yields empty 204, host-only Secure HttpOnly Lax auth cookies', async () => {
    // Stale/malicious tenancy marker must not establish a shared-cookie domain.
    const res = await POST(request('POST', { cookie: 'LH_tenancy=multi', 'content-length': '0' }))
    expect(res.status).toBe(204)
    assertPrivate(res)
    expect(await res.text()).toBe('')
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe('http://api.test/api/v1/auth/refresh')
    expect(calls[0].init.method).toBe('GET')
    expect(calls[0].init.cache).toBe('no-store')
    expect(calls[0].init.redirect).toBe('error')
    expect(calls[0].init.headers.Cookie).toBe(`LH_access=${access}; LH_refresh=${refresh}`)
    expect(calls[0].init.headers['x-learnhouse-client-host']).toBe('lms.studytomy.com')
    expect(calls[0].init.body).toBeUndefined()
    expect(calls[0].init.headers.Authorization).toBeUndefined()
    const cookies = cookieLines(res)
    for (const [name, value] of [['LH_access', rotatedAccess], ['LH_refresh', rotatedRefresh]]) {
      const cookie = cookies.find(line => line.startsWith(`${name}=`))
      expect(cookie).toContain(`${name}=${value}`)
      expect(cookie).toMatch(/;\s*Secure/i)
      expect(cookie).toMatch(/;\s*HttpOnly/i)
      expect(cookie).toMatch(/;\s*SameSite=lax/i)
      expect(cookie).toMatch(/;\s*Path=\//i)
      expect(cookie).not.toMatch(/;\s*Domain=/i)
    }
    expect(cookies.find(line => line.startsWith('LH_session='))).toContain('LH_session=1')
  })

  test('missing refresh credential is a terminal 401 with no backend call', async () => {
    session.delete('LH_refresh')
    const res = await POST(request())
    expect(res.status).toBe(401)
    assertPrivate(res)
    expect(await res.text()).toBe('')
    expect(calls).toHaveLength(0)
    expect(cookieLines(res).some(cookie => cookie.includes('LH_refresh=') && cookie.includes('Max-Age=0'))).toBe(true)
  })

  test('a rejected access token with a future unverified exp still requires backend validation', async () => {
    session.set('LH_access', { value: 'synthetic.' + Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url') + '.invalid' })
    backendStatus = 401
    const res = await POST(request())
    expect(calls).toHaveLength(1)
    expect(res.status).toBe(401)
    expect(await res.text()).toBe('')
    expect(cookieLines(res).some(cookie => cookie.includes('Max-Age=0'))).toBe(true)
  })

  for (const status of [401, 403, 429, 500, 503]) {
    test(`backend ${status} remains tokenless and only terminal credentials cause logout`, async () => {
      backendStatus = status
      backendData = { message: 'synthetic error', access_token: 'must-not-appear', refresh_token: 'must-not-appear' }
      const res = await POST(request())
      expect(res.status).toBe(status)
      assertPrivate(res)
      expect(await res.text()).toBe('')
      if (status === 401 || status === 403) expect(cookieLines(res).some(cookie => cookie.includes('Max-Age=0'))).toBe(true)
      else expect(cookieLines(res)).toEqual([])
    })
  }

  test('terminal status is preserved even when the backend error body is malformed', async () => {
    backendStatus = 401; backendRaw = true; backendData = 'not-json'
    const res = await POST(request())
    expect(res.status).toBe(401); assertPrivate(res); expect(await res.text()).toBe('')
    expect(cookieLines(res).some(cookie => cookie.includes('Max-Age=0'))).toBe(true)
  })

  test('unexpected success shape and network failure cannot masquerade as renewed session', async () => {
    backendData = { access_token: rotatedAccess }
    let res = await POST(request())
    expect(res.status).toBe(502); assertPrivate(res); expect(await res.text()).toBe(''); expect(cookieLines(res)).toEqual([])
    backendError = true
    res = await POST(request())
    expect(res.status).toBe(503); assertPrivate(res); expect(await res.text()).toBe(''); expect(cookieLines(res)).toEqual([])
  })

  test('concurrent requests use the same existing backend rotation authority without token responses', async () => {
    const [a, b] = await Promise.all([POST(request()), POST(request())])
    expect(calls).toHaveLength(2)
    expect(calls[0].init.headers.Cookie).toBe(calls[1].init.headers.Cookie)
    expect(a.status).toBe(204); expect(b.status).toBe(204)
    expect(await a.text()).toBe(''); expect(await b.text()).toBe('')
    expect(cookieLines(a)).toEqual(cookieLines(b))
  })
})
