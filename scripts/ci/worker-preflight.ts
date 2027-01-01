import { liveBase, type LiveBase } from './release-base'

const uuid = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value) && value !== '00000000-0000-0000-0000-000000000000'
const revision = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{40}$/.test(value) && !/^0+$/.test(value)
const object = (value: unknown): Record<string, unknown> | null =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null

/** Cloudflare's List Worker Deployments API returns result.deployments. The
 * first deployment is the one currently serving traffic, not the newest
 * uploaded version or any historical deployment. Refuse ambiguity/splits.
 * https://developers.cloudflare.com/api/workers/deployments/methods/list/ */
export function activeWorkerVersion(payload: unknown): string | null {
  const envelope = object(payload)
  if (envelope?.success !== true || (envelope.errors !== undefined &&
      (!Array.isArray(envelope.errors) || envelope.errors.length !== 0))) return null
  const deployments = object(envelope.result)?.deployments
  if (!Array.isArray(deployments) || deployments.length === 0) return null
  const active = object(deployments[0])
  if (!active || !uuid(active.id) || !Array.isArray(active.versions) || active.versions.length !== 1) return null
  const version = object(active.versions[0])
  return version?.percentage === 100 && uuid(version.version_id) ? version.version_id : null
}

export type WorkerPreflight = {
  expectedRevision: string
  expectedVersion?: string
  accountId: string
  token: string
}

/** Read-only verification. The public Git revision and provider routing must
 * both be verified; the legacy 404 bootstrap specifically requires the exact
 * provider version from the operator's attestation. A repeat immediately
 * before upload must additionally agree with the common preflight's version. */
export async function verifyWorkerPreflight(
  input: WorkerPreflight,
  fetcher: typeof fetch = fetch,
  resolveBase: () => Promise<LiveBase> = () => liveBase('practice-worker'),
): Promise<string> {
  if (!revision(input.expectedRevision) || (input.expectedVersion !== undefined && !uuid(input.expectedVersion)))
    throw Error('Expected Worker release identity is invalid')
  if (!/^[0-9a-f]{32}$/.test(input.accountId) || !input.token.trim())
    throw Error('Protected Cloudflare deployment credentials are missing or invalid')
  const base = await resolveBase()
  if (!base.verified || base.revision !== input.expectedRevision ||
      (base.method !== 'live' && base.method !== 'attested-bootstrap'))
    throw Error('Current public Worker revision does not match the selected release base')

  let payload: unknown
  try {
    const url = `https://api.cloudflare.com/client/v4/accounts/${input.accountId}/workers/scripts/ai-studio-applet/deployments`
    const response = await fetcher(url, {
      method: 'GET', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(20000),
      headers: { Authorization: `Bearer ${input.token}`, Accept: 'application/json' },
    })
    if (response.status !== 200) throw Error('Provider returned non-success status')
    payload = await response.json()
  } catch {
    // Do not print provider responses or any credentials in deployment logs.
    throw Error('Cannot verify the active Cloudflare Worker deployment')
  }
  const active = activeWorkerVersion(payload)
  if (!active) throw Error('Cloudflare does not attest a single Worker version at 100% traffic')
  if ((base.method === 'attested-bootstrap' && active !== base.identity) ||
      (input.expectedVersion !== undefined && active !== input.expectedVersion))
    throw Error('Active Cloudflare Worker version differs from the verified release base')
  return active
}

if (import.meta.main) {
  try {
    const active = await verifyWorkerPreflight({
      expectedRevision: process.argv[2] ?? '', expectedVersion: process.argv[3],
      accountId: process.env.CLOUDFLARE_ACCOUNT_ID ?? '', token: process.env.CLOUDFLARE_API_TOKEN ?? '',
    })
    console.log(active)
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Worker preflight failed')
    process.exitCode = 2
  }
}
