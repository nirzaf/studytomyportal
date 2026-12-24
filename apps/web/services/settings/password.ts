import * as portalApi from '@services/api-sdk/operations.gen'
import {
  RequestBodyWithAuthHeader,
  getResponseMetadata,
} from '@services/utils/ts/requests'

/*
 This file includes only POST, PUT, DELETE requests
 GET requests are called from the frontend using SWR (https://swr.vercel.app/)
*/

export async function updatePassword(
  user_id: string,
  data: any,
  access_token: any
) {
  const result: any = await portalApi.apiUpdateUserPassword(
    { user_id },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}
