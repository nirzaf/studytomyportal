import { useCallback } from 'react'
import { spokenForm } from '../voice'
import { recordings } from './recordings'
import { useNarrator } from '../narration'

export function useVoice(enableWorker = false) {
  const voice = useNarrator(enableWorker)
  const { say } = voice
  const read = useCallback((text: string) => {
    const recording = recordings.get(text)
    if (!recording) return say(spokenForm(text))
    const [group, start, seconds] = recording
    return say(text, [{ path: '/tomy-' + group + '-v1.mp3', start, seconds }])
  }, [say])
  return { ...voice, say: read }
}
