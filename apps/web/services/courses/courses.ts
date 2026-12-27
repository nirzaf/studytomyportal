import * as portalApi from '@services/api-sdk/operations.gen'
import {
  RequestBodyFormWithAuthHeader,
  RequestBodyWithAuthHeader,
  errorHandling,
  getResponseMetadata,
} from '@services/utils/ts/requests'

/*
 This file includes only POST, PUT, DELETE requests
 GET requests are called from the frontend using SWR (https://swr.vercel.app/)
*/

const COURSE_BATCH_SIZE = 100

export async function getOrgCourses(
  org_slug: string,
  next: any,
  access_token?: any,
  include_unpublished: boolean = false,
  page = 1,
  signal?: AbortSignal,
) {

  const result: any = await portalApi.apiGetCourseByOrgslug(
    { org_slug, page: String(page), limit: String(COURSE_BATCH_SIZE) },
    { ...RequestBodyWithAuthHeader('GET', null, next, access_token), signal },
    include_unpublished ? '?include_unpublished=true' : '',
  )
  const res = await errorHandling(result)
  return res
}

// Both learner grids filter or page the same visibility-scoped list. Only
// request a further API batch when the previous one reached the server cap.
export async function getCourseCatalog(orgSlug: string, accessToken?: string, signal?: AbortSignal) {
  const courses = await getOrgCourses(orgSlug, {}, accessToken, false, 1, signal)
  if (courses.length < COURSE_BATCH_SIZE) return courses

  const seen = new Set(courses.map((course: { course_uuid: string }) => course.course_uuid))
  for (let page = 2; ; page++) {
    const batch = await getOrgCourses(orgSlug, {}, accessToken, false, page, signal)
    const previousSize = seen.size
    for (const course of batch) {
      if (seen.has(course.course_uuid)) continue
      seen.add(course.course_uuid)
      courses.push(course)
    }
    if (batch.length < COURSE_BATCH_SIZE || seen.size === previousSize) return courses
  }
}

export async function searchOrgCourses(
  org_slug: string,
  query: string,
  page: number = 1,
  limit: number = 10,
  next: any,
  access_token?: any
) {
  const result: any = await portalApi.apiSearchCourses(
    { org_slug },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
    `?query=${encodeURIComponent(query)}&page=${page}&limit=${limit}`,
  )
  const res = await errorHandling(result)
  return res
}

export async function getCourseMetadata(
  course_uuid: string,
  next: any,
  access_token: string | null | undefined,
  options?: { slim?: boolean; withUnpublishedActivities?: boolean }
) {
  const searchParams = new URLSearchParams()
  if (options?.slim) searchParams.set('slim', 'true')
  if (options?.withUnpublishedActivities !== undefined) {
    searchParams.set('with_unpublished_activities', String(options.withUnpublishedActivities))
  }
  const qs = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const result = await portalApi.apiGetCourseMeta(
    { course_uuid: `course_${course_uuid}` },
    RequestBodyWithAuthHeader('GET', null, next, access_token || undefined),
    qs,
  )
  const res = await errorHandling(result)
  return res
}

export async function updateCourse(course_uuid: any, data: any, access_token:any) {
  const result: any = await portalApi.apiUpdateCourse(
    { course_uuid },
    RequestBodyWithAuthHeader('PUT', data, null,access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function getCourse(course_uuid: string, next: any, access_token:any) {
  const result: any = await portalApi.apiGetCourse(
    { course_uuid },
    RequestBodyWithAuthHeader('GET', null, next,access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function getCourseById(course_id: string, next: any, access_token:any) {
  const result: any = await portalApi.apiGetCourseById(
    { course_id },
    RequestBodyWithAuthHeader('GET', null, next,access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function updateCourseThumbnail(course_uuid: any, formData: FormData, access_token:any) {
  const result: any = await portalApi.apiCreateCourseThumbnail(
    { course_uuid },
    RequestBodyFormWithAuthHeader('PUT', formData, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function createNewCourse(
  org_id: string,
  course_body: any,
  thumbnail: any,
  access_token: any,
  creation_draft_uuid?: string | null
) {
  // Send file thumbnail as form data
  const formData = new FormData()
  formData.append('name', course_body.name || '')
  formData.append('description', course_body.description || '')
  formData.append('public', course_body.visibility)
  formData.append('learnings', course_body.learnings || '')
  formData.append('tags', course_body.tags || '')
  formData.append('about', course_body.description || '')

  if (thumbnail) {
    formData.append('thumbnail', thumbnail)
  }

  if (creation_draft_uuid) {
    formData.append('creation_draft_uuid', creation_draft_uuid)
  }

  const result = await portalApi.apiCreateCourse(
    {},
    RequestBodyFormWithAuthHeader('POST', formData, null, access_token),
    `?org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function deleteCourseFromBackend(course_uuid: any, access_token:any) {
  const result: any = await portalApi.apiDeleteCourse(
    { course_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null,access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function cloneCourse(course_uuid: string, access_token: string | null | undefined) {
  const result: any = await portalApi.apiCloneCourse(
    { course_uuid },
    RequestBodyWithAuthHeader('POST', null, null, access_token || undefined),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function getCourseContributors(course_uuid: string, access_token:string | null | undefined) {
  const result: any = await portalApi.apiGetCourseContributors(
    { course_uuid },
    RequestBodyWithAuthHeader('GET', null, null,access_token || undefined),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function editContributor(course_uuid: string, contributor_id: string, authorship: any, authorship_status: any, access_token:string | null | undefined) {
  const result: any = await portalApi.apiUpdateCourseContributor(
    { course_uuid, contributor_user_id: contributor_id },
    RequestBodyWithAuthHeader('PUT', null, null,access_token || undefined),
    `?authorship=${authorship}&authorship_status=${authorship_status}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function applyForContributor(course_uuid: string, data: any, access_token:string | null | undefined) {
  const result: any = await portalApi.apiApplyCourseContributor(
    { course_uuid },
    RequestBodyWithAuthHeader('POST', data, null,access_token || undefined),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function bulkAddContributors(course_uuid: string, data: any, access_token:string | null | undefined) {
  const result: any = await portalApi.apiAddBulkCourseContributors(
    { course_uuid },
    RequestBodyWithAuthHeader('POST', data, null,access_token || undefined),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function bulkRemoveContributors(course_uuid: string, data: any, access_token: string | null | undefined) {
  const result: any = await portalApi.apiRemoveBulkCourseContributors(
    { course_uuid },
    RequestBodyWithAuthHeader('PUT', data, null, access_token || undefined),
  )
  const res = await errorHandling(result)
  return res
}

export async function getCourseRights(course_uuid: string, access_token: string | null | undefined) {
  const result: any = await portalApi.apiGetCourseUserRights(
    { course_uuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token || undefined),
  )
  const res = await errorHandling(result)
  return res
}
