import type * as Api from '@services/api-sdk/types.gen'
import { getAPIUrl } from '@services/config/config'
import * as portalApi from '@services/api-sdk/operations.gen'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'
import type {
  StudyFamilyReviewQueueItem,
  StudyRelationshipDecisionCreate,
  StudyRelationshipRead,
  StudyRelationshipReview,
} from '@/types/studytomy'

async function parseResponse<T>(response: Response, fallback: string): Promise<T> {
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    const detail = body?.detail
    throw new Error(
      typeof detail === 'string'
        ? detail
        : detail?.message || fallback
    )
  }
  return body as T
}

export function guardianRequestClient(org: string, token: string) {
  const scope = { org_uuid: org }

  async function send<T>(url: string, signal: AbortSignal, body?: object, key?: string): Promise<T> {
    const options = RequestBodyWithAuthHeader(body ? 'POST' : 'GET', body ?? null, null, token)
    const headers = new Headers(options.headers)
    if (key) headers.set('Idempotency-Key', key)
    const response = await secureFetch(url, { ...options, headers, signal, cache: 'no-store' })
    return parseResponse(response, 'Unable to complete the guardian request.')
  }

  // Retain the original callable shape for consumers of organization-relative paths.
  function request<T>(path: string, signal: AbortSignal, body?: object, key?: string) {
    const base = `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(org)}`
    return send<T>(base + path, signal, body, key)
  }

  return Object.assign(request, {
    studyPaths(params: URLSearchParams, signal: AbortSignal) {
      return send<GuardianStudyPathPage>(portalApi.apiMyGuardianStudyPaths.url(scope, `?${params}`), signal)
    },
    requestEmail(report_uuid: string, signal: AbortSignal, body: Api.StudyGuardianWelcomeEmailCreate) {
      const url = portalApi.apiRequestGuardianStudyPathEmail.url({ ...scope, report_uuid })
      return send<GuardianStudyPathEmailReceipt>(url, signal, body)
    },
    relationships(signal: AbortSignal) {
      return send<StudyRelationshipRead[]>(portalApi.apiListMyRelationshipRequests.url(scope), signal)
    },
    relationshipOptions(signal: AbortSignal) {
      return send<Api.StudyRelationshipRequestOptions>(portalApi.apiMyRelationshipRequestOptions.url(scope), signal)
    },
    createRelationship(learner_uuid: string, signal: AbortSignal, body: Api.StudyRelationshipRequestCreate, key: string) {
      const url = portalApi.apiCreateRelationshipRequest.url({ ...scope, learner_uuid })
      return send<StudyRelationshipRead>(url, signal, body, key)
    },
    withdrawRelationship(
      learner_uuid: string, relationship_uuid: string, signal: AbortSignal,
      body: Api.StudyRelationshipWithdrawalCreate, key: string,
    ) {
      const url = portalApi.apiWithdrawMyRelationshipRequest.url({ ...scope, learner_uuid, relationship_uuid })
      return send<StudyRelationshipRead>(url, signal, body, key)
    },
  })
}

export type GuardianStudyPathStep = Api.StudyGuardianStudyPathStep

export type GuardianStudyPath = Api.StudyGuardianStudyPath

export type GuardianStudyPathPage = Api.StudyGuardianStudyPathPage

export type GuardianStudyPathEmailReceipt = Api.StudyGuardianWelcomeEmailRead

export async function getFamilyReviewQueue(
  orgUuid: string,
  accessToken: string
): Promise<StudyFamilyReviewQueueItem[]> {
  const response = await portalApi.apiListFamilyReviewQueue(
    { org_uuid: orgUuid },
    { ...RequestBodyWithAuthHeader('GET', null, null, accessToken), cache: 'no-store' },
    '', secureFetch,
  )
  return parseResponse(response, 'Unable to load the family review queue.')
}

export type AllocationPreflight = Required<Api.AllocationCorrectionReview>

export async function reviewAllocation(
  orgUuid: string,
  learnerUuid: string,
  orderRef: string,
  accessToken: string
): Promise<AllocationPreflight> {
  const response = await portalApi.getAllocationCorrectionReview(
    { org_uuid: orgUuid, learner_uuid: learnerUuid, customer_ref: orderRef },
    { ...RequestBodyWithAuthHeader('GET', null, null, accessToken), cache: 'no-store' },
    '', secureFetch,
  )
  return parseResponse(response, 'Unable to review this allocation.')
}

