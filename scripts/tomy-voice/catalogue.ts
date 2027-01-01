import { challengeDialogue } from '../../packages/tomy/panel/dialogue'
import { readFileSync } from 'node:fs'
import { spokenForm } from '../../packages/tomy/voice'

const source = readFileSync(new URL('../../packages/tomy/study-tips.tsv', import.meta.url), 'utf8')
const groups = ['1–3', '4–6', '7–9', '10–11', '12–13', 'Adults']
const ids = new Set<string>()
const lines = new Set<string>()
let band = -1
const approved = []
for (const row of source.trim().split(/\r?\n/)) {
  if (row === groups[band + 1]) { band++; continue }
  const [emotion, text, extra] = row.split('\t')
  if (band < 0 || !text || extra || !/^[a-z]+$/.test(emotion) || text.length > 150 || lines.has(text))
    throw Error('Invalid or repeated study tip')
  const id = 'tip-' + band + '-' + text.toLowerCase().replace(/[^a-z]+/g, '-').slice(0, 36)
  if (ids.has(id)) throw Error('Duplicate tip ID')
  ids.add(id)
  lines.add(text)
  approved.push({id, audience: groups[band], emotion, text, spoken: spokenForm(text)})
}
for (const group of groups) {
  const entries = approved.filter(line => line.audience === group)
  if (new Set(entries.map(line => line.emotion)).size !== 14) throw Error('Missing emotional range')
}
if (process.argv.includes('--include-replies')) {
  for (const [emotion, replies] of Object.entries(challengeDialogue)) {
    for (const text of replies) {
      if (!text.trim() || lines.has(text)) throw Error('Invalid or repeated challenge line')
      lines.add(text)
      const id = 'reply-' + text.toLowerCase().replace(/[^a-z]+/g, '-').slice(0, 48)
      if (ids.has(id)) throw Error('Duplicate challenge ID')
      ids.add(id)
      approved.push({id, audience: 'challenge', emotion, text, spoken: spokenForm(text)})
    }
  }
}
console.log(JSON.stringify(approved))
