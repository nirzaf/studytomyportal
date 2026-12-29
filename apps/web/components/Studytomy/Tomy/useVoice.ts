import { useCallback } from 'react'
import { recordings } from './recordings'
import { useNarrator } from './runtime/narration'

export function useVoice() {
  const voice = useNarrator(process.env.NEXT_PUBLIC_TOMY_NEURAL === '1')
  const { say } = voice
  const read = useCallback((text: string) => {
    const recording = recordings.get(text)
    if (!recording) return say(text)
    const [group, start, seconds] = recording
    return say(text, [{ path: '/tomy-' + group + '-v1.mp3', start, seconds }])
  }, [say])
  return { ...voice, say: read }
}
