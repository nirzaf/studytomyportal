import { afterAll, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { NextRequest } from 'next/server'
import { POST as authorize } from '../app/api/auth/google/authorize/route'
import { POST as verify } from '../app/api/auth/google/state/route'

const original = {
  LEARNHOUSE_GOOGLE_CLIENT_ID: process.env.LEARNHOUSE_GOOGLE_CLIENT_ID,
  LEARNHOUSE_GOOGLE_CLIENT_SECRET: process.env.LEARNHOUSE_GOOGLE_CLIENT_SECRET,
}
afterAll(() => {
  for (const [key, value] of Object.entries(original)) {
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
})

for (const form of ['OpenSignup', 'InviteOnlySignUp']) {
  test(form + ' uses the same Google initiator as login, independently of the password form', () => {
    const source = readFileSync(new URL('../app/auth/signup/' + form + '.tsx', import.meta.url), 'utf8')
    expect(source).toMatch(/const\s*\{\s*signIn\s*\}\s*=\s*useAuth\(\)/)
    expect(source).toMatch(/type="button"\s+onClick=\{handleGoogleSignIn\}/)
    expect(source).toContain("await signIn('google'")
    expect(source).toContain("setError(t('auth.errors.sign_in_failed'))")
  })
}

test('the authorize endpoint rejects the obsolete encoded payload and accepts structured signup state', async () => {
  process.env.LEARNHOUSE_GOOGLE_CLIENT_ID = 'example-client'
  process.env.LEARNHOUSE_GOOGLE_CLIENT_SECRET = crypto.randomUUID()
  const origin = 'https://example.test'
  const redirect_uri = origin + '/auth/callback/google'
  const state = { callbackUrl: origin + '/redirect_from_auth', csrf: crypto.randomUUID(), timestamp: Date.now() }
  const request = (path, body) => new NextRequest(origin + '/api/auth/google/' + path, {
    method: 'POST', body: JSON.stringify(body),
  })
  const legacy = await authorize(request('authorize', { redirect_uri, state: btoa(JSON.stringify(state)) }))
  expect(legacy.status).toBe(400)
  const response = await authorize(request('authorize', { redirect_uri, state }))
  expect(response.status).toBe(200)
  const payload = await response.json()
  const target = new URL(payload.url)
  expect(target.origin).toBe('https://accounts.google.com')
  expect(target.searchParams.get('redirect_uri')).toBe(redirect_uri)
  const check = await verify(request('state', { state: target.searchParams.get('state') }))
  expect((await check.json()).valid).toBe(true)
})
