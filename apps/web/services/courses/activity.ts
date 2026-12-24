import * as portalApi from '@services/api-sdk/operations.gen'
import { RequestBodyWithAuthHeader, errorHandling, detailMessage } from '@services/utils/ts/requests'

/*
 This file includes only POST, PUT, DELETE requests
 GET requests are called from the frontend using SWR (https://swr.vercel.app/)
*/

export async function startCourse(course_uuid: string, org_slug: string,access_token:any) {
  const result: any = await portalApi.apiAddCourseToTrail(
    { course_uuid },
    RequestBodyWithAuthHeader('POST', null, null,access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function removeCourse(course_uuid: string, org_slug: string,access_token:any) {
  const result: any = await portalApi.apiRemoveCourseToTrail(
    { course_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null,access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function markActivityAsComplete(
  org_slug: string,
  course_uuid: string,
  activity_uuid: string,access_token:any
) {
  const result: any = await portalApi.apiAddActivityToTrail(
    { activity_uuid },
    RequestBodyWithAuthHeader('POST', null, null,access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function unmarkActivityAsComplete(
  org_slug: string,
  course_uuid: string,
  activity_uuid: string,
  access_token: any
) {
  const result: any = await portalApi.apiRemoveActivityFromTrail(
    { activity_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function updateActivityContent(
  activity_uuid: string,
  content: any,
  access_token: string
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const result = await portalApi.apiUpdateActivity(
      { activity_uuid },
      RequestBodyWithAuthHeader('PUT', { content }, null, access_token),
    )

    if (!result.ok) {
      const errorData = await result.json().catch(() => ({}))
      return {
        success: false,
        error: detailMessage(errorData.detail, `HTTP error ${result.status}`),
      }
    }

    const data = await result.json()
    return { success: true, data }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    }
  }
}
