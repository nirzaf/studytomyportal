import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import {
  RequestBodyWithAuthHeader,
  getResponseMetadata,
  apiFetch,
} from '@services/utils/ts/requests'

// Types
export type CustomDomain = Required<Api.CustomDomainRead> & { status: 'pending' | 'verified' | 'active' | 'failed' }

export type CustomDomainCreate = Api.CustomDomainCreate

export type CustomDomainVerificationInfo = Api.CustomDomainVerificationInfo

export interface CustomDomainSSLStatus {
  has_ssl: boolean
  status: 'active' | 'provisioning' | 'invalid' | 'pending_verification' | 'unknown'
  message: string
  expires?: string
  issuer?: string
}

export type CustomDomainResolveResponse = Api.CustomDomainResolveResponse

/**
 * List all custom domains for an organization
 */
export async function listCustomDomains(
  orgId: number,
  accessToken: string
): Promise<CustomDomain[]> {
  const url = portalApi.apiListCustomDomains.url({ org_id: orgId })
  return apiFetch(url, accessToken)
}

/**
 * Get a specific custom domain by UUID
 */
export async function getCustomDomain(
  orgId: number,
  domainUuid: string,
  accessToken: string
): Promise<CustomDomain> {
  const url = portalApi.apiGetCustomDomain.url({ org_id: orgId, domain_uuid: domainUuid })
  return apiFetch(url, accessToken)
}

/**
 * Add a new custom domain
 */
export async function addCustomDomain(
  orgId: number,
  data: CustomDomainCreate,
  accessToken: string
) {
  const result = await portalApi.apiAddCustomDomain(
    { org_id: orgId },
    RequestBodyWithAuthHeader('POST', data, null, accessToken),
  )
  const res = await getResponseMetadata(result)
  return res
}

/**
 * Get verification info for a custom domain
 */
export async function getVerificationInfo(
  orgId: number,
  domainUuid: string,
  accessToken: string
): Promise<CustomDomainVerificationInfo> {
  const url = portalApi.apiGetDomainVerificationInfo.url({ org_id: orgId, domain_uuid: domainUuid })
  return apiFetch(url, accessToken)
}

/**
 * Verify a custom domain's DNS configuration
 */
export async function verifyCustomDomain(
  orgId: number,
  domainUuid: string,
  accessToken: string
) {
  const result = await portalApi.apiVerifyCustomDomain(
    { org_id: orgId, domain_uuid: domainUuid },
    RequestBodyWithAuthHeader('POST', null, null, accessToken),
  )
  const res = await getResponseMetadata(result)
  return res
}

/**
 * Delete a custom domain
 */
export async function deleteCustomDomain(
  orgId: number,
  domainUuid: string,
  accessToken: string
) {
  const result = await portalApi.apiDeleteCustomDomain(
    { org_id: orgId, domain_uuid: domainUuid },
    RequestBodyWithAuthHeader('DELETE', null, null, accessToken),
  )
  const res = await getResponseMetadata(result)
  return res
}

/**
 * Check SSL certificate status for a custom domain
 */
export async function checkSSLStatus(
  orgId: number,
  domainUuid: string,
  accessToken: string
): Promise<CustomDomainSSLStatus> {
  const url = portalApi.apiCheckDomainSslStatus.url({ org_id: orgId, domain_uuid: domainUuid })
  return apiFetch(url, accessToken)
}

/**
 * Resolve a custom domain to an organization (public endpoint)
 */
export async function resolveCustomDomain(
  domain: string
): Promise<CustomDomainResolveResponse | null> {
  try {

    const response = await portalApi.apiResolveDomain({ domain }, {})
    if (!response.ok) {
      return null
    }
    return response.json()
  } catch {
    return null
  }
}
