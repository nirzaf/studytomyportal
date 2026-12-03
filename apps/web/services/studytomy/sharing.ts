import { getAPIUrl } from '@services/config/config'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

export type SharingChoice = {
  recipient_user_uuid: string
  scope_codes: string[]
  valid_to: string
}

export type SharingGrant = SharingChoice & {
  grant_uuid: string
  status: 'active' | 'withdrawn'
  authority_version: number
}

export class SharingError extends Error {
  readonly status: number

  constructor(status: number) {
    super('Unable to complete the sharing request.')
    this.status = status
  }
}

export function sharingRequest<T>(org: string, token: string) {
  const endpoint = `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(org)}/my-sharing-grants`
  return async (path: string, method: 'GET' | 'POST' | 'DELETE', signal: AbortSignal, body?: object, key?: string): Promise<T> => {
    const request = RequestBodyWithAuthHeader(method, body ?? null, null, token)
    const headers = new Headers(request.headers)
    if (key) headers.set('Idempotency-Key', key)
    const response = await secureFetch(endpoint + path, { ...request, headers, signal })
    if (!response.ok) throw new SharingError(response.status)
    return response.json()
  }
}
