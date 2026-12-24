import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import {
  RequestBodyWithAuthHeader,
  errorHandling,
  getResponseMetadata,
} from '@services/utils/ts/requests'

// Discussion labels - must match backend
export const DISCUSSION_LABELS = [
  { id: 'general', name: 'General', color: '#6B7280', icon: 'MessageSquare' },
  { id: 'question', name: 'Q&A', color: '#EAB308', icon: 'HelpCircle' },
  { id: 'idea', name: 'Ideas', color: '#8B5CF6', icon: 'Lightbulb' },
  { id: 'announcement', name: 'Announcements', color: '#3B82F6', icon: 'Megaphone' },
  { id: 'showcase', name: 'Show and Tell', color: '#10B981', icon: 'Star' },
] as const

export type DiscussionLabelId = typeof DISCUSSION_LABELS[number]['id']

export type DiscussionLabel = Api.DiscussionLabelInfo

export type Discussion = Omit<Required<Api.DiscussionReadWithVoteStatus>, 'author' | 'has_voted'> & { label: string }

export type DiscussionAuthor = Required<Api.UserReadAuthor>

export interface DiscussionWithAuthor extends Discussion {
  author: DiscussionAuthor | null
  has_voted: boolean
}

export type DiscussionCreate = Api.DiscussionCreateRequest

export type DiscussionUpdate = Api.DiscussionUpdate

export type DiscussionSortBy = Api.DiscussionSortBy

export type DiscussionVote = Required<Api.DiscussionVoteRead>

export function getLabelInfo(labelId: string): DiscussionLabel {
  return DISCUSSION_LABELS.find(l => l.id === labelId) || DISCUSSION_LABELS[0]
}

export async function getDiscussionLabels(): Promise<DiscussionLabel[]> {
  const result: any = await portalApi.apiGetDiscussionLabels({}, RequestBodyWithAuthHeader('GET', null, null))
  const res = await errorHandling(result)
  return res
}

export async function getDiscussions(
  community_uuid: string,
  sort_by: DiscussionSortBy = 'recent',
  page: number = 1,
  limit: number = 10,
  next: any,
  access_token?: string,
  label?: string
): Promise<DiscussionWithAuthor[]> {
  let query = `?sort_by=${sort_by}&page=${page}&limit=${limit}`
  if (label) {
    query += `&label=${label}`
  }
  const result: any = await portalApi.apiGetDiscussionsByCommunity(
    { community_uuid },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
    query,
  )
  const res = await errorHandling(result)
  return res
}

