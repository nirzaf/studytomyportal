// Both applications serve the same immutable illustrations from their own origin.
const { copyFileSync, mkdirSync, readdirSync } = require('node:fs')
const { join } = require('node:path')

exports.stageCovers = function stageCovers(publicDir, smallOnly = false) {
  const source = join(__dirname, 'covers')
  const target = join(publicDir, 'game-covers')
  mkdirSync(target, { recursive: true })
  for (const name of readdirSync(source)) {
    if (!/^[a-z0-9-]+\.webp$/.test(name)) continue
    if (smallOnly && !name.endsWith('-480.webp')) continue
    copyFileSync(join(source, name), join(target, name))
  }
}
