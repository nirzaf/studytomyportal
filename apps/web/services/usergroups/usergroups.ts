import * as portalApi from '@services/api-sdk/operations.gen'
import {
  RequestBodyWithAuthHeader,
  getResponseMetadata,
} from '@services/utils/ts/requests'

export async function getUserGroups(org_id: any, access_token: string) {
  const result: any = await portalApi.apiGetUsergroups(
    { org_id },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
    `?org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function createUserGroup(body: any, access_token: string) {
  const result: any = await portalApi.apiCreateUsergroup(
    {},
    RequestBodyWithAuthHeader('POST', body, null, access_token),
    `?org_id=${body.org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function linkUserToUserGroup(
  usergroup_id: any,
  user_id: any,
  org_id: any,
  access_token: string
) {
  const result: any = await portalApi.apiAddUsersToUsergroup(
    { usergroup_id },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
    `?user_ids=${user_id}&org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function linkUsersToUserGroup(
  usergroup_id: any,
  user_ids: number[],
  org_id: any,
  access_token: string
) {
  const userIdsParam = user_ids.join(',')
  const result: any = await portalApi.apiAddUsersToUsergroup(
    { usergroup_id },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
    `?user_ids=${userIdsParam}&org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function unLinkUserToUserGroup(
  usergroup_id: any,
  user_id: any,
  org_id: any,
  access_token: string
) {
  const result: any = await portalApi.apiDeleteUsersFromUsergroup(
    { usergroup_id },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
    `?user_ids=${user_id}&org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function unlinkUsersFromUserGroup(
  usergroup_id: any,
  user_ids: number[],
  org_id: any,
  access_token: string
) {
  const userIdsParam = user_ids.join(',')
  const result: any = await portalApi.apiDeleteUsersFromUsergroup(
    { usergroup_id },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
    `?user_ids=${userIdsParam}&org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function updateUserGroup(
  usergroup_id: number,
  org_id: any,
  access_token: string,
  data: any
) {
  const result: any = await portalApi.apiUpdateUsergroup(
    { usergroup_id },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
    `?org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function deleteUserGroup(
  usergroup_id: number,
  org_id: any,
  access_token: string
) {
  const result: any = await portalApi.apiDeleteUsergroup(
    { usergroup_id },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
    `?org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function getUserGroupResources(
  usergroup_id: any,
  org_id: any,
  access_token: string
) {
  const result: any = await portalApi.apiGetResourcesLinkedToUsergroup(
    { usergroup_id },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
    `?org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function linkResourcesToUserGroup(
  usergroup_id: any,
  resource_uuids: any,
  org_id: any,
  access_token: string
) {
  const result: any = await portalApi.apiAddResourcesToUsergroup(
    { usergroup_id },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
    `?resource_uuids=${resource_uuids}&org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function unLinkResourcesToUserGroup(
  usergroup_id: any,
  resource_uuids: any,
  org_id: any,
  access_token: string
) {
  const result: any = await portalApi.apiDeleteResourcesFromUsergroup(
    { usergroup_id },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
    `?resource_uuids=${resource_uuids}&org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}
