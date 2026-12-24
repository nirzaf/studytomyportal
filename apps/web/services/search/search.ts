import * as portalApi from '@services/api-sdk/operations.gen'
import { RequestBodyWithAuthHeader } from "@services/utils/ts/requests"
import { getResponseMetadata } from "@services/utils/ts/requests"

export async function searchOrgContent(
  org_slug: string,
  query: string,
  page: number = 1,
  limit: number = 10,
  next: any,
  access_token?: any,
) {

  const result: any = await portalApi.apiSearchAcrossOrg(
    { org_slug },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
    `?query=${encodeURIComponent(query)}&page=${page}&limit=${limit}`,
  )
  return getResponseMetadata(result)
}
