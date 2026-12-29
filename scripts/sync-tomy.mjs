/** Install a reviewed source distribution. No registry, symlinks or runtime server. */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
const target = fileURLToPath(new URL('../apps/web/components/Studytomy/Tomy/runtime/', import.meta.url))
const source = process.argv[2] || target
const entries = readdirSync(source).filter(name => /^[a-z-]+\.tsx?$|^package\.json$/.test(name)).sort()
const meta = JSON.parse(readFileSync(join(source, 'package.json')))
if (meta.name !== '@studytomy/tomy' || meta.version !== '1.0.0') throw Error('Review Tomy version first')
const hash = createHash('sha256')
if (source !== target) mkdirSync(target, {recursive:true})
for (const name of entries) {
  const content = readFileSync(join(source,name))
  hash.update(name).update(content)
  if (source !== target) writeFileSync(join(target,name),content)
}
const digest = hash.digest('hex') + '\n'
const receipt = join(target, 'SOURCE.sha256')
if (source !== target) writeFileSync(receipt,digest)
else if (readFileSync(receipt,'utf8') !== digest) throw Error('Tomy distribution differs from its receipt')
console.log(meta.name, meta.version, digest.trim())
