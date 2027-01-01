import { expect,test } from 'bun:test'
import { mkdtempSync,writeFileSync,mkdirSync,rmSync,symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createReceipt,verifyReceipt,type BuildIdentity } from './build-artifact'
const build:BuildIdentity={revision:'a'.repeat(40),runId:'123',attempt:'2',lockSha256:'b'.repeat(64),bun:'1.5.0',node:'v26',platform:'linux',architecture:'x64'}
test('candidate receipt proves exact archive identity, byte integrity and same run attempt',()=>{
 const root=mkdtempSync(join(tmpdir(),'artifact-receipt-'))
 try{
  const file=join(root,'practice-release.tgz');writeFileSync(file,'original')
  const receipt=createReceipt('practice',build,file)
  expect(verifyReceipt(receipt,'practice',build,file)).toBe(1)
  for(const key of ['revision','runId','attempt','lockSha256','bun','node','platform','architecture'] as const)expect(()=>verifyReceipt(receipt,'practice',{...build,[key]:'unexpected'},file)).toThrow()
  writeFileSync(file,'bad');expect(()=>verifyReceipt(receipt,'practice',build,file)).toThrow()
 }finally{rmSync(root,{recursive:true,force:true})}
})
test('Worker receipt rejects missing, extra, changed or linked files',()=>{
 const root=mkdtempSync(join(tmpdir(),'worker-receipt-'))
 try {
  mkdirSync(join(root,'assets'));writeFileSync(join(root,'assets','file.js'),'old')
  const receipt=createReceipt('practice-worker',build,root)
  expect(verifyReceipt(receipt,'practice-worker',build,root)).toBe(1)
  writeFileSync(join(root,'extra'),'new');expect(()=>verifyReceipt(receipt,'practice-worker',build,root)).toThrow()
  rmSync(join(root,'extra'));symlinkSync(join(root,'assets','file.js'),join(root,'link'));expect(()=>createReceipt('practice-worker',build,root)).toThrow()
 }finally{rmSync(root,{recursive:true,force:true})}
})

test('the tested Website static export is bound to the exact build and rejects changed files',()=>{
 const root=mkdtempSync(join(tmpdir(),'website-receipt-'))
 try {
  mkdirSync(join(root,'_next','static'),{recursive:true})
  writeFileSync(join(root,'index.html'),'original homepage')
  writeFileSync(join(root,'_next','static','build.js'),'original static script')
  const receipt=createReceipt('website',build,root)
  expect(verifyReceipt(receipt,'website',build,root)).toBe(2)
  expect(()=>verifyReceipt(receipt,'website',{...build,attempt:'3'},root)).toThrow()
  expect(()=>verifyReceipt(receipt,'website',{...build,node:'vDifferent'},root)).toThrow()
  writeFileSync(join(root,'index.html'),'changed')
  expect(()=>verifyReceipt(receipt,'website',build,root)).toThrow()
  writeFileSync(join(root,'index.html'),'original homepage')
  rmSync(join(root,'_next','static','build.js'))
  expect(()=>verifyReceipt(receipt,'website',build,root)).toThrow()
 }finally{rmSync(root,{recursive:true,force:true})}
})

test('Practice verifies both receipts with the build job’s explicit Node and Bun versions', async () => {
  type Step = { uses?: string; run?: string; with?: Record<string, string | number> }
  const { jobs } = Bun.YAML.parse(await Bun.file(new URL('../../.github/workflows/practice.yml', import.meta.url)).text()) as {
    jobs: Record<string, { steps: Step[] }>
  }
  function versions(job: string, command: string) {
    const steps = jobs[job].steps
    const index = steps.findIndex(step => step.run?.includes('build-artifact.ts ' + command + ' '))
    expect(index).toBeGreaterThan(0)
    return ['node', 'bun'].map(tool => {
      const setup = steps.slice(0, index).findLast(step => step.uses?.includes('/setup-' + tool + '@'))
      const version = setup?.with?.[tool + '-version']
      expect(version).toBeDefined()
      return version
    })
  }
  for (const [target, job] of [['practice', 'deploy'], ['practice-worker', 'deploy-worker']]) {
    expect(versions(job, 'verify ' + target)).toEqual(versions('build', 'create ' + target))
  }
})

test('Practice site and Worker receipts reject a different concrete Node version even with the same bytes and run',()=>{
 const root=mkdtempSync(join(tmpdir(),'practice-node-receipt-'))
 try {
  const exact={...build,node:'v26.15.1'}
  const different={...exact,node:'v26.13.0'}
  const archive=join(root,'practice-release.tgz');writeFileSync(archive,'verified practice archive')
  const worker=join(root,'worker');mkdirSync(worker);writeFileSync(join(worker,'index.js'),'verified worker')
  for(const [target,artifact] of [['practice',archive],['practice-worker',worker]] as const){
   const receipt=createReceipt(target,exact,artifact)
   expect(verifyReceipt(receipt,target,exact,artifact)).toBe(1)
   expect(()=>verifyReceipt(receipt,target,different,artifact)).toThrow('Candidate identity mismatch: node')
  }
 }finally{rmSync(root,{recursive:true,force:true})}
})

test('the Practice workflow sets one exact Node runtime before creating and verifying both release receipts',async()=>{
 const workflow=Bun.YAML.parse(await Bun.file(new URL('../../.github/workflows/practice.yml',import.meta.url)).text()) as {
  env:Record<string,string>;jobs:Record<string,{steps:{uses?:string;name?:string;run?:string;if?:string;with?:Record<string,string>}[]}>
 }
 expect(workflow.env.PRACTICE_NODE_VERSION).toMatch(/^26\.\d+\.\d+$/)
 const pin='${{ env.PRACTICE_NODE_VERSION }}'
 for(const name of ['checks','build','e2e','design','deploy','deploy-worker']){
  const steps=workflow.jobs[name].steps
  const installs=steps.filter(s=>s.uses?.startsWith('actions/setup-node@'))
  expect(installs).toHaveLength(1)
  expect(installs[0].uses).toBe('actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce')
  expect(installs[0].with?.['node-version']).toBe(pin)
  if(name==='deploy'||name==='deploy-worker')expect(installs[0].if).toBe("steps.tip.outputs.current == 'true'")
  const receiptSteps=steps.filter(s=>s.run?.includes('scripts/ci/build-artifact.ts'))
  for(const receipt of receiptSteps)expect(steps.indexOf(receipt)).toBeGreaterThan(steps.indexOf(installs[0]))
  if(name==='build')expect(receiptSteps).toHaveLength(2)
  if(name==='deploy'||name==='deploy-worker')expect(receiptSteps).toHaveLength(1)
 }
})
