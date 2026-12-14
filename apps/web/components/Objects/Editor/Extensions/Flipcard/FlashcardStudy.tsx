'use client'

import React from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import {
  type Rating,
  type StudyCard,
  createSession,
  currentCard,
  isFinished,
  rateCard,
  sessionProgress,
} from './flashcardStudyModel'

export function FlashcardStudy({ cards }: { cards: StudyCard[] }) {
  const { t } = useTranslation()
  const [session, setSession] = React.useState(() => createSession(cards))
  const [flipped, setFlipped] = React.useState(false)
  const byKey = React.useMemo(() => new Map(cards.map((card) => [card.key, card])), [cards])
  const progress = sessionProgress(session)
  const card = byKey.get(currentCard(session) ?? '')
  const done = isFinished(session)

  const rate = (rating: Rating) => {
    if (!flipped) return
    setSession((current) => rateCard(current, rating))
    setFlipped(false)
  }

  const restart = (missedOnly = false) => {
    const keys = missedOnly ? new Set(session.missed) : undefined
    setSession(createSession(cards, keys ? { only: keys } : {}))
    setFlipped(false)
  }

  if (!cards.length) {
    return <p className="py-6 text-center text-sm text-muted-foreground">{t('activities.experiences.flashcards.empty', 'No cards yet.')}</p>
  }

  return (
    <section className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4" aria-label={t('activities.experiences.flashcards.study', 'Flashcard study')} data-testid="flashcard-study">
      <div className="flex items-center gap-3">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={progress.total}
          aria-valuenow={progress.known}
          aria-label={t('activities.experiences.flashcards.progress', { known: progress.known, total: progress.total, defaultValue: '{{known}} of {{total}} marked got it' })}
          className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-primary transition-[width] duration-200 motion-reduce:transition-none" style={{ width: `${progress.pct}%` }} />
        </div>
        <span className="text-sm tabular-nums text-muted-foreground">
          {t('activities.experiences.flashcards.progress', { known: progress.known, total: progress.total, defaultValue: '{{known}} of {{total}} marked got it' })}
        </span>
      </div>

      {done ? (
        <div className="flex flex-col items-center gap-3 py-4 text-center" data-testid="flashcard-study-finish">
          <h3 className="m-0 text-lg font-semibold text-foreground">
            {t('activities.experiences.flashcards.finished', 'Study round complete')}
          </h3>
          <p className="m-0 max-w-md text-sm text-muted-foreground">
            {t('activities.experiences.flashcards.practice_only', 'These self-ratings are for practice only. They do not affect grades or mastery.')}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {session.missed.length > 0 && (
              <button type="button" onClick={() => restart(true)} className="min-h-11 rounded-md border border-border px-4 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
                {t('activities.experiences.flashcards.study_missed', 'Study missed cards')}
              </button>
            )}
            <button type="button" onClick={() => restart()} className="min-h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
              {t('activities.experiences.flashcards.study_again', 'Study all cards again')}
            </button>
          </div>
        </div>
      ) : card ? (
        <>
          <button
            type="button"
            aria-pressed={flipped}
            aria-label={flipped
              ? t('activities.experiences.flashcards.show_question', { answer: card.answer, defaultValue: '{{answer}}. Activate to show the question.' })
              : t('activities.experiences.flashcards.reveal_answer', { question: card.question, defaultValue: '{{question}}. Activate to reveal the answer.' })}
            onClick={() => setFlipped((current) => !current)}
            className="flipcard-container relative h-56 w-full rounded-xl text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 sm:h-64"
          >
            <span className={cn('flipcard-inner block rounded-xl motion-reduce:transition-none', flipped && 'flipped')}>
              <span aria-hidden={flipped || undefined} className="flipcard-front flex flex-col items-center justify-center border border-border bg-background p-5 text-center text-foreground shadow-sm">
                <span className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('activities.experiences.flashcards.question', 'Question')}
                </span>
                <span dir="auto" className="whitespace-pre-line break-words text-lg font-semibold">{card.question}</span>
              </span>
              <span aria-hidden={!flipped || undefined} className="flipcard-back flex flex-col items-center justify-center border border-border bg-secondary p-5 text-center text-foreground shadow-sm">
                <span className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('activities.experiences.flashcards.answer', 'Answer')}
                </span>
                <span dir="auto" className="whitespace-pre-line break-words text-lg font-semibold">{card.answer}</span>
              </span>
            </span>
          </button>
          <p className="m-0 text-center text-sm text-muted-foreground" aria-live="polite">
            {flipped
              ? t('activities.experiences.flashcards.rate_prompt', 'How well did you know it?')
              : t('activities.experiences.flashcards.tap_to_flip', 'Select the card to reveal the answer.')}
          </p>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label={t('activities.experiences.flashcards.rating', 'Practice rating')}>
            <button type="button" disabled={!flipped} onClick={() => rate('again')} className="min-h-11 rounded-md border border-border px-2 text-sm font-medium text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
              {t('activities.experiences.flashcards.again', 'Again')}
            </button>
            <button type="button" disabled={!flipped} onClick={() => rate('hard')} className="min-h-11 rounded-md border border-border px-2 text-sm font-medium text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
              {t('activities.experiences.flashcards.hard', 'Hard')}
            </button>
            <button type="button" disabled={!flipped} onClick={() => rate('good')} className="min-h-11 rounded-md bg-primary px-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
              {t('activities.experiences.flashcards.got_it', 'Got it')}
            </button>
          </div>
          <p className="m-0 text-center text-xs text-muted-foreground">
            {t('activities.experiences.flashcards.practice_only', 'These self-ratings are for practice only. They do not affect grades or mastery.')}
          </p>
        </>
      ) : null}
    </section>
  )
}
