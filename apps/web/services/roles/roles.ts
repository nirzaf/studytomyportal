import type * as Api from '@services/api-sdk/types.gen'
import * as portalApi from '@services/api-sdk/operations.gen'
import { RequestBodyWithAuthHeader, getResponseMetadata } from '@services/utils/ts/requests'

/*
  Roles service matching available endpoints:
  - GET    roles/org/{org_id}
  - POST   roles/org/{org_id}
  - GET    roles/{role_id}
  - PUT    roles/{role_id}
  - DELETE roles/{role_id}

  Note: GET requests are usually fetched with SWR directly from components.
*/

export type CreateOrUpdateRoleBody = Api.RoleCreate & { rights: NonNullable<Api.RoleCreate['rights']> }

export async function createRole(body: CreateOrUpdateRoleBody, access_token: string) {
  const { org_id, ...payload } = body
  if (!org_id) throw new Error('createRole requires org_id in body')
  const result = await portalApi.apiCreateRole(
    { org_id },
    RequestBodyWithAuthHeader('POST', payload, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function getRole(role_id: number | string, access_token?: string) {
  const result = await portalApi.apiGetRole(
    { role_id },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function updateRole(
  role_id: number | string,
  body: CreateOrUpdateRoleBody,
  access_token: string
) {
  const result = await portalApi.apiUpdateRole(
    { role_id },
    RequestBodyWithAuthHeader('PUT', body, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function deleteRole(
  role_id: number | string,
  _org_id: number | string | undefined,
  access_token: string
) {
  const result = await portalApi.apiDeleteRole(
    { role_id },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