export async function getDiscussion(
  discussion_uuid: string,
  next: any,
  access_token?: string
): Promise<DiscussionWithAuthor> {
  const result: any = await portalApi.apiGetDiscussion(
    { discussion_uuid },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function createDiscussion(
  community_uuid: string,
  data: DiscussionCreate,
  access_token: string
): Promise<DiscussionWithAuthor> {
  const result: any = await portalApi.apiCreateDiscussion(
    { community_uuid },
    RequestBodyWithAuthHeader('POST', data, null, access_token),
  )
  const res = await getResponseMetadata(result)
  if (!res.success) {
    const detail = res.data?.detail || res.data?.message || res.data
    let message: string
    if (typeof detail === 'string') {
      message = detail
    } else if (detail && typeof detail === 'object' && typeof detail.message === 'string') {
      message = detail.message
    } else {
      message = JSON.stringify(detail)
    }
    const error: any = new Error(message)
    error.status = res.status
    error.detail = detail
    throw error
  }
  return res.data
}

export async function updateDiscussion(
  discussion_uuid: string,
  data: DiscussionUpdate,
  access_token: string
): Promise<DiscussionWithAuthor> {
  const result: any = await portalApi.apiUpdateDiscussion(
    { discussion_uuid },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
  )
  const res = await getResponseMetadata(result)
  if (!res.success) {
    const detail = res.data?.detail || res.data?.message || res.data
    let message: string
    if (typeof detail === 'string') {
      message = detail
    } else if (detail && typeof detail === 'object' && typeof detail.message === 'string') {
      message = detail.message
    } else {
      message = JSON.stringify(detail)
    }
    const error: any = new Error(message)
    error.status = res.status
    error.detail = detail
    throw error
  }
  return res.data
}

export async function pinDiscussion(
  discussion_uuid: string,
  is_pinned: boolean,
  access_token: string
): Promise<DiscussionWithAuthor> {
  const result: any = await portalApi.apiPinDiscussion(
    { discussion_uuid },
    RequestBodyWithAuthHeader('PUT', { is_pinned }, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function lockDiscussion(
  discussion_uuid: string,
  is_locked: boolean,
  access_token: string
): Promise<DiscussionWithAuthor> {
  const result: any = await portalApi.apiLockDiscussion(
    { discussion_uuid },
    RequestBodyWithAuthHeader('PUT', { is_locked }, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function deleteDiscussion(
  discussion_uuid: string,
  access_token: string
) {
  const result: any = await portalApi.apiDeleteDiscussion(
    { discussion_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function upvoteDiscussion(
  discussion_uuid: string,
  access_token: string
): Promise<DiscussionVote> {
  const result: any = await portalApi.apiUpvoteDiscussion(
    { discussion_uuid },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res.data
}

export async function removeUpvote(
  discussion_uuid: string,
  access_token: string
) {
  const result: any = await portalApi.apiRemoveUpvote(
    { discussion_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function getUserVotesBatch(
  discussion_uuids: string[],
  access_token?: string
): Promise<Record<string, boolean>> {
  const result: any = await portalApi.apiGetUserVotesBatch(
    {},
    RequestBodyWithAuthHeader('POST', discussion_uuids, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

// ============================================================================
// Comments
// ============================================================================

export type DiscussionComment = Omit<Required<Api.DiscussionCommentReadWithVoteStatus>, 'author' | 'has_voted'>

export interface DiscussionCommentWithAuthor extends DiscussionComment {
  author: DiscussionAuthor | null
  has_voted: boolean
}

export interface CommentCreate {
  content: string
}

export async function getComments(
  discussion_uuid: string,
  page: number = 1,
  limit: number = 50,
  next: any,
  access_token?: string
): Promise<DiscussionCommentWithAuthor[]> {
  const result: any = await portalApi.apiGetCommentsByDiscussion(
    { discussion_uuid },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
    `?page=${page}&limit=${limit}`,
  )
  const res = await errorHandling(result)
  return res
}

export async function createComment(
  discussion_uuid: string,
  data: CommentCreate,
  access_token: string
): Promise<DiscussionCommentWithAuthor> {
  const result: any = await portalApi.apiCreateComment(
    { discussion_uuid },
    RequestBodyWithAuthHeader('POST', data, null, access_token),
  )
  const res = await getResponseMetadata(result)
  if (!res.success) {
    const detail = res.data?.detail || res.data?.message || res.data
    let message: string
    if (typeof detail === 'string') {
      message = detail
    } else if (detail && typeof detail === 'object' && typeof detail.message === 'string') {
      message = detail.message
    } else {
      message = JSON.stringify(detail)
    }
    const error: any = new Error(message)
    error.status = res.status
    error.detail = detail
    throw error
  }
  return res.data
}

export async function updateComment(
  comment_uuid: string,
  data: CommentCreate,
  access_token: string
): Promise<DiscussionCommentWithAuthor> {
  const result: any = await portalApi.apiUpdateComment(
    { comment_uuid },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function deleteComment(
  comment_uuid: string,
  access_token: string
) {
  const result: any = await portalApi.apiDeleteComment(
    { comment_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function getCommentCount(
  discussion_uuid: string,
  next: any,
  access_token?: string
): Promise<number> {
  const result: any = await portalApi.apiGetCommentCount(
    { discussion_uuid },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
  )
  const res = await errorHandling(result)
  return res.count
}

export type CommentVote = Required<Api.DiscussionCommentVoteRead>

export async function upvoteComment(
  comment_uuid: string,
  access_token: string
): Promise<CommentVote> {
  const result: any = await portalApi.apiUpvoteComment(
    { comment_uuid },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res.data
}

export async function removeCommentUpvote(
  comment_uuid: string,
  access_token: string
) {
  const result: any = await portalApi.apiRemoveCommentUpvote(
    { comment_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

// ============================================================================
// Reactions
// ============================================================================

export type ReactionUser = Required<Api.DiscussionReactionSummary['users'][number]>

export type ReactionSummary = Omit<Api.DiscussionReactionSummary, 'users'> & { users: ReactionUser[] }

export async function getReactions(
  discussion_uuid: string,
  access_token?: string
): Promise<ReactionSummary[]> {
  const result: any = await portalApi.apiGetReactions(
    { discussion_uuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function toggleReaction(
  discussion_uuid: string,
  emoji: string,
  access_token: string
): Promise<{ action: 'added' | 'removed'; emoji: string }> {
  const result: any = await portalApi.apiToggleReaction(
    { discussion_uuid },
    RequestBodyWithAuthHeader('POST', { emoji }, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}
