import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, appendFileSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'
import { liveBase, releaseTargets, type LiveBase, type ReleaseTarget } from './release-base'

export const projects = ['website', 'web', 'practice', 'api', 'collab', 'tomy', 'ui', 'games', 'sdk', 'packages', 'cli', 'e2e', 'lab', 'docs', 'automation'] as const
export type Project = typeof projects[number]
export type Changes = { status: string; paths: string[] }[]
export type Graph = Map<Project, Set<Project>>
const fields: [string, Project][] = [
  ['apps/website/', 'website'], ['apps/web/', 'web'], ['apps/practice/', 'practice'],
  ['apps/api/', 'api'], ['apps/collab/', 'collab'], ['apps/cli/', 'cli'],
  ['apps/e2e/', 'e2e'], ['apps/labs/', 'lab'], ['packages/tomy/', 'tomy'],
  ['packages/game-player/', 'games'], ['packages/game-engine/', 'games'], ['packages/learning-types/', 'games'],
  ['packages/ui/', 'ui'], ['packages/api-sdk/', 'sdk'], ['packages/', 'packages'],
  ['docs/', 'docs'], ['scripts/', 'automation'], ['deploy/', 'automation'],
  ['.github/', 'automation'], ['docker/', 'web'],
]
export const portalJobs = [
  'api-contract','build-web','build-api','build-collab','test-momentum-pilot',
  'build-packages','build-cli','build-docs','test-api','test-web','test-collab',
  'test-e2e-guards','test-e2e-studytomy-browser','test-container-images','test-postgres',
] as const
const rootInputs = new Set(['package.json','bun.lock','bunfig.toml','.bun-version','tsconfig.json'])
const sha = (s: unknown): s is string => typeof s === 'string' && /^[0-9a-f]{40}$/.test(s) && !/^0+$/.test(s)
const projectOf = (file: string) => fields.find(([prefix]) => file.startsWith(prefix))?.[1]
const git = (args: string[], cwd: string) =>
  execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:64*1024*1024})

/** Git names are NUL-delimited, so unicode, whitespace and a rename's
 * two paths cannot disappear from the comparison. */
export function parseDiff(raw: string): Changes {
  const parts = raw.split('\0').filter(Boolean)
  const changes: Changes = []
  for (let i=0;i<parts.length;) {
    const status = parts[i++]
    const count = /^[RC]/.test(status) ? 2 : 1
    const paths = parts.slice(i,i+count)
    if (paths.length !== count || !/^[ACDMRTUXB][0-9]*$/.test(status)) throw Error('Malformed git status')
    changes.push({ status, paths }); i+=count
  }
  return changes
}

export function compare(cwd: string, before: unknown, after: unknown, pullRequest=false) {
  if (!sha(before)||!sha(after)) return { reliable:false, changes:[] as Changes, reason:'Missing or initial comparison ref' }
  try {
    const base=pullRequest?git(['merge-base', before, after],cwd).trim():before
    if (!sha(base)) throw Error('No merge base')
    // Full tree comparison for the complete push or the PR merge base.
    return { reliable:true, changes:parseDiff(git(['diff','--name-status','-z','--find-renames',base,after,'--'],cwd)),reason:'Compared '+base+' to '+after }
  } catch {
    return { reliable:false,changes:[] as Changes,reason:'Unresolvable comparison history' }
  }
}

/** Explicit, history-preserving layout boundary for the former standalone
 * Practice repository. These exact Git objects were audited at the original
 * import; no arbitrary root paths, unauthenticated revision, or unknown Git
 * history may be guessed into an application release. Older verified legacy
 * rollback revisions must descend in this same imported source lineage. */
const legacyPracticeHead = '65b20b32e52732688c3027d31166df0cd77f2edf'
const legacyPracticeImport = 'ca93f8e8b863ba20b64579e0a8d85089e871c680'
const legacyPortalHead = '4749b66bdae04eb9869f4059e05c787c79c639b9'

function gitObjectType(cwd:string,ref:string,path:string) {
  try { return git(['cat-file','-t',`${ref}:${path}`],cwd).trim() } catch { return null }
}

/** Deployment comparisons use the actual live source identity, not the PR
 * merge base. At the one recognised old Practice root -> monorepo boundary,
 * compare real application trees and both sides of every rename/deletion;
 * retain subsequent monorepo changes and real newly introduced workspace
 * build inputs (not invented path aliases). After release, normal Git tree
 * comparisons resume. */
