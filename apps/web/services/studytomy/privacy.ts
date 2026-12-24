import type * as Api from '@services/api-sdk/types.gen'
import * as portalApi from '@services/api-sdk/operations.gen'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'
import type {
  StudyConsentChoice,
  StudyConsentEventRead,
  StudyConsentNoticeRead,
  StudyConsentPurpose,
  StudyPrivacyStatus,
} from '@/types/studytomy'

export class StudyConsentRequestError extends Error {
  readonly status: number

  constructor(status: number) {
    super('Unable to save this privacy choice.')
    this.name = 'StudyConsentRequestError'
    this.status = status
  }
}

export type RecordRequestReceipt = Api.RecordRequestReceipt
export type RecordRequestStatus = Api.RecordRequestStatus
export type RecordRequestOutcome = Api.RecordRequestDecisionCommand['outcome']
export type RecordRequestDecisionOptions = Partial<Record<RecordRequestOutcome, string[]>>
export type CompletionExportPreview = Api.CompletionPreview
export type EvidenceRetentionManifest = Api.EvidenceDryRun

export type EvidenceRemovalApproval = Api.EvidenceRemovalApprovalReceipt
export type EvidenceHoldReceipt = Api.CaseEvidenceHoldReceipt
export type EvidenceRemovalReceipt = Api.EvidenceRemovalReceipt

export async function checkRecordRequest(orgUuid: string, token: string, signal: AbortSignal): Promise<boolean> {
  const response = await portalApi.apiCheckMyRecordRequest(
    { org_uuid: orgUuid },
    {
      ...RequestBodyWithAuthHeader('GET', null, null, token), signal, cache: 'no-store',
    },
  )
  return response.status === 204
}

export async function submitRecordRequest(orgUuid: string, token: string, reference: string): Promise<RecordRequestReceipt> {
  const response = await portalApi.apiSubmitMyRecordRequest(
    { org_uuid: orgUuid, request_reference: reference },
    {
      ...RequestBodyWithAuthHeader('PUT', null, null, token), cache: 'no-store',
    },
  )
  if (!response.ok) throw new Error('Record request unavailable.')
  return response.json()
}

export async function getRecordRequestStatus(orgUuid: string, token: string, reference: string): Promise<RecordRequestStatus> {
  const response = await portalApi.apiReadMyRecordRequestStatus(
    { org_uuid: orgUuid, request_reference: reference },
    {
      ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store',
    },
  )
  if (!response.ok) throw new Error('Record request status unavailable.')
  return response.json()
}

export async function listAssignedRecordRequests(
  orgUuid: string, token: string, signal: AbortSignal,
): Promise<RecordRequestReceipt[] | null> {
  const response = await portalApi.apiListPendingRecordRequests(
    { org_uuid: orgUuid },
    {
      ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', signal,
    },
    '?limit=50', secureFetch,
  )
  if ([401, 403, 404, 409].includes(response.status)) return null
  if (!response.ok) throw new Error('Unable to load assigned requests.')
  return response.json()
}

export async function getRecordDecisionOptions(
  orgUuid: string, token: string, reference: string, signal: AbortSignal,
): Promise<RecordRequestDecisionOptions> {
  const response = await portalApi.apiGetRecordRequestDecisionOptions(
    { org_uuid: orgUuid, request_reference: reference },
    {
      ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', signal,
    },
    '', secureFetch,
  )
  if (!response.ok) throw new Error('Decision options unavailable.')
  return response.json()
}

export async function recordRequestDecision(
  orgUuid: string, token: string, reference: string,
  command: Api.RecordRequestDecisionCommand,
): Promise<void> {
  const response = await portalApi.apiDecideRecordRequest(
    { org_uuid: orgUuid, request_reference: reference },
    {
      ...RequestBodyWithAuthHeader('PUT', command, null, token), cache: 'no-store',
    },
    '', secureFetch,
  )
  if (!response.ok) throw new Error('The decision could not be confirmed.')
}

export async function uploadRecordRequestEvidence(
  orgUuid: string, token: string, reference: string, file: File, key: string, signal: AbortSignal,
): Promise<Api.RecordRequestEvidenceReceipt> {
  const body = new FormData()
  body.set('file', file)
  const response = await portalApi.apiUploadRecordRequestEvidence(
    { org_uuid: orgUuid, request_reference: reference },
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Idempotency-Key': key },
      cache: 'no-store', signal, body,
    },
    '', secureFetch,
  )
  if (!response.ok) throw new Error('Evidence upload unavailable.')
  return response.json()
}

