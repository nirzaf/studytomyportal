// Read-only inventory, including call sites which cannot be linked statically.
// Run from the repository root with web dependencies installed.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import ts from '../apps/web/node_modules/typescript/lib/typescript.js'

const flag = process.argv.indexOf('--ref')
const ref = flag < 0 ? null : execFileSync('git',
  ['rev-parse', '--verify', '--end-of-options', process.argv[flag + 1] + '^{commit}'], { encoding: 'utf8' }).trim()
const listing = ref ? ['ls-tree', '-r', '--name-only', '-z', ref] : ['ls-files', '-z']
const paths = execFileSync('git', [...listing, '--', 'apps/web'], { encoding: 'utf8' })
  .split('\0').filter(p => /\.[jt]sx?$/.test(p) && !/\/(tests|api-sdk|generated)\//.test(p))
// Read historical sources in one Git process without touching the worktree.
const batch = ref && execFileSync('git', ['cat-file', '--batch'], {
  input: paths.map(file => ref + ':' + file + '\n').join(''), maxBuffer: 128 * 1024 * 1024,
})
let offset = 0
function sourceFor(file) {
  if (!batch) return readFileSync(file, 'utf8')
  const end = batch.indexOf(10, offset)
  const size = Number(batch.toString('ascii', offset, end).match(/ blob (\d+)$/)?.[1])
  if (!Number.isSafeInteger(size)) throw new Error('Missing Git blob for ' + file)
  offset = end + 2 + size
  return batch.toString('utf8', end + 1, offset - 1)
}
const contracts = JSON.parse(readFileSync('packages/sdk/openapi.json', 'utf8'))
const schemas = contracts.components.schemas
const schemaFields = new Set(Object.values(schemas).map(schema =>
  JSON.stringify(Object.keys(schema.properties ?? {}).sort())))
const operations = Object.entries(contracts.paths).flatMap(([url, item]) =>
  Object.entries(item).map(([method, op]) => ({ method, url, id: op.operationId })))
const declarations = []
const requests = []
for (const file of paths) {
  const source = ts.createSourceFile(file, sourceFor(file), ts.ScriptTarget.Latest)
  const topLevel = new Set(source.statements)
  const sdk = new Set()
  for (const stmt of source.statements) {
    if (ts.isImportDeclaration(stmt) && stmt.moduleSpecifier.text.endsWith('/operations.gen')) {
      const imports = stmt.importClause?.namedBindings
      if (imports && ts.isNamedImports(imports)) for (const name of imports.elements) sdk.add(name.name.text)
    }
  }
  function visit(node) {
    const location = () => file + ':' + (source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1)
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) {
      const name = node.name.text
      const object = ts.isInterfaceDeclaration(node) ? node : ts.isTypeLiteralNode(node.type) ? node.type : null
      const fields = object?.members.map(m => m.name?.getText(source)).filter(Boolean).sort()
      const schema = schemas[name]
      const sameFields = !!fields?.length && !!schema &&
        JSON.stringify(fields) === JSON.stringify(Object.keys(schema.properties ?? {}).sort())
      const fieldSetMatch = topLevel.has(node) && /\.tsx?$/.test(file) &&
        (fields?.length ?? 0) >= 3 && schemaFields.has(JSON.stringify(fields))
      declarations.push({ at: location(), name, literal: !!object, schema: !!schema, sameFields, fieldSetMatch })
    }
    if (ts.isCallExpression(node)) {
      const name = node.expression.getText(source)
      const generated = sdk.has(name) || name.startsWith('portalApi.')
      if (generated || ['fetch', 'secureFetch', 'apiFetch', 'useSWR', 'useQuery', 'useMutation', 'uploadWithProgress'].includes(name)) {
        requests.push({ at: location(), name, generated })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
}
const service = item => item.at.startsWith('apps/web/services/')
const calls = requests.filter(r => service(r) && (r.generated || ['fetch', 'secureFetch'].includes(r.name)))
const summary = {
  publicOperations: operations.length, schemas: Object.keys(schemas).length, files: paths.length,
  declarations: declarations.length, serviceDeclarations: declarations.filter(service).length,
  sameNameObjects: declarations.filter(d => d.literal && d.schema).length,
  sameNameAndFields: declarations.filter(d => d.sameFields).length,
  matchingFieldSets: declarations.filter(d => d.fieldSetMatch).length,
  matchingServiceOrTypeFieldSets: declarations.filter(d => d.fieldSetMatch && (service(d) || d.at.startsWith('apps/web/types/'))).length,
  directServiceFetches: calls.filter(c => !c.generated).length,
  directWebFetches: requests.filter(r => ['fetch', 'secureFetch'].includes(r.name)).length,
  requestSites: requests.length, serviceCalls: calls.length, generatedServiceCalls: calls.filter(c => c.generated).length,
  generatedAll: requests.filter(r => r.generated).length,
}
console.log(JSON.stringify(process.argv.includes('--full')
  ? { summary, operations, schemas: Object.keys(schemas), declarations, requests } : summary, null, 2))
