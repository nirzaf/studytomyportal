import type * as Api from '@services/api-sdk/types.gen'
import * as portalApi from '@services/api-sdk/operations.gen'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

export type SharingChoice = Api.StudySharingGrantCreate

export type SharingGrant = Pick<Api.StudySharingGrantRead,
  'recipient_user_uuid' | 'scope_codes' | 'valid_to' | 'grant_uuid' | 'status' | 'authority_version'
>

export class SharingError extends Error {
  readonly status: number

  constructor(status: number) {
    super('Unable to complete the sharing request.')
    this.status = status
  }
}

export function sharingRequest<T>(org: string, token: string) {
  const scope = { org_uuid: org }

  async function send<Result>(
    url: string, method: 'GET' | 'POST' | 'DELETE', signal: AbortSignal, body?: object, key?: string,
  ): Promise<Result> {
    const request = RequestBodyWithAuthHeader(method, body ?? null, null, token)
    const headers = new Headers(request.headers)
    if (key) headers.set('Idempotency-Key', key)
    const response = await secureFetch(url, { ...request, headers, signal })
    if (!response.ok) throw new SharingError(response.status)
    return response.json()
  }

  // Older callers pass a path relative to their own sharing grants.
  function request(path: string, method: 'GET' | 'POST' | 'DELETE', signal: AbortSignal, body?: object, key?: string) {
    return send<T>(portalApi.apiListMySharingGrants.url(scope) + path, method, signal, body, key)
  }

  return Object.assign(request, {
    list(signal: AbortSignal) {
      return send<SharingGrant[]>(portalApi.apiListMySharingGrants.url(scope), 'GET', signal)
    },
    options(signal: AbortSignal) {
      return send<Api.StudySharingOptions>(portalApi.apiMySharingOptions.url(scope), 'GET', signal)
    },
    create(signal: AbortSignal, body: SharingChoice, key: string) {
      return send<SharingGrant>(portalApi.apiCreateMySharingGrant.url(scope), 'POST', signal, body, key)
    },
    withdraw(grant_uuid: string, signal: AbortSignal, body: Api.StudySharingGrantWithdrawal, key: string) {
      const url = portalApi.apiWithdrawMySharingGrant.url({ ...scope, grant_uuid })
      return send<SharingGrant>(url, 'DELETE', signal, body, key)
    },
  })
}
