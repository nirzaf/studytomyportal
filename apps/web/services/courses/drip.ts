import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import {
  RequestBodyWithAuthHeader,
  getResponseMetadata,
} from '@services/utils/ts/requests'
import type { DripRule, DripSettings } from '@/lib/drip'

export type DripSchedule = Omit<Api.DripScheduleRead, 'settings' | 'chapters'> & {
  settings: DripSettings
  chapters: (Omit<Api.ChapterDripRead, 'rule'> & { rule: DripRule })[]
}

export type DripScheduleUpdate = Api.DripScheduleUpdate & { settings: DripSettings; chapters: Api.ChapterDripRuleUpdate[] }

export async function getDripSchedule(course_uuid: string, access_token: string) {
  const result = await portalApi.apiGetCourseDripSchedule(
    { course_uuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  return getResponseMetadata(result)
}

export async function updateDripSchedule(
  course_uuid: string,
  data: DripScheduleUpdate,
  access_token: string
) {
  const result = await portalApi.apiUpdateCourseDripSchedule(
    { course_uuid },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
  )
  return getResponseMetadata(result)
}
