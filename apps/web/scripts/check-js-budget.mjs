/** Estimate first-load route assets from the pinned Next.js Turbopack build. */
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

// Adapted from LearnHouse #1376 (AGPL-3.0).
export const TRACKED_ROUTES = [
  '/orgs/[orgslug]/(withmenu)/page',
  '/orgs/[orgslug]/(withmenu)/courses/page',
  '/orgs/[orgslug]/(withmenu)/course/[courseuuid]/page',
  '/orgs/[orgslug]/(withmenu)/course/[courseuuid]/activity/[activityid]/page',
  '/orgs/[orgslug]/(withmenu)/search/page',
  '/auth/login/page',
  '/auth/signup/page',
  '/orgs/[orgslug]/dash/page',
  '/orgs/[orgslug]/dash/courses/page',
  '/editor/course/[courseid]/activity/[activityuuid]/edit/page',
]

function readManifest(file) {
  try {
    return readFileSync(file, 'utf8')
  } catch (error) {
    throw new Error(`Cannot read build manifest ${file}. Run bun run build first.`, { cause: error })
  }
}

function routeEntries(build, route) {
  const manifest = readManifest(join(build, 'server', 'app', `${route}_client-reference-manifest.js`))
  const marker = `__RSC_MANIFEST[${JSON.stringify(route)}] = `
  const start = manifest.indexOf(marker)
  if (start < 0) throw new Error(`Unrecognized client reference manifest for ${route}`)
  const { entryJSFiles } = JSON.parse(manifest.slice(start + marker.length).trim().replace(/;$/, ''))
  if (!entryJSFiles || typeof entryJSFiles !== 'object') {
    throw new Error(`Client reference manifest has no entries for ${route}`)
  }

  const page = `app${route}`
  const segments = route.replace(/\/page$/, '').split('/').filter(Boolean)
  const wanted = new Set([page])
  for (let depth = 0; depth <= segments.length; depth++) {
    const directory = ['app', ...segments.slice(0, depth)].join('/')
    for (const name of ['layout', 'template', 'loading', 'error', 'not-found']) {
      wanted.add(`${directory}/${name}`)
    }
  }
  const entries = []
  let pageDeclared = false
  for (const [key, chunks] of Object.entries(entryJSFiles)) {
    const marker = key.indexOf('/app/')
    const name = marker < 0 ? key : key.slice(marker + 1)
    if (!wanted.has(name)) continue
    if (!Array.isArray(chunks)) throw new Error(`Invalid bundle entry ${key}`)
    if (name === page) pageDeclared = true
    entries.push(...chunks)
  }
  if (!pageDeclared) throw new Error(`Client reference manifest has no page entry for ${route}`)
  return entries
}

function assetPath(asset) {
  const path = typeof asset === 'string' && asset.replace(/^\/?_next\//, '')
  if (!path || !/^static\/(?:[\w.-]+\/)*[\w.-]+\.js$/.test(path) || path.split('/').some((segment) => segment === '..' || segment === '.')) {
    throw new Error(`invalid JavaScript asset path: ${String(asset)}`)
  }
  return path
}

export function measureRouteBundles(build, routes = TRACKED_ROUTES) {
  const { rootMainFiles, polyfillFiles = [] } = JSON.parse(readManifest(join(build, 'build-manifest.json')))
  if (!Array.isArray(rootMainFiles) || !rootMainFiles.length || !Array.isArray(polyfillFiles)) {
    throw new Error('Build manifest has no root JavaScript assets')
  }

  const measured = new Map()
  const sizes = {}
  for (const route of routes) {
    const assets = new Set([...rootMainFiles, ...polyfillFiles, ...routeEntries(build, route)].map(assetPath))
    sizes[route] = 0
    for (const asset of assets) {
      if (!measured.has(asset)) {
        try {
          measured.set(asset, gzipSync(readFileSync(join(build, asset)), { level: 9 }).length)
        } catch (error) {
          throw new Error(`missing or unreadable asset for ${route}: ${asset}`, { cause: error })
        }
      }
      sizes[route] += measured.get(asset)
    }
  }
  return sizes
}

export function checkBudgets(sizes, budgets) {
  return Object.entries(sizes).filter(([route, bytes]) => {
    const budget = budgets?.[route]
    if (!Number.isSafeInteger(budget) || budget <= 0) throw new Error(`Missing or invalid budget for ${route}`)
    return bytes > budget * 1024
  }).map(([route]) => route)
}

function main() {
  const args = process.argv.slice(2)
  if (args.length && (args.length !== 1 || args[0] !== '--report')) throw new Error('Usage: check-js-budget.mjs [--report]')
  const reportOnly = args[0] === '--report'
  const sizes = measureRouteBundles(fileURLToPath(new URL('../.next/', import.meta.url)))
  const budgets = reportOnly ? {} : JSON.parse(readFileSync(new URL('./js-budget.json', import.meta.url), 'utf8'))
  const over = reportOnly ? [] : checkBudgets(sizes, budgets)
  for (const [route, bytes] of Object.entries(sizes)) {
    const budget = budgets[route]
    console.log(`${route}: ${(bytes / 1024).toFixed(2)} KiB gzip${budget ? ` / ${budget} KiB` : ''}${over.includes(route) ? ' (over budget)' : ''}`)
  }
  if (over.length) process.exitCode = 1
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    main()
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
