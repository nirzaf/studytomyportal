import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { operations, root, web, browserBindings, generatorInput } from '../scripts/contract.mjs'
import { breakingChanges } from '../scripts/compatibility.mjs'
import { createPortalClient } from '../client-config'
import {
  apiReadCurrentAttemptApiV1StudytomyAdaptiveOrgsOrgUuidMeAttemptsCurrentGet as attempt,
  apiUploadCourseEvidenceApiV1StudytomyOrgsOrgUuidCoursesCourseUuidEvidenceFilesPost as upload,
} from '../generated/sdk.gen'

const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
const spec = JSON.parse(read(join(root, 'openapi.json')))
const query = { source_activity_uuid: 'activity A', purpose: 'diagnostic', course_release_uuid: null }
const path = { org_uuid: 'org_one' }
const origin = 'https://portal.invalid'

test('every operation has a client, browser bindings reproduce exactly and exclude private prefixes', () => {
  const sdk = read(join(root, 'generated/sdk.gen.ts'))
  expect(operations(spec).size).toBe(sdk.match(/^export const /gm).length)
  const bindings = browserBindings(spec, sdk)
  expect(bindings).toBe(read(join(web, 'operations.gen.ts')))
  expect(bindings).not.toMatch(/, '(internal|cloud_internal|ee|admin|dev|demo)\//)
  expect(read(join(web, 'types.gen.ts'))).toBe(read(join(root, 'generated/types.gen.ts')))
})

test('all path segments are required even for parent IDs omitted by upstream child handlers', () => {
  const snapshot = JSON.stringify(spec)
  const normalized = generatorInput(spec)
  for (const [key, op] of operations(normalized)) {
    const keys = Array.from(key.matchAll(/\{(\w+)\}/g), ([, name]) => name).sort()
    const params = (op.parameters ?? []).filter(p => p.in === 'path' && p.required).map(p => p.name).sort()
    expect(params).toEqual(keys)
  }
  expect(JSON.stringify(spec)).toBe(snapshot)
})

test('compatibility rejects removals, parameter and schema changes, duplicate names and bad refs', () => {
  const base = {
    openapi: '3.1.0',
    paths: { '/me': { get: { operationId: 'me', parameters: [], responses: { 200: {} } } } },
    components: { schemas: { Profile: { type: 'object', properties: { title: { type: 'string' } } } } },
  }
  const next = structuredClone(base)
  next.paths['/profile'] = structuredClone(base.paths['/me'])
  expect(() => operations(next)).toThrow(/duplicate/)
  next.paths['/profile'].get.operationId = 'profile'
  expect(breakingChanges(base, next)).toEqual([])
  next.paths['/me'].get.parameters.push({ name: 'tenant', in: 'query', required: true })
  next.components.schemas.Profile.properties.title.type = 'number'
  expect(breakingChanges(base, next)).toHaveLength(2)
  delete next.paths['/me']
  expect(breakingChanges(base, next)).toContain('GET /me removed')
  next.components.schemas.Profile = { $ref: '#/components/schemas/Missing' }
  expect(() => operations(next)).toThrow(/reference/)
})

test('concurrent SSR requests keep separate auth and tenant, preserving nulls and cancellation', async () => {
  const seen = []
  const controller = new AbortController()
  await Promise.all(['one', 'two'].map(async tenant => {
    const client = createPortalClient(origin, {
      token: tenant,
      transport: async request => {
        seen.push(request)
        const url = new URL(request.url)
        expect(url.pathname).toEndWith('/org_' + tenant + '/me/attempts/current')
        expect(url.searchParams.get('source_activity_uuid')).toBe('activity A')
        expect(url.searchParams.has('course_release_uuid')).toBeFalse()
        expect(request.headers.get('authorization')).toBe('Bearer ' + tenant)
        expect(request.credentials).toBe('include')
        expect(request.cache).toBe('no-store')
        return Response.json(null)
      },
    })
    const result = await attempt({ client, path: { org_uuid: 'org_' + tenant }, query, signal: controller.signal })
    expect(result.error).toBeUndefined()
    expect(result.data).toBeNull()
  }))
  expect(seen).toHaveLength(2)
  controller.abort()
  expect(seen.every(r => r.signal.aborted)).toBeTrue()
  expect(() => createPortalClient('file:///tmp')).toThrow()
})

test('HTTP and validation errors keep status and original details without retries', async () => {
  for (const status of [401, 403, 409, 422, 500]) {
    const detail = [{ loc: ['query', 'purpose'], msg: 'invalid', type: 'value_error' }]
    let calls = 0
    const client = createPortalClient(origin, { transport: async () => {
      calls++
      return Response.json({ detail }, { status })
    } })
    const result = await attempt({ client, path, query })
    expect(calls).toBe(1)
    expect(result.response.status).toBe(status)
    expect(result.error).toEqual({ detail })
  }
})

test('multipart boundary and bytes survive, binary and stream responses remain available', async () => {
  const bytes = new Uint8Array([1, 2, 255])
  const client = createPortalClient(origin, { transport: async request => {
    expect(request.headers.get('content-type')).toStartWith('multipart/form-data; boundary=')
    const form = await request.formData()
    expect(form.get('purpose')).toBe('content_rights')
    expect(new Uint8Array(await form.get('file').arrayBuffer())).toEqual(bytes)
    return new Response(bytes)
  } })
  const data = { client, path: { ...path, course_uuid: 'course_a' },
    body: { purpose: 'content_rights', revision_sha256: 'a'.repeat(64), file: new File([bytes], 'test.bin') } }
  const download = await upload({ ...data, parseAs: 'arrayBuffer' })
  expect(new Uint8Array(download.data)).toEqual(bytes)
  const stream = await upload({ ...data, parseAs: 'stream' })
  expect(await new Response(stream.data).arrayBuffer()).toEqual(bytes.buffer)
})