export async function previewEvidenceRetention(
  orgUuid: string, token: string, caseReference: string, cutoff: string, signal: AbortSignal,
): Promise<EvidenceRetentionManifest> {
  const query = new URLSearchParams({ as_of: cutoff })
  const response = await portalApi.apiDryRunCaseEvidenceRetention(
    { org_uuid: orgUuid, request_reference: caseReference },
    {
      ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', signal,
    },
    `?${query}`, secureFetch,
  )
  if (!response.ok) throw new Error('Retention review unavailable.')
  return response.json()
}

export async function approveEvidenceRetention(
  orgUuid: string, token: string, manifest: EvidenceRetentionManifest, reference: string, reason: string, signal: AbortSignal,
): Promise<EvidenceRemovalApproval> {
  const response = await portalApi.apiApproveCaseEvidenceRemoval(
    { org_uuid: orgUuid, request_reference: manifest.request_reference, approval_reference: reference },
    {
      ...RequestBodyWithAuthHeader('PUT', {
        as_of: manifest.as_of, snapshot_sha256: manifest.snapshot_sha256, reason_code: reason,
      }, null, token), cache: 'no-store', signal,
    },
    '', secureFetch,
  )
  if (!response.ok) throw new Error('Removal approval unavailable.')
  return response.json()
}

export async function placeRecordEvidenceHold(
  orgUuid: string, token: string, requestReference: string, holdReference: string,
  command: Api.CaseEvidenceHoldCommand, signal: AbortSignal,
): Promise<EvidenceHoldReceipt> {
  const response = await portalApi.apiPlaceCaseEvidenceHold(
    { org_uuid: orgUuid, request_reference: requestReference, hold_reference: holdReference },
    {
      ...RequestBodyWithAuthHeader('PUT', command, null, token), cache: 'no-store', signal,
    },
    '', secureFetch,
  )
  if (!response.ok) throw new Error('The evidence hold is unavailable under current policy.')
  return response.json()
}

export async function releaseRecordEvidenceHold(
  orgUuid: string, token: string, requestReference: string, holdReference: string,
  reasonCode: string, signal: AbortSignal,
): Promise<Api.CaseEvidenceHoldReleaseReceipt> {
  const response = await portalApi.apiReleaseCaseEvidenceHold(
    { org_uuid: orgUuid, request_reference: requestReference, hold_reference: holdReference },
    {
      ...RequestBodyWithAuthHeader('PUT', { reason_code: reasonCode }, null, token), cache: 'no-store', signal,
    },
    '', secureFetch,
  )
  if (!response.ok) throw new Error('The evidence hold could not be released under current policy.')
  return response.json()
}

export async function removeApprovedRecordEvidence(
  orgUuid: string, token: string, requestReference: string, approvalReference: string,
  evidenceReference: string, signal: AbortSignal,
): Promise<EvidenceRemovalReceipt> {
  const response = await portalApi.apiRemoveApprovedCaseEvidence(
    { org_uuid: orgUuid, request_reference: requestReference, approval_reference: approvalReference, evidence_reference: evidenceReference },
    { ...RequestBodyWithAuthHeader('PUT', null, null, token), cache: 'no-store', signal },
    '', secureFetch,
  )
  if (!response.ok) throw new Error('Approved evidence removal could not be confirmed for this storage or policy.')
  return response.json()
}

export async function replayApprovedRecordEvidenceRemoval(
  orgUuid: string, token: string, requestReference: string, approvalReference: string,
  evidenceReference: string, replayReference: string, signal: AbortSignal,
): Promise<EvidenceRemovalReceipt> {
  const response = await portalApi.apiReplayCaseEvidenceRemoval(
    { org_uuid: orgUuid, request_reference: requestReference, approval_reference: approvalReference, evidence_reference: evidenceReference, replay_reference: replayReference },
    { ...RequestBodyWithAuthHeader('PUT', null, null, token), cache: 'no-store', signal },
    '', secureFetch,
  )
  if (!response.ok) throw new Error('Removal replay is unavailable under current policy or storage configuration.')
  return response.json()
}

