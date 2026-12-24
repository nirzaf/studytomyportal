import type * as Api from '@services/api-sdk/types.gen'
import * as portalApi from '@services/api-sdk/operations.gen'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'
import type {
  StudyCourseReadiness,
  StudyFinancialDelegationRead,
  StudyOfferDraftRead,
  StudyOfferKind,
  StudyOwnerAssignmentRead,
  StudyPolicyVersionRead,
  StudyPolicyWorkspace,
  StudyStaffScopeCreate,
  StudyStaffScopeRead,
} from '@/types/studytomy'

async function governanceRequest<T>(
  accessToken: string,
  url: string,
  method = 'GET',
  body?: unknown,
  idempotent = false,
  signal?: AbortSignal,
): Promise<T> {
  const headers = new Headers({ Authorization: `Bearer ${accessToken}` })
  if (body !== undefined) headers.set('Content-Type', 'application/json')
  if (idempotent) headers.set('Idempotency-Key', crypto.randomUUID())
  const response = await secureFetch(
    url,
    {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
      credentials: 'include',
      signal,
    },
  )
  if (!response.ok) {
    const result = await response.json().catch(() => null)
    const detail = result?.detail
    throw new Error(typeof detail === 'string' ? detail : detail?.message || 'The governance request was denied.')
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export async function getCourseOfferReadiness(
  orgUuid: string,
  courseUuid: string,
  accessToken: string,
  offerKind: StudyOfferKind = 'course'
): Promise<StudyCourseReadiness> {
  const query = new URLSearchParams({ offer_kind: offerKind })
  const response = await portalApi.apiCourseOfferReadiness(
    { org_uuid: orgUuid, course_uuid: courseUuid },
    RequestBodyWithAuthHeader('GET', null, null, accessToken),
    `?${query}`,
  )
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    const detail = body?.detail
    throw new Error(typeof detail === 'string' ? detail : detail?.message || 'Unable to load course readiness.')
  }
  return body as StudyCourseReadiness
}

export const getPolicyWorkspace = (org: string, token: string, signal?: AbortSignal) =>
  governanceRequest<StudyPolicyWorkspace>(token, portalApi.apiPolicyWorkspace.url({ org_uuid: org }), 'GET', undefined, false, signal)

export const proposeStudyPolicy = (
  org: string,
  token: string,
  proposal: Api.StudyPolicyProposal,
) => governanceRequest<StudyPolicyVersionRead>(token, portalApi.apiProposePolicy.url({ org_uuid: org }), 'POST', proposal, true)

export const approveStudyPolicy = (
  org: string,
  token: string,
  policyUuid: string,
  approval: Api.StudyPolicyApprovalRequest,
) => governanceRequest<StudyPolicyVersionRead>(
  token, portalApi.apiApprovePolicy.url({ org_uuid: org, policy_uuid: policyUuid }), 'POST', approval, true,
)

export const listServiceOwners = (org: string, token: string) =>
  governanceRequest<StudyOwnerAssignmentRead[]>(token, portalApi.apiListServiceOwners.url({ org_uuid: org }, '?limit=100'))

export const createServiceOwner = (
  org: string,
  token: string,
  assignment: Api.StudyOwnerAssignmentCreate,
) => governanceRequest<StudyOwnerAssignmentRead>(token, portalApi.apiCreateServiceOwner.url({ org_uuid: org }), 'POST', assignment, true)

export const listServiceOwnerScopes = (org: string, token: string, ownerUuid: string) =>
  governanceRequest<StudyStaffScopeRead[]>(
    token, portalApi.apiListStaffScopes.url({ org_uuid: org, owner_uuid: ownerUuid }, '?limit=200'),
  )

export const grantServiceOwnerScope = (
  org: string,
  token: string,
  ownerUuid: string,
  scope: StudyStaffScopeCreate,
) => governanceRequest<StudyStaffScopeRead>(
  token, portalApi.apiCreateStaffScope.url({ org_uuid: org, owner_uuid: ownerUuid }), 'POST', scope, true,
)

export type CollectionAssignmentPage = Api.CollectionAssignmentPage

export function listCollectionAssignmentCandidates(
  org: string, token: string, course: string, owner: string, after?: string, signal?: AbortSignal,
) {
  const query = new URLSearchParams({ owner_uuid: owner, ...(after ? { after } : {}) })
  return governanceRequest<CollectionAssignmentPage>(
    token, portalApi.apiCollectionAssignmentCandidates.url({ org_uuid: org, course_uuid: course }, `?${query}`),
    'GET', undefined, false, signal,
  )
}

export const revokeServiceOwnerScope = (
  org: string,
  token: string,
  scopeRecordUuid: string,
  evidence_reference: string,
) => governanceRequest<void>(
  token, portalApi.apiRevokeStaffScope.url({ org_uuid: org, scope_record_uuid: scopeRecordUuid }), 'POST', { evidence_reference }, true,
)

export const setFinancialDelegation = (
  org: string,
  token: string,
  ownerUuid: string,
  delegation: Api.StudyFinancialDelegationCreate,
) => governanceRequest<StudyFinancialDelegationRead>(
  token, portalApi.apiSetFinancialDelegation.url({ org_uuid: org, owner_uuid: ownerUuid }), 'PUT', delegation, true,
)

export const createStudyOfferDraft = (
  org: string,
  token: string,
  draft: { offer_uuid: string; offer_kind: StudyOfferKind; terms: Record<string, unknown> },
) => governanceRequest<StudyOfferDraftRead>(token, portalApi.apiCreateOfferDraft.url({ org_uuid: org }), 'POST', draft, true)

export const getStudyOfferDraft = (org: string, token: string, offerUuid: string) =>
  governanceRequest<StudyOfferDraftRead>(token, portalApi.apiGetOfferDraft.url({ org_uuid: org, offer_uuid: offerUuid }))

export const reviseStudyOfferDraft = (
  org: string,
  token: string,
  offerUuid: string,
  expectedVersion: number,
  terms: Record<string, unknown>,
) => governanceRequest<StudyOfferDraftRead>(
  token, portalApi.apiReviseOfferDraft.url({ org_uuid: org, offer_uuid: offerUuid }),
  'PUT',
  { expected_version: expectedVersion, terms },
  true,
)
