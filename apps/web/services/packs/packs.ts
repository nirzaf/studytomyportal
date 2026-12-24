import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'

export type OrgPackRead = Omit<Api.OrgPackRead, 'cancel_at_period_end'>

export type PackCatalogItem = Api.PackCatalogItem

export type OrgPacksResponse = Omit<Api.OrgPacksResponse, 'active_packs'> & { active_packs: OrgPackRead[] }

export type PackSummaryResponse = Api.PackSummaryResponse

export async function getOrgPacks(
  orgId: number | string,
  accessToken: string
): Promise<OrgPacksResponse> {
  const response = await portalApi.apiGetOrgPacks(
    { org_id: orgId },
    {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  },
  )

  if (!response.ok) {
    throw new Error('Failed to fetch organization packs')
  }

  return response.json()
}

export async function getPacksSummary(
  orgId: number | string,
  accessToken: string
): Promise<PackSummaryResponse> {
  const response = await portalApi.apiGetOrgPackSummary(
    { org_id: orgId },
    {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  },
  )

  if (!response.ok) {
    throw new Error('Failed to fetch pack summary')
  }

  return response.json()
}
