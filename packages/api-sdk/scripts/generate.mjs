import { createClient } from '@hey-api/openapi-ts'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname, relative } from 'node:path'
import { dumpSchemaFromSource } from '../../sdk/scripts/export-openapi.mjs'
import { root, web, normalize, operations, browserBindings, generatorInput } from './contract.mjs'

const check = process.argv.includes('--check')
const spec = dumpSchemaFromSource()
const count = operations(spec).size
const scratch = mkdtempSync(join(tmpdir(), 'studytomy-sdk-'))
const generated = join(root, 'generated')
const read = file => normalize(readFileSync(file, 'utf8'))
const list = dir => existsSync(dir)
  ? readdirSync(dir, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => relative(dir, join(f.parentPath, f.name)))
  : []
try {
  const out = join(scratch, 'generated')
  const snapshot = JSON.stringify(spec, null, 2) + '\n'
  await createClient({
    input: generatorInput(spec),
    output: out,
    logs: { level: 'silent' },
    plugins: ['@hey-api/typescript', '@hey-api/sdk', '@hey-api/client-fetch'],
  })
  const files = new Map(list(out).map(name => [join(generated, name), read(join(out, name))]))
  // The package has its own entry point. Omit the redundant root re-export
  // list (thousands of symbols on one line) while retaining the client module.
  files.delete(join(generated, 'index.ts'))
  const bindings = browserBindings(JSON.parse(snapshot), files.get(join(generated, 'sdk.gen.ts')))
  const server = browserBindings(JSON.parse(snapshot), files.get(join(generated, 'sdk.gen.ts')), { serverOnly: true })
  files.set(join(root, 'openapi.json'), snapshot)
  // apps/web is also a standalone Docker build context. Only type declarations
  // and tree-shakable bindings cross the boundary, never a configured client.
  files.set(join(web, 'types.gen.ts'), files.get(join(generated, 'types.gen.ts')))
  files.set(join(web, 'operations.gen.ts'), bindings)
  files.set(join(web, 'server.gen.ts'), server)
  const drift = []
  for (const [path, content] of files) {
    if (existsSync(path) && read(path) === content) continue
    drift.push(relative(root, path))
    if (!check) {
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, content)
    }
  }
  for (const name of list(generated)) {
    const path = join(generated, name)
    if (files.has(path)) continue
    drift.push(name)
    if (!check) rmSync(path)
  }
  if (check && drift.length) throw new Error('Run bun run sdk:generate and commit the changes: ' + drift.join(', '))
  console.log('Portal SDK: ' + count + ' operations, ' + Object.keys(spec.components.schemas).length +
    ' schemas, ' + drift.length + ' changed files.')
} finally {
  rmSync(scratch, { force: true, recursive: true })
}
