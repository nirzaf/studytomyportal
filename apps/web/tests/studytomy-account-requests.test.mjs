import { expect, spyOn, test } from 'bun:test'
import { guardianRequestClient } from '../services/studytomy/family'
import { sharingRequest } from '../services/studytomy/sharing'

test('guardian requests stay scoped to the same family and carry the review evidence and retry key', async () => {
  const signal = new AbortController().signal
  const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({}))
  try {
    const client = guardianRequestClient('org/a', 'synthetic-guardian')
    await client.relationships(signal)
    await client.relationshipOptions(signal)
    const draft = { requested_scopes: ['adaptive_study_path'], evidence_reference: 'fixture' }
    const withdrawal = { expected_version: 2, evidence_reference: 'fixture', reason_code: 'REQUEST_WITHDRAWN' }
    await client.createRelationship('learner/a', signal, draft, 'create-key')
    await client.withdrawRelationship('learner/a', 'rel#1', signal, withdrawal, 'withdraw-key')
    const calls = fetchSpy.mock.calls
    expect(calls).toHaveLength(4)
    expect(calls[0][0]).toEndWith('/orgs/org%2Fa/my-relationships')
    expect(calls[1][0]).toEndWith('/orgs/org%2Fa/my-relationships/request-options')
    expect(calls[2][0]).toEndWith('/orgs/org%2Fa/learners/learner%2Fa/relationships')
    expect(calls[3][0]).toEndWith('/orgs/org%2Fa/learners/learner%2Fa/relationships/rel%231/withdrawals')
    expect(calls.map(([, init]) => init.method)).toEqual(['GET', 'GET', 'POST', 'POST'])
    for (const [, init] of calls) {
      expect(init.cache).toBe('no-store')
      expect(init.signal).toBe(signal)
      expect(init.headers.get('Authorization')).toBe('Bearer synthetic-guardian')
    }
    expect(calls[2][1].headers.get('Idempotency-Key')).toBe('create-key')
    expect(calls[3][1].headers.get('Idempotency-Key')).toBe('withdraw-key')
    expect(JSON.parse(calls[2][1].body)).toEqual(draft)
    expect(JSON.parse(calls[3][1].body)).toEqual(withdrawal)
  } finally {
    fetchSpy.mockRestore()
  }
})

test('learner sharing keeps self-scoped options, versioned withdrawals and permission failures', async () => {
  const signal = new AbortController().signal
  const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(async (_, init) =>
    init.method === 'DELETE' ? new Response(null, { status: 403 }) : Response.json({}))
  try {
    const client = sharingRequest('org/a', 'synthetic-learner')
    const grant = { recipient_user_uuid: 'user_fixture', scope_codes: ['adaptive_report_summary'], valid_to: '2030-01-01T00:00:00Z' }
    await client.list(signal)
    await client.options(signal)
    await client.create(signal, grant, 'new-grant')
    await expect(client.withdraw('grant/a', signal, { expected_version: 3 }, 'withdraw-grant')).rejects.toMatchObject({ status: 403 })
    await client('/options', 'GET', signal)
    const calls = fetchSpy.mock.calls
    expect(calls).toHaveLength(5)
    const path = '/orgs/org%2Fa/my-sharing-grants'
    expect(calls[0][0]).toEndWith(path)
    expect(calls[1][0]).toEndWith(path + '/options')
    expect(calls[2][0]).toEndWith(path)
    expect(calls[3][0]).toEndWith(path + '/grant%2Fa')
    expect(calls[4][0]).toBe(calls[1][0])
    expect(calls.map(([, init]) => init.method)).toEqual(['GET', 'GET', 'POST', 'DELETE', 'GET'])
    for (const [, init] of calls) {
      expect(init.headers.get('Authorization')).toBe('Bearer synthetic-learner')
      expect(init.signal).toBe(signal)
    }
    expect(calls[2][1].headers.get('Idempotency-Key')).toBe('new-grant')
    expect(calls[3][1].headers.get('Idempotency-Key')).toBe('withdraw-grant')
    expect(JSON.parse(calls[2][1].body)).toEqual(grant)
    expect(JSON.parse(calls[3][1].body)).toEqual({ expected_version: 3 })
  } finally {
    fetchSpy.mockRestore()
  }
})