export function compareRelease(cwd:string,before:unknown,after:unknown,target:ReleaseTarget) {
  const ordinary=()=>compare(cwd,before,after)
  if ((target!=='practice'&&target!=='practice-worker')||!sha(before)||!sha(after)) return ordinary()
  const previousManifest=gitObjectType(cwd,before,'apps/practice/package.json')
  const candidateManifest=gitObjectType(cwd,after,'apps/practice/package.json')
  if(previousManifest==='blob') {
    if(candidateManifest!=='blob') return {reliable:false,changes:[] as Changes,reason:'Candidate Practice workspace manifest is missing'}
    return ordinary()
  }
  // Ordinary non-Practice fixture/candidate history remains a normal diff;
  // a candidate with the relocated app requires provable legacy lineage.
  if(candidateManifest!=='blob') {
    try {
      if(JSON.parse(git(['show',`${before}:package.json`],cwd)).name==='practice-studytomy')
        return {reliable:false,changes:[] as Changes,reason:'Candidate Practice workspace manifest is missing'}
    } catch { /* ordinary Git comparison still checks object availability */ }
    return ordinary()
  }
  try {
    git(['merge-base','--is-ancestor',before,legacyPracticeHead],cwd)
    git(['merge-base','--is-ancestor',legacyPracticeImport,after],cwd)
    const parents=git(['show','-s','--format=%P',legacyPracticeImport],cwd).trim()
    if(parents!==`${legacyPortalHead} ${legacyPracticeHead}`) throw Error('Import ancestry mismatch')
    const imported=git(['rev-parse',`${legacyPracticeImport}:apps/practice`],cwd).trim()
    const original=git(['rev-parse',`${legacyPracticeHead}^{tree}`],cwd).trim()
    if(imported!==original) throw Error('Imported Practice tree differs from independently identified source')
    const oldPackage=JSON.parse(git(['show',`${before}:package.json`],cwd))
    const newPackage=JSON.parse(git(['show',`${after}:apps/practice/package.json`],cwd))
    if(oldPackage.name!=='practice-studytomy'||newPackage.name!=='practice-studytomy') throw Error('Practice manifest identity mismatch')
    const normalized=parseDiff(git(['diff','--name-status','-z','--find-renames',`${before}^{tree}`,`${after}:apps/practice`,'--'],cwd))
      .map(change=>({...change,paths:change.paths.map(path=>`apps/practice/${path}`)}))
    // These are existing tracked source files of the new independently
    // built workspace; they did not exist *as workspace inputs* in the
    // standalone artifact. Their dependencies are classified normally.
    const workspaceInputs=git(['ls-tree','-r','--name-only','-z',after,'--',...rootInputs,'packages/tomy','packages/ui','packages/game-engine','packages/game-player','packages/learning-types'],cwd)
      .split('\0').filter(Boolean).map(path=>({status:'A',paths:[path]}))
    const subsequent=compare(cwd,legacyPracticeImport,after)
    if(!subsequent.reliable) throw Error('Monorepo layout comparison unavailable')
    const changes=[...new Map([...normalized,...workspaceInputs,...subsequent.changes].map(c=>[JSON.stringify(c),c])).values()]
    return {reliable:true,changes,reason:`Verified legacy Practice layout ${before} -> apps/practice with tracked workspace inputs and changes since ${legacyPracticeImport}`}
  } catch {
    return {reliable:false,changes:[] as Changes,reason:'Could not prove the legacy Practice source/layout comparison against the imported history'}
  }
}

function edge(graph:Graph,from:Project,to:Project) {
  if(from!==to) graph.get(from)!.add(to)
}
export function declaredGraph():Graph {
  const graph=new Map<Project,Set<Project>>(projects.map(p=>[p,new Set()]))
  // Runtime build dependencies not expressed as JS imports: combined
  // portal image, generated SDK, existing browser acceptance.
  for(const [from,to] of [
    ['api','sdk'],['api','web'],['api','e2e'],['sdk','web'],['sdk','e2e'],
    ['games','web'],['games','practice'],
    ['sdk','packages'],['web','packages'],['web','e2e'],['collab','web'],
    ['lab','web'],['cli','e2e'],['tomy','website'],['tomy','web'],['tomy','practice'],['ui','tomy'],['ui','website'],['ui','web'],
  ] as [Project,Project][]) edge(graph,from,to)
  return graph
}

/** Discover actual workspace and static cross-project imports. Unknown
 * dynamic/config changes are classified conservatively, not guessed. */
