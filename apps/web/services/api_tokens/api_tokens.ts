import * as portalApi from '@services/api-sdk/operations.gen'
import { getAPIUrl } from '@services/config/config'
import type * as Api from '@services/api-sdk/types.gen'
import {
  RequestBodyWithAuthHeader,
  getResponseMetadata,
  apiFetch,
} from '@services/utils/ts/requests'

// Types - API Token access is restricted to specific resources
export interface APITokenRights {
  courses: {
    action_create: boolean
    action_read: boolean
    action_read_own: boolean
    action_update: boolean
    action_update_own: boolean
    action_delete: boolean
    action_delete_own: boolean
  }
  activities: {
    action_create: boolean
    action_read: boolean
    action_update: boolean
    action_delete: boolean
  }
  // Headless assignments: create/read/update/delete covers authoring, tasks,
  // reading submissions & grades, and manual grading (grading = action_update).
  assignments: {
    action_create: boolean
    action_read: boolean
    action_update: boolean
    action_delete: boolean
  }
  coursechapters: {
    action_create: boolean
    action_read: boolean
    action_update: boolean
    action_delete: boolean
  }
  folders: {
    action_create: boolean
    action_read: boolean
    action_update: boolean
    action_delete: boolean
  }
  media: {
    action_create: boolean
    action_read: boolean
    action_update: boolean
    action_delete: boolean
  }
  certifications: {
    action_create: boolean
    action_read: boolean
    action_update: boolean
    action_delete: boolean
  }
  usergroups: {
    action_create: boolean
    action_read: boolean
    action_update: boolean
    action_delete: boolean
  }
  payments: {
    action_create: boolean
    action_read: boolean
    action_update: boolean
    action_delete: boolean
  }
  search: {
    action_read: boolean
  }
  // Admin API: user management and role assignment. Optional because tokens
  // created before these buckets existed don't carry them.
  users?: {
    action_create: boolean
    action_read: boolean
    action_update: boolean
    action_delete: boolean
  }
  roles?: {
    action_create: boolean
    action_read: boolean
    action_update: boolean
    action_delete: boolean
  }
}

export type APIToken = Omit<Required<Api.ApiTokenRead>, 'rights'> & { rights: APITokenRights | null }

export type APITokenCreateRequest = Omit<Api.ApiTokenCreate, 'rights'> & { rights?: APITokenRights | null }

export type APITokenUpdateRequest = Omit<Api.ApiTokenUpdate, 'rights'> & { rights?: APITokenRights | null }

export type APITokenCreatedResponse = APIToken & Pick<Api.ApiTokenCreatedResponse, 'token'>

// Default rights template with all permissions disabled
export const getDefaultRights = (): APITokenRights => ({
  courses: {
    action_create: false,
    action_read: false,
    action_read_own: false,
    action_update: false,
    action_update_own: false,
    action_delete: false,
    action_delete_own: false,
  },
  activities: {
    action_create: false,
    action_read: false,
    action_update: false,
    action_delete: false,
  },
  assignments: {
    action_create: false,
    action_read: false,
    action_update: false,
    action_delete: false,
  },
  coursechapters: {
    action_create: false,
    action_read: false,
    action_update: false,
    action_delete: false,
  },
  folders: {
    action_create: false,
    action_read: false,
    action_update: false,
    action_delete: false,
  },
  media: {
    action_create: false,
    action_read: false,
    action_update: false,
    action_delete: false,
  },
  certifications: {
    action_create: false,
    action_read: false,
    action_update: false,
    action_delete: false,
  },
  usergroups: {
    action_create: false,
    action_read: false,
    action_update: false,
    action_delete: false,
  },
  payments: {
    action_create: false,
    action_read: false,
    action_update: false,
    action_delete: false,
  },
  search: {
    action_read: false,
  },
  users: {
    action_create: false,
    action_read: false,
    action_update: false,
    action_delete: false,
  },
  roles: {
    action_create: false,
    action_read: false,
    action_update: false,
    action_delete: false,
  },
})

// Full permissions template
export const getFullRights = (): APITokenRights => ({
  courses: {
    action_create: true,
    action_read: true,
    action_read_own: true,
    action_update: true,
    action_update_own: true,
    action_delete: true,
    action_delete_own: true,
  },
  activities: {
    action_create: true,
    action_read: true,
    action_update: true,
    action_delete: true,
  },
  assignments: {
    action_create: true,
    action_read: true,
    action_update: true,
    action_delete: true,
  },
  coursechapters: {
    action_create: true,
    action_read: true,
    action_update: true,
    action_delete: true,
  },
  folders: {
    action_create: true,
    action_read: true,
    action_update: true,
    action_delete: true,
  },
  media: {
    action_create: true,
    action_read: true,
    action_update: true,
    action_delete: true,
  },
  certifications: {
    action_create: true,
    action_read: true,
    action_update: true,
    action_delete: true,
  },
  usergroups: {
    action_create: true,
    action_read: true,
    action_update: true,
    action_delete: true,
  },
  payments: {
    action_create: true,
    action_read: true,
    action_update: true,
    action_delete: true,
  },
  search: {
    action_read: true,
  },
  users: {
    action_create: true,
    action_read: true,
    action_update: true,
    action_delete: true,
  },
  roles: {
    action_create: true,
    action_read: true,
    action_update: true,
    action_delete: true,
  },
})