export async function previewRecordCompletionExport(
  orgUuid: string, token: string, reference: string, signal: AbortSignal,
): Promise<CompletionExportPreview> {
  const response = await portalApi.apiPreviewCompletionExport(
    { org_uuid: orgUuid, request_reference: reference },
    {
      ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', signal,
    },
    '', secureFetch,
  )
  if (!response.ok) throw new Error('Completion export preview unavailable.')
  return response.json()
}

export async function releaseRecordCompletionExport(
  orgUuid: string, token: string, reference: string, digest: string, signal: AbortSignal,
): Promise<Api.CompletionReleaseReceipt> {
  const response = await portalApi.apiReleaseCompletionExport(
    { org_uuid: orgUuid, request_reference: reference },
    {
      ...RequestBodyWithAuthHeader('PUT', { snapshot_sha256: digest }, null, token), cache: 'no-store', signal,
    },
    '', secureFetch,
  )
  if (!response.ok) throw new Error('Completion export release unavailable.')
  return response.json()
}

export async function downloadRecordCompletionExport(
  orgUuid: string, token: string, reference: string, signal: AbortSignal,
): Promise<Blob> {
  const response = await portalApi.apiDownloadCompletionExport(
    { org_uuid: orgUuid, request_reference: reference },
    {
      ...RequestBodyWithAuthHeader('POST', null, null, token), cache: 'no-store', signal,
    },
    '', secureFetch,
  )
  if (!response.ok) throw new Error('Completion export unavailable.')
  return response.blob()
}

export async function getMyPrivacyStatus(accessToken: string): Promise<StudyPrivacyStatus> {
  const response = await portalApi.apiGetMyPrivacyStatus({}, RequestBodyWithAuthHeader('GET', null, null, accessToken))
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error('Unable to load privacy settings.')
  }
  return body as StudyPrivacyStatus
}

export async function getMyConsentEventsForSelf(
  accessToken: string,
  orgUuid: string
): Promise<StudyConsentEventRead[]> {
  const response = await portalApi.apiListMyConsentEventsForSelf(
    { org_uuid: orgUuid },
    RequestBodyWithAuthHeader('GET', null, null, accessToken),
    '?limit=100',
  )
  const body = await response.json().catch(() => null)

  // A protected account may belong to another organization in the workspace.
  // Treat the absent local profile as an empty local history, not an account leak.
  if (response.status === 404) return []
  if (!response.ok || !Array.isArray(body)) {
    throw new Error('Unable to load consent history.')
  }
  return body as StudyConsentEventRead[]
}

export async function getMyConsentNoticeForSelf(
  accessToken: string,
  orgUuid: string,
  purpose: StudyConsentPurpose
): Promise<StudyConsentNoticeRead | null> {
  const response = await portalApi.apiGetMyConsentNotice(
    { org_uuid: orgUuid, purpose },
    RequestBodyWithAuthHeader('GET', null, null, accessToken),
  )
  const body = await response.json().catch(() => null)

  // Policy, notice, learner and authority gates stay server-owned. An absent
  // approved notice means the UI must not offer a choice for this purpose.
  if ([403, 404, 409].includes(response.status)) return null
  if (!response.ok || !body || typeof body !== 'object') {
    throw new Error('Unable to load current consent notices.')
  }
  return body as StudyConsentNoticeRead
}

function withIdempotencyKey(options: RequestInit, idempotencyKey: string): RequestInit {
  const headers = new Headers(options.headers)
  headers.set('Idempotency-Key', idempotencyKey)
  return { ...options, headers }
}

export async function recordMyConsentChoiceForSelf(
  accessToken: string,
  orgUuid: string,
  choice: Api.StudyConsentEventCreate & { choice: Exclude<StudyConsentChoice, 'withdraw'> },
  idempotencyKey: string
): Promise<StudyConsentEventRead> {
  const response = await portalApi.apiRecordMyConsentChoiceForSelf(
    { org_uuid: orgUuid },
    withIdempotencyKey(
      RequestBodyWithAuthHeader('POST', choice, null, accessToken),
      idempotencyKey
    ),
  )
  if (!response.ok) throw new StudyConsentRequestError(response.status)
  return (await response.json()) as StudyConsentEventRead
}

