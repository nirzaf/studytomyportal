/** Stage the exact approved grouped TOMY audio in independent Next host
 * builds. Existing same-origin /tomy-…-v1.mp3 URLs never change. */
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const source = path.join(__dirname, 'assets', 'recordings')
const manifest = require('./assets/recordings/manifest.json')
const replies = require('./assets/replies/manifest.json')
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
function stageRecordings(publicDirectory) {
  require('./stage-tips.cjs').stageTips(publicDirectory)
  fs.mkdirSync(publicDirectory, { recursive: true })
  const replyName = 'tomy-replies-' + replies.sha256.slice(0, 16) + '-v1.mp3'
  if (!/^[a-f0-9]{64}$/.test(replies.sha256) || replies.path !== '/' + replyName ||
      replies.profile !== require('./assets/tips/manifest.json').profile)
    throw Error('Invalid challenge dialogue profile or path')
  const bank = fs.readFileSync(path.join(__dirname, 'assets', 'replies', replyName))
  if (sha(bank) !== replies.sha256) throw Error('Invalid challenge recording')
  const output = path.join(publicDirectory, replyName)
  if (!fs.existsSync(output) || sha(fs.readFileSync(output)) !== replies.sha256) {
    const temp = output + '.stage-' + process.pid
    fs.writeFileSync(temp, bank)
    fs.renameSync(temp, output)
  }
  for (const [name, expected] of Object.entries(manifest)) {
    if (!/^tomy-[a-z]+-v1\.mp3$/.test(name)) throw Error('Unsupported Tomy recording path')
    const bytes = fs.readFileSync(path.join(source, name))
    if (bytes.length !== expected.bytes || sha(bytes) !== expected.sha256) throw Error(`Tomy recording verification failed: ${name}`)
    const destination = path.join(publicDirectory, name)
    if (fs.existsSync(destination) && sha(fs.readFileSync(destination)) === expected.sha256) continue
    const temporary = destination + '.stage-' + process.pid
    fs.writeFileSync(temporary, bytes)
    fs.renameSync(temporary, destination)
  }
}
module.exports = { stageRecordings, manifest }
