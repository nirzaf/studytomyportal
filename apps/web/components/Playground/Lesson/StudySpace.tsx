'use client'

import dynamic from 'next/dynamic'
import { Fragment, useEffect, useId, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ArrowUp, BookOpenText, Brain, CircleHelp, Footprints, Lightbulb, ListChecks, MessageCircleQuestion,
  PencilLine, Shapes, Sparkles, Trophy,
} from 'lucide-react'
import { drafts } from '../../Studytomy/Tomy/policy'
import { practiceLink } from '../../Studytomy/Tomy/runtime/core'
import { EXPLORERS } from './explorers'
import { button, ClozeCard, input, PracticeCard, quietButton, RecallCard } from './lessonCards'
import { matchesWord } from './lessonContent'
import { checkNumericAnswer, type AnswerCheck } from './rational'
import {
  followUps, indexLesson, keywords, overview, planStudyCard, sectionOf, starterPrompts,
  type LessonIndex, type QuizQuestion, type StudyCard,
} from './studyIntents'
import type { AiStudyCard } from './aiStudyCards'

/** Opens the lesson's study assistant with a question typed in, without sending it. */
export type AskAssistant = (_question: string) => void

/** Asks the configured AI model for a study card about this lesson. */
export type StudyAi = (_question: string, _signal: AbortSignal) => Promise<AiStudyCard>

const Tomy = dynamic(() => import('../../Studytomy/Tomy/Tomy'), { ssr: false })

type Entry = { id: number; query: string | null; card: StudyCard; notice?: string }

const CARD_META: Record<StudyCard['kind'], { title: string; Icon: typeof Sparkles }> = {
  overview: { title: 'This lesson at a glance', Icon: Brain },
  explain: { title: 'From the lesson', Icon: Lightbulb },
  steps: { title: 'Step by step', Icon: Footprints },
  practice: { title: 'Your turn', Icon: PencilLine },
  quiz: { title: 'Quick quiz', Icon: ListChecks },
  words: { title: 'Key words', Icon: BookOpenText },
  visual: { title: 'Try it yourself', Icon: Shapes },
  recall: { title: 'Explain it back', Icon: MessageCircleQuestion },
  outside: { title: 'Not in this lesson', Icon: CircleHelp },
  ai: { title: 'Study assistant', Icon: Sparkles },
}

const chip = 'inline-flex min-h-10 items-center gap-1.5 rounded-full border border-primary/20 bg-background px-3.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none'

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/** Scrolls the lesson to the section a passage came from, so learners can read it in place. */
function showSection(section: string) {
  const heading = Array.from(document.querySelectorAll('h1, h2, h3, h4')).find(node => node.textContent?.trim() === section)
  heading?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  if (heading instanceof HTMLElement) {
    heading.setAttribute('tabindex', '-1')
    heading.focus({ preventScroll: true })
  }
}

function SourceChip({ section }: { section: string }) {
  return (
    <button type="button" onClick={() => showSection(section)}
      className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
      <BookOpenText className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="sr-only">Read in the lesson: </span>{section}
    </button>
  )
}

function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>
  const parts = text.split(/([\p{L}\p{N}]+)/u)
  return <>{parts.map((part, i) => terms.includes(keywords(part)[0] ?? '\u0000')
    ? <mark key={i} className="rounded bg-chart-2/40 px-0.5 text-foreground">{part}</mark>
    : <Fragment key={i}>{part}</Fragment>)}</>
}

