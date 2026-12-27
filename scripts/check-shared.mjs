import { strict as assert } from 'node:assert';
import { realpathSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const web = 'apps/web';
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const version = readFileSync('.bun-version', 'utf8').trim();
assert.equal(Bun.version, version);
for (const base of ['.', 'apps/website', web])
  assert.equal(read(join(base, 'package.json')).packageManager, 'bun@' + version);
assert.equal(read('apps/website/package.json').private, true);
const standalone = Bun.JSONC.parse(readFileSync(join(web, 'bun.lock'), 'utf8'));
for (const name of [
  'next',
  'react',
  'react-dom',
  'tailwindcss',
  '@tailwindcss/postcss',
  '@types/react',
  '@types/react-dom',
]) {
  const root = realpathSync(join('apps/website', 'node_modules', name));
  assert.equal(realpathSync(join(web, 'node_modules', name)), root, name + ' resolves twice');
  const version = read(join(root, 'package.json')).version;
  assert.equal(
    standalone.packages[name][0],
    name + '@' + version,
    name + ' differs from the standalone image',
  );
  console.log(name, version);
}
