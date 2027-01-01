import { expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import stage from './stage-recordings.cjs'

test('both independent host exports use the same exact recorded audio bytes and URLs',()=>{
  const dirs=[mkdtempSync(join(tmpdir(),'tomy-web-')),mkdtempSync(join(tmpdir(),'tomy-website-'))]
  try {
    expect(Object.keys(stage.manifest).sort()).toEqual(['tomy-check-v1.mp3','tomy-clues-v1.mp3','tomy-welcome-v1.mp3'])
    for(const dir of dirs){
      writeFileSync(join(dir,'tomy-welcome-v1.mp3'),'old generated copy')
      stage.stageRecordings(dir)
      for(const [file,expected] of Object.entries(stage.manifest)){
        const data=readFileSync(join(dir,file))
        expect(data.length).toBe(expected.bytes)
        expect(createHash('sha256').update(data).digest('hex')).toBe(expected.sha256)
      }
    }
  } finally { for(const dir of dirs)rmSync(dir,{recursive:true,force:true}) }
})
