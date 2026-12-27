// Reads a lesson page (the editor's JSON document) into the pieces a lesson
// playground can reuse: its worked examples, its practice questions with the
// lesson's own self-check answers, and the key terms the author marked in bold.
// Everything here is pure so it can be tested against the course export.

import { parseNumericAnswer, stripUnit, type Rational } from './rational'

type DocNode = {
  type?: string
  text?: string
  attrs?: Record<string, unknown>
  marks?: { type?: string }[]
  content?: DocNode[]
}

export type LessonBlock = { kind: 'heading' | 'paragraph' | 'math'; text: string; bold: string[] }

export type WorkedExample = { question: string; solution: string }

export type PracticeItem = {
  question: string
  /** The lesson's own self-check answer, as written. */
  answer?: string
  /** Set only when the self-check answer ends in one clear number. */
  value?: Rational
}

export type LessonMaterial = {
  objective?: string
  examples: WorkedExample[]
  practice: PracticeItem[]
  keyTerms: string[]
}

const MAX_BLOCKS = 400

function nodeText(node: DocNode, bold: string[], depth = 0): string {
  if (depth > 20) return ''
  if (node.type === 'text') {
    const text = typeof node.text === 'string' ? node.text : ''
    if (node.marks?.some(mark => mark?.type === 'bold')) bold.push(text)
    return text
  }
  if (node.type === 'hardBreak') return ' '
  if (node.type === 'inlineMath' || node.type === 'blockMathEquation') {
    const equation = node.attrs?.math_equation ?? node.attrs?.latex
    return typeof equation === 'string' ? equation : ''
  }
  return (Array.isArray(node.content) ? node.content : []).map(child => nodeText(child, bold, depth + 1)).join('')
}

/** Flattens the top-level blocks of a lesson page, lists included. */
export function lessonBlocks(content: unknown): LessonBlock[] {
  const blocks: LessonBlock[] = []
  const visit = (node: DocNode, depth: number) => {
    if (blocks.length >= MAX_BLOCKS || depth > 6 || !node || typeof node !== 'object') return
    if (node.type === 'heading' || node.type === 'paragraph' || node.type === 'blockMathEquation') {
      const bold: string[] = []
      const text = nodeText(node, bold).replace(/\s+/g, ' ').trim()
      if (text) blocks.push({ kind: node.type === 'heading' ? 'heading' : node.type === 'paragraph' ? 'paragraph' : 'math', text, bold })
      return
    }
    for (const child of Array.isArray(node.content) ? node.content : []) visit(child, depth + 1)
  }
  if (content && typeof content === 'object') visit(content as DocNode, 0)
  return blocks
}

/** Plain text of the whole lesson, used to choose and label a playground. */
export function lessonPlainText(content: unknown) {
  return lessonBlocks(content).map(block => block.text).join('\n')
}

const EXAMPLE = /^Example\s*\d*\s*[:.]\s*/i
const SOLUTION = /^(Solution|Answer)\s*[:.]\s*/i
const NUMBERED = /^(\d{1,2})[.)]\s+/
const WORDED = /^(verify|show|explain|prove|check|can|does|do|is|are|describe|draw|name|why)\b/i

function section(blocks: LessonBlock[], pattern: RegExp) {
  const start = blocks.findIndex(block => block.kind === 'heading' && pattern.test(block.text))
  if (start < 0) return []
  const out: LessonBlock[] = []
  for (const block of blocks.slice(start + 1)) {
    if (block.kind === 'heading') break
    out.push(block)
  }
  return out
}

function numbered(blocks: LessonBlock[]) {
  const items = new Map<number, string>()
  for (const block of blocks) {
    const match = NUMBERED.exec(block.text)
    if (match) items.set(Number(match[1]), block.text.slice(match[0].length).trim())
  }
  return items
}

/** The single number a self-check answer ends in, or nothing when it is not clear. */
export function finalAnswerValue(answer: string): Rational | undefined {
  // "No, because ..." and other worded answers are compared by the learner.
  let value = answer.replace(/[.\s]+$/, '').trim()
  const equals = value.lastIndexOf('=')
  if (equals >= 0) value = value.slice(equals + 1).trim()
  return parseNumericAnswer(stripUnit(value)) ?? undefined
}

