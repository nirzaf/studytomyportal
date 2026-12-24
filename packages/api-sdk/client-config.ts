import { createClient, createConfig } from './generated/client'

/**
 * Supply a trusted API origin from application configuration, never the Host
 * header or user input. Create a fresh client per SSR request or auth context.
 * The generated URLs already include /api/v1. No process.env or token store.
 */
export function createPortalClient(
  origin: string,
  { token, transport }: { token?: string; transport?: typeof fetch } = {},
) {
  const url = new URL(origin)
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) {
    throw new TypeError('Expected a trusted HTTP(S) origin without a path or credentials')
  }
  return createClient(createConfig({
    baseUrl: url.origin,
    credentials: 'include',
    cache: 'no-store',
    headers: token ? { Authorization: 'Bearer ' + token } : {},
    ...(transport && { fetch: transport }),
  }))
}
