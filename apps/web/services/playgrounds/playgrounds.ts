import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import type { PlaygroundLearnerAdaptation } from '@services/playgrounds/generator'
import {
  RequestBodyWithAuthHeader,
  errorHandling,
  secureFetch,
} from '@services/utils/ts/requests'

export type PlaygroundAccessType = Api.PlaygroundAccessType

export type Playground = Omit<Api.PlaygroundRead, 'learner_adaptation'> & Required<Pick<Api.PlaygroundRead, 'access_type' | 'published'>> & {
  learner_adaptation?: PlaygroundLearnerAdaptation | null
}

export type PlaygroundCreate = Api.PlaygroundCreate & { learner_adaptation?: PlaygroundLearnerAdaptation }

export type PlaygroundUpdate = Api.PlaygroundUpdate & { learner_adaptation?: PlaygroundLearnerAdaptation }

export async function createPlayground(
  orgId: number,
  data: PlaygroundCreate,
  access_token: string
): Promise<Playground> {
  const result = await portalApi.apiCreatePlayground(
    {},
    RequestBodyWithAuthHeader('POST', data, null, access_token),
    `?org_id=${orgId}`,
  )
  return errorHandling(result)
}

export async function getPlayground(
  playgroundUuid: string,
  access_token?: string
): Promise<Playground> {
  const result = await portalApi.apiGetPlayground(
    { playground_uuid: playgroundUuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  return errorHandling(result)
}

export async function getOrgPlaygrounds(
  orgId: number,
  access_token?: string
): Promise<Playground[]> {
  const result = await portalApi.apiListOrgPlaygrounds(
    { org_id: orgId },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  return errorHandling(result)
}

export async function updatePlayground(
  playgroundUuid: string,
  data: PlaygroundUpdate,
  access_token: string
): Promise<Playground> {
  const result = await portalApi.apiUpdatePlayground(
    { playground_uuid: playgroundUuid },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
  )
  return errorHandling(result)
}

export async function deletePlayground(
  playgroundUuid: string,
  access_token: string
): Promise<void> {
  const result = await portalApi.apiDeletePlayground(
    { playground_uuid: playgroundUuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  return errorHandling(result)
}

export async function duplicatePlayground(
  playgroundUuid: string,
  access_token: string
): Promise<Playground> {
  const result = await portalApi.apiDuplicatePlayground(
    { playground_uuid: playgroundUuid },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
  )
  return errorHandling(result)
}

export async function updatePlaygroundThumbnail(
  playgroundUuid: string,
  file: File,
  access_token: string
): Promise<Playground> {
  const formData = new FormData()
  formData.append('thumbnail', file)
  const result = await portalApi.apiUpdatePlaygroundThumbnail(
    { playground_uuid: playgroundUuid },
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
      body: formData,
    },
  )
  return errorHandling(result)
}

export async function addUserGroupToPlayground(
  playgroundUuid: string,
  usergroupUuid: string,
  access_token: string
): Promise<void> {
  const result = await portalApi.apiAddUsergroupToPlayground(
    { playground_uuid: playgroundUuid, usergroup_uuid: usergroupUuid },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
  )
  return errorHandling(result)
}

export async function removeUserGroupFromPlayground(
  playgroundUuid: string,
  usergroupUuid: string,
  access_token: string
): Promise<void> {
  const result = await portalApi.apiRemoveUsergroupFromPlayground(
    { playground_uuid: playgroundUuid, usergroup_uuid: usergroupUuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  return errorHandling(result)
}

// ── Reactions ────────────────────────────────────────────────────────────────

export type PlaygroundReactionUser = Required<Api.PlaygroundReactionSummary['users'][number]>

export type PlaygroundReactionSummary = Omit<Api.PlaygroundReactionSummary, 'users'> & { users: PlaygroundReactionUser[] }

export async function getPlaygroundReactions(
  playgroundUuid: string,
  access_token?: string
): Promise<PlaygroundReactionSummary[]> {
  const result = await portalApi.apiGetPlaygroundReactions(
    { playground_uuid: playgroundUuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  return errorHandling(result)
}

export async function togglePlaygroundReaction(
  playgroundUuid: string,
  emoji: string,
  access_token: string
): Promise<{ action: 'added' | 'removed'; emoji: string }> {
  const result = await portalApi.apiTogglePlaygroundReaction(
    { playground_uuid: playgroundUuid },
    RequestBodyWithAuthHeader('POST', { emoji }, null, access_token),
  )
  return errorHandling(result)
}

// ── Studytomy independent content review ────────────────────────────────────

export type PlaygroundReviewStatus = Required<Api.PlaygroundReviewStatusRead>

export type PlaygroundReviewDecisionRequest = Api.PlaygroundReviewCommand

export type PlaygroundReviewReceipt = Api.PlaygroundReviewReceipt

export class PlaygroundReviewError extends Error {
  readonly status: number
  readonly code?: string

  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = 'PlaygroundReviewError'
    this.status = status
    this.code = code
  }
}

export async function getPlaygroundReviewStatus(
  orgUuid: string,
  playgroundUuid: string,
  accessToken: string
): Promise<PlaygroundReviewStatus> {
  const response = await portalApi.apiGetPlaygroundReviewStatus(
    { org_uuid: orgUuid, playground_uuid: playgroundUuid },
    { ...RequestBodyWithAuthHeader('GET', null, null, accessToken), cache: 'no-store' }, '', secureFetch,
  )
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const detail = body?.detail
    throw new PlaygroundReviewError(
      response.status,
      typeof detail === 'string'
        ? detail
        : detail?.message || 'Content review status is unavailable.',
      typeof detail === 'object' ? detail?.code : undefined
    )
  }
  return response.json()
}

export async function submitPlaygroundReviewDecision(
  orgUuid: string,
  playgroundUuid: string,
  command: PlaygroundReviewDecisionRequest,
  accessToken: string,
  idempotencyKey: string
): Promise<PlaygroundReviewReceipt> {
  const options = RequestBodyWithAuthHeader('POST', command, null, accessToken)
  const headers = new Headers(options.headers)
  headers.set('Idempotency-Key', idempotencyKey)
  options.headers = headers
  const response = await portalApi.apiRecordPlaygroundReview(
    { org_uuid: orgUuid, playground_uuid: playgroundUuid }, options, '', secureFetch,
  )
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const detail = body?.detail
    throw new PlaygroundReviewError(
      response.status,
      typeof detail === 'string'
        ? detail
        : detail?.message || 'Unable to record this content review decision.',
      typeof detail === 'object' ? detail?.code : undefined
    )
  }
  return response.json()
}
