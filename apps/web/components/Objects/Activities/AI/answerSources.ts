// What an Ask AI answer was given to read, and which of those places the
// answer itself names. The server sends the list (the lesson, then indexed
// media pages and timestamps); this module only matches the answer's own
// "page 4" or "3:12" mentions against it, so a citation can never point at a
// page or moment the lesson did not provide.

import { formatTimestamp, sourceLocation, type CopilotSource } from '@/lib/copilot/sources'

export type AnswerSource = CopilotSource & { context_limited?: boolean }

export type CitationSegment =
  | { kind: 'text'; text: string }
  | { kind: 'cite'; text: string; number: number; source: AnswerSource }

export type AnswerCitations = {
  /** The lesson the answer was grounded on, when the server described it. */
  lesson: AnswerSource | null
  /** Located sources the answer mentions, in order of first mention. */
  cited: AnswerSource[]
  /** Split one text run into plain text and numbered citations. */
  split: (_text: string) => CitationSegment[]
}

const PAGE = String.raw`\b(?:pages?|p\.|pp\.)\s*(\d{1,5})(?:\s*(?:-|–|to|and)\s*\d{1,5})?`
const TIME = String.raw`\b(\d{1,7}):([0-5]\d)\b`
const MENTION = () => new RegExp(`${PAGE}|${TIME}`, 'gi')

function isMedia(source: AnswerSource, kind: 'page' | 'time') {
  const type = (source.source_type || '').toLowerCase()
  return kind === 'page'
    ? type.includes('pdf') || type.includes('document')
    : type.includes('video') || type.includes('audio') || type.includes('transcript')
}

function keyFor(source: AnswerSource): string | null {
  const location = sourceLocation(source)
  if (!location) return null
  if (location.kind === 'page') return isMedia(source, 'page') ? `page:${location.page}` : null
  return isMedia(source, 'time') ? `time:${location.seconds}` : null
}

/** The visible label for a located source, such as "Video 03:12" or "PDF page 4". */
export function locatedLabel(source: AnswerSource): string {
  const location = sourceLocation(source)
  const type = (source.source_type || '').toLowerCase()
  if (location?.kind === 'page') return `PDF page ${location.page}`
  if (location?.kind === 'time') return `${type.includes('audio') ? 'Audio' : 'Video'} ${formatTimestamp(location.seconds)}`
  return source.title || source.activity_name || ''
}

export function isAnswerSourceList(value: unknown): value is AnswerSource[] {
  return Array.isArray(value) && value.every(item => item && typeof item === 'object' && !Array.isArray(item))
}

/**
 * Build the citation view for one answer. Pure: the same answer and sources
 * always produce the same numbering, so streaming and saved turns agree.
 */
export function answerCitations(answer: string, sources: AnswerSource[] | undefined): AnswerCitations {
  const list = Array.isArray(sources) ? sources : []
  const lesson = list.find(source => source.source_type === 'lesson') ?? null
  const byKey = new Map<string, AnswerSource>()
  for (const source of list) {
    const key = keyFor(source)
    if (key && !byKey.has(key)) byKey.set(key, source)
  }

  const numbers = new Map<AnswerSource, number>()
  const cited: AnswerSource[] = []
  const lookup = (match: RegExpExecArray) => {
    const key = match[1] !== undefined
      ? `page:${Number(match[1])}`
      : `time:${Number(match[2]) * 60 + Number(match[3])}`
    return byKey.get(key) ?? null
  }

  if (byKey.size) {
    const pattern = MENTION()
    for (let match = pattern.exec(answer); match; match = pattern.exec(answer)) {
      const source = lookup(match)
      if (source && !numbers.has(source)) {
        numbers.set(source, cited.length + 1)
        cited.push(source)
      }
    }
  }

  function split(text: string): CitationSegment[] {
    if (!numbers.size || !text) return [{ kind: 'text', text }]
    const segments: CitationSegment[] = []
    const pattern = MENTION()
    let last = 0
    for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
      const source = lookup(match)
      const number = source ? numbers.get(source) : undefined
      if (!source || !number) continue
      const end = match.index + match[0].length
      if (match.index > last) segments.push({ kind: 'text', text: text.slice(last, match.index) })
      segments.push({ kind: 'cite', text: match[0], number, source })
      last = end
    }
    if (last < text.length) segments.push({ kind: 'text', text: text.slice(last) })
    return segments
  }

  return { lesson, cited, split }
}
