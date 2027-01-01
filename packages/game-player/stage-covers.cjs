// Both applications serve the same immutable illustrations from their own origin.
const { copyFileSync, mkdirSync, readdirSync } = require('node:fs')
const { join } = require('node:path')

exports.stageCovers = function stageCovers(publicDir, { portal = false } = {}) {
  const source = join(__dirname, 'covers')
  // Portal resolves root public files before the organisation route rewrite.
  const target = portal ? publicDir : join(publicDir, 'game-covers')
  mkdirSync(target, { recursive: true })
  for (const name of readdirSync(source)) {
    if (!/^[a-z0-9-]+\.webp$/.test(name)) continue
    if (portal && !name.endsWith('-480.webp')) continue
    copyFileSync(join(source, name), join(target, portal ? 'game-cover-' + name : name))
  }
}
