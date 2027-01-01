import { expect, test } from 'bun:test'
import { activeWorkerVersion, verifyWorkerPreflight } from './worker-preflight'
import type { LiveBase } from './release-base'

const oldRevision = '65b20b32e52732688c3027d31166df0cd77f2edf'
const active = 'a6c9ab70-bb9d-4c48-aace-0d324d2da144'
const previous = '2f302d70-8069-4d0f-86bd-52264b1c165c'
const version = (version_id = active, percentage: unknown = 100) => ({ version_id, percentage })
const current = { id: 'c4f8ac18-e395-418d-addd-b7949bd2ed11', versions: [version()] }
const history = { id: '8f4f321c-509a-4228-a758-2a766c07bbe0', versions: [version(previous)] }
// Redacted shape of the operator's actual read-only response on 1 Jan 2027.
const result = (deployments: unknown) => ({ success: true, errors: [], result: { deployments } })
const actual = result([current, history])
const input = { expectedRevision: oldRevision, accountId: 'a'.repeat(32), token: 'fixture-only-not-a-credential' }
const attested: LiveBase = { method: 'attested-bootstrap', verified: true, revision: oldRevision, identity: active, reason: 'exact fixture' }
const live: LiveBase = { method: 'live', verified: true, revision: oldRevision, identity: oldRevision, reason: 'exact fixture' }
const response = (payload: unknown, status = 200): typeof fetch =>
  (async () => Response.json(payload, { status })) as typeof fetch

test('the actual documented nested response identifies only the first active deployment', () => {
  expect(activeWorkerVersion(actual)).toBe(active)
  expect(activeWorkerVersion(result([history, current]))).toBe(previous)
  // A split active deployment must NOT fall through to a historical 100% one.
  expect(activeWorkerVersion(result([{ ...current, versions: [version(active, 90), version(previous, 10)] }, history]))).toBeNull()
})

test('empty, wrong-shape, unsuccessful, ambiguous and malformed provider results fail closed', () => {
  const invalid = [
    null, [], {}, { ...actual, success: false }, { ...actual, success: 'true' },
    { ...actual, errors: [{ code: 1000 }] }, { ...actual, errors: 'none' },
    { success: true, result: [current] }, result(null), result([]), result({ 0: current }),
    result([null, history]), result([{ ...current, id: 'invalid' }, history]),
    result([{ ...current, versions: null }]), result([{ ...current, versions: [] }]),
    result([{ ...current, versions: [version(active, 0)] }]),
    result([{ ...current, versions: [version(active, 99)] }]),
    result([{ ...current, versions: [version(active, '100')] }]),
    result([{ ...current, versions: [version('not-a-uuid')] }]),
    result([{ ...current, versions: [version('00000000-0000-0000-0000-000000000000')] }]),
    result([{ ...current, versions: [version(active, 100), version(previous, 0)] }]),
    result([{ ...current, versions: [version(), version()] }]),
  ]
  for (const payload of invalid) expect(activeWorkerVersion(payload)).toBeNull()
})

test('the protected preflight uses only the fixed read-only provider request and exact attestation', async () => {
  let requests = 0
  const get = (async (url: string | URL, init?: RequestInit) => {
    requests++
    expect(String(url)).toBe(`https://api.cloudflare.com/client/v4/accounts/${input.accountId}/workers/scripts/ai-studio-applet/deployments`)
    expect(init?.method).toBe('GET')
    expect(init?.redirect).toBe('error')
    expect(new Headers(init?.headers).get('Authorization')).toBe(`Bearer ${input.token}`)
    return Response.json(actual)
  }) as typeof fetch
  expect(await verifyWorkerPreflight(input, get, async () => attested)).toBe(active)
  expect(await verifyWorkerPreflight({ ...input, expectedVersion: active }, get, async () => live)).toBe(active)
  expect(requests).toBe(2)
})

