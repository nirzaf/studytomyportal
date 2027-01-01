/** Keep the actual Axe Page and Playwright Page on one core implementation. */
import { strict as assert } from 'node:assert';
import { readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const root=process.cwd();
const read=file=>JSON.parse(readFileSync(join(root,file),'utf8'));
const packages=['@playwright/test','playwright','playwright-core'];
const version=read('apps/website/package.json').devDependencies['@playwright/test'];
for(const app of ['apps/practice','apps/website','apps/e2e'])
  assert.equal(read(app+'/package.json').devDependencies['@playwright/test'],version,app+' Playwright version differs');
for(const file of ['bun.lock','apps/practice/bun.lock','apps/e2e/bun.lock']) {
  const lock=Bun.JSONC.parse(readFileSync(join(root,file),'utf8'));
  const found=new Set(Object.values(lock.packages).map(p=>p[0]).filter(p=>packages.some(name=>p.startsWith(name+'@'))));
  assert.deepEqual([...found].sort(),packages.map(name=>name+'@'+version).sort(),file+' resolves conflicting browser tools');
}
for(const host of process.argv.slice(2)) {
  assert.ok(['apps/practice','apps/website'].includes(host));
  const request=createRequire(join(root,host,'package.json'));
  const axe=createRequire(request.resolve('@axe-core/playwright'));
  const test=createRequire(request.resolve('@playwright/test'));
  const core=realpathSync(request.resolve('playwright-core/package.json'));
  assert.equal(realpathSync(axe.resolve('playwright-core/package.json')),core,host+' Axe uses a different Page implementation');
  const playwright=createRequire(test.resolve('playwright/package.json'));
  assert.equal(realpathSync(playwright.resolve('playwright-core/package.json')),core,host+' tests use a different Page implementation');
  assert.equal(JSON.parse(readFileSync(core,'utf8')).version,version);
}
console.log('Browser toolchain: one pinned Playwright version '+version);
