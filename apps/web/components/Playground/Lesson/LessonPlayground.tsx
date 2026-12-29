'use client'

import dynamic from 'next/dynamic'
import { useId, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Compass, MessageSquareText, Sparkles } from 'lucide-react'
import { choosePlayground, playgroundChallenge, type PlaygroundKind } from './lessonPlaygrounds'
import { lessonMaterial } from './lessonContent'
import { checkNumericAnswer, type AnswerCheck } from './rational'
import { EXPLORERS } from './explorers'
import { button, input, quietButton } from './lessonCards'
import StudySpace, { type AskAssistant, type StudyAi } from './StudySpace'

const Tomy = dynamic(() => import('../../Studytomy/Tomy/Tomy'), { ssr: false })

type Tab = 'study' | 'explore' | 'challenge'

export type LessonPlaygroundActivity = {
  activity_uuid: string
  name?: string
  content?: unknown
}

/**
 * A hands-on playground under a lesson. Every lesson opens a study space that
 * answers what the learner asks with interactive cards built from the lesson
 * itself. Mathematics lessons add a topic explorer and graded challenges
 * chosen from the lesson title. Everything runs in the browser: nothing is
 * saved or sent unless the learner chooses to ask the study assistant.
 */
export default function LessonPlayground({ activity, courseName, askAssistant, ai, showTomy }: {
  showTomy?: boolean
  activity: LessonPlaygroundActivity
  courseName?: string
  askAssistant?: AskAssistant | null
  ai?: StudyAi | null
}) {
  const { t } = useTranslation()
  const headingId = useId()
  const name = activity.name ?? ''
  const choice = useMemo(() => choosePlayground(name, courseName), [name, courseName])
  const material = useMemo(() => lessonMaterial(activity.content), [activity.content])
  const topic = choice.kind === 'lesson' ? null : choice
  const [tab, setTab] = useState<Tab>('study')

  function goToTab(next: Tab) {
    setTab(next)
    requestAnimationFrame(() => {
      const control = document.getElementById(headingId + '-' + next + '-panel')
        ?.querySelector<HTMLElement>('input:not(:disabled), button:not(:disabled), [tabindex="0"]')
      const target = control ?? document.getElementById(headingId + '-' + next)
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'center' })
    })
  }

  const tabs: { id: Tab; label: string; Icon: typeof Compass }[] = [
    { id: 'study', label: t('playgrounds.lesson.study', 'Study space'), Icon: MessageSquareText },
    ...(topic ? [
      { id: 'explore' as const, label: EXPLORERS[topic.kind].title, Icon: Compass },
      { id: 'challenge' as const, label: t('playgrounds.lesson.challenge', 'Challenge'), Icon: Sparkles },
    ] : []),
  ]

  return (
    <section aria-labelledby={headingId} className="mt-6 overflow-hidden rounded-2xl border border-primary/15 bg-background text-foreground shadow-sm">
      <header className="relative overflow-hidden bg-primary px-4 py-4 text-primary-foreground sm:px-6">
        <div aria-hidden="true" className="pointer-events-none absolute -end-10 -top-16 h-40 w-40 rounded-full bg-chart-2/25 blur-2xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 end-24 h-32 w-32 rounded-full bg-chart-1/25 blur-2xl" />
        <div className="relative flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground" aria-hidden="true">
            <Sparkles className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            {/* The page already has the lesson title as its heading; repeating it
                as a heading here would give the page two headings of that name. */}
            <h2 id={headingId} className="text-lg font-bold">{t('playgrounds.lesson.eyebrow', 'Lesson playground')}</h2>
            {name && <p className="truncate text-sm text-primary-foreground/80">{name}</p>}
          </div>
        </div>
      </header>
      {tabs.length > 1 && (
        <div role="tablist" aria-label={t('playgrounds.lesson.sections', 'Playground sections')} className="flex gap-1 overflow-x-auto border-b border-border bg-secondary px-2 sm:px-4">
          {tabs.map(({ id, label, Icon }) => (
            <button key={id} id={`${headingId}-${id}`} role="tab" type="button" aria-selected={tab === id} aria-controls={`${headingId}-${id}-panel`}
              onClick={() => setTab(id)}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 border-transparent px-3 text-sm font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring aria-selected:border-chart-1 aria-selected:text-foreground">
              <Icon className="h-4 w-4" aria-hidden="true" />{label}
            </button>
          ))}
        </div>
      )}
      <div id={`${headingId}-${tab}-panel`} role={tabs.length > 1 ? 'tabpanel' : undefined} aria-labelledby={tabs.length > 1 ? `${headingId}-${tab}` : undefined}
        className="px-4 py-5 sm:px-6">
        {tab === 'study' && <StudySpace showTomy={showTomy} activity={activity} courseName={courseName} askAssistant={askAssistant} ai={ai} />}
        {showTomy && topic && tab === 'explore' && (
          <Tomy area="lesson" topic={EXPLORERS[topic.kind].title} clue="explorer" actions={[
            { label: 'Find the controls', run: () => goToTab('explore') },
            { label: 'Try a challenge', run: () => goToTab('challenge') },
            { label: 'Back to Study space', run: () => goToTab('study') },
          ]} />
        )}
        {topic && tab === 'explore' && <ExplorePanel kind={topic.kind} mode={topic.mode} objective={material.objective} />}
        {topic && tab === 'challenge' && <ChallengePanel showTomy={showTomy} key={`${topic.kind}-${topic.mode}`} kind={topic.kind} mode={topic.mode} />}
      </div>
      <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground sm:px-6">
        {ai
          ? t('playgrounds.lesson.privacy_study_ai', 'Practice only: nothing is saved. Questions you type are sent with this lesson to the school’s AI provider to build your card.')
          : askAssistant
          ? t('playgrounds.lesson.privacy_ai', 'Practice only: answers are checked on this device and nothing is saved. Only questions you choose to send to the study assistant leave this page.')
          : t('playgrounds.lesson.privacy', 'Practice only: answers are checked on this device and nothing is saved or sent.')}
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

function ChallengePanel({ kind, mode, showTomy }: { kind: PlaygroundKind; mode: string; showTomy?: boolean }) {
  const { t } = useTranslation()
  const inputId = useId()
  const [completed, setCompleted] = useState(0)
  const [response, setResponse] = useState('')
  const [check, setCheck] = useState<AnswerCheck | null>(null)
  const [streak, setStreak] = useState(0)
  const [tries, setTries] = useState(0)
  const challenge = playgroundChallenge(kind, mode, completed)
  const done = check === 'correct'

  function focusQuestion() {
    const field = document.getElementById(inputId)
    field?.focus({ preventScroll: true })
    field?.scrollIntoView({ block: 'center' })
  }

  function nextChallenge() {
    setCompleted(value => value + 1)
    setResponse('')
    setCheck(null)
    setTries(0)
    requestAnimationFrame(focusQuestion)
  }

  return (
    <form className="grid gap-4" onSubmit={event => {
      event.preventDefault()
      if (done) return
      const result = checkNumericAnswer(response.replace(/^[a-z]\s*=\s*/i, ''), challenge.answer, { simplest: challenge.simplest })
      setCheck(result)
      if (result === 'retry') setTries(value => value + 1)
      if (result === 'correct') setStreak(value => value + 1)
    }}>
      {showTomy && (
        <Tomy area="lesson" topic="This challenge" clue={{ text: feedbackText(check, challenge.hint) ?? challenge.hint }}
          actions={done
            ? [{ label: 'Next challenge', run: nextChallenge }]
            : [{ label: 'Back to the question', run: focusQuestion }]} />
      )}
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
          <button type="button" className={button} onClick={nextChallenge}>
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

