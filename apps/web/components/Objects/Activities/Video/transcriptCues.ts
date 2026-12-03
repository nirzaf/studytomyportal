export type TranscriptCue = { start: number; end: number; text: string }

const MAX_CUE_COUNT = 12_000
export const MAX_TRANSCRIPT_BYTES = 2_000_000
const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', nbsp: ' ', lrm: '\u200e', rlm: '\u200f',
}

function timestamp(value: string): number | null {
  const match = /^(?:(\d{2,}):)?([0-5]\d):([0-5]\d)\.(\d{3})$/.exec(value)
  if (!match) return null
  const seconds = Number(match[1] || 0) * 3600 + Number(match[2]) * 60 + Number(match[3]) + Number(match[4]) / 1000
  return Number.isFinite(seconds) ? seconds : null
}

export function captionCues(vtt: string): TranscriptCue[] {
  if (vtt.length > MAX_TRANSCRIPT_BYTES) return []
  const lines = vtt.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n')
  if (!/^WEBVTT(?:[ \t].*)?$/.test(lines[0])) return []
  const cues: TranscriptCue[] = []
  let index = lines.findIndex((line) => !line.trim())
  if (index < 0) return cues

  while (index < lines.length && cues.length < MAX_CUE_COUNT) {
    while (index < lines.length && !lines[index].trim()) index++
    const startLine = index
    while (index < lines.length && lines[index].trim()) index++
    if (index <= startLine || /^(?:NOTE|STYLE|REGION)(?:[ \t]|$)/.test(lines[startLine])) continue
    const marker = lines[startLine].includes('-->') ? startLine : startLine + 1
    if (marker >= index) continue

    const timing = /^\s*(\S+)\s+-->\s+(\S+)(?:\s|$)/.exec(lines[marker])
    if (!timing) continue
    const start = timestamp(timing[1])
    const end = timestamp(timing[2])
    if (start === null || end === null || end <= start) continue

    const text = lines.slice(marker + 1, index).join(' ')
      .replace(/<[^<>]*>/g, '')
      .replace(/&(amp|lt|gt|nbsp|lrm|rlm);/g, (_, key) => ENTITIES[key])
      .replace(/\s+/g, ' ').trim()
    if (text) cues.push({ start, end, text })
  }

  return cues.sort((a, b) => a.start - b.start)
}

export function matchTranscript(
  cues: TranscriptCue[], query: string, start = 0, end: number | null = null,
): TranscriptCue[] {
  const terms = query.normalize('NFC').toLowerCase().trim().split(/\s+/).filter(Boolean)
  return cues.filter((cue) => {
    if (cue.end <= start || (end !== null && cue.start >= end)) return false
    if (!terms.length) return true
    const text = cue.text.normalize('NFC').toLowerCase()
    return terms.every((term) => text.includes(term))
  })
}

export function transcriptSeekTime(
  cue: TranscriptCue, start = 0, end: number | null = null, duration = Infinity,
): number | null {
  const target = Math.max(cue.start, start)
  const mediaEnd = Number.isFinite(duration) && duration > 0 ? duration : Infinity
  return target < Math.min(cue.end, end ?? Infinity, mediaEnd) ? target : null
}

export function transcriptClock(time: number): string {
  const total = Math.floor(time)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor(total / 60) % 60
  const seconds = String(total % 60).padStart(2, '0')
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`
}
