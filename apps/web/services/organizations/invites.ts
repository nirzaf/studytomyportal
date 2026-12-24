import * as portalApi from '@services/api-sdk/operations.gen'
import {
  RequestBodyWithAuthHeader,
  getResponseMetadata,
} from '@services/utils/ts/requests'

export async function createInviteCode(org_id: any, access_token: any, usergroup_id?: number) {
  const result = await portalApi.apiCreateInviteCode(
    { org_id },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
    usergroup_id ? `?usergroup_id=${usergroup_id}` : '',
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function deleteInviteCode(
  org_id: any,
  org_invite_code_uuid: string,
  access_token: any
) {
  const result = await portalApi.apiDeleteInviteCode(
    { org_id, org_invite_code_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function changeSignupMechanism(
  org_id: any,
  signup_mechanism: string,
  access_token: any
) {
  const result = await portalApi.apiGetOrgSignupMechanism(
    { org_id },
    RequestBodyWithAuthHeader('PUT', null, null, access_token),
    `?signup_mechanism=${signup_mechanism}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function validateInviteCode(
  org_id: any,
  invite_code: string,
  access_token: any
) {
  const result = await portalApi.apiGetInviteCode(
    { org_id, invite_code },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function inviteBatchUsers(
  org_id: any,
  emails: string,
  invite_code_uuid: string | undefined,
  access_token: any
) {
  const params = new URLSearchParams({ emails })
  if (invite_code_uuid) {
    params.append('invite_code_uuid', invite_code_uuid)
  }
  const result = await portalApi.apiInviteBatchUsers(
    { org_id },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
    `?${params.toString()}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function removeInvitedUser(
  org_id: any,
  email: string,
  access_token: any
) {
  const result = await portalApi.apiDeleteOrgUsersInvites(
    { org_id, email },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}
