import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import {
  RequestBodyWithAuthHeader,
  RequestBodyFormWithAuthHeader,
  errorHandling,
  getResponseMetadata,
} from '@services/utils/ts/requests'

export interface CommunityModerationSettings {
  block_links?: boolean
  min_post_length?: number
  max_post_length?: number
  max_comment_length?: number
  slow_mode_seconds?: number
  max_posts_per_day?: number
  min_account_age_days?: number
  require_email_verified?: boolean
  disable_reactions?: boolean
  auto_lock_days?: number
  allow_rich_content?: boolean
}

export type Community = Omit<Required<Api.CommunityRead>, 'moderation_settings'> & {
  moderation_settings: CommunityModerationSettings | null
}

export type CommunityCreate = Api.CommunityCreateRequest

export type CommunityUpdate = Omit<Api.CommunityUpdate, 'moderation_settings'> & { moderation_settings?: CommunityModerationSettings }

export interface CommunityRights {
  community_uuid: string
  user_id: number
  is_anonymous: boolean
  permissions: {
    read: boolean
    create: boolean
    update: boolean
    delete: boolean
    create_discussion: boolean
  }
  ownership: {
    is_admin: boolean
    is_maintainer_role: boolean
  }
  access: {
    via_public: boolean
    via_usergroups: number[]
    has_usergroup_restriction: boolean
  }
}

export async function getCommunities(
  org_id: number,
  page: number = 1,
  limit: number = 10,
  next: any,
  access_token?: string
) {
  const result: any = await portalApi.apiGetCommunitiesByOrg(
    { org_id, page, limit },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function getCommunity(
  community_uuid: string,
  next: any,
  access_token?: string
) {
  const result: any = await portalApi.apiGetCommunity(
    { community_uuid },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function getCommunityByCourse(
  course_uuid: string,
  next: any,
  access_token?: string
) {
  const result: any = await portalApi.apiGetCommunityByCourse(
    { course_uuid },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function createCommunity(
  org_id: number,
  data: CommunityCreate,
  access_token: string
) {
  const result: any = await portalApi.apiCreateCommunity(
    {},
    RequestBodyWithAuthHeader('POST', data, null, access_token),
    `?org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function updateCommunity(
  community_uuid: string,
  data: CommunityUpdate,
  access_token: string
) {
  const result: any = await portalApi.apiUpdateCommunity(
    { community_uuid },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function deleteCommunity(
  community_uuid: string,
  access_token: string
) {
  const result: any = await portalApi.apiDeleteCommunity(
    { community_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function linkCommunityToCourse(
  community_uuid: string,
  course_uuid: string,
  access_token: string
) {
  const result: any = await portalApi.apiLinkCommunityToCourse(
    { community_uuid, course_uuid },
    RequestBodyWithAuthHeader('PUT', null, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function unlinkCommunityFromCourse(
  community_uuid: string,
  access_token: string
) {
  const result: any = await portalApi.apiUnlinkCommunityFromCourse(
    { community_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function getCommunityRights(
  community_uuid: string,
  access_token?: string
): Promise<CommunityRights> {
  const result: any = await portalApi.apiGetCommunityRights(
    { community_uuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function updateCommunityThumbnail(
  community_uuid: string,
  formData: FormData,
  access_token: string
) {
  const result: any = await portalApi.apiUpdateCommunityThumbnail(
    { community_uuid },
    RequestBodyFormWithAuthHeader('PUT', formData, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}