export async function withdrawMyConsentChoiceForSelf(
  accessToken: string,
  orgUuid: string,
  eventUuid: string,
  idempotencyKey: string
): Promise<StudyConsentEventRead> {
  const response = await portalApi.apiWithdrawMyConsentChoiceForSelf(
    { org_uuid: orgUuid, event_uuid: eventUuid },
    withIdempotencyKey(
      RequestBodyWithAuthHeader('POST', {}, null, accessToken),
      idempotencyKey
    ),
  )
  if (!response.ok) throw new StudyConsentRequestError(response.status)
  return (await response.json()) as StudyConsentEventRead
}

export type GuardianRelationshipSummary = Pick<Api.StudyRelationshipRead,
  'relationship_uuid' | 'learner_uuid' | 'status' | 'approved_scopes' | 'valid_from' | 'valid_to' | 'authority_version'
>

export async function listMyGuardianRelationships(
  accessToken: string,
  orgUuid: string
): Promise<GuardianRelationshipSummary[]> {
  const response = await portalApi.apiListMyRelationshipRequests(
    { org_uuid: orgUuid },
    RequestBodyWithAuthHeader('GET', null, null, accessToken),
  )
  if ([401, 403, 404, 409].includes(response.status)) return []
  const body = await response.json().catch(() => null)
  if (!response.ok || !Array.isArray(body)) {
    throw new Error('Unable to load guardian relationships.')
  }
  return body as GuardianRelationshipSummary[]
}

export async function getGuardianConsentNotice(
  accessToken: string,
  orgUuid: string,
  learnerUuid: string,
  purpose: StudyConsentPurpose
): Promise<StudyConsentNoticeRead | null> {
  const response = await portalApi.apiGetGuardianConsentNotice(
    { org_uuid: orgUuid, learner_uuid: learnerUuid, purpose },
    RequestBodyWithAuthHeader('GET', null, null, accessToken),
  )
  const body = await response.json().catch(() => null)
  if ([403, 404, 409].includes(response.status)) return null
  if (!response.ok || !body || typeof body !== 'object') {
    throw new Error('Unable to load dependent consent notices.')
  }
  return body as StudyConsentNoticeRead
}

export async function getGuardianConsentEvents(
  accessToken: string,
  orgUuid: string,
  learnerUuid: string
): Promise<StudyConsentEventRead[]> {
  const response = await portalApi.apiListGuardianConsentEvents(
    { org_uuid: orgUuid, learner_uuid: learnerUuid },
    RequestBodyWithAuthHeader('GET', null, null, accessToken),
    '?limit=100',
  )
  if ([403, 404].includes(response.status)) return []
  const body = await response.json().catch(() => null)
  if (!response.ok || !Array.isArray(body)) {
    throw new Error('Unable to load dependent consent history.')
  }
  return body as StudyConsentEventRead[]
}

export async function recordGuardianConsentChoice(
  accessToken: string,
  orgUuid: string,
  learnerUuid: string,
  choice: Api.StudyConsentEventCreate & { choice: Exclude<StudyConsentChoice, 'withdraw'> },
  idempotencyKey: string
): Promise<StudyConsentEventRead> {
  const response = await portalApi.apiRecordGuardianConsentChoice(
    { org_uuid: orgUuid, learner_uuid: learnerUuid },
    withIdempotencyKey(
      RequestBodyWithAuthHeader('POST', choice, null, accessToken),
      idempotencyKey
    ),
  )
  if (!response.ok) throw new StudyConsentRequestError(response.status)
  return (await response.json()) as StudyConsentEventRead
}

export async function withdrawGuardianConsentChoice(
  accessToken: string,
  orgUuid: string,
  learnerUuid: string,
  eventUuid: string,
  idempotencyKey: string
): Promise<StudyConsentEventRead> {
  const response = await portalApi.apiWithdrawGuardianConsentChoice(
    { org_uuid: orgUuid, learner_uuid: learnerUuid, event_uuid: eventUuid },
    withIdempotencyKey(
      RequestBodyWithAuthHeader('POST', {}, null, accessToken),
      idempotencyKey
    ),
  )
  if (!response.ok) throw new StudyConsentRequestError(response.status)
  return (await response.json()) as StudyConsentEventRead
}