export async function correctAllocation(
  orgUuid: string,
  learnerUuid: string,
  orderRef: string,
  accessToken: string,
  command: Api.AllocationCorrectionCommand
): Promise<Api.AllocationCorrectionReceipt> {
  const response = await portalApi.putAllocationCorrection(
    { org_uuid: orgUuid, learner_uuid: learnerUuid, customer_ref: orderRef },
    RequestBodyWithAuthHeader('PUT', command, null, accessToken),
    '', secureFetch,
  )
  return parseResponse(response, 'Unable to correct this allocation.')
}

export async function getRelationshipForReview(
  orgUuid: string,
  learnerUuid: string,
  relationshipUuid: string,
  accessToken: string
): Promise<StudyRelationshipReview> {
  const response = await portalApi.apiGetRelationshipForReview(
    { org_uuid: orgUuid, learner_uuid: learnerUuid, relationship_uuid: relationshipUuid },
    { ...RequestBodyWithAuthHeader('GET', null, null, accessToken), cache: 'no-store' },
    '', secureFetch,
  )
  return parseResponse(response, 'Unable to load this assigned review.')
}

export type StudyEvidenceFileItem = Api.StudyEvidenceFileRead

export async function listRelationshipEvidence(
  orgUuid: string,
  relationshipUuid: string,
  accessToken: string
): Promise<StudyEvidenceFileItem[]> {
  const response = await portalApi.apiListRelationshipEvidence(
    { org_uuid: orgUuid, relationship_uuid: relationshipUuid },
    { ...RequestBodyWithAuthHeader('GET', null, null, accessToken), cache: 'no-store' },
    '', secureFetch,
  )
  return parseResponse(response, 'Unable to load bound relationship evidence.')
}

export async function uploadRelationshipEvidence(
  orgUuid: string,
  relationshipUuid: string,
  file: File,
  accessToken: string,
  idempotencyKey: string
): Promise<StudyEvidenceFileItem> {
  const form = new FormData()
  form.append('file', file)
  const response = await portalApi.apiUploadRelationshipEvidence(
    { org_uuid: orgUuid, relationship_uuid: relationshipUuid },
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Idempotency-Key': idempotencyKey,
      },
      body: form,
    },
    '', secureFetch,
  )
  return parseResponse(response, 'Unable to upload guardian-authority evidence.')
}

export async function fetchRelationshipEvidenceContent(
  orgUuid: string,
  relationshipUuid: string,
  evidenceUuid: string,
  accessToken: string
): Promise<{ blob: Blob; mediaType: string }> {
  const response = await portalApi.apiDownloadRelationshipEvidence(
    { org_uuid: orgUuid, relationship_uuid: relationshipUuid, evidence_uuid: evidenceUuid },
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    },
    '', secureFetch,
  )
  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const detail = payload && typeof payload.detail === 'string' ? payload.detail : 'Unable to open original evidence file.'
    throw new Error(detail)
  }
  const blob = await response.blob()
  return { blob, mediaType: response.headers.get('content-type') || blob.type || 'application/octet-stream' }
}

export async function listEligibilityEvidence(
  orgUuid: string,
  learnerUuid: string,
  accessToken: string
): Promise<StudyEvidenceFileItem[]> {
  const response = await portalApi.apiListEligibilityEvidence(
    { org_uuid: orgUuid, learner_uuid: learnerUuid },
    { ...RequestBodyWithAuthHeader('GET', null, null, accessToken), cache: 'no-store' },
    '', secureFetch,
  )
  return parseResponse(response, 'Unable to load current learner eligibility evidence.')
}

export async function uploadEligibilityEvidence(
  orgUuid: string,
  learnerUuid: string,
  file: File,
  accessToken: string,
  idempotencyKey: string
): Promise<StudyEvidenceFileItem> {
  const form = new FormData()
  form.append('file', file)
  const response = await portalApi.apiUploadEligibilityEvidence(
    { org_uuid: orgUuid, learner_uuid: learnerUuid },
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Idempotency-Key': idempotencyKey,
      },
      body: form,
    },
    '', secureFetch,
  )
  return parseResponse(response, 'Unable to upload private learner eligibility evidence.')
}

export async function fetchEligibilityEvidenceContent(
  orgUuid: string,
  learnerUuid: string,
  evidenceUuid: string,
  accessToken: string
): Promise<{ blob: Blob; mediaType: string }> {
  const response = await portalApi.apiDownloadEligibilityEvidence(
    { org_uuid: orgUuid, learner_uuid: learnerUuid, evidence_uuid: evidenceUuid },
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    },
    '', secureFetch,
  )
  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const detail = payload && typeof payload.detail === 'string' ? payload.detail : 'Unable to open the original eligibility evidence file.'
    throw new Error(detail)
  }
  const blob = await response.blob()
  return { blob, mediaType: response.headers.get('content-type') || blob.type || 'application/octet-stream' }
}

