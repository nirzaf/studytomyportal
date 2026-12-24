import type * as Api from '@services/api-sdk/types.gen'
import * as portalApi from '@services/api-sdk/operations.gen'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

type PublicSafeguardingContact = Api.PublicSafeguardingContact

type SafeguardingReceipt = Pick<Api.SafeguardingReportStatus, 'case_uuid'>

export async function getPublicSafeguardingContact(orgUuid: string): Promise<PublicSafeguardingContact | null> {
  const response = await portalApi.publicContact(
    { org_uuid: orgUuid },
    {
      cache: 'no-store', redirect: 'error',
    },
    '', secureFetch,
  )
  return response.ok ? response.json() : null
}

export async function isSafeguardingReportingAvailable(orgUuid: string): Promise<boolean> {
  const response = await portalApi.reportingAvailability(
    { org_uuid: orgUuid },
    {
      cache: 'no-store', redirect: 'error',
    },
    '', secureFetch,
  )
  if (!response.ok) return false
  const readiness: { available: boolean } = await response.json()
  return readiness.available === true
}

export async function submitSafeguardingReport(
  orgUuid: string, token: string, requestId: string, narrative: string, signal: AbortSignal,
): Promise<SafeguardingReceipt> {
  const response = await portalApi.submitSafeguardingReport(
    { org_uuid: orgUuid },
    {
      ...RequestBodyWithAuthHeader('POST', { request_id: requestId, narrative }, null, token),
      redirect: 'error',
      signal,
    },
    '', secureFetch,
  )
  if (!response.ok) throw new Error('The report receipt is unavailable.')
  return response.json()
}

export async function getSafeguardingReportStatus(
  orgUuid: string, token: string, reference: string, signal: AbortSignal,
): Promise<string | null> {
  const response = await portalApi.ownReportStatus(
    { org_uuid: orgUuid, case_uuid: reference },
    {
      ...RequestBodyWithAuthHeader('GET', null, null, token),
      redirect: 'error',
      signal,
    },
    '', secureFetch,
  )
  if (response.status === 404) return null
  if (!response.ok) throw new Error('The report status is unavailable.')
  const receipt: Api.SafeguardingReportStatus = await response.json()
  return receipt.status
}

export type SafeguardingTriageItem = Api.SafeguardingTriageItem

export async function listSafeguardingTriage(
  orgUuid: string, token: string, after: string | null, signal: AbortSignal,
): Promise<SafeguardingTriageItem[] | null> {
  const response = await portalApi.safeguardingTriage(
    { org_uuid: orgUuid },
    {
      ...RequestBodyWithAuthHeader('GET', null, null, token),
      redirect: 'error',
      signal,
    },
    after ? `?after=${encodeURIComponent(after)}` : '', secureFetch,
  )
  if (response.status === 404) return null
  if (!response.ok) throw new Error('Triage is unavailable.')
  return response.json()
}

export async function submitSafeguardingTriage(
  orgUuid: string, token: string, item: SafeguardingTriageItem,
  verificationReference: string, subjects: string[], signal: AbortSignal,
): Promise<SafeguardingTriageItem & { status: string }> {
  const response = await portalApi.submitTriage(
    { org_uuid: orgUuid, case_uuid: item.case_uuid },
    {
      ...RequestBodyWithAuthHeader('POST', {
        expected_version: item.version,
        verification_reference: verificationReference,
        subject_user_uuids: subjects,
      }, null, token),
      redirect: 'error',
      signal,
    },
    '', secureFetch,
  )
  if (!response.ok) throw new Error('Triage could not be recorded.')
  return response.json()
}
