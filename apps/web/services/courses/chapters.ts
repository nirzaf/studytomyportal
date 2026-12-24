import * as portalApi from '@services/api-sdk/operations.gen'
import { OrderPayload } from '@components/Dashboard/Pages/Course/EditCourseStructure/EditCourseStructure'
import { getAPIUrl } from '@services/config/config'
import {
  RequestBodyWithAuthHeader,
  errorHandling,
} from '@services/utils/ts/requests'

/*
 This file includes only POST, PUT, DELETE requests
 GET requests are called from the frontend using SWR (https://swr.vercel.app/)
*/

//TODO : depreciate this function
export async function getCourseChaptersMetadata(
  course_uuid: any,
  next: any,
  access_token: any
) {
  const result = await fetch(
    `${getAPIUrl()}chapters/meta/course_${course_uuid}`,
    RequestBodyWithAuthHeader('GET', null, next, access_token)
  )
  const res = await errorHandling(result)
  return res
}

export async function updateChaptersMetadata(
  course_uuid: any,
  data: any,
  access_token: any
) {
  const result: any = await portalApi.apiUpdateChapterMeta(
    { course_uuid: `course_${course_uuid}` },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function updateChapter(
  coursechapter_id: any,
  data: any,
  access_token: any
) {
  const result: any = await portalApi.apiUpdateCoursechapter(
    { chapter_id: coursechapter_id },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function updateCourseOrderStructure(
  course_uuid: any,
  data: OrderPayload,
  access_token: any
) {
  const result: any = await portalApi.apiUpdateChapterMeta(
    { course_uuid },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function createChapter(data: any, access_token: any) {
  const result: any = await portalApi.apiCreateCoursechapter(
    {},
    RequestBodyWithAuthHeader('POST', data, null, access_token),
  )
  const res = await errorHandling(result)

  return res
}

export async function deleteChapter(coursechapter_id: any, access_token: any) {
  const result: any = await portalApi.apiDeleteCoursechapter(
    { chapter_id: coursechapter_id },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  try {
    return await errorHandling(result)
  } catch (error) {
    // A second editor may have removed this chapter while this view was open.
    if (error instanceof Error && 'status' in error && error.status === 404 &&
        error.message === 'Chapter does not exist') return
    throw error
  }
}

export async function getChapterUserGroups(
  chapter_uuid: string,
  access_token: string
) {
  const result: any = await portalApi.apiListChapterUsergroups(
    { chapter_uuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  return errorHandling(result)
}

export async function addUserGroupToChapter(
  chapter_uuid: string,
  usergroup_uuid: string,
  access_token: string
) {
  const result: any = await portalApi.apiAddChapterUsergroup(
    { chapter_uuid, usergroup_uuid },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
  )
  return errorHandling(result)
}

export async function removeUserGroupFromChapter(
  chapter_uuid: string,
  usergroup_uuid: string,
  access_token: string
) {
  const result: any = await portalApi.apiRemoveChapterUsergroup(
    { chapter_uuid, usergroup_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  return errorHandling(result)
}
