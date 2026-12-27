'use client'

import { useId, useMemo, useState, type ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { Blocks, Compass, PencilLine, Sparkles } from 'lucide-react'
import { choosePlayground, playgroundChallenge, type PlaygroundKind } from './lessonPlaygrounds'
import { lessonCloze, lessonMaterial, matchesWord, type ClozeItem, type PracticeItem, type WorkedExample } from './lessonContent'
import { checkNumericAnswer, type AnswerCheck } from './rational'
import type { ExplorerProps } from './explorerKit'
import { AnglesExplorer, PerimeterExplorer, PolygonAnglesExplorer, SolidsExplorer, SymmetryExplorer } from './ShapeExplorers'
import {
  AlgebraExplorer, DirectedNumbersExplorer, FactorsExplorer, FractionsExplorer, IndicesExplorer,
  MassExplorer, NumberPatternsExplorer, SquareRootsExplorer,
} from './NumberExplorers'

const EXPLORERS: Record<PlaygroundKind, { title: string; Explorer: ComponentType<ExplorerProps> }> = {
  fractions: { title: 'Fraction workshop', Explorer: FractionsExplorer },
  'square-roots': { title: 'Square and root finder', Explorer: SquareRootsExplorer },
  factors: { title: 'Factor finder', Explorer: FactorsExplorer },
  indices: { title: 'Index explorer', Explorer: IndicesExplorer },
  mass: { title: 'Mass scales', Explorer: MassExplorer },
  algebra: { title: 'Expression builder', Explorer: AlgebraExplorer },
  'directed-numbers': { title: 'Number line', Explorer: DirectedNumbersExplorer },
  perimeter: { title: 'Perimeter builder', Explorer: PerimeterExplorer },
  symmetry: { title: 'Symmetry mirror', Explorer: SymmetryExplorer },
  'polygon-angles': { title: 'Polygon angle lab', Explorer: PolygonAnglesExplorer },
  solids: { title: 'Solid viewer', Explorer: SolidsExplorer },
  angles: { title: 'Angle maker', Explorer: AnglesExplorer },
  'number-patterns': { title: 'Pattern machine', Explorer: NumberPatternsExplorer },
}

type Tab = 'explore' | 'challenge' | 'lesson'

const button = 'min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
const quietButton = 'min-h-11 rounded-md border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
const input = 'min-h-11 w-full max-w-xs rounded-md border border-border bg-background px-3 text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring'

export type LessonPlaygroundActivity = {
  activity_uuid: string
  name?: string
  content?: unknown
}

/**
 * A hands-on playground under a lesson. Mathematics lessons open a topic
 * explorer and graded challenges chosen from the lesson title; every lesson
 * also gets practice built from its own worked examples, questions and words.
 * Everything runs in the browser: nothing is saved or sent.
 */
export default function LessonPlayground({ activity, courseName }: { activity: LessonPlaygroundActivity; courseName?: string }) {
  const { t } = useTranslation()
  const headingId = useId()
  const name = activity.name ?? ''
  const choice = useMemo(() => choosePlayground(name, courseName), [name, courseName])
  const material = useMemo(() => lessonMaterial(activity.content), [activity.content])
  const cloze = useMemo(() => lessonCloze(activity.content, name), [activity.content, name])
  const topic = choice.kind === 'lesson' ? null : choice
  const [tab, setTab] = useState<Tab>(topic ? 'explore' : 'lesson')

  const tabs: { id: Tab; label: string; Icon: typeof Compass }[] = [
    ...(topic ? [
      { id: 'explore' as const, label: t('playgrounds.lesson.explore', 'Explore'), Icon: Compass },
      { id: 'challenge' as const, label: t('playgrounds.lesson.challenge', 'Challenge'), Icon: Sparkles },
    ] : []),
    { id: 'lesson', label: t('playgrounds.lesson.from_lesson', 'From this lesson'), Icon: PencilLine },
  ]
  const title = topic ? EXPLORERS[topic.kind].title : t('playgrounds.lesson.practice_title', 'Lesson practice')

  return (
    <section aria-labelledby={headingId} className="mt-6 overflow-hidden rounded-xl border border-primary/15 bg-background text-foreground shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-primary px-4 py-3 text-primary-foreground sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground" aria-hidden="true">
            <Blocks className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary-foreground/75">{t('playgrounds.lesson.eyebrow', 'Lesson playground')}</p>
            <h2 id={headingId} className="truncate text-lg font-bold">{title}</h2>
          </div>
        </div>
      </header>
      {tabs.length > 1 && (
        <div role="tablist" aria-label={t('playgrounds.lesson.sections', 'Playground sections')} className="flex gap-1 overflow-x-auto border-b border-border bg-secondary px-2 sm:px-4">
          {tabs.map(({ id, label, Icon }) => (
            <button key={id} id={`${headingId}-${id}`} role="tab" type="button" aria-selected={tab === id} aria-controls={`${headingId}-${id}-panel`}
              onClick={() => setTab(id)}
              className="inline-flex min-h-11 items-center gap-2 border-b-2 border-transparent px-3 text-sm font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring aria-selected:border-chart-1 aria-selected:text-foreground">
              <Icon className="h-4 w-4" aria-hidden="true" />{label}
            </button>
          ))}
        </div>
      )}
      <div id={`${headingId}-${tab}-panel`} role={tabs.length > 1 ? 'tabpanel' : undefined} aria-labelledby={tabs.length > 1 ? `${headingId}-${tab}` : undefined}
        className="px-4 py-5 sm:px-6">
        {topic && tab === 'explore' && <ExplorePanel kind={topic.kind} mode={topic.mode} objective={material.objective} />}
        {topic && tab === 'challenge' && <ChallengePanel key={`${topic.kind}-${topic.mode}`} kind={topic.kind} mode={topic.mode} />}
        {tab === 'lesson' && <LessonPanel lessonName={name} examples={material.examples} practice={material.practice} cloze={cloze} />}
      </div>
      <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground sm:px-6">
        {t('playgrounds.lesson.privacy', 'Practice only: answers are checked on this device and nothing is saved or sent.')}
      </p>
    </section>
  )
}

function ExplorePanel({ kind, mode, objective }: { kind: PlaygroundKind; mode: string; objective?: string }) {
  const { Explorer } = EXPLORERS[kind]
  return (
    <div className="grid gap-4">
      {objective && <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">Goal: </span>{objective}</p>}
      <Explorer key={mode} mode={mode} />
    </div>
  )
}

function feedbackText(check: AnswerCheck | null, hint: string) {
  if (check === 'correct') return 'Correct! Well done.'
  if (check === 'simplify') return 'That is the right value. Can you write it in its simplest form?'
  if (check === 'invalid') return 'Type a number, such as 12, −5, 3/4, 1 1/2 or 2.5.'
  if (check === 'retry') return `Not yet. Hint: ${hint}`
  return null
}

function ChallengePanel({ kind, mode }: { kind: PlaygroundKind; mode: string }) {
  const { t } = useTranslation()
  const inputId = useId()
  const [completed, setCompleted] = useState(0)
  const [response, setResponse] = useState('')
  const [check, setCheck] = useState<AnswerCheck | null>(null)
  const [streak, setStreak] = useState(0)
  const [tries, setTries] = useState(0)
  const challenge = playgroundChallenge(kind, mode, completed)
  const done = check === 'correct'

  return (
    <form className="grid gap-4" onSubmit={event => {
      event.preventDefault()
      if (done) return
      const result = checkNumericAnswer(response.replace(/^[a-z]\s*=\s*/i, ''), challenge.answer, { simplest: challenge.simplest })
      setCheck(result)
      if (result === 'retry') setTries(value => value + 1)
      if (result === 'correct') setStreak(value => value + 1)
    }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1" aria-label={t('playgrounds.lesson.level', 'Level {{level}} of 3', { level: challenge.level })} role="img">
          {[1, 2, 3].map(level => (
            <span key={level} className={`h-2 w-10 rounded-full ${level <= challenge.level ? 'bg-chart-1' : 'bg-muted'}`} />
          ))}
        </div>
        <p className="text-sm font-semibold text-muted-foreground">
          {t('playgrounds.lesson.streak', 'Solved: {{count}}', { count: streak })}
        </p>
      </div>
      <label htmlFor={inputId} className="text-base font-semibold leading-relaxed">{challenge.prompt}</label>
      <div className="flex flex-wrap items-center gap-2">
        <input id={inputId} value={response} readOnly={done} autoComplete="off" inputMode="text" maxLength={20}
          className={input} onChange={event => { setResponse(event.currentTarget.value); if (check && !done) setCheck(null) }} />
        {challenge.unit && <span className="text-sm font-semibold text-muted-foreground">{challenge.unit}</span>}
      </div>
      <p role="status" className={`min-h-6 text-sm ${done ? 'font-semibold text-primary dark:text-primary' : 'text-foreground'}`}>
        {feedbackText(check, challenge.hint)}
      </p>
      <div className="flex flex-wrap gap-2">
        {done ? (
          <button type="button" className={button} onClick={() => { setCompleted(value => value + 1); setResponse(''); setCheck(null); setTries(0) }}>
            {t('playgrounds.lesson.next', 'Next challenge')}
          </button>
        ) : (
          <>
            <button type="submit" className={button} disabled={!response.trim()}>{t('playgrounds.lesson.check', 'Check answer')}</button>
            {tries >= 2 && (
              <button type="button" className={quietButton} onClick={() => { setResponse(''); setCheck(null); setTries(0); setCompleted(value => value + 1) }}>
                {t('playgrounds.lesson.skip', 'Try a different one')}
              </button>
            )}
          </>
        )}
      </div>
    </form>
  )
}

function WorkedExampleCard({ example, index }: { example: WorkedExample; index: number }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="grid gap-2 rounded-lg border border-border bg-background p-4">
      <p className="text-sm"><span className="font-semibold">Example {index + 1}: </span>{example.question}</p>
      {open
        ? <p className="rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground"><span className="font-semibold">Solution: </span>{example.solution}</p>
        : <button type="button" className={`${quietButton} w-fit`} onClick={() => setOpen(true)}>Try it, then show the solution</button>}
    </li>
  )
}

function PracticeCard({ item, index }: { item: PracticeItem; index: number }) {
  const inputId = useId()
  const [response, setResponse] = useState('')
  const [check, setCheck] = useState<AnswerCheck | null>(null)
  const [shown, setShown] = useState(false)
  const [selfMark, setSelfMark] = useState<'yes' | 'no' | null>(null)
  const auto = Boolean(item.value)

  return (
    <li className="grid gap-2 rounded-lg border border-border bg-background p-4">
      <label htmlFor={inputId} className="text-sm"><span className="font-semibold">Question {index + 1}: </span>{item.question}</label>
      <form className="flex flex-wrap items-center gap-2" onSubmit={event => {
        event.preventDefault()
        if (auto && item.value) setCheck(checkNumericAnswer(response.replace(/^[a-z]\s*=\s*/i, ''), item.value))
        else setShown(true)
      }}>
        <input id={inputId} value={response} autoComplete="off" maxLength={80} className={input}
          onChange={event => { setResponse(event.currentTarget.value); setCheck(null) }} />
        <button type="submit" className={button} disabled={!response.trim()}>{auto ? 'Check' : 'Compare'}</button>
      </form>
      {check && <p role="status" className="text-sm">{check === 'correct' ? 'Correct! That matches the lesson’s answer.' : check === 'invalid' ? 'Type your final answer as a number.' : 'Not quite. Look back at the worked example and try again.'}</p>}
      {item.answer && (shown || check === 'retry' || check === 'correct') && (
        <div className="grid gap-2 rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground">
          <p><span className="font-semibold">Lesson answer: </span>{item.answer}</p>
          {!auto && (selfMark ? (
            <p role="status">{selfMark === 'yes' ? 'Great, you matched the lesson.' : 'Good that you checked. Compare your working with the worked example.'}</p>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span>Did you get it?</span>
              <button type="button" className={quietButton} onClick={() => setSelfMark('yes')}>Yes</button>
              <button type="button" className={quietButton} onClick={() => setSelfMark('no')}>Not yet</button>
            </div>
          ))}
        </div>
      )}
      {!item.answer && shown && <p role="status" className="text-sm text-muted-foreground">This question has no answer in the lesson. Ask your teacher or the study assistant to check it.</p>}
    </li>
  )
}

function ClozeCard({ item }: { item: ClozeItem }) {
  const inputId = useId()
  const [response, setResponse] = useState('')
  const [result, setResult] = useState<'correct' | 'retry' | 'shown' | null>(null)
  return (
    <li className="grid gap-2 rounded-lg border border-border bg-background p-4">
      <form className="grid gap-2" onSubmit={event => { event.preventDefault(); setResult(matchesWord(response, item.answer) ? 'correct' : 'retry') }}>
        <label htmlFor={inputId} className="text-sm leading-relaxed">
          {item.before}<span className="mx-1 inline-block min-w-16 border-b-2 border-chart-1 text-center font-semibold">{result === 'correct' || result === 'shown' ? item.answer : '?'}</span>{item.after}
        </label>
        <div className="flex flex-wrap gap-2">
          <input id={inputId} value={response} autoComplete="off" maxLength={40} className={input}
            onChange={event => { setResponse(event.currentTarget.value); setResult(null) }} aria-label="Missing word" />
          <button type="submit" className={button} disabled={!response.trim() || result === 'correct'}>Check</button>
          {result === 'retry' && <button type="button" className={quietButton} onClick={() => setResult('shown')}>Show the word</button>}
        </div>
      </form>
      {result && result !== 'shown' && <p role="status" className="text-sm">{result === 'correct' ? 'Correct!' : `Not quite. It starts with “${item.answer.slice(0, 1)}” and has ${item.answer.length} letters.`}</p>}
    </li>
  )
}

function RecallCard({ lessonName }: { lessonName: string }) {
  const inputId = useId()
  const prompts = [
    'Explain the main idea of this lesson in your own words.',
    'Give one example that shows the idea.',
    'Write one question you still have about it.',
  ]
  const [index, setIndex] = useState(0)
  const [notes, setNotes] = useState<string[]>(['', '', ''])
  const finished = index >= prompts.length
  return (
    <div className="grid gap-3 rounded-lg border border-border bg-background p-4">
      <p className="text-sm font-semibold">{lessonName ? `Explain it back: ${lessonName}` : 'Explain it back'}</p>
      {finished ? (
        <>
          <p role="status" className="text-sm">All three done. Read your notes back and compare them with the lesson.</p>
          <ol className="list-decimal space-y-1 ps-5 text-sm text-muted-foreground">{notes.map((note, i) => <li key={i}>{note}</li>)}</ol>
          <button type="button" className={`${quietButton} w-fit`} onClick={() => { setIndex(0); setNotes(['', '', '']) }}>Start again</button>
        </>
      ) : (
        <form className="grid gap-2" onSubmit={event => { event.preventDefault(); setIndex(value => value + 1) }}>
          <label htmlFor={inputId} className="text-sm">{index + 1} of 3: {prompts[index]}</label>
          <textarea id={inputId} rows={3} maxLength={600} value={notes[index]}
            onChange={event => { const value = event.currentTarget.value; setNotes(current => current.map((n, i) => (i === index ? value : n))) }}
            className="w-full rounded-md border border-border bg-background p-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring" />
          <button type="submit" className={`${button} w-fit`} disabled={notes[index].trim().length < 3}>{index === 2 ? 'Finish' : 'Next'}</button>
        </form>
      )}
    </div>
  )
}

function LessonPanel({ lessonName, examples, practice, cloze }: {
  lessonName: string
  examples: WorkedExample[]
  practice: PracticeItem[]
  cloze: ClozeItem[]
}) {
  const sectionTitle = 'mb-2 text-base font-bold'
  return (
    <div className="grid gap-6">
      {examples.length > 0 && (
        <section>
          <h3 className={sectionTitle}>Worked examples</h3>
          <ol className="grid gap-3">{examples.map((example, i) => <WorkedExampleCard key={i} example={example} index={i} />)}</ol>
        </section>
      )}
      {practice.length > 0 && (
        <section>
          <h3 className={sectionTitle}>Practice questions</h3>
          <ol className="grid gap-3">{practice.map((item, i) => <PracticeCard key={i} item={item} index={i} />)}</ol>
        </section>
      )}
      {cloze.length > 0 && (
        <section>
          <h3 className={sectionTitle}>Key words</h3>
          <ol className="grid gap-3">{cloze.map((item, i) => <ClozeCard key={i} item={item} />)}</ol>
        </section>
      )}
      <section>
        <h3 className={sectionTitle}>Explain it back</h3>
        <RecallCard lessonName={lessonName} />
      </section>
    </div>
  )
}
