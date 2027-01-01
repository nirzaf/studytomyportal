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
  for(const key of ['revision','runId','attempt','lockSha256'] as const)expect(()=>verifyReceipt(receipt,'practice',{...build,[key]:'unexpected'},file)).toThrow()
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
