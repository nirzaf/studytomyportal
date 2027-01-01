/** Prevent the source-copy, package-version and approved-audio drift that
 * prompted this migration. This check does not require app dependencies. */
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { basename, join } from 'node:path';
const root=process.cwd();
const tracked=execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8',maxBuffer:64*1024*1024}).split('\0').filter(Boolean);
const read=file=>JSON.parse(readFileSync(join(root,file),'utf8'));
for(const app of ['web','website','practice'])
  assert.equal(read(`apps/${app}/package.json`).dependencies['@studytomy/tomy'],'workspace:*', `${app} must consume shared Tomy`);
const shared=read('packages/tomy/package.json');
assert.equal(shared.name,'@studytomy/tomy');
assert.ok(shared.peerDependencies.react && shared.peerDependencies['react-dom']);
assert.ok(!shared.dependencies.react && !shared.dependencies['react-dom'],'Tomy must not bundle private React');
const rendererNames=new Set(['tomy-art.ts','tomy-figure.tsx','tomy-gl.ts','tomy-position.ts','tomy-sound.ts','tomy-svg.tsx','tomy-travel.ts']);
for(const file of tracked){
  assert.ok(!file.startsWith('apps/practice/packages/tomy/')&&!file.includes('/Studytomy/Tomy/runtime/')&&file!=='scripts/sync-tomy.mjs',`Copied Tomy runtime: ${file}`)
  if(file.startsWith('apps/'))assert.ok(!rendererNames.has(basename(file)),`Host-local character renderer: ${file}`);
  if(file.startsWith('packages/tomy/')&&/\.[cm]?[jt]sx?$/.test(file)&&existsSync(file)){
    const text=readFileSync(file,'utf8');
    assert.ok(!/(?:from\s*|import\s*\(\s*|require\s*\(\s*)['"](?:@\/|@components\/|(?:\.\.\/)+apps\/)/.test(text),`Tomy imports host business logic: ${file}`);
  }
}
const directory='packages/tomy/assets/recordings';
const manifest=read(directory+'/manifest.json');
for(const [file,expected] of Object.entries(manifest)){
  const matches=tracked.filter(p=>basename(p)===file);
  assert.deepEqual(matches,[directory+'/'+file],`Recording ${file} has multiple tracked sources`);
  const data=readFileSync(join(directory,file));
  assert.equal(data.length,expected.bytes);assert.equal(createHash('sha256').update(data).digest('hex'),expected.sha256);
  for(const dir of process.argv.slice(2)){
    const artifact=readFileSync(join(dir,file));assert.deepEqual(artifact,data,`Published audio ${dir}/${file} differs from authoritative bytes`);
  }
}
console.log('Shared Tomy: one renderer source, compatible React peer, verified grouped audio source.');

const tips = (await import('../../packages/tomy/stage-tips.cjs')).default;
tips.stageTips();
for (const dir of process.argv.slice(2)) tips.stageTips(dir, true);
const catalogue = JSON.parse(execFileSync('bun',['scripts/tomy-voice/catalogue.ts','--include-replies'],{encoding:'utf8'}));
const approved = catalogue.filter(line=>line.audience!=='challenge');
const replies = read('packages/tomy/assets/replies/manifest.json');
assert.equal(replies.profile, tips.manifest.profile);
assert.deepEqual(replies.entries.map(({start,seconds,...line})=>line),catalogue.filter(line=>line.audience==='challenge'),'Stale challenge lines');
let end = 0;
for(const {start,seconds} of replies.entries) {
  assert.ok(Math.abs(start-end)<0.0001 && seconds>0 && seconds<20, 'Invalid challenge offsets');
  end = start + seconds + 0.25;
}
assert.ok(end>0 && /^[a-f0-9]{64}$/.test(replies.sha256));
assert.equal(replies.path,'/tomy-replies-'+replies.sha256.slice(0,16)+'-v1.mp3');
for(const dir of ['packages/tomy/assets/replies', ...process.argv.slice(2)]) {
  const bank = readFileSync(join(dir, replies.path));
  assert.equal(createHash('sha256').update(bank).digest('hex'),replies.sha256);
  assert.ok(Math.abs(bank.length/6000-end)<0.2,'Unexpected duration for 48 kbps challenge bank');
}
console.log('Verified '+replies.entries.length+' grouped challenge lines.');
assert.deepEqual(tips.manifest.entries.map(({path,sha256,...line})=>line),approved,'Stale voice catalogue');
assert.ok(approved.length>=200);
const notices=readFileSync('scripts/tomy-voice/NOTICE.md','utf8');
for(const token of ['Kokoro-82M','Ming Q8_0','MIT','audio.cpp','Apache-2.0','eSpeak NG','FFmpeg'])
  assert.ok(notices.includes(token), 'Missing voice licence notice for '+token);
console.log('Verified '+approved.length+' study tips and voice profile '+tips.manifest.profile.slice(0,12));
