import {
  apiClaimGuestPractice,
  apiGetMyPracticeHistory,
  apiGetMyPracticeSummary,
} from '@services/api-sdk/operations.gen'
import { getAPIUrl } from '@services/config/config'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'
import type {
  GuestClaimRequest,
  GuestClaimResponse,
  PracticeHistoryResponse,
  StudentMasterySummary,
} from '@studytomy/learning-types/telemetry'

export async function fetchMyPracticeSummary(
  accessToken?: string,
  signal?: AbortSignal,
): Promise<StudentMasterySummary | null> {
  const init = RequestBodyWithAuthHeader('GET', null, null, accessToken)
  const response = await apiGetMyPracticeSummary(
    {},
    { ...init, cache: 'no-store', signal },
    getAPIUrl(),
    secureFetch,
  )
  if (!response.ok) return null
  return (await response.json()) as StudentMasterySummary
}

export async function fetchMyPracticeHistory(
  params: { gameId?: string; objectiveId?: string; limit?: number; offset?: number } = {},
  accessToken?: string,
  signal?: AbortSignal,
): Promise<PracticeHistoryResponse | null> {
  const query = new URLSearchParams()
  if (params.gameId) query.set('gameId', params.gameId)
  if (params.objectiveId) query.set('objectiveId', params.objectiveId)
  if (params.limit !== undefined) query.set('limit', String(params.limit))
  if (params.offset !== undefined) query.set('offset', String(params.offset))
  const suffix = query.toString() ? `?${query.toString()}` : ''
  const init = RequestBodyWithAuthHeader('GET', null, null, accessToken)
  const response = await apiGetMyPracticeHistory(
    {},
    { ...init, cache: 'no-store', signal },
    getAPIUrl(),
    (url, options) => secureFetch(`${url}${suffix}`, options),
  )
  if (!response.ok) return null
  return (await response.json()) as PracticeHistoryResponse
}

export async function claimGuestPracticeSession(
  payload: GuestClaimRequest,
  accessToken?: string,
): Promise<GuestClaimResponse | null> {
  const init = RequestBodyWithAuthHeader('POST', payload, null, accessToken)
  const response = await apiClaimGuestPractice(
    {},
    { ...init, cache: 'no-store' },
    getAPIUrl(),
    secureFetch,
  )
  if (!response.ok) return null
  return (await response.json()) as GuestClaimResponse
}
