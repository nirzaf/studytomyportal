import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import {
  RequestBodyFormWithAuthHeader,
  RequestBodyWithAuthHeader,
  errorHandling,
  getResponseMetadata,
} from '@services/utils/ts/requests'

/*
 Learning paths: an ordered set of courses that awards its own certificate.
 Reads are fetched with TanStack Query (hooks/queries/usePaths.ts).
*/

export type PathLevel = '' | 'beginner' | 'intermediate' | 'advanced'

export interface PathCertificateConfig {
  certification_name?: string
  certification_description?: string
  certification_type?: string
  certificate_pattern?: string
  certificate_instructor?: string
}

export interface PathCourseCard {
  id?: number
  course_uuid: string
  org_id?: number
  name?: string
  description?: string
  thumbnail_image?: string
  thumbnail_type?: string
  thumbnail_video?: string
  public?: boolean
  published?: boolean
  update_date?: string
  restricted?: boolean
}

export type PathCourseItem = Omit<Required<Api.PathCourseRead>, 'course'> & { course: PathCourseCard }

export type PathProgress = Required<Api.PathProgress>

export type Path = Omit<Required<Api.PathRead>, 'courses' | 'certificate_config' | 'progress'> & {
  level: PathLevel
  description: string
  about: string
  thumbnail_image: string
  certificate_config: PathCertificateConfig
  courses: PathCourseItem[]
  progress: PathProgress | null
}

export type PathLearner = Omit<Required<Api.PathLearnerRead>, 'user'> & { user: Required<Api.UserReadAuthor> & { email: string; avatar_image: string } }

export interface PathCertificateRecord {
  certificate: { certificate_uuid: string; created_at: string }
  path: {
    path_uuid: string
    name: string
    description: string
    thumbnail_image: string
    level: PathLevel
    certificate_config: PathCertificateConfig
    courses: { course_uuid: string; name: string; required: boolean }[]
  }
  user: { user_uuid: string; username: string; first_name: string; last_name: string }
  org: { org_uuid: string; name: string; slug: string }
}

export function removePathPrefix(pathUuid: string) {
  return pathUuid.replace(/^path_/, '')
}

export async function getOrgPaths(orgId: number, accessToken?: string, next: any = null): Promise<Path[]> {
  const res = await portalApi.apiListOrgPaths(
    { org_id: orgId },
    RequestBodyWithAuthHeader('GET', null, next, accessToken),
    `?org_id=${orgId}`,
  )
  return errorHandling(res)
}

export async function getPath(pathUuid: string, accessToken?: string, next: any = null): Promise<Path> {
  const res = await portalApi.apiGetPath(
    { path_uuid: pathUuid },
    RequestBodyWithAuthHeader('GET', null, next, accessToken),
  )
  return errorHandling(res)
}

export async function getMyPaths(orgId: number, accessToken: string): Promise<Path[]> {
  const res = await portalApi.apiGetMyPaths(
    { org_id: orgId },
    RequestBodyWithAuthHeader('GET', null, null, accessToken),
    `?org_id=${orgId}`,
  )
  return errorHandling(res)
}

export async function getPathsForCourse(courseUuid: string, accessToken?: string): Promise<Path[]> {
  const res = await portalApi.apiGetPathsForCourse(
    { course_uuid: courseUuid },
    RequestBodyWithAuthHeader('GET', null, null, accessToken),
  )
  return errorHandling(res)
}

/** Resolves to `getResponseMetadata` so callers can route plan-limit 403s. */
export async function createPath(
  orgId: number,
  body: { name: string; description?: string; public?: boolean },
  accessToken: string
) {
  const res = await portalApi.apiCreatePath(
    {},
    RequestBodyWithAuthHeader('POST', { org_id: orgId, ...body }, null, accessToken),
    `?org_id=${orgId}`,
  )
  return getResponseMetadata(res)
}

export async function updatePath(
  pathUuid: string,
  body: Partial<Omit<Path, 'courses' | 'progress'>>,
  accessToken: string
): Promise<Path> {
  const res = await portalApi.apiUpdatePath(
    { path_uuid: pathUuid },
    RequestBodyWithAuthHeader('PUT', body, null, accessToken),
  )
  return errorHandling(res)
}

export async function setPathCourses(
  pathUuid: string,
  courses: { course_uuid: string; required: boolean }[],
  accessToken: string
): Promise<Path> {
  const res = await portalApi.apiSetPathCourses(
    { path_uuid: pathUuid },
    RequestBodyWithAuthHeader('PUT', { courses }, null, accessToken),
  )
  return errorHandling(res)
}

export async function updatePathThumbnail(pathUuid: string, file: File, accessToken: string) {
  const formData = new FormData()
  formData.append('thumbnail', file)
  const res = await portalApi.apiUploadPathThumbnail(
    { path_uuid: pathUuid },
    RequestBodyFormWithAuthHeader('PUT', formData, null, accessToken),
  )
  return errorHandling(res)
}

export async function deletePath(pathUuid: string, accessToken: string) {
  const res = await portalApi.apiDeletePath(
    { path_uuid: pathUuid },
    RequestBodyWithAuthHeader('DELETE', null, null, accessToken),
  )
  return errorHandling(res)
}

export async function enrollInPath(pathUuid: string, accessToken: string): Promise<Path> {
  const res = await portalApi.apiEnrollInPath(
    { path_uuid: pathUuid },
    RequestBodyWithAuthHeader('POST', null, null, accessToken),
  )
  return errorHandling(res)
}

export async function leavePath(pathUuid: string, accessToken: string) {
  const res = await portalApi.apiLeavePath(
    { path_uuid: pathUuid },
    RequestBodyWithAuthHeader('DELETE', null, null, accessToken),
  )
  return errorHandling(res)
}

export async function getPathLearners(pathUuid: string, accessToken: string): Promise<PathLearner[]> {
  const res = await portalApi.apiGetPathLearners(
    { path_uuid: pathUuid },
    RequestBodyWithAuthHeader('GET', null, null, accessToken),
  )
  return errorHandling(res)
}

export async function revokePathCertificate(pathUuid: string, certificateUuid: string, accessToken: string) {
  const res = await portalApi.apiRevokePathCertificate(
    { path_uuid: pathUuid, certificate_uuid: certificateUuid },
    RequestBodyWithAuthHeader('DELETE', null, null, accessToken),
  )
  return errorHandling(res)
}

export async function reinstatePathCertificate(pathUuid: string, certificateUuid: string, accessToken: string) {
  const res = await portalApi.apiReinstatePathCertificate(
    { path_uuid: pathUuid, certificate_uuid: certificateUuid },
    RequestBodyWithAuthHeader('POST', null, null, accessToken),
  )
  return errorHandling(res)
}

export async function getPathCertificate(certificateUuid: string): Promise<PathCertificateRecord> {
  const res = await portalApi.apiGetPathCertificate(
    { certificate_uuid: certificateUuid },
    RequestBodyWithAuthHeader('GET', null, null),
  )
  return errorHandling(res)
}

export async function getMyPathCertificates(accessToken: string): Promise<PathCertificateRecord[]> {
  const res = await portalApi.apiGetMyPathCertificates(
    {},
    RequestBodyWithAuthHeader('GET', null, null, accessToken),
  )
  return errorHandling(res)
}
