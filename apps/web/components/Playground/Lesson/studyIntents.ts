// The study space's "intelligence": it reads what a learner types and decides
// which interactive card answers it best, using only the lesson in front of
// them and the native explorers. It runs in the browser with no model, so
// every card it builds can be traced back to the lesson text it came from.

import { choosePlayground, type PlaygroundKind } from './lessonPlaygrounds'
import { lessonBlocks, lessonCloze, lessonMaterial, type ClozeItem, type PracticeItem, type WorkedExample } from './lessonContent'
import type { AiStudyCard } from './aiStudyCards'

export type Passage = { text: string; section: string }

export type StudyCard =
  | { kind: 'overview'; objective?: string; points: Passage[] }
  | { kind: 'explain'; query: string; passages: Passage[]; terms: string[] }
  | { kind: 'steps'; example: WorkedExample; steps: string[]; index: number }
  | { kind: 'practice'; items: PracticeItem[] }
  | { kind: 'quiz'; questions: QuizQuestion[] }
  | { kind: 'words'; items: ClozeItem[] }
  | { kind: 'visual'; playground: PlaygroundKind; mode: string }
  | { kind: 'recall' }
  | { kind: 'outside'; query: string }
  | { kind: 'ai'; query: string; card: AiStudyCard }

export type QuizQuestion =
  | { type: 'number'; prompt: string; item: PracticeItem }
  | { type: 'word'; item: ClozeItem }

export type StudyIntent = StudyCard['kind']

export type LessonIndex = {
  name: string
  courseName?: string
  objective?: string
  passages: Passage[]
  examples: WorkedExample[]
  practice: PracticeItem[]
  cloze: ClozeItem[]
  visual: { playground: PlaygroundKind; mode: string } | null
}

const SKIP_SECTION = /worked example|practice|self-check|answers?|source|reference/i
const SKIP_TEXT = /^(Learning objective|Example|Solution|Answer|Compare your|Work these out|\d{1,2}[.)])/i

/** Splits a lesson into explanation sentences, each labelled with its section heading. */
export function indexLesson(content: unknown, name: string, courseName?: string): LessonIndex {
  const material = lessonMaterial(content)
  const passages: Passage[] = []
  let section = name
  for (const block of lessonBlocks(content)) {
    if (block.kind === 'heading') { section = block.text; continue }
    if (block.kind !== 'paragraph' || SKIP_TEXT.test(block.text) || SKIP_SECTION.test(section)) continue
    for (const sentence of block.text.split(/(?<=[.!?])\s+(?=[A-Z(])/)) {
      const text = sentence.trim()
      if (text.split(/\s+/).length >= 5) passages.push({ text, section })
    }
  }
  const choice = choosePlayground(name, courseName)
  return {
    name,
    courseName,
    objective: material.objective,
    passages: passages.slice(0, 200),
    examples: material.examples,
    practice: material.practice,
    cloze: lessonCloze(content, name, 6),
    visual: choice.kind === 'lesson' ? null : { playground: choice.kind, mode: choice.mode },
  }
}

const STOP = new Set(('a an the of to in on for and or is are was be it its this that these those what which who how why when where do does did can could would should will i me my you your we our please tell show give help explain about with from by as at into than then there their them they so if not no yes just more less very really some any all each one two lesson topic idea ideas another again different next similar else other me us want like know learn understand mean means meaning thing things through example examples step steps walk please let give try see own words back time').split(' '))

export function keywords(text: string) {
  return [...new Set((text.toLowerCase().normalize('NFKC').match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter(word => word.length > 2 && !STOP.has(word))
    .map(stem))]
}

/** A light stemmer so "angles", "angled" and "angle" meet. */
function stem(word: string) {
  return word.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s)$/, '').replace(/(.)\1$/, '$1') || word
}

/** The lesson section a quoted sentence comes from, when it can be found. */
export function sectionOf(index: LessonIndex, quote: string) {
  const squash = (value: string) => value.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim()
  const target = squash(quote)
  return index.passages.find(passage => squash(passage.text).includes(target) || target.includes(squash(passage.text)))?.section
}