test('mismatched or unverified public release, bad credentials and malformed expected identity never call provider', async () => {
  let requests = 0
  const get = (async () => { requests++; return Response.json(actual) }) as typeof fetch
  for (const base of [{ ...live, verified: false }, { ...live, revision: 'b'.repeat(40) }, { ...live, method: 'unknown' as const }])
    await expect(verifyWorkerPreflight(input, get, async () => base)).rejects.toThrow('public Worker revision')
  await expect(verifyWorkerPreflight({ ...input, accountId: '' }, get, async () => live)).rejects.toThrow('credentials')
  await expect(verifyWorkerPreflight({ ...input, expectedRevision: '0'.repeat(40) }, get, async () => live)).rejects.toThrow('identity')
  await expect(verifyWorkerPreflight({ ...input, expectedVersion: '' }, get, async () => live)).rejects.toThrow('identity')
  expect(requests).toBe(0)
})

test('bootstrap mismatch, provider drift after common gate, split traffic and HTTP/transport/JSON failures block publishing', async () => {
  const other = result([history, current])
  await expect(verifyWorkerPreflight(input, response(other), async () => attested)).rejects.toThrow('differs')
  await expect(verifyWorkerPreflight({ ...input, expectedVersion: active }, response(other), async () => live)).rejects.toThrow('differs')
  await expect(verifyWorkerPreflight(input, response(result([current, history]).result), async () => live)).rejects.toThrow('100% traffic')
  await expect(verifyWorkerPreflight(input, response(result([{ ...current, versions: [version(active, 90), version(previous, 10)] }, history])), async () => live)).rejects.toThrow('100% traffic')
  await expect(verifyWorkerPreflight(input, response(actual, 403), async () => live)).rejects.toThrow('Cannot verify')
  await expect(verifyWorkerPreflight(input, (async () => { throw Error('network') }) as typeof fetch, async () => live)).rejects.toThrow('Cannot verify')
  await expect(verifyWorkerPreflight(input, (async () => new Response('invalid json')) as typeof fetch, async () => live)).rejects.toThrow('Cannot verify')
})

test('both Practice publication jobs require the protected preflight to succeed, and Worker rechecks the exact version', async () => {
  const { jobs } = Bun.YAML.parse(await Bun.file(new URL('../../.github/workflows/practice.yml', import.meta.url)).text()) as {
    jobs: Record<string, { needs?: string[]; environment?: string; if?: string; outputs?: Record<string, string>; steps: { name?: string; run?: string; env?: Record<string, string> }[] }>
  }
  const preflight = jobs['worker-preflight']
  expect(preflight.needs).toEqual(['release-gate', 'detect'])
  expect(preflight.environment).toBe('practice-cloudflare')
  expect(preflight.if).toBeUndefined()
  expect(preflight.outputs?.['active-version']).toContain('steps.provider.outputs.active-version')
  expect(preflight.steps.at(-1)?.run).toContain('worker-preflight.ts "$EXPECTED_PREVIOUS"')
  for (const name of ['deploy', 'deploy-worker']) {
    expect(jobs[name].needs).toContain('release-gate')
    expect(jobs[name].needs).toContain('worker-preflight')
    expect(jobs[name].if).not.toMatch(/always\(|failure\(|cancelled\(/)
  }
  const worker = jobs['deploy-worker'].steps
  const verify = worker.findIndex(step => step.name === 'Verify active narration worker before publishing')
  const publish = worker.findIndex(step => step.name === 'Deploy narration Worker to workers.dev')
  expect(verify).toBeGreaterThanOrEqual(0)
  expect(publish).toBeGreaterThan(verify)
  expect(worker[verify].env?.EXPECTED_ACTIVE_VERSION).toContain('needs.worker-preflight.outputs.active-version')
  expect(worker[verify].run).toContain('worker-preflight.ts "$EXPECTED_PREVIOUS" "$EXPECTED_ACTIVE_VERSION"')
})