export type StudyEligibilityDecisionItem = Api.StudyEligibilityDecisionRead

export type StudyLearnerProfileItem = Api.StudyLearnerProfileRead

export async function createLearnerProfile(
  orgUuid: string,
  accessToken: string,
  idempotencyKey: string,
  command: Api.StudyLearnerProfileCreate
): Promise<StudyLearnerProfileItem> {
  const options = RequestBodyWithAuthHeader('POST', command, null, accessToken)
  const headers = new Headers(options.headers)
  headers.set('Idempotency-Key', idempotencyKey)
  options.headers = headers
  const response = await portalApi.apiCreateLearnerProfile({ org_uuid: orgUuid }, options, '', secureFetch)
  return parseResponse(response, 'Unable to create a pending learner profile.')
}

export async function getLearnerProfile(
  orgUuid: string,
  learnerUuid: string,
  accessToken: string
): Promise<StudyLearnerProfileItem> {
  const response = await portalApi.apiGetLearnerProfile(
    { org_uuid: orgUuid, learner_uuid: learnerUuid },
    { ...RequestBodyWithAuthHeader('GET', null, null, accessToken), cache: 'no-store' },
    '', secureFetch,
  )
  return parseResponse(response, 'Unable to load this learner profile.')
}

export async function recordLearnerEligibilityDecision(
  orgUuid: string,
  learnerUuid: string,
  accessToken: string,
  idempotencyKey: string,
  command: Api.StudyEligibilityDecisionCreate
): Promise<StudyEligibilityDecisionItem> {
  const options = RequestBodyWithAuthHeader('POST', command, null, accessToken)
  const headers = new Headers(options.headers)
  headers.set('Idempotency-Key', idempotencyKey)
  options.headers = headers
  const response = await portalApi.apiRecordEligibilityDecision(
    { org_uuid: orgUuid, learner_uuid: learnerUuid },
    options,
    '', secureFetch,
  )
  return parseResponse(response, 'Unable to record this learner eligibility decision.')
}

export async function activateLearnerProfile(
  orgUuid: string,
  learnerUuid: string,
  accessToken: string,
  idempotencyKey: string,
  command: Api.StudyLearnerActivationCreate
): Promise<StudyLearnerProfileItem> {
  const options = RequestBodyWithAuthHeader('POST', command, null, accessToken)
  const headers = new Headers(options.headers)
  headers.set('Idempotency-Key', idempotencyKey)
  options.headers = headers
  const response = await portalApi.apiActivateLearnerProfile(
    { org_uuid: orgUuid, learner_uuid: learnerUuid },
    options,
    '', secureFetch,
  )
  return parseResponse(response, 'Unable to activate this learner profile.')
}

export async function decideRelationship(
  orgUuid: string,
  learnerUuid: string,
  relationshipUuid: string,
  accessToken: string,
  idempotencyKey: string,
  decision: StudyRelationshipDecisionCreate
): Promise<StudyRelationshipRead> {
  const options = RequestBodyWithAuthHeader('POST', decision, null, accessToken)
  const headers = new Headers(options.headers)
  headers.set('Idempotency-Key', idempotencyKey)
  options.headers = headers
  const response = await portalApi.apiDecideRelationshipRequest(
    { org_uuid: orgUuid, learner_uuid: learnerUuid, relationship_uuid: relationshipUuid },
    options,
    '', secureFetch,
  )
  return parseResponse(response, 'Unable to record this family authority decision.')
}

export type RelationshipRestrictionAction = Api.StudyRelationshipRestrictionAction

export async function restrictRelationshipAuthority(
  orgUuid: string,
  learnerUuid: string,
  relationshipUuid: string,
  accessToken: string,
  idempotencyKey: string,
  command: Api.StudyRelationshipRestrictionCreate
): Promise<StudyRelationshipRead> {
  const options = RequestBodyWithAuthHeader('POST', command, null, accessToken)
  const headers = new Headers(options.headers)
  headers.set('Idempotency-Key', idempotencyKey)
  options.headers = headers
  const response = await portalApi.apiRestrictRelationshipAuthority(
    { org_uuid: orgUuid, learner_uuid: learnerUuid, relationship_uuid: relationshipUuid },
    options,
    '', secureFetch,
  )
  return parseResponse(response, 'Unable to record the relationship restriction.')
}