// Read-only permissions template
export const getReadOnlyRights = (): APITokenRights => ({
  courses: {
    action_create: false,
    action_read: true,
    action_read_own: true,
    action_update: false,
    action_update_own: false,
    action_delete: false,
    action_delete_own: false,
  },
  activities: {
    action_create: false,
    action_read: true,
    action_update: false,
    action_delete: false,
  },
  assignments: {
    action_create: false,
    action_read: true,
    action_update: false,
    action_delete: false,
  },
  coursechapters: {
    action_create: false,
    action_read: true,
    action_update: false,
    action_delete: false,
  },
  folders: {
    action_create: false,
    action_read: true,
    action_update: false,
    action_delete: false,
  },
  media: {
    action_create: false,
    action_read: true,
    action_update: false,
    action_delete: false,
  },
  certifications: {
    action_create: false,
    action_read: true,
    action_update: false,
    action_delete: false,
  },
  usergroups: {
    action_create: false,
    action_read: true,
    action_update: false,
    action_delete: false,
  },
  payments: {
    action_create: false,
    action_read: true,
    action_update: false,
    action_delete: false,
  },
  search: {
    action_read: true,
  },
  users: {
    action_create: false,
    action_read: true,
    action_update: false,
    action_delete: false,
  },
  roles: {
    action_create: false,
    action_read: true,
    action_update: false,
    action_delete: false,
  },
})

/**
 * List all API tokens for an organization
 */
export async function listAPITokens(
  orgId: number,
  accessToken: string
): Promise<APIToken[]> {
  const url = portalApi.apiListApiTokens.url({ org_id: orgId })
  return apiFetch(url, accessToken)
}

/**
 * Get a specific API token by UUID
 */
export async function getAPIToken(
  orgId: number,
  tokenUuid: string,
  accessToken: string
): Promise<APIToken> {
  const url = portalApi.apiGetApiToken.url({ org_id: orgId, token_uuid: tokenUuid })
  return apiFetch(url, accessToken)
}

/**
 * Create a new API token
 * Returns the full token value - this is the ONLY time it will be shown!
 */
export async function createAPIToken(
  orgId: number,
  data: APITokenCreateRequest,
  accessToken: string
) {
  const result = await portalApi.apiCreateApiToken(
    { org_id: orgId },
    RequestBodyWithAuthHeader('POST', data, null, accessToken),
  )
  const res = await getResponseMetadata(result)
  return res
}

/**
 * Update an API token
 */
export async function updateAPIToken(
  orgId: number,
  tokenUuid: string,
  data: APITokenUpdateRequest,
  accessToken: string
) {
  const result = await portalApi.apiUpdateApiToken(
    { org_id: orgId, token_uuid: tokenUuid },
    RequestBodyWithAuthHeader('PUT', data, null, accessToken),
  )
  const res = await getResponseMetadata(result)
  return res
}

/**
 * Revoke an API token
 */
export async function revokeAPIToken(
  orgId: number,
  tokenUuid: string,
  accessToken: string
) {
  const result = await portalApi.apiRevokeApiToken(
    { org_id: orgId, token_uuid: tokenUuid },
    RequestBodyWithAuthHeader('DELETE', null, null, accessToken),
  )
  const res = await getResponseMetadata(result)
  return res
}

/**
 * Regenerate an API token secret
 * Returns the new full token value - this is the ONLY time it will be shown!
 */
export async function regenerateAPIToken(
  orgId: number,
  tokenUuid: string,
  accessToken: string
) {
  const result = await portalApi.apiRegenerateApiToken(
    { org_id: orgId, token_uuid: tokenUuid },
    RequestBodyWithAuthHeader('POST', null, null, accessToken),
  )
  const res = await getResponseMetadata(result)
  return res
}

/**
 * Fetch the OpenAPI specification scoped to API token routes.
 * The public /openapi.json only exists in development mode.
 */
export async function fetchOpenAPISpec(orgId: number, accessToken: string) {
  // The authenticated schema download deliberately has include_in_schema=False.
  const response = await fetch(
    `${getAPIUrl()}orgs/${orgId}/api-tokens/openapi.json`,
    RequestBodyWithAuthHeader('GET', null, null, accessToken),
  )

  if (!response.ok) {
    throw new Error('Failed to fetch OpenAPI spec')
  }

  return response.json()
}
