import * as config from '@services/config/config'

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
  function render(pattern: string, path: Record<string, unknown>, suffix: string) {
    if (suffix && !suffix.startsWith('?')) throw new TypeError('Expected a query string')
    const route = pattern.replace(/\{([^}]+)\}/g, (_, name: string) => {
      const value = path[name]
      if (value == null || String(value) === '.' || String(value) === '..') {
        throw new TypeError('Invalid path parameter ' + name)
      }
      return encodeURIComponent(String(value))
    })
    return route + suffix
  }

  function url(path: Params<Data>, suffix = '') {
    return config.getAPIUrl() + render(template, path, suffix)
  }

  function serverUrl(path: Params<Data>, suffix = '') {
    return config.getServerAPIUrl() + render(template, path, suffix)
  }

  // AdaptiveRequest supplies the organization and preserves its own typed
  // validation errors, signal, idempotency key and response handling.
  function adaptive(path: Omit<Params<Data>, 'org_uuid'>, suffix = '') {
    const prefix = 'studytomy/adaptive/orgs/{org_uuid}/'
    if (!template.startsWith(prefix)) throw new TypeError('Expected an adaptive operation')
    return render(template.slice(prefix.length), path, suffix)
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
  request.serverUrl = serverUrl
  request.adaptive = adaptive
  return request
}
