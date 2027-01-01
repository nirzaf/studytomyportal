/** Resolve current deployed revisions from the actual public service, not the
 * last Git push, an attempted workflow or a stale successful job. Before the
 * first migration, a short-lived owner/operator attestation covers the older
 * Portal whose response lacks a Git revision header. The server must confirm
 * this exact revision before switching the image. No unknown base is guessed. */
export const releaseTargets = ['website', 'web', 'practice', 'practice-worker'] as const
export type ReleaseTarget = typeof releaseTargets[number]
export type LiveBase = { revision: string | null; verified: boolean; identity?: string; method: 'live' | 'attested-bootstrap' | 'unknown'; reason: string }
const validSha = (s: unknown): s is string => typeof s === 'string' && /^[0-9a-f]{40}$/.test(s) && !/^0+$/.test(s)
const unknown = (reason:string):LiveBase => ({ revision:null,verified:false,method:'unknown',reason })
const known = (revision:string,identity:string,reason:string,method:'live'|'attested-bootstrap'='live'):LiveBase => ({ revision,identity,verified:true,method,reason })
// Read-only operator evidence; this is not a deploy enable switch. Keep the
// exact website build mapping for verified rollback of its old static export.
const legacyWebsite = new Map([
  ['iXZrQ1owzUzX1Yr3CQtoe','4749b66bdae04eb9869f4059e05c787c79c639b9'],
  ['HSWjzCcHm4azX3bbp46U8','b930e957762d31194c6bb43b451796bb9eb8a681'],
  ['4IgvNwU55oBjkNwuEOkkG','0442387ed4829a413eaf6f31f9ca3671b2d6a3ae'],
])
const workerBootstrap = { revision:'65b20b32e52732688c3027d31166df0cd77f2edf', identity:'a6c9ab70-bb9d-4c48-aace-0d324d2da144', expiresAt:Date.parse('2027-01-02T10:30:00Z') }
const portalBootstrap = {
  revision:'4749b66bdae04eb9869f4059e05c787c79c639b9',
  identity:'sha256:ccde8150865facd6e24da2a2968572847600786111797418d4abcda1365387cf',
  /** A fresh authenticated image readback is required after this cutoff. */
  expiresAt:Date.parse('2027-01-02T10:30:00Z'),
}
export const releaseUrls: Record<ReleaseTarget,string> = {
  website:'https://studytomy.com/', web:'https://lms.studytomy.com/',
  practice:'https://practice.studytomy.com/healthz',
  'practice-worker':'https://ai-studio-applet.quadrate-lk.workers.dev/healthz',
}
/** Strictly parse Next's public Flight root record, never arbitrary text or
 * a SHA-shaped value elsewhere in the page. No authentication or private
 * records are requested. Ambiguous or malformed build IDs fail closed. */
export function flightRevision(html:string):string|null {
  const chunks:string[]=[]
  for(const script of html.matchAll(/<script(?:\s[^>]*)?>\s*self\.__next_f\.push\((\[[\s\S]*?\])\)\s*;?\s*<\/script>/g)) {
    try {
      const push=JSON.parse(script[1]);if(Array.isArray(push)&&push[0]===1&&typeof push[1]==='string')chunks.push(push[1])
    } catch { return null }
  }
  const identities=new Set<string>()
  for(const line of chunks.join('').split('\n')) {
    if(!line.startsWith('0:{'))continue
    try {
      const row=JSON.parse(line.slice(2));
      if(!validSha(row?.b))return null
      identities.add(row.b)
    } catch { return null }
  }
  return identities.size===1 ? [...identities][0]:null
}
export function interpretLive(target:ReleaseTarget, status:number, header:string|null, text:string|null, now=Date.now()):LiveBase {
  if(target==='practice-worker' && status===404 && now<workerBootstrap.expiresAt)
    return known(workerBootstrap.revision,workerBootstrap.identity,'Verified provider bootstrap version; active-version preflight mandatory','attested-bootstrap')
  if (status < 200 || status >= 400) return unknown('Service did not return a healthy response')
  if(target==='website') {
    if(validSha(header)) return known(header,header,'Verified public website release header')
    const mapped=header && legacyWebsite.get(header)
    return mapped && header ? known(mapped,header,'Verified legacy website host receipt and public build header') : unknown('Website build header has no verified Git identity')
  }
  if(target==='web') {
    if(validSha(header)) return known(header,header,'Verified public Portal revision header')
    const legacy=header===null&&text ? flightRevision(text) : null
    if(legacy) return known(legacy,legacy===portalBootstrap.revision&&now<portalBootstrap.expiresAt?portalBootstrap.identity:legacy,'Verified public Next Flight root build identity; server-side recheck mandatory')
    return unknown('Portal has no verified live Git revision')
  }
  return status===200 && validSha(text?.trim()) ? known(text!.trim(),text!.trim(),'Verified public health revision') : unknown('Health response has no exact Git revision')
}
// Only repeat an idempotent public read after a transport timeout. A response
// (including bad evidence), certificate failure or second timeout is final.
async function probe(fetcher: typeof fetch, url: URL, method: 'HEAD' | 'GET') {
  const read = () => fetcher(url, {
    method, redirect: 'manual', cache: 'no-store',
    headers: { 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(15000),
  })
  try {
    return await read()
  } catch (error) {
    if (error instanceof Error && (error.name === 'TimeoutError' || ('code' in error && error.code === 'ETIMEDOUT'))) {
      return read()
    }
    throw error
  }
}

export async function liveBase(target:ReleaseTarget,fetcher:typeof fetch=fetch):Promise<LiveBase> {
  try {
    const url=new URL(releaseUrls[target]);url.searchParams.set('revision_probe',Date.now().toString())
    const headerOnly=target==='website'||target==='web'
    const response=await probe(fetcher,url,headerOnly?'HEAD':'GET')
    // Do not accept a redirect to a different service as deployment evidence.
    if(response.status>=300&&response.status<400) {
      const location=response.headers.get('location')
      if(!location||new URL(location,url).origin!==url.origin) return unknown('Health probe redirected outside the target origin')
    }
    const header=response.headers.get(target==='website'?'X-Studytomy-Build':'X-Studytomy-Revision')
    if(target==='web' && header===null) {
      const page=await probe(fetcher,url,'GET')
      if(page.status!==200) return unknown('Legacy Portal build probe did not return a public page')
      const html=await page.text()
      if(html.length>2*1024*1024)return unknown('Legacy Portal build probe exceeded safe response size')
      return interpretLive(target,page.status,null,html)
    }
    const text=headerOnly ? null : (await response.text()).slice(0,128)
    return interpretLive(target,response.status,header,text)
  } catch { return unknown('Cannot verify the current live service') }
}
if(import.meta.main) {
  const target=process.argv[2] as ReleaseTarget
  if(!releaseTargets.includes(target)) throw Error('Unknown deployment target')
  const base=await liveBase(target)
  if(!base.verified||!base.revision) {console.error(base.reason);process.exitCode=2}
  else console.log(process.argv.includes('--json') ? JSON.stringify(base) : base.revision)
}
