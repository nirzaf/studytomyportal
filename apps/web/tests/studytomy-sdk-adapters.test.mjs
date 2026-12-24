import { readFileSync } from 'node:fs'
import { describe, expect, spyOn, test } from 'bun:test'
import {
  fetchEligibilityEvidenceContent, getFamilyReviewQueue, recordLearnerEligibilityDecision,
  uploadRelationshipEvidence,
} from '../services/studytomy/family'
import { createCheckoutDraft, loadCheckoutOptions } from '../services/studytomy/checkout'
import { courseReviewClient } from '../services/studytomy/contentReview'
import { listAssignedRecordRequests, recordGuardianConsentChoice } from '../services/studytomy/privacy'
import { listServiceOwnerScopes } from '../services/studytomy/readiness'
import { adaptiveRequest, getCurrentAdaptiveAttempt } from '../services/studytomy/adaptive'

function withFetch(handler, run) {
  const mock = spyOn(globalThis, 'fetch').mockImplementation(handler)
  return Promise.resolve().then(() => run(mock)).finally(() => mock.mockRestore())
}

describe('Studytomy generated service adapters', () => {
  test('keeps simultaneous server requests scoped to their organization and session', () =>
    withFetch(async () => Response.json([]), async mock => {
      await Promise.all([getFamilyReviewQueue('a/b', 'A'), getFamilyReviewQueue('b?x', 'B')])
      expect(mock).toHaveBeenCalledTimes(2)
      for (const [index, [url, options]] of mock.mock.calls.entries()) {
        expect(url).toEndWith('/studytomy/orgs/' + ['a%2Fb', 'b%3Fx'][index] + '/family-review-queue')
        expect(options.headers.get('Authorization')).toBe('Bearer ' + ['A', 'B'][index])
        expect(options.cache).toBe('no-store')
        expect(options.credentials).toBe('include')
      }
    }))

  test('only offers supported learner eligibility decisions', () => {
    const source = readFileSync(new URL('../components/Studytomy/FamilyWorkspace.tsx', import.meta.url), 'utf8')
    const choices = name => {
      const block = source.split('<select name="' + name + '"')[1].split('</select>')[0]
      return Array.from(block.matchAll(/<option value="([^"]+)"/g), ([, value]) => value)
    }
    expect(choices('eligibility_kind')).toEqual(['learning', 'independent_participation'])
    expect(choices('outcome')).toEqual(['eligible', 'review_required', 'ineligible'])
  })

  test('sends eligibility choices unchanged with the idempotency key', () =>
    withFetch(async () => Response.json({}), async mock => {
      const decision = {
        eligibility_kind: 'independent_participation', outcome: 'review_required',
        evidence_reference: 'evidence_1', control_mode: null,
      }
      await recordLearnerEligibilityDecision('org', 'learner', 'synthetic', 'request_1', decision)
      const [url, options] = mock.mock.calls[0]
      expect(url).toEndWith('/orgs/org/learners/learner/eligibility-decisions')
      expect(options.method).toBe('POST')
      expect(options.headers.get('Idempotency-Key')).toBe('request_1')
      expect(JSON.parse(options.body)).toEqual(decision)
    }))

  test('preserves private multipart boundaries and byte-for-byte evidence downloads', () =>
    withFetch(async (_, init) => init.method === 'GET'
      ? new Response(Uint8Array.from([0, 128, 255]), { headers: { 'Content-Type': 'application/pdf' } })
      : Response.json({}), async mock => {
      const file = new File(['fixture'], 'fixture.pdf', { type: 'application/pdf' })
      await uploadRelationshipEvidence('org', 'rel/1', file, 'synthetic', 'upload_1')
      const [url, upload] = mock.mock.calls[0]
      expect(url).toEndWith('/relationships/rel%2F1/evidence-files')
      expect(upload.body).toBeInstanceOf(FormData)
      expect(await upload.body.get('file').text()).toBe('fixture')
      const headers = new Headers(upload.headers)
      expect(headers.has('content-type')).toBe(false)
      expect(headers.get('Idempotency-Key')).toBe('upload_1')
      const { blob, mediaType } = await fetchEligibilityEvidenceContent('org', 'u/1', 'e#2', 'synthetic')
      expect(mock.mock.calls[1][0]).toEndWith('/learners/u%2F1/evidence-files/e%232/content')
      expect(mock.mock.calls[1][1].cache).toBe('no-store')
      expect(mediaType).toBe('application/pdf')
      expect([...new Uint8Array(await blob.arrayBuffer())]).toEqual([0, 128, 255])
      expect(mock).toHaveBeenCalledTimes(2)
    }))

  test('keeps learner privacy failures closed and propagates the caller signal', () =>
    withFetch(async () => new Response(null, { status: 403 }), async mock => {
      const signal = new AbortController().signal
      expect(await listAssignedRecordRequests('o', 'synthetic', signal)).toBeNull()
      expect(mock.mock.calls[0][0]).toEndWith('/orgs/o/record-requests?limit=50')
      expect(mock.mock.calls[0][1].signal).toBe(signal)
      await expect(recordGuardianConsentChoice('synthetic', 'o', 'l', {}, 'key')).rejects.toMatchObject({ status: 403 })
      expect(mock.mock.calls[1][0]).toEndWith('/orgs/o/dependents/l/consent-events')
    }))

  test('checks checkout validation errors and retains exactly one request per option list', () =>
    withFetch(async (_, init) => init.method === 'POST'
      ? Response.json({ detail: { code: 'QUOTE_EXPIRED', message: 'Refresh quote' } }, { status: 422 })
      : Response.json([]), async mock => {
      expect(await loadCheckoutOptions('o', 'synthetic')).toEqual({ offers: [], learners: [] })
      expect(mock).toHaveBeenCalledTimes(2)
      await expect(createCheckoutDraft('o', 'synthetic', {}, 'request_1')).rejects.toMatchObject({
        status: 422, code: 'QUOTE_EXPIRED', message: 'Refresh quote',
      })
      expect(mock.mock.calls[2][1].headers.get('Idempotency-Key')).toBe('request_1')
      expect(mock).toHaveBeenCalledTimes(3)
    }))

  test('preserves course review pagination, staff scope, and adaptive release boundaries', () =>
    withFetch(async () => Response.json(null), async mock => {
      const signal = new AbortController().signal
      await courseReviewClient('o', 'c/1', 'synthetic').candidate(signal, 7)
      await listServiceOwnerScopes('o', 'synthetic', 'owner/2')
      const current = await getCurrentAdaptiveAttempt(adaptiveRequest('o', 'synthetic'), 'lesson', 'practice', signal, 'r')
      expect(current).toBeNull()
      expect(mock.mock.calls[0][0]).toEndWith('/courses/c%2F1/content-review-candidate?before_id=7')
      expect(mock.mock.calls[1][0]).toEndWith('/service-owners/owner%2F2/scopes?limit=200')
      expect(mock.mock.calls[2][0]).toEndWith('/me/attempts/current?source_activity_uuid=lesson&purpose=practice&course_release_uuid=r')
      expect(mock.mock.calls[2][1].signal).toBe(signal)
    }))
})

