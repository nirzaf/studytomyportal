import { strict as assert } from 'node:assert';
import { realpathSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const web = 'apps/web';
const website = 'apps/website';
const practice = 'apps/practice';
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const version = readFileSync('.bun-version', 'utf8').trim();
const resolve = (base, specifier) => realpathSync(createRequire(join(process.cwd(), base, 'package.json')).resolve(specifier));
assert.equal(Bun.version, version);
for (const base of ['.', website, web, practice])
  assert.equal(read(join(base, 'package.json')).packageManager, 'bun@' + version);
assert.equal(read(join(website,'package.json')).private, true);
const standalone = Bun.JSONC.parse(readFileSync(join(web, 'bun.lock'), 'utf8'));
for (const name of [
  'next', 'react', 'react-dom', 'tailwindcss', '@tailwindcss/postcss', '@types/react', '@types/react-dom',
]) {
  const root = realpathSync(join(website, 'node_modules', name));
  assert.equal(realpathSync(join(web, 'node_modules', name)), root, name + ' resolves twice');
  const v = read(join(root, 'package.json')).version;
  assert.equal(standalone.packages[name][0], name + '@' + v, name + ' differs from the standalone image');
  if (name === 'react' || name === 'react-dom') {
    assert.equal(realpathSync(join(practice,'node_modules',name)),root,name+' resolves twice in Practice');
    const practiceLock=Bun.JSONC.parse(readFileSync(join(practice,'bun.lock'),'utf8'));
    assert.equal(practiceLock.packages[name][0],name+'@'+v,name+' differs from standalone Practice');
  }
  console.log(name, v);
}
const tomy=realpathSync('packages/tomy/core.ts');
for (const host of [web,website,practice]) assert.equal(resolve(host,'@studytomy/tomy'),tomy,'Shared Tomy must resolve once');
const ui=realpathSync('packages/ui/visual-practice/questions.ts');
for (const host of [web,website,'packages/tomy']) assert.equal(resolve(host,'@studytomy/ui/visual-practice/questions'),ui,'Shared UI must resolve once');
for (const host of [web, practice]) {
  assert.equal(resolve(host, '@studytomy/game-player/load'), realpathSync('packages/game-player/load.ts'));
  assert.equal(resolve(host, '@studytomy/learning-types'), realpathSync('packages/learning-types/index.ts'));
  assert.equal(resolve(host, '@studytomy/game-engine'), realpathSync('packages/game-engine/index.ts'));
  assert.equal(resolve(host, '@studytomy/game-engine/plank-bridge'), realpathSync('packages/game-engine/plank-bridge.ts'));
}
