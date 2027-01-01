/** Only signed-off, immutable filenames from the local build tree. */
const {createHash} = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const manifest = require('./assets/tips/manifest.json')
const sha = data => createHash('sha256').update(data).digest('hex')
function stageTips(dir, verify = false) {
  if (sha(fs.readFileSync(path.join(__dirname, 'voice-profile.json'))) !== manifest.profile)
    throw Error('Voice profile changed. Regenerate the study tips.')
  const unique = new Set()
  const source = path.join(__dirname,'assets','tips')
  for (const item of manifest.entries) {
    const name = item.path.slice(1)
    if (!/^tomy-tip-[a-f0-9]{16}-[a-f0-9]{16}\.mp3$/.test(name) || unique.has(name))
      throw Error('Unexpected voice path')
    unique.add(name)
    const data = fs.readFileSync(path.join(source,name))
    if (sha(data) !== item.sha256 || !name.endsWith(item.sha256.slice(0,16)+'.mp3'))
      throw Error('Invalid audio for '+item.id)
    if (!dir) continue
    const dest = path.join(dir,name)
    if (fs.existsSync(dest) && sha(fs.readFileSync(dest)) === item.sha256) continue
    if (verify) throw Error('Missing or invalid staged tip '+name)
    fs.mkdirSync(dir,{recursive:true})
    const temp = dest+'.stage-'+process.pid
    fs.writeFileSync(temp,data)
    fs.renameSync(temp,dest)
  }
  if (!unique.size || fs.readdirSync(source).some(name=>name.endsWith('.mp3') && !unique.has(name)))
    throw Error('Unexpected voice assets')
}
module.exports = {stageTips, manifest}
