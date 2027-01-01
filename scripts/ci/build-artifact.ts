/** Immutable candidate receipts allow staging with all deploy switches off.
 * Browser and publication jobs verify the exact run/attempt/source and every byte. */
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
export type ArtifactTarget='practice'|'practice-worker'|'website'
export type BuildIdentity={ revision:string; runId:string; attempt:string; lockSha256:string; bun:string; node:string; platform:string; architecture:string }
export type FileReceipt={name:string;bytes:number;sha256:string}
export type ArtifactReceipt={version:1;target:ArtifactTarget;build:BuildIdentity;files:FileReceipt[]}
const digest=(bytes:Uint8Array)=>createHash('sha256').update(bytes).digest('hex')
const sha=(value:string)=>/^[a-f0-9]{40}$/.test(value)&&!/^0+$/.test(value)
const pathName=(name:string)=>name.replaceAll('\\','/')
function requireIdentity(build:BuildIdentity){
 if(!sha(build.revision)||!/^\d+$/.test(build.runId)||!/^\d+$/.test(build.attempt)||!(/^[a-f0-9]{64}$/.test(build.lockSha256))||![build.bun,build.node,build.platform,build.architecture].every(v=>typeof v==='string'&&v.length>0))throw Error('Invalid candidate build identity')
}
function collect(path:string,target:ArtifactTarget):FileReceipt[] {
 const source=resolve(path), files:FileReceipt[]=[]
 const descend=(file:string)=>{
  const state=lstatSync(file)
  if(state.isSymbolicLink())throw Error('Candidate archive contains a symbolic link')
  if(state.isDirectory()){for(const child of readdirSync(file).sort())descend(join(file,child));return}
  if(!state.isFile())throw Error('Candidate contains a nonregular file')
  const name=target==='practice'?'practice-release.tgz':pathName(relative(source,file))
  if(!name||name.startsWith('../'))throw Error('Candidate file escaped its output')
  const bytes=readFileSync(file)
  files.push({name,bytes:bytes.byteLength,sha256:digest(bytes)})
 }
 if(target==='practice'&&!lstatSync(source).isFile())throw Error('Practice candidate must be one archive')
 if(target!=='practice'&&!lstatSync(source).isDirectory())throw Error(target+' candidate must be an output directory')
 descend(source)
 if(!files.length||target==='practice'&&files[0].bytes>96*1024**2)throw Error('Candidate output missing or exceeds receiver archive limit')
 return files.sort((a,b)=>a.name.localeCompare(b.name))
}
export function createReceipt(target:ArtifactTarget,build:BuildIdentity,path:string):ArtifactReceipt{
 requireIdentity(build);return {version:1,target,build,files:collect(path,target)}
}
export function verifyReceipt(receipt:ArtifactReceipt,target:ArtifactTarget,expected:BuildIdentity,path:string){
 if(receipt.version!==1||receipt.target!==target)throw Error('Incorrect candidate target or receipt format')
 requireIdentity(receipt.build)
 for(const key of ['revision','runId','attempt','lockSha256','bun','node','platform','architecture'] as const)if(receipt.build[key]!==expected[key])throw Error('Candidate identity mismatch: '+key)
 const actual=collect(path,target)
 if(JSON.stringify(receipt.files)!==JSON.stringify(actual))throw Error('Candidate bytes or file inventory changed')
 return receipt.files.length
}
function identity():BuildIdentity {
 const revision=process.env.GITHUB_SHA??'',runId=process.env.GITHUB_RUN_ID??'',attempt=process.env.GITHUB_RUN_ATTEMPT??''
 if(!existsSync('bun.lock')||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()!==revision)throw Error('Candidate is not the exact checked out commit')
 const node=execFileSync('node',['--version'],{encoding:'utf8'}).trim()
 return {revision,runId,attempt,lockSha256:digest(readFileSync('bun.lock')),bun:Bun.version,node,platform:process.platform,architecture:process.arch}
}
if(import.meta.main){
 const [mode,target,path,receiptPath]=process.argv.slice(2) as [string,ArtifactTarget,string,string]
 if(!['practice','practice-worker','website'].includes(target)||!['create','verify'].includes(mode)||!path||!receiptPath)throw Error('Usage: build-artifact.ts create|verify practice|practice-worker|website path receipt.json')
 const build=identity()
 // Only the cross-workflow Website publication may specify an independently
 // selected, completed validation run. All same-workflow verification keeps
 // the current run/attempt. The checked-out source and toolchain never change.
 const run=process.env.VERIFY_WEBSITE_RUN_ID,attempt=process.env.VERIFY_WEBSITE_RUN_ATTEMPT
 if(run!==undefined||attempt!==undefined){
  if(mode!=='verify'||target!=='website'||!run||!attempt||!/^\d+$/.test(run)||!/^\d+$/.test(attempt))throw Error('Invalid cross-workflow Website validation identity')
  build.runId=run;build.attempt=attempt
 }
 if(mode==='create'){const receipt=createReceipt(target,build,path);writeFileSync(receiptPath,JSON.stringify(receipt,null,2)+'\n');console.log('Prepared verified candidate receipt:',receipt.files.length,'files')}
 else console.log('Verified exact candidate:',verifyReceipt(JSON.parse(readFileSync(receiptPath,'utf8')),target,build,path),'files')
}
