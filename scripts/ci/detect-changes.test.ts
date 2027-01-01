import { describe,expect,test } from 'bun:test'
import { classify,declaredGraph,parseDiff,compare,lastDeployed,requiredJobsPassed,compactPlan } from './detect-changes'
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
  const { includeUnreleased }=await import('./detect-changes')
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
