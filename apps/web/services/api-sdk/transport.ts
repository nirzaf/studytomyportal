import { getAPIUrl } from '@services/config/config'

type Transport = (url: string, init: RequestInit) => Promise<Response>
type Params<Data extends { path?: unknown }> = Data extends { path: infer P }
  // App Router segments and legacy service callers also pass numeric IDs as strings.
  ? { [K in keyof P]: P[K] extends number ? number | string : P[K] }
  : Record<string, never>

/**
 * Thin fetch-compatible binding for existing SWR keys and service wrappers.
 * Resolve the proxy on each call. Never share tokens between server renders.
 * Callers own their existing query encoder, RequestInit and Response parser.
 */
export function operation<Data extends { path?: unknown }>(method: string, template: string) {
  function url(path: Params<Data>, suffix = '') {
    if (suffix && !suffix.startsWith('?')) throw new TypeError('Expected a query string')
    const route = template.replace(/\{([^}]+)\}/g, (_, name: string) => {
      const value = path[name as keyof typeof path]
      if (value == null || String(value) === '.' || String(value) === '..') {
        throw new TypeError('Invalid path parameter ' + name)
      }
      return encodeURIComponent(String(value))
    })
    return getAPIUrl() + route + suffix
  }

  function request(path: Params<Data>, options: RequestInit = {}, suffix = '', transport?: Transport) {
    if (options.method && options.method.toUpperCase() !== method) {
      throw new TypeError('HTTP method does not match the generated operation')
    }
    const target = url(path, suffix)
    const init = options.method ? options : { ...options, method }
    return transport ? transport(target, init) : fetch(target, init)
  }
  request.url = url
  return request
}
