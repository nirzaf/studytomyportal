import * as portalApi from '@services/api-sdk/operations.gen'
import {
  RequestBodyWithAuthHeader,
  errorHandling,
  getResponseMetadata,
} from '@services/utils/ts/requests'

/*
 This file includes certification-related API calls
 GET requests are called from the frontend using SWR (https://swr.vercel.app/)
*/

export async function getCourseCertifications(
  course_uuid: string,
  org_id: number,
  next: any,
  access_token: string
) {
  const result = await portalApi.apiGetCertificationsByCourse(
    { course_uuid },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
    `?org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function createCertification(
  course_id: number,
  config: any,
  org_id: number,
  access_token: string
) {
  const result = await portalApi.apiCreateCertification(
    {},
    RequestBodyWithAuthHeader('POST', { course_id, config }, null, access_token),
    `?org_id=${org_id}`,
  )
  const res = await errorHandling(result)
  return res
}

export async function updateCertification(
  certification_uuid: string,
  config: any,
  org_id: number,
  access_token: string
) {
  const result = await portalApi.apiUpdateCertification(
    { certification_uuid },
    RequestBodyWithAuthHeader('PUT', { config }, null, access_token),
    `?org_id=${org_id}`,
  )
  const res = await errorHandling(result)
  return res
}

export async function deleteCertification(
  certification_uuid: string,
  org_id: number,
  access_token: string
) {
  const result = await portalApi.apiDeleteCertification(
    { certification_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
    `?org_id=${org_id}`,
  )
  const res = await errorHandling(result)
  return res
}

export async function getUserCertificates(
  course_uuid: string,
  org_id: number,
  access_token: string
) {
  const result = await portalApi.apiGetUserCertificatesForCourse(
    { course_uuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
    `?org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function getCertificateByUuid(
  user_certification_uuid: string,
  org_id: number
) {
  const result = await portalApi.apiGetCertificateByUserCertificationUuid(
    { user_certification_uuid },
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    },
    `?org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function getAllUserCertificates(
  org_id: number,
  access_token: string
) {
  const result = await portalApi.apiGetAllUserCertificates(
    {},
    RequestBodyWithAuthHeader('GET', null, null, access_token),
    `?org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
} 