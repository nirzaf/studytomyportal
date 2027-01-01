import { describe,expect,test } from 'bun:test'
import { classify,declaredGraph,parseDiff,compare,compareRelease,includeUnreleased,lastDeployed,requiredJobsPassed,compactPlan } from './detect-changes'
const graph=declaredGraph()
graph.get('tomy')!.add('website').add('web').add('practice')
graph.get('ui')!.add('tomy')
const plan=(...paths:string[])=>classify(paths.map(p=>({status:'M',paths:[p]})),graph)
const a='a'.repeat(40),b='b'.repeat(40)
const receipt=(revision:string,result:'success'|'failure'|'cancelled'|'in_progress',sequence:number,verified=true)=>({target:'website',environment:'production',revision,result,completedAt:sequence,sequence,verified})
describe('affected projects and fail-closed release evidence',()=>{
  test('1 website-only',()=>{const p=plan('apps/website/src/pages/index.tsx');expect(p.deploys).toEqual(['website']);expect(p.practice).toBe(false);expect(p.required['build-web']).toBe(false)})
  test('2 Practice-only game or curriculum',()=>{const p=plan('apps/practice/lib/games/game.ts','apps/practice/content/lesson.md');expect(p.deploys).toEqual(['practice']);expect(p.website).toBe(false);expect(p.required['test-api']).toBe(false)})
  test('3 LMS-only',()=>{const p=plan('apps/web/components/lesson.tsx');expect(p.deploys).toEqual(['web']);expect(p.website).toBe(false);expect(p.practice).toBe(false)})
  test('4 Tomy change reaches every host',()=>expect(plan('packages/tomy/tomy-figure.tsx').deploys).toEqual(['website','web','practice']))
  test('5 backend-only preserves API and database gates',()=>{const p=plan('apps/api/src/services/x.py');expect(p.deploys).toEqual(['web']);expect(p.required['test-postgres']).toBe(true);expect(p.website).toBe(false)})
  test('6 shared API contract selects actual consumers',()=>{const p=plan('packages/api-sdk/openapi.json');expect(p.required['api-contract']).toBe(true);expect(p.deploys).toEqual(['web'])})
  test('7 docs-only',()=>{const p=plan('README.md','docs/studytomy/DEPLOYMENT.md');expect(p.deploys).toEqual([]);expect(p.practice).toBe(false);expect(p.required['build-docs']).toBe(true)})
  test('8 test-only',()=>{const p=plan('apps/practice/tests/e2e/tomy.pw.ts');expect(p.practice).toBe(true);expect(p.deploys).toEqual([])})
  test('9 root lock affects all builds',()=>expect(plan('bun.lock').deploys).toEqual(['website','web','practice']))
  test('10 deleted and renamed files',()=>{const diff=parseDiff('R100\0apps/website/a.ts\0apps/practice/b.ts\0D\0apps/web/old.tsx\0');expect(classify(diff,graph).deploys).toEqual(['website','web','practice'])})
  test('11 multiple applications',()=>expect(plan('apps/website/a.ts','apps/practice/b.ts').deploys).toEqual(['website','practice']))
  test('12 unknown comparison runs full and cannot deploy',()=>{expect(compare('.',null,b).reliable).toBe(false);const p=classify([],graph,false);expect(Object.values(p.required).every(Boolean)).toBe(true);expect(p.deploys).toEqual([])})
  test('13 failed prior deployment cannot erase pending changes',()=>expect(lastDeployed([receipt(a,'success',1),receipt(b,'failure',2)],'website','production')).toBe(a))
  test('14 cancelled workflow does not deploy',()=>{expect(lastDeployed([receipt(a,'success',1),receipt(b,'cancelled',2)],'website','production')).toBe(a);expect(requiredJobsPassed({test:true},{test:'cancelled'})).toBe(false)})
  test('15 concurrent pushes choose latest successful receipt, missing newer evidence blocks',()=>{expect(lastDeployed([receipt(b,'in_progress',3),receipt(a,'success',1),receipt(b,'success',2)],'website','production')).toBe(b);expect(lastDeployed([receipt(a,'success',1),receipt(b,'success',2,false)],'website','production')).toBeNull()})
  test('16 verified rollback records actual restored revision',()=>expect(lastDeployed([receipt(b,'success',2),receipt(a,'success',3)],'website','production')).toBe(a))
  test('17 no production changes, expected skipped statuses',()=>{expect(plan().deploys).toEqual([]);expect(requiredJobsPassed({a:true,b:false},{a:'success',b:'skipped'})).toBe(true);expect(requiredJobsPassed({a:true},{a:'skipped'})).toBe(false);expect(requiredJobsPassed({a:false},{a:'failure'})).toBe(false)})
  test('18 transitive shared UI -> Tomy -> all hosts',()=>expect(plan('packages/ui/visual-practice/QuestionText.tsx').deploys).toEqual(['website','web','practice']))
})

test('large import remains below the Actions output limit without losing full evidence',()=>{
  const changes=Array.from({length:5000},(_,i)=>({ status:'A', paths:[`apps/practice/content/lessons/${i}/`+'lesson-'.repeat(30)+'.ts'] }))
  changes.push({status:'R100',paths:['apps/website/src/old.tsx','apps/web/src/new.tsx']},{status:'D',paths:['packages/tomy/tomy-art.ts']})
  const full=classify(changes,graph)
  expect(full.files.length).toBe(5003)
  expect(full.deploys).toEqual(['website','web','practice'])
  expect(Buffer.byteLength(JSON.stringify(full),'utf16le')).toBeGreaterThan(1048576)
  const summary=compactPlan(full)
  expect(summary.changedPaths).toBe(5003)
  expect(summary.changedEntries).toBe(5002)
  expect(summary.required).toEqual(full.required)
  expect(summary.deploys).toEqual(full.deploys)
  expect(Buffer.byteLength(JSON.stringify(summary),'utf16le')).toBeLessThan(16384)
})

test('last verified target revision catches unreleased source changes on later docs-only push', async()=>{
  const { mkdtempSync, writeFileSync, mkdirSync, rmSync }=await import('node:fs')
  const { tmpdir }=await import('node:os')
  const { join }=await import('node:path')
  const { execFileSync }=await import('node:child_process')
  const cwd=mkdtempSync(join(tmpdir(),'studytomy-release-catchup-'))
  const git=(...args:string[])=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
  const commit=(file:string)=>{mkdirSync(join(cwd,file,'..'),{recursive:true});writeFileSync(join(cwd,file),file);git('add','.');git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-qm','fixture');return git('rev-parse','HEAD')}
  const live=(revision:string)=>({revision,verified:true,method:'live' as const,reason:'exact fixture'})
  try {
    git('init','-q')
    const old=commit('README.md')
    const missed=commit('apps/practice/lib/game.ts')
    const head=commit('docs/end.md')
    const event=classify(compare(cwd,missed,head).changes,graph)
    expect(event.deploys).toEqual([])
    const bases={website:live(head),web:live(head),practice:live(old),'practice-worker':live(head)}
    const pending=includeUnreleased(event,cwd,graph,head,bases)
    expect(pending.deploys).toEqual(['practice'])
    expect(pending.practiceBuild).toBe(true)
    expect(pending.releases?.practice.changed).toBe(true)
    expect(pending.releases?.['practice-worker'].changed).toBe(false)
    const unknown=includeUnreleased(event,cwd,graph,head,{...bases,practice:{revision:null,verified:false,method:'unknown',reason:'missing'}})
    expect(unknown.deploys).toEqual([])
    expect(Object.values(unknown.required).every(Boolean)).toBe(true)
    expect(unknown.releases?.practice.verified).toBe(false)
    // A successful Git tree lookup is insufficient if classification
    // cannot identify an actual changed input. Retain the path evidence,
    // require full validation, and never report such a release unchanged.
    const bad=commit('unrecognised.runtime.config')
    const unresolved=includeUnreleased(classify([],graph),cwd,graph,bad,{website:live(bad),web:live(bad),practice:live(head),'practice-worker':live(bad)})
    expect(unresolved.releases?.practice.verified).toBe(false)
    expect(unresolved.releases?.practice.changed).toBe(false)
    expect(unresolved.releases?.practice.reason).toContain('Unknown changed input: unrecognised.runtime.config')
    expect(unresolved.releaseChanges?.practice).toContainEqual({status:'A',paths:['unrecognised.runtime.config']})
    expect(unresolved.deploys).toEqual([])
    expect(unresolved.reliable).toBe(false)
    expect(Object.values(unresolved.required).every(Boolean)).toBe(true)
    expect(unresolved.websiteBuild&&unresolved.websiteBrowser&&unresolved.practiceBuild).toBe(true)
  } finally {rmSync(cwd,{recursive:true,force:true})}
})


test('Website Playwright config selects the entire browser gate without deploying',()=>{
  const browser=plan('apps/website/playwright.config.ts')
  expect(browser.website).toBe(true)
  expect(browser.websiteBrowser).toBe(true)
  expect(browser.practice).toBe(false)
  expect(browser.deploys).toEqual([])
  const unit=plan('apps/website/vitest.config.ts')
  expect(unit.website).toBe(true)
  expect(unit.websiteBrowser).toBe(false)
  expect(unit.deploys).toEqual([])
})

test('CI workflow or detector test changes retain every independent validation gate without deployment',()=>{
  for(const path of ['.github/workflows/website.yml','scripts/ci/detect-changes.test.ts']){
    const p=plan(path)
    expect(p.website).toBe(true)
    expect(p.websiteBuild).toBe(true)
    expect(p.websiteBrowser).toBe(true)
    expect(p.practice).toBe(true)
    expect(Object.values(p.required).every(Boolean)).toBe(true)
    expect(p.deploys).toEqual([])
  }
})

test('Practice design-test and formatting configuration changes never trigger a release',()=>{
  for(const path of ['apps/practice/playwright.design.config.ts','apps/practice/.prettierrc.json']){
    const p=plan(path)
    expect(p.practice).toBe(true)
    expect(p.practiceBuild).toBe(false)
    expect(p.website).toBe(false)
    expect(p.deploys).toEqual([])
  }
})

// Full cloned Git history is intentional: these actual source identities
// are the independently verified pre-cutover live deployment baseline,
// imported tree, and normal merged #93 main. A fabricated fixture alone
// could miss the layout bug that passed the original initial import tests.
const mergedMigration='dca063f9b1d666f7b725fef84ee82c840a7c8bc4'
const standalonePractice='65b20b32e52732688c3027d31166df0cd77f2edf'
const standaloneRollback='71b3ec862bb13b701a4043b42ff9f11634bc4a9b'
const oldPortal='4749b66bdae04eb9869f4059e05c787c79c639b9'
const liveSource=(revision:string)=>({revision,verified:true,method:'live' as const,reason:'independently identified test receipt'})

test('actual merged #93: raw legacy root diff is unclassifiable rather than unchanged',()=>{
  const plain=compare(process.cwd(),standalonePractice,mergedMigration)
  expect(plain.reliable).toBe(true)
  // The exact formerly silently skipped range includes >9,000 mixed-layout
  // changes. Give this historical rename-detection fixture its own finite
  // budget; do not count repeated comparison work inside other cases.
  expect(classify(plain.changes,graph,plain.reliable,plain.reason).reliable).toBe(false)
},15_000)

test('actual merged #93: first Practice + Worker release uses the verified standalone layout and full new workspace inputs',()=>{
  for(const target of ['practice','practice-worker'] as const) {
    const corrected=compareRelease(process.cwd(),standalonePractice,mergedMigration,target)
    expect(corrected.reliable).toBe(true)
    expect(corrected.reason).toContain('Verified legacy Practice layout')
    expect(corrected.changes).toContainEqual({status:'D',paths:['apps/practice/components/guide/tomy-art.ts']})
    expect(corrected.changes).toContainEqual({status:'R100',paths:['apps/practice/test-results/practice-objective-results.json','apps/practice/docs/evidence/practice-objective-results.json']})
    expect(corrected.changes).toContainEqual({status:'A',paths:['packages/tomy/tomy-art.ts']})
    expect(corrected.changes).toContainEqual({status:'A',paths:['bun.lock']})
    const selection=classify(corrected.changes,graph,corrected.reliable,corrected.reason)
    expect(selection.reliable).toBe(true)
    expect(selection.deploys).toContain('practice')
  }
  const bases={website:liveSource(oldPortal),web:liveSource(oldPortal),practice:liveSource(standalonePractice),'practice-worker':liveSource(standalonePractice)}
  const main=includeUnreleased(classify([],graph),process.cwd(),graph,mergedMigration,bases)
  expect(main.deploys).toEqual(['website','web','practice'])
  expect(main.releases?.practice.verified).toBe(true)
  expect(main.releases?.practice.changed).toBe(true)
  expect(main.releases?.['practice-worker'].verified).toBe(true)
  expect(main.releases?.['practice-worker'].changed).toBe(true)
  expect(main.practice&&main.practiceBuild).toBe(true)
})

test('actual history: verified older Practice rollback and re-publish select independently; already deployed exact monorepo stays idle',()=>{
  const same=liveSource(mergedMigration)
  const bases={website:same,web:same,practice:same,'practice-worker':same}
  const current=includeUnreleased(classify([],graph),process.cwd(),graph,mergedMigration,bases)
  expect(current.deploys).toEqual([])
  expect(current.releases?.practice.verified).toBe(true)
  expect(current.releases?.practice.changed).toBe(false)
  expect(current.releases?.['practice-worker'].changed).toBe(false)
  const pending=includeUnreleased(classify([],graph),process.cwd(),graph,mergedMigration,{...bases,'practice-worker':liveSource(standaloneRollback)})
  expect(pending.releases?.practice.changed).toBe(false)
  expect(pending.releases?.['practice-worker'].verified).toBe(true)
  expect(pending.releases?.['practice-worker'].changed).toBe(true)
  expect(pending.deploys).toEqual(['practice'])
  expect(pending.practiceBuild).toBe(true)
  const restored=includeUnreleased(classify([],graph),process.cwd(),graph,mergedMigration,{...bases,practice:liveSource(standaloneRollback)})
  expect(restored.releases?.practice.changed).toBe(true)
  expect(restored.releases?.['practice-worker'].changed).toBe(false)
})

test('a real but unrelated historical root cannot impersonate the legacy Practice layout',()=>{
  const unknown=compareRelease(process.cwd(),oldPortal,mergedMigration,'practice')
  expect(unknown.reliable).toBe(false)
  expect(unknown.reason).toContain('Could not prove the legacy Practice')
  expect(compareRelease(process.cwd(),standalonePractice,standalonePractice,'practice').reliable).toBe(false)
  const same=liveSource(mergedMigration)
  const held=includeUnreleased(classify([],graph),process.cwd(),graph,mergedMigration,{website:same,web:same,practice:liveSource(oldPortal),'practice-worker':same})
  expect(held.releases?.practice.verified).toBe(false)
  expect(held.releases?.practice.changed).toBe(false)
  expect(held.deploys).toEqual([])
  expect(Object.values(held.required).every(Boolean)).toBe(true)
})

test('shared games and learning contracts reach both game hosts', () => {
  for (const path of ['packages/game-engine/index.ts', 'packages/game-engine/plank-bridge.ts', 'packages/game-player/scenes/skykeepers.tsx', 'packages/game-player/covers/plank-bridge.webp', 'packages/learning-types/index.ts']) {
    const affected = plan(path)
    expect(affected.deploys).toEqual(['web', 'practice'])
    expect(affected.required['test-e2e-studytomy-browser']).toBe(true)
    expect(affected.practiceBuild).toBe(true)
  }
})
