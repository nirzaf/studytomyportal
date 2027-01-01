import { useCallback } from 'react'
import { spokenForm } from '../voice'
import { recordings } from './recordings'
import { useNarrator } from '../narration'
import type { Clip } from '../speech'
import replies from '../assets/replies/manifest.json'

const responses = new Map(replies.entries.map(entry => [entry.text, entry]))

/** Never encode a choice, activity or private passage in a request. */
export function lineClips(lines: readonly string[]): Clip[] | undefined {
  const clips: Clip[] = []
  for (const line of lines) {
    const reply = responses.get(line)
    if (reply) {
      clips.push({ path: replies.path, start: reply.start, seconds: reply.seconds, line, optional: lines.length > 1 })
      continue
    }
    const recording = recordings.get(line)
    if (!recording) return
    const [group, start, seconds] = recording
    clips.push({ path: '/tomy-' + group + '-v1.mp3', start, seconds, line })
  }
  return clips
}

export function useVoice(enableWorker = false) {
  const voice = useNarrator(enableWorker)
  const { say } = voice
  const read = useCallback((text: string, reaction?: string) => {
    let includeReaction = !!reaction
    if (includeReaction) {
      try { includeReaction = localStorage.getItem('studytomy:disable-challenge-replies') !== '1' }
      catch { /* The default works without storage. */ }
    }
    const lines = reaction && includeReaction ? [reaction, text] : [text]
    return say(lines.map(spokenForm).join(' '), lineClips(lines))
  }, [say])
  return { ...voice, say: read }
}