/** Ranks passages by how many of the query's words they share, rarer words counting more. */
export function findPassages(index: LessonIndex, query: string, limit = 3): Passage[] {
  const words = keywords(query)
  if (!words.length) return []
  const docs = index.passages.map(passage => ({ passage, words: new Set(keywords(passage.text)) }))
  const df = new Map(words.map(word => [word, docs.filter(doc => doc.words.has(word)).length]))
  return docs
    .map(doc => ({
      passage: doc.passage,
      score: words.reduce((sum, word) => sum + (doc.words.has(word) ? Math.log(1 + docs.length / (df.get(word) || 1)) : 0), 0),
    }))
    .filter(entry => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(entry => entry.passage)
}

/** Splits a worked solution into steps a learner can reveal one at a time. */
export function solutionSteps(solution: string) {
  const parts = solution
    .split(/;\s+|(?<=[.!?])\s+(?=[A-Z0-9(−-])|,\s+(?:so|then|and so)\s+/)
    .map(part => part.trim().replace(/[.;]$/, ''))
    .filter(Boolean)
  return parts.length ? parts : [solution]
}

const INTENTS: [StudyIntent, RegExp][] = [
  ['quiz', /\b(quiz|test me|check (me|my)|am i ready|revise|revision)\b/i],
  ['steps', /\b(step[- ]by[- ]step|steps|how (do|to|can) (i|you|we)|work(ed)? (it |through|example)|solve|example|walk me)\b/i],
  ['practice', /\b(practi[cs]e|exercise|let me try|try (one|some|it)|question|problems?|give me (one|some|a))\b/i],
  ['words', /\b(key ?words?|key terms|vocab\w*|definitions?|define|spell\w*)\b/i],
  ['visual', /\b(show|draw|picture|diagram|visual|visuali[sz]e|explore|play|slider|interactive|model|simulat)\w*/i],
  ['overview', /\b(summary|summari[sz]e|recap|overview|main ideas?|key points|tl;?dr|in short)\b/i],
  ['recall', /\b(explain it back|my own words|reflect|recall)\b/i],
]

/** The kind of card a request is asking for, before looking at the lesson. */
export function detectIntent(query: string): StudyIntent {
  for (const [intent, pattern] of INTENTS) if (pattern.test(query)) return intent
  return 'explain'
}

/** Picks an explorer for a request: the lesson's own, or one the request names. */
function visualFor(index: LessonIndex, query: string) {
  // In a Mathematics course the request may name another topic ("show me
  // fractions"). Elsewhere only the lesson's own explorer is offered, so a
  // Science question about "factors" doesn't open the factor finder.
  const named = choosePlayground(query, index.courseName)
  if (named.kind !== 'lesson') return { playground: named.kind, mode: named.mode }
  return index.visual
}

/**
 * Builds the card that answers a learner's request from this lesson. When the
 * lesson has nothing for it, the answer says so and offers the study
 * assistant instead of guessing.
 */
export function planStudyCard(index: LessonIndex, query: string, seen = 0): StudyCard {
  const intent = detectIntent(query)
  const pattern = INTENTS.find(([kind]) => kind === intent)?.[1]
  const topicWords = keywords(pattern ? query.replace(new RegExp(pattern.source, 'gi'), ' ') : query)

  // A request that names a topic ("how do I bake a cake?") only gets lesson
  // material when the lesson is about that topic; requests with no topic
  // words ("walk me through an example") always do.
  const relevant = !topicWords.length || coverage(index, topicWords) >= 0.5

  if (intent === 'visual') {
    const named = choosePlayground(query, index.courseName)
    if (named.kind !== 'lesson') return { kind: 'visual', playground: named.kind, mode: named.mode }
    if (index.visual && relevant) return { kind: 'visual', ...index.visual }
  }
  if (!relevant) return { kind: 'outside', query }
  if (intent === 'steps' && index.examples.length) {
    const ranked = topicWords.length
      ? [...index.examples].sort((a, b) => overlap(b, topicWords) - overlap(a, topicWords))
      : index.examples
    const example = ranked[topicWords.length ? 0 : seen % ranked.length]
    return { kind: 'steps', example, steps: solutionSteps(example.solution), index: index.examples.indexOf(example) }
  }
  if (intent === 'practice' && index.practice.length) return { kind: 'practice', items: index.practice }
  if (intent === 'quiz') {
    const questions = buildQuiz(index)
    if (questions.length) return { kind: 'quiz', questions }
  }
  if (intent === 'words' && index.cloze.length) return { kind: 'words', items: index.cloze }
  if (intent === 'overview') return overview(index)
  if (intent === 'recall') return { kind: 'recall' }

  const passages = findPassages(index, query)
  if (passages.length) return { kind: 'explain', query, passages, terms: keywords(query) }
  // A request with no topic words ("explain this", "help") gets the overview.
  if (!topicWords.length && !keywords(query).length) return overview(index)
  const visual = visualFor(index, query)
  if (visual && choosePlayground(query, index.courseName).kind !== 'lesson') return { kind: 'visual', ...visual }
  return { kind: 'outside', query }
}

/** The share of the request's topic words that appear anywhere in the lesson. */
function coverage(index: LessonIndex, words: string[]) {
  const vocabulary = new Set(keywords([
    index.name, index.objective ?? '', ...index.passages.map(p => p.text),
    ...index.examples.flatMap(e => [e.question, e.solution]), ...index.practice.map(p => p.question),
  ].join(' ')))
  return words.filter(word => vocabulary.has(word)).length / words.length
}

function overlap(example: WorkedExample, words: string[]) {
  const text = new Set(keywords(`${example.question} ${example.solution}`))
  return words.filter(word => text.has(word)).length
}

export function overview(index: LessonIndex): StudyCard {
  const bySection = new Map<string, Passage>()
  for (const passage of index.passages) if (!bySection.has(passage.section)) bySection.set(passage.section, passage)
  const points = [...bySection.values()]
  if (points.length < 3) for (const passage of index.passages) if (!points.includes(passage) && points.length < 4) points.push(passage)
  return { kind: 'overview', objective: index.objective, points: points.slice(0, 4) }
}

/** Up to five mixed questions: numeric ones the lesson can mark, then key words. */
export function buildQuiz(index: LessonIndex): QuizQuestion[] {
  const numeric = index.practice.filter(item => item.value).map(item => ({ type: 'number' as const, prompt: item.question, item }))
  const words = index.cloze.map(item => ({ type: 'word' as const, item }))
  const out: QuizQuestion[] = []
  while (out.length < 5 && (numeric.length || words.length)) {
    const next = (out.length % 2 === 0 ? numeric.shift() : words.shift()) ?? numeric.shift() ?? words.shift()
    if (next) out.push(next)
  }
  return out
}

/** Suggestions shown before the learner types, all things this lesson can answer. */
export function starterPrompts(index: LessonIndex) {
  const prompts: { label: string; query: string }[] = [{ label: 'Give me the key points', query: 'Summarise this lesson' }]
  if (index.visual) prompts.push({ label: 'Show me visually', query: 'Show me this visually' })
  if (index.examples.length) prompts.push({ label: 'Walk me through an example', query: 'Walk me through an example step by step' })
  if (buildQuiz(index).length) prompts.push({ label: 'Quiz me', query: 'Quiz me on this lesson' })
  if (index.practice.length) prompts.push({ label: 'Let me practise', query: 'Let me practise' })
  if (index.cloze.length) prompts.push({ label: 'Key words', query: 'Key words' })
  prompts.push({ label: 'Explain it back', query: 'Explain it back in my own words' })
  return prompts.slice(0, 6)
}

/** Follow-ups offered under a card, so the next step is one tap away. */
export function followUps(card: StudyCard, index: LessonIndex) {
  const all = starterPrompts(index)
  const skip: Record<StudyIntent, string[]> = {
    overview: ['Give me the key points'], explain: [], steps: [], practice: ['Let me practise'], quiz: ['Quiz me'],
    words: ['Key words'], visual: ['Show me visually'], recall: ['Explain it back'], outside: [], ai: [],
  }
  const extra = card.kind === 'steps' && index.examples.length > 1
    ? [{ label: 'Another example', query: 'Walk me through another example step by step' }]
    : card.kind === 'ai' ? card.card.suggestions.map(suggestion => ({ label: suggestion, query: suggestion })) : []
  return [...extra, ...all.filter(prompt => !skip[card.kind].includes(prompt.label))].slice(0, 4)
}