function OverviewCard({ card }: { card: Extract<StudyCard, { kind: 'overview' }> }) {
  return (
    <div className="grid gap-3">
      {card.objective && <p className="text-base font-semibold leading-relaxed">{card.objective}</p>}
      {card.points.length > 0 ? (
        <ul className="grid gap-2">
          {card.points.map((point, i) => (
            <li key={i} className="grid gap-1.5 rounded-xl border border-border bg-background p-3">
              <p className="text-sm leading-relaxed">{point.text}</p>
              <div><SourceChip section={point.section} /></div>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-muted-foreground">This lesson has no written explanation to summarise. Watch or read it, then try explaining it back.</p>}
    </div>
  )
}

function ExplainCard({ card, askAssistant }: { card: Extract<StudyCard, { kind: 'explain' }>; askAssistant?: AskAssistant | null }) {
  return (
    <div className="grid gap-3">
      <ul className="grid gap-2">
        {card.passages.map((passage, i) => (
          <li key={i} className="grid gap-1.5 rounded-xl border border-border bg-background p-3">
            <p className="text-sm leading-relaxed"><Highlight text={passage.text} terms={card.terms} /></p>
            <div><SourceChip section={passage.section} /></div>
          </li>
        ))}
      </ul>
      {askAssistant && (
        <button type="button" className={`${quietButton} w-fit`} onClick={() => askAssistant(`Explain this in a simpler way, using only this lesson: ${card.query}`)}>
          Explain it another way with the study assistant
        </button>
      )}
    </div>
  )
}

function StepReveal({ steps, onDone }: { steps: string[]; onDone?: () => void }) {
  const [shown, setShown] = useState(0)
  const done = shown >= steps.length
  return (
    <div className="grid gap-3">
      <ol className="grid gap-2" aria-live="polite">
        {steps.slice(0, shown).map((step, i) => (
          <li key={i} className="flex gap-3 rounded-xl border border-border bg-background p-3 text-sm">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground" aria-hidden="true">{i + 1}</span>
            <span><span className="sr-only">Step {i + 1}: </span>{step}</span>
          </li>
        ))}
      </ol>
      {done ? (
        <div className="flex flex-wrap gap-2">
          <p role="status" className="w-full text-sm font-semibold">That is the whole method.</p>
          {onDone && <button type="button" className={button} onClick={onDone}>Now let me try one</button>}
        </div>
      ) : (
        <button type="button" className={`${button} w-fit`} onClick={() => setShown(value => value + 1)}>
          {shown === 0 ? 'Show the first step' : `Show step ${shown + 1} of ${steps.length}`}
        </button>
      )}
    </div>
  )
}

function StepsCard({ card, onAsk }: { card: Extract<StudyCard, { kind: 'steps' }>; onAsk: (_query: string) => void }) {
  return (
    <div className="grid gap-3">
      <p className="rounded-xl bg-secondary px-3 py-2 text-sm font-semibold text-secondary-foreground">Example {card.index + 1}: {card.example.question}</p>
      <p className="text-sm text-muted-foreground">Think about the first step, then reveal it.</p>
      <StepReveal steps={card.steps} onDone={() => onAsk('Let me practise')} />
    </div>
  )
}

function ChoiceQuiz({ items }: { items: AiStudyCard['quiz'] }) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const item = items[index]
  if (!item) {
    return (
      <div className="grid gap-3">
        <p role="status" className="flex items-center gap-2 text-lg font-bold"><Trophy className="h-6 w-6 text-chart-1" aria-hidden="true" />{score} of {items.length} correct</p>
        <button type="button" className={`${quietButton} w-fit`} onClick={() => { setIndex(0); setScore(0); setPicked(null) }}>Try again</button>
      </div>
    )
  }
  const answered = picked !== null
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1 text-sm font-semibold leading-relaxed">Question {index + 1} of {items.length}: {item.question}</legend>
      <div className="grid gap-2">
        {item.choices.map((choice, i) => {
          const right = answered && i === item.correct_choice
          const wrong = answered && i === picked && i !== item.correct_choice
          return (
            <button key={i} type="button" disabled={answered} aria-pressed={picked === i}
              onClick={() => { setPicked(i); if (i === item.correct_choice) setScore(value => value + 1) }}
              className={`min-h-11 rounded-xl border px-4 py-2 text-start text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${right ? 'border-primary bg-primary text-primary-foreground' : wrong ? 'border-destructive bg-destructive/10 text-foreground' : 'border-border bg-background hover:bg-secondary'}`}>
              {choice}{right ? ' ✓' : wrong ? ' ✗' : ''}
            </button>
          )
        })}
      </div>
      {answered && (
        <>
          <p role="status" className="text-sm">{picked === item.correct_choice ? 'Correct! ' : 'Not quite. '}{item.explanation}</p>
          <button type="button" className={`${button} w-fit`} onClick={() => { setIndex(value => value + 1); setPicked(null) }}>
            {index + 1 === items.length ? 'See my score' : 'Next question'}
          </button>
        </>
      )}
    </fieldset>
  )
}

export function AiCard({ query, card, lesson, onAsk, askAssistant }: {
  query: string
  card: AiStudyCard
  lesson: LessonIndex
  onAsk: (_query: string) => void
  askAssistant?: AskAssistant | null
}) {
  const visual = card.explorer ? EXPLORERS[card.explorer.playground] : null
  return (
    <div className="grid gap-3">
      <p className="text-base font-semibold">{card.title}</p>
      {card.explanation && <p className="whitespace-pre-line text-sm leading-relaxed">{card.explanation}</p>}
      {card.kind === 'steps' && <StepReveal steps={card.steps} onDone={() => onAsk('Let me practise')} />}
      {card.kind === 'quiz' && <ChoiceQuiz items={card.quiz} />}
      {visual && card.explorer && <div className="grid gap-2"><p className="text-sm font-semibold text-muted-foreground">{visual.title}</p><visual.Explorer mode={card.explorer.mode} /></div>}
      {card.quotes.length > 0 && (
        <div className="grid gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">From the lesson</p>
          {card.quotes.map((quote, i) => {
            const section = sectionOf(lesson, quote)
            return (
              <blockquote key={i} className="grid gap-1.5 border-s-4 border-chart-1 bg-background px-3 py-2 text-sm italic">
                “{quote}”
                {section && <div className="not-italic"><SourceChip section={section} /></div>}
              </blockquote>
            )
          })}
        </div>
      )}
      {!card.grounded && card.kind !== 'outside' && (
        <p className="rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-accent-foreground">
          This answer could not be matched to sentences in the lesson. Check it against the lesson or with your teacher.
        </p>
      )}
      {card.kind === 'outside' && askAssistant && (
        <button type="button" className={`${button} w-fit`} onClick={() => askAssistant(query)}>Ask the study assistant</button>
      )}
    </div>
  )
}

function QuizCard({ card }: { card: Extract<StudyCard, { kind: 'quiz' }> }) {
  const inputId = useId()
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [response, setResponse] = useState('')
  const [result, setResult] = useState<AnswerCheck | 'shown' | null>(null)
  const question: QuizQuestion | undefined = card.questions[index]

  if (!question) {
    const total = card.questions.length
    return (
      <div className="grid gap-3">
        <p role="status" className="flex items-center gap-2 text-lg font-bold"><Trophy className="h-6 w-6 text-chart-1" aria-hidden="true" />{score} of {total} correct</p>
        <p className="text-sm text-muted-foreground">{score === total ? 'Perfect score. You are ready for the checkpoint.' : 'Look back at the questions you missed, then try the quiz again.'}</p>
        <button type="button" className={`${quietButton} w-fit`} onClick={() => { setIndex(0); setScore(0); setResponse(''); setResult(null) }}>Try the quiz again</button>
      </div>
    )
  }

  const answered = result === 'correct' || result === 'shown'
  const answerText = question.type === 'word' ? question.item.answer : question.item.answer ?? ''
  const check = () => {
    if (question.type === 'word') return matchesWord(response, question.item.answer) ? 'correct' : 'retry'
    return question.item.value ? checkNumericAnswer(response.replace(/^[a-z]\s*=\s*/i, ''), question.item.value) : 'invalid'
  }
  return (
    <form className="grid gap-3" onSubmit={event => {
      event.preventDefault()
      if (answered) return
      const outcome = check()
      setResult(outcome)
      if (outcome === 'correct') setScore(value => value + 1)
    }}>
      <div className="flex gap-1.5" role="img" aria-label={`Question ${index + 1} of ${card.questions.length}`}>
        {card.questions.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < index ? 'bg-primary' : i === index ? 'bg-chart-1' : 'bg-muted'}`} />)}
      </div>
      <label htmlFor={inputId} className="text-sm font-semibold leading-relaxed">
        {question.type === 'word'
          ? <>Fill the gap: {question.item.before}<span className="mx-1 inline-block min-w-12 border-b-2 border-chart-1 text-center">{answered ? question.item.answer : '?'}</span>{question.item.after}</>
          : question.prompt}
      </label>
      <div className="flex flex-wrap gap-2">
        <input id={inputId} value={response} readOnly={answered} autoComplete="off" maxLength={40} className={input}
          onChange={event => { setResponse(event.currentTarget.value); if (!answered) setResult(null) }} />
        {!answered && <button type="submit" className={button} disabled={!response.trim()}>Check</button>}
        {result === 'retry' && <button type="button" className={quietButton} onClick={() => setResult('shown')}>Show answer</button>}
      </div>
      <p role="status" className="min-h-5 text-sm">
        {result === 'correct' && 'Correct!'}
        {result === 'retry' && 'Not quite. Try once more or show the answer.'}
        {result === 'invalid' && 'Type your answer as a number.'}
        {result === 'shown' && `The lesson's answer: ${answerText}`}
      </p>
      {answered && (
        <button type="button" className={`${button} w-fit`} onClick={() => { setIndex(value => value + 1); setResponse(''); setResult(null) }}>
          {index + 1 === card.questions.length ? 'See my score' : 'Next question'}
        </button>
      )}
    </form>
  )
}

function OutsideCard({ card, askAssistant }: { card: Extract<StudyCard, { kind: 'outside' }>; askAssistant?: AskAssistant | null }) {
  return (
    <div className="grid gap-3">
      <p className="text-sm leading-relaxed">I couldn&apos;t find “{card.query}” in this lesson, and I only answer from the lesson so nothing is made up.</p>
      {askAssistant
        ? <button type="button" className={`${button} w-fit`} onClick={() => askAssistant(card.query)}>Ask the study assistant</button>
        : <p className="text-sm text-muted-foreground">Try other words, or ask your teacher.</p>}
    </div>
  )
}

function CardBody({ card, lesson, onAsk, askAssistant }: { card: StudyCard; lesson: LessonIndex; onAsk: (_query: string) => void; askAssistant?: AskAssistant | null }) {
  switch (card.kind) {
    case 'overview': return <OverviewCard card={card} />
    case 'explain': return <ExplainCard card={card} askAssistant={askAssistant} />
    case 'steps': return <StepsCard card={card} onAsk={onAsk} />
    case 'practice': return <ol className="grid gap-3">{card.items.map((item, i) => <PracticeCard key={i} item={item} index={i} />)}</ol>
    case 'quiz': return <QuizCard card={card} />
    case 'words': return <ol className="grid gap-3">{card.items.map((item, i) => <ClozeCard key={i} item={item} />)}</ol>
    case 'visual': {
      const { title, Explorer } = EXPLORERS[card.playground]
      return <div className="grid gap-3"><p className="text-sm font-semibold text-muted-foreground">{title}</p><Explorer mode={card.mode} /></div>
    }
    case 'recall': return <RecallCard lessonName={lesson.name} />
    case 'ai': return <AiCard query={card.query} card={card.card} lesson={lesson} onAsk={onAsk} askAssistant={askAssistant} />
    default: return <OutsideCard card={card} askAssistant={askAssistant} />
  }
}

function AssistantCard({ entry, lesson, onAsk, askAssistant }: {
  entry: Entry
  lesson: LessonIndex
  onAsk: (_query: string) => void
  askAssistant?: AskAssistant | null
}) {
  const { title, Icon } = CARD_META[entry.card.kind]
  const headingId = useId()
  const label = entry.card.kind === 'ai' ? 'Study assistant' : title
  const next = followUps(entry.card, lesson)
  return (
    <article aria-labelledby={headingId} className="grid gap-3 rounded-2xl border border-primary/15 bg-gradient-to-b from-secondary/70 to-background p-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 sm:p-5">
      <h3 id={headingId} tabIndex={-1} className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-primary dark:text-primary focus:outline-none">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground" aria-hidden="true"><Icon className="h-4 w-4" /></span>
        {label}
      </h3>
      {entry.notice && <p className="text-xs font-semibold text-muted-foreground">{entry.notice}</p>}
      <CardBody card={entry.card} lesson={lesson} onAsk={onAsk} askAssistant={askAssistant} />
      {next.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-border pt-3" aria-label="What next">
          {next.map(prompt => <button key={prompt.label} type="button" className={chip} onClick={() => onAsk(prompt.query)}>{prompt.label}</button>)}
        </div>
      )}
    </article>
  )
}

/**
 * A conversation-style study space for any lesson. The learner asks in their
 * own words or taps a suggestion, and the space answers with the right
 * interactive card: key points with links back to the lesson, step-by-step
 * worked examples, a quiz, practice, key words, a hands-on explorer, or an
 * explain-it-back exercise. Answers come only from the lesson; anything it
 * cannot answer is handed to the study assistant when that is available.
 */
export default function StudySpace({ activity, courseName, askAssistant, ai, showTomy }: {
  showTomy?: boolean
  activity: { activity_uuid: string; name?: string; content?: unknown }
  courseName?: string
  askAssistant?: AskAssistant | null
  /** When set, typed questions go to the AI model first; suggestions stay instant and lesson-based. */
  ai?: StudyAi | null
}) {
  const { t } = useTranslation()
  const inputId = useId()
  const lesson = useMemo(() => indexLesson(activity.content, activity.name ?? '', courseName), [activity.content, activity.name, courseName])
  const [entries, setEntries] = useState<Entry[]>(() => [{ id: 0, query: null, card: overview(lesson) }])
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const nextId = useRef(1)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const feedEnd = useRef<HTMLDivElement | null>(null)
  const starters = starterPrompts(lesson)

  const pending = useRef<AbortController | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
    const request = pending.current
    pending.current = null
    request?.abort()
  }, [])

  const show = (query: string, card: StudyCard, notice?: string) => {
    const id = nextId.current++
    setEntries(current => [...current, { id, query, card, notice }].slice(-8))
    setThinking(false)
    setAnnouncement(`New card: ${card.kind === 'ai' ? card.card.title : CARD_META[card.kind].title}`)
    requestAnimationFrame(() => {
      feedEnd.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' })
      document.getElementById(`study-card-${id}`)?.querySelector('h3')?.focus({ preventScroll: true })
    })
  }

  const ask = (raw: string, typed = false) => {
    const query = raw.trim().slice(0, 300)
    if (!query || thinking) return
    if (typed) setDraft('')
    setThinking(true)
    const stepsSeen = entries.filter(entry => entry.card.kind === 'steps').length
    const local = () => planStudyCard(lesson, query, stepsSeen)
    if (ai && typed) {
      const controller = new AbortController()
      pending.current = controller
      const timeout = setTimeout(() => controller.abort(), 50_000)
      ai(query, controller.signal)
        .then(card => { if (!controller.signal.aborted) show(query, { kind: 'ai', query, card }) })
        .catch(() => {
          // Unmounted, or the model is unavailable: answer from the lesson instead.
          if (pending.current !== controller) return
          show(query, local(), 'The study assistant could not answer just now, so this card comes straight from the lesson.')
        })
        .finally(() => { clearTimeout(timeout); if (pending.current === controller) pending.current = null })
      return
    }
    timer.current = setTimeout(() => show(query, local()), prefersReducedMotion() ? 0 : 450)
  }

  return (
    <div className="grid gap-4">
      {showTomy && (
        <Tomy area="lesson" topic="Study tip" clue="lesson" busy={thinking}
          contextKey={activity.activity_uuid} reading={lesson.passages.map(item => item.text)}
          actions={starters.map(({ label, query }) => ({
            capability: 'explain', label, disabled: thinking, run: () => ask(query),
          }))}
          tools={<>
            {lesson.visual?.playground === 'fractions' && <a href={practiceLink('fractions')} referrerPolicy="no-referrer">Practise equivalent fractions</a>}
            {askAssistant && <details><summary>Prepare a question for the AI assistant</summary>
              <p>Choose a draft. Review it before sending. The assistant uses your existing AI access.</p>
              {drafts.map(([label, text]) => <button type="button" key={label} disabled={thinking}
                onClick={() => askAssistant(text)}>{label}</button>)}
            </details>}
          </>} />
      )}
      <p className="sr-only" aria-live="polite">{announcement}</p>
      <div className="grid gap-4">
        {entries.map(entry => (
          <div key={entry.id} id={`study-card-${entry.id}`} className="grid gap-3">
            {entry.query && (
              <p className="ms-auto max-w-[85%] rounded-2xl rounded-ee-md bg-primary px-4 py-2 text-sm text-primary-foreground">
                <span className="sr-only">You asked: </span>{entry.query}
              </p>
            )}
            <AssistantCard entry={entry} lesson={lesson} onAsk={ask} askAssistant={askAssistant} />
          </div>
        ))}
        {thinking && (
          <div role="status" className="flex items-center gap-2 rounded-2xl border border-border bg-secondary/60 p-4 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 motion-safe:animate-pulse text-chart-1" aria-hidden="true" />
            {ai
              ? t('playgrounds.study.thinking_ai', 'Reading the lesson and building a card for you…')
              : t('playgrounds.study.thinking', 'Finding the best way to show this from the lesson…')}
          </div>
        )}
        <div ref={feedEnd} />
      </div>

      {entries.length === 1 && (
        <div className="flex flex-wrap gap-2" aria-label={t('playgrounds.study.suggestions', 'Suggestions')}>
          {starters.slice(1).map(prompt => (
            <button key={prompt.label} type="button" className={chip} onClick={() => ask(prompt.query)}>{prompt.label}</button>
          ))}
        </div>
      )}

      <form className="sticky bottom-2 flex items-center gap-2 rounded-full border border-primary/25 bg-background p-1.5 shadow-md focus-within:border-primary"
        style={{ zIndex: 'var(--z-content)' }}
        onSubmit={event => { event.preventDefault(); ask(draft, true) }}>
        <label htmlFor={inputId} className="sr-only">{t('playgrounds.study.ask_label', 'Ask about this lesson')}</label>
        <input id={inputId} value={draft} maxLength={300} autoComplete="off" enterKeyHint="send"
          placeholder={t('playgrounds.study.placeholder', 'Ask anything about this lesson, or say “quiz me”')}
          onChange={event => setDraft(event.currentTarget.value)}
          className="min-h-11 min-w-0 flex-1 rounded-full bg-transparent px-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none" />
        <button type="submit" disabled={!draft.trim() || thinking} aria-label={t('playgrounds.study.send', 'Ask')}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>
    </div>
  )
}
