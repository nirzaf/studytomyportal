import * as portalApi from '@services/api-sdk/operations.gen'
import {
  RequestBodyWithAuthHeader,
  getResponseMetadata,
} from '@services/utils/ts/requests'

export async function createCourseUpdate(body: any, access_token: string) {
  const result: any = await portalApi.apiCreateCourseUpdate(
    { course_uuid: body.course_uuid },
    RequestBodyWithAuthHeader('POST', body, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function deleteCourseUpdate(
  course_uuid: string,
  update_uuid: number,
  access_token: string
) {
  const result: any = await portalApi.apiDeleteCourseUpdate(
    { course_uuid, courseupdate_uuid: String(update_uuid) },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}