export function discoverGraph(cwd:string):Graph {
  const graph=declaredGraph(), files=git(['ls-files','-z'],cwd).split('\0').filter(Boolean)
  const names=new Map<string,Project>()
  const manifests: [Project,Record<string,any>][]=[]
  for(const file of files.filter(f=>f.endsWith('/package.json'))) {
    const owner=projectOf(file)
    if(!owner || !existsSync(join(cwd,file)) || /node_modules|\/test[s]?\//.test(file)) continue
    const manifest=JSON.parse(readFileSync(join(cwd,file),'utf8'))
    if(typeof manifest.name==='string') { names.set(manifest.name,owner); manifests.push([owner,manifest]) }
  }
  for(const [owner,manifest] of manifests) for(const key of ['dependencies','devDependencies','peerDependencies','optionalDependencies'])
    for(const name of Object.keys(manifest[key]??{})) { const dep=names.get(name); if(dep) edge(graph,dep,owner) }
  const imports=/(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)['"]([^'"]+)['"]/g
  for (const file of files.filter(f=>/\.(?:[cm]?[jt]sx?|mts|cts)$/.test(f))) {
    const owner=projectOf(file);if(!owner || !existsSync(join(cwd,file))) continue
    if (file.includes('/node_modules/') || /\.generated\./.test(file)) continue
    for(const m of readFileSync(join(cwd,file),'utf8').matchAll(imports)) {
      const spec=m[1]; const name=spec.startsWith('@')?spec.split('/').slice(0,2).join('/'):spec.split('/')[0]
      const target=spec.startsWith('.')?projectOf(posix.normalize(posix.join(dirname(file),spec))):names.get(name)
      if(target) edge(graph,target,owner)
    }
  }
  return graph
}

const docOnly=(f:string)=>/^(?:README|CHANGELOG|CONTRIBUTING|AGENTS|DESIGN|SECURITY|LICENSE)(?:\.[a-z]+)?$/i.test(f)
  || (/\.(?:md|rst)$/i.test(f) && !/(?:\/content\/|\/public\/|\/curriculum\/)/.test(f))
  || /^(?:docs\/|apps\/(?:practice|api|web|website)\/docs\/)/.test(f)
const testOnly=(f:string)=>/(?:^|\/)(?:tests?|__tests__|test-results|fixtures)(?:\/|$)|\.(?:test|spec|pw|e2e)\.[^.]+$/.test(f)
const development=(f:string)=>/(?:^|\/)(?:eslint|prettier|playwright|vitest)(?:\.[a-z0-9_-]+)?\.config\.|(?:^|\/)\.?(?:eslint|prettier)ignore$|(?:^|\/)\.(?:eslint|prettier)rc(?:\.|$)/.test(f)
const websiteBrowserInput=(file:string)=>file.startsWith('apps/website/tests/e2e/')||/^apps\/website\/playwright(?:\.[a-z0-9_-]+)?\.config\./.test(file)
function closure(direct:Set<Project>,graph:Graph) {
  const affected=new Set(direct); const todo=[...direct]
  while(todo.length) for(const next of graph.get(todo.pop()!)??[]) if(!affected.has(next)){affected.add(next);todo.push(next)}
  return affected
}
export function classify(changes:Changes,graph:Graph,reliable=true, reason='Compared Git trees') {
  const source=new Set<Project>(), tests=new Set<Project>(), files=changes.flatMap(c=>c.paths)
  for(const file of files) {
    if(docOnly(file)){tests.add('docs');continue}
    if(file==='Dockerfile'||file==='.dockerignore'){source.add('web'); source.add('api'); source.add('collab'); continue}
    if(rootInputs.has(file)){projects.forEach(p=>source.add(p));continue}
    const owner=projectOf(file)
    if(!owner){
      if (/^(?:\.gitignore|\.gitattributes|\.editorconfig)$/.test(file)) { tests.add('automation');continue }
      reliable=false;reason='Unknown changed input: '+file;continue
    }
    if (testOnly(file)||development(file)) { tests.add(owner); continue }
    if (owner==='automation') { projects.forEach(p=>tests.add(p));continue }
    // The committed generated web SDK is also an API contract input.
    if(file.startsWith('apps/web/services/api-sdk/'))source.add('sdk')
    // Markdown is not an exclusion for curriculum/materials in production.
    source.add(owner)
  }
  const changed=closure(source,graph)
  const affected=closure(new Set([...source,...tests]),graph)
  // Shared CI definitions and the detector itself can invalidate any gate.
  // They request full validation but aren't an application release input.
  const fullValidation=!reliable||files.some(f=>/^(\.github\/workflows\/|scripts\/ci\/)/.test(f))
  if (fullValidation) projects.forEach(p=>affected.add(p))
  const has=(...p:Project[])=>p.some(q=>affected.has(q))
  const builds=(...p:Project[])=>!reliable||p.some(q=>changed.has(q))
  const required: Record<string,boolean>={
    'api-contract':has('api','sdk'),
    'build-web':builds('web'),
    'build-api':builds('api'),
    'build-collab':builds('collab'),
    'test-momentum-pilot':has('lab'),
    'build-packages':has('packages','sdk'),
    'build-cli':has('cli'),
    'build-docs':has('docs'),
    'test-api':has('api'),
    'test-web':has('web','tomy','ui'),
    'test-collab':has('collab'),
    'test-e2e-guards':has('e2e'),
    'test-e2e-studytomy-browser':has('web','api','collab','e2e','tomy','ui'),
    'test-container-images':builds('web','api','collab','lab'),
    'test-postgres':has('api'),
  }
  // A change to CI/tooling must validate all existing gates, without
  // treating the workflow definition itself as an application release.
  if(fullValidation)
    for (const key of portalJobs) required[key]=true
  const deploys=reliable?['website','web','practice'].filter(p=>changed.has(p as Project)):[]
  return { reliable,reason,changes,files,affected:[...affected].sort(),production:[...changed].sort(),
    tests:[...tests].sort(),required,website:has('website'),websiteBuild:builds('website')||fullValidation,websiteBrowser:builds('website')||fullValidation||files.some(websiteBrowserInput),
    practice:has('practice'),practiceBuild:builds('practice'),tomy:has('tomy'),deploys }
}

export function requiredJobsPassed(required:Record<string,boolean>,results:Record<string,string>) {
  return Object.keys(required).every(name=>{
    const result=results[name];return result==='success'||(!required[name]&&result==='skipped')
  })
}

export interface DeploymentReceipt {
  target:string; environment:string; revision?:string; verified:boolean;
  result:'success'|'failure'|'cancelled'|'in_progress'; completedAt:number; sequence:number
}
/** Use the latest verified successful deployment/rollback, not the latest
 * attempted commit. A newer success without evidence invalidates an older
 * base rather than pretending the release never occurred. */
export function lastDeployed(receipts:DeploymentReceipt[],target:string,environment:string) {
  const ordered=receipts.filter(r=>r.target===target&&r.environment===environment&&r.result==='success')
    .sort((a,b)=>b.completedAt-a.completedAt||b.sequence-a.sequence)
  const latest=ordered[0]
  if(!latest || !latest.verified || !sha(latest.revision) || !Number.isFinite(latest.completedAt)) return null
  if(ordered[1]&&ordered[1].completedAt===latest.completedAt&&ordered[1].sequence===latest.sequence&&ordered[1].revision!==latest.revision) return null
  return latest.revision
}

export type ReleasePlan = LiveBase & { changed: boolean }
export type MainPlan = ReturnType<typeof classify> & { releases?: Record<ReleaseTarget,ReleasePlan>; releaseChanges?: Partial<Record<ReleaseTarget,Changes>> }
/** The current main commit must rerun affected gates if a prior real release
 * is still pending, even when the latest push itself is documentation-only. */
export function includeUnreleased(eventPlan:ReturnType<typeof classify>, cwd:string, graph:Graph, after:unknown, bases:Record<ReleaseTarget,LiveBase>):MainPlan {
  const releases={} as Record<ReleaseTarget,ReleasePlan>
  const plan:MainPlan={...eventPlan, required:{...eventPlan.required}, deploys:[], affected:[...eventPlan.affected], production:[...eventPlan.production],releases,releaseChanges:{}}
  let uncertain=false
  // Independently identified releases can reference the same Git revision
  // in the same source layout. Reuse the exact tree/classification result
  // within this one candidate plan, not the target's live evidence/receipt.
  const assessed=new Map<string,{comparison:ReturnType<typeof compareRelease>;selection:ReturnType<typeof classify>}>()
  for(const target of releaseTargets) {
    const base=bases[target]
    const layout=target==='practice'||target==='practice-worker'?'practice':'monorepo'
    const cacheKey=base?.verified&&sha(base.revision)?`${layout}:${base.revision}`:null
    const cached=cacheKey?assessed.get(cacheKey):undefined
    const comparison=cached?.comparison??(base?.verified?compareRelease(cwd,base.revision,after,target):{reliable:false,changes:[] as Changes,reason:base?.reason??'No current deployment evidence'})
    const selection=cached?.selection??classify(comparison.changes,graph,comparison.reliable,comparison.reason)
    if(cacheKey&&!cached) assessed.set(cacheKey,{comparison,selection})
    const application=target==='practice-worker'?'practice':target
    // The Git objects can be valid while path/dependency classification
    // remains unknown. Such a target is unverified, NOT an unchanged release.
    const reliable=!!base?.verified&&comparison.reliable&&selection.reliable
    const changed=reliable&&selection.deploys.includes(application)
    const reason=!comparison.reliable?comparison.reason:!selection.reliable?selection.reason
      :`${base.reason}; ${comparison.reason}`
    releases[target]={...base,verified:reliable,changed,reason}
    if(comparison.reliable) plan.releaseChanges![target]=comparison.changes
    if(!reliable){uncertain=true;continue}
    if(!changed) continue
    if(!plan.deploys.includes(application))plan.deploys.push(application)
    if(application==='website') { plan.website=true;plan.websiteBuild=true;plan.websiteBrowser=true }
    if(application==='practice') { plan.practice=true;plan.practiceBuild=true }
    if(application==='web') for(const job of portalJobs) if(selection.required[job])plan.required[job]=true
    plan.affected=[...new Set([...plan.affected,...selection.affected])].sort()
    plan.production=[...new Set([...plan.production,...selection.production])].sort()
  }
  if(uncertain){
    // Unknown release evidence must not skip any validations, and only known
    // individually changed deployment targets remain eligible.
    plan.website=plan.websiteBuild=plan.websiteBrowser=plan.practice=plan.practiceBuild=plan.tomy=true
    for(const job of portalJobs)plan.required[job]=true
    plan.affected=[...projects].sort()
    plan.reliable=false
    plan.reason+='; one or more live release comparisons are unverified'
  }
  return plan
}

/** A large import can exceed Actions' one-megabyte job-output limit. Keep
 * names and raw diffs in the downloadable evidence, not in job outputs. */
export function compactPlan(plan: MainPlan) {
  const { changes, files, releaseChanges, ...aggregate } = plan
  return { ...aggregate, reason: aggregate.reason.slice(0, 400), changedPaths: files.length, changedEntries: changes.length }
}

async function main() {
  const cwd=process.cwd()
  const event=process.env.GITHUB_EVENT_NAME??'local'
  const payload=process.env.GITHUB_EVENT_PATH ? JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')):{}
  const before=process.argv[2]??(event==='pull_request'?payload.pull_request?.base?.sha:payload.before)
  const after=process.argv[3]??(event==='pull_request'?payload.pull_request?.head?.sha:process.env.GITHUB_SHA)
  const all=event==='workflow_dispatch'||event==='schedule'
  let plan:MainPlan
  try {
    const diff=all?{reliable:false,changes:[] as Changes,reason:'Requested full regression'}:compare(cwd,before,after,event==='pull_request')
    const graph=discoverGraph(cwd)
    plan=classify(diff.changes,graph,diff.reliable,diff.reason)
    if ((event==='push'||event==='workflow_dispatch') && process.env.GITHUB_REF==='refs/heads/main') {
      const bases=Object.fromEntries(await Promise.all(releaseTargets.map(async target=>[target,await liveBase(target)]))) as Record<ReleaseTarget,LiveBase>
      plan=includeUnreleased(plan,cwd,graph,after,bases)
    }
  } catch {
    plan=classify([],declaredGraph(),false,'Dependency analysis failed; run all validation')
  }
  const aggregate=compactPlan(plan)
  console.log(JSON.stringify(aggregate,null,2))
  if (process.env.RUNNER_TEMP) writeFileSync(join(process.env.RUNNER_TEMP,'studytomy-affected-plan.json'),JSON.stringify(plan,null,2)+'\n')
  if(process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT,
    `plan=${JSON.stringify(aggregate)}\nwebsite=${plan.website}\nwebsite_build=${plan.websiteBuild}\npractice=${plan.practice}\npractice_build=${plan.practiceBuild}\ntomy=${plan.tomy}\n`)
  if(process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY,
    `## Affected projects\n\n${plan.reason}\n\nValidation: ${plan.affected.join(', ') || 'none'}\n\nProduction inputs: ${plan.production.join(', ') || 'none'}\n\nEligible inputs: ${plan.deploys.join(', ') || 'none'} (release verification still required).\n\nChanged paths: ${plan.files.length}\n`)
}
if(import.meta.main) await main()