export function lessonMaterial(content: unknown): LessonMaterial {
  const blocks = lessonBlocks(content)
  const objectiveBlock = blocks.find(block => /^Learning objective\s*:/i.test(block.text))
  const objective = objectiveBlock?.text.replace(/^Learning objective\s*:\s*/i, '').trim()

  const examples: WorkedExample[] = []
  let pending: string | null = null
  for (const block of blocks) {
    if (EXAMPLE.test(block.text)) pending = block.text.replace(EXAMPLE, '').trim()
    else if (pending && SOLUTION.test(block.text)) {
      examples.push({ question: pending, solution: block.text.replace(SOLUTION, '').trim() })
      pending = null
    }
  }

  const questions = numbered(section(blocks, /practice|exercise|try these/i))
  const answers = numbered(section(blocks, /self-check|answers?/i))
  const practice: PracticeItem[] = [...questions.entries()]
    .sort(([a], [b]) => a - b)
    .map(([index, question]) => {
      const answer = answers.get(index)
      // "Verify…", "Can…?" and "Explain…" ask for reasoning, so the learner compares.
      const numeric = answer && !WORDED.test(question)
      return { question, answer, value: numeric ? finalAnswerValue(answer) : undefined }
    })

  const labels = /^(Learning objective|Example|Solution|Answer|Source|Note)\b/i
  const keyTerms = [...new Set(blocks.flatMap(block => block.bold)
    .map(term => term.replace(/[:.\s]+$/, '').trim())
    .filter(term => term.length >= 3 && term.length <= 40 && !labels.test(term) && !NUMBERED.test(`${term} `)))]

  return { objective, examples: examples.slice(0, 6), practice: practice.slice(0, 8), keyTerms: keyTerms.slice(0, 12) }
}

const INSTRUCTION = /^(print|cut|fold|mark|build|draw|use|start|make|write|work|try|look|compare|fill|read|count|list|check|ask|label|colour|color)\b/i

/** Where a whole word (not part of a longer word) first appears. */
function wordIndex(sentence: string, word: string) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = new RegExp(`(^|[^\\p{L}-])(${escaped})(?![\\p{L}-])`, 'iu').exec(sentence)
  return match ? match.index + match[1].length : -1
}

export type ClozeItem = { before: string; answer: string; after: string }

const STOPWORDS = new Set(('about above after again against because before being below between both could does doing during each every from further have having here into itself more most other ought same should some such than that their theirs them then there these they this those through under until very were what when where which while whom why with would your yours also using used uses show shows find found given gives example examples answer answers lesson notebook below write written work check').split(' '))

function keyWord(sentence: string, preferred: Set<string>, frequency: Map<string, number>) {
  // The first word of a sentence is usually an instruction ("Build", "Start"), not a key term.
  const words = (sentence.match(/[A-Za-z][A-Za-z-]{4,}/g) ?? []).filter((word, index) => index > 0 || !sentence.startsWith(word))
  const candidates = words.filter(word => !STOPWORDS.has(word.toLowerCase()))
  if (!candidates.length) return null
  const score = (word: string) => (preferred.has(word.toLowerCase()) ? 100 : 0) + Math.min(frequency.get(word.toLowerCase()) ?? 0, 5) * 10 + word.length
  return [...candidates].sort((a, b) => score(b) - score(a))[0]
}

/**
 * Fill-in-the-word sentences taken from the lesson itself. A bold term the
 * author marked is blanked where it appears; otherwise the most specific word
 * of an explanatory sentence is, preferring words from the lesson title.
 */
export function lessonCloze(content: unknown, title = '', limit = 5): ClozeItem[] {
  const blocks = lessonBlocks(content)
  const material = lessonMaterial(content)
  const preferred = new Set((title.match(/[A-Za-z][A-Za-z-]{4,}/g) ?? []).map(word => word.toLowerCase()))
  const skip = /^(Learning objective|Example|Solution|Answer|Source|Compare your|Work these out|\d{1,2}[.)])/i
  const frequency = new Map<string, number>()
  for (const word of blocks.map(block => block.text).join(' ').toLowerCase().match(/[a-z][a-z-]{4,}/g) ?? []) {
    frequency.set(word, (frequency.get(word) ?? 0) + 1)
  }
  // Explanations only: leave out examples, practice, answers, activities and references.
  const outside = /worked example|practice|self-check|answers?|source|reference|activity|build|make|print|investigat/i
  let heading = ''
  const sentences = blocks
    .filter(block => {
      if (block.kind === 'heading') heading = block.text
      return block.kind === 'paragraph' && !skip.test(block.text) && !outside.test(heading)
    })
    .flatMap(block => block.text.split(/(?<=[.!?])\s+(?=[A-Z])/))
    .map(sentence => sentence.trim())
    .filter(sentence => {
      const words = sentence.split(/\s+/).length
      return words >= 6 && words <= 40 && !/[=×÷\\]/.test(sentence) && !INSTRUCTION.test(sentence)
    })

  const items: ClozeItem[] = []
  const used = new Set<string>()
  for (const sentence of sentences) {
    if (items.length >= limit) break
    const term = material.keyTerms.find(t => sentence.toLowerCase().includes(t.toLowerCase()) && !used.has(t.toLowerCase()))
      ?? keyWord(sentence, preferred, frequency)
    if (!term || used.has(term.toLowerCase())) continue
    const at = wordIndex(sentence, term)
    if (at < 0) continue
    used.add(term.toLowerCase())
    items.push({ before: sentence.slice(0, at), answer: sentence.slice(at, at + term.length), after: sentence.slice(at + term.length) })
  }
  return items
}

export function matchesWord(input: string, answer: string) {
  const clean = (value: string) => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  return clean(input).length > 0 && clean(input) === clean(answer)
}
