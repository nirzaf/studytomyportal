'use client'

import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { ActivityLayout, FOCUS_RING, SceneLabel } from './ActivityParts'
import { useLessonWorld } from './lessonWorld'
import { CORRECT_JOINING_WORD, JOINING_WORDS, type JoiningWord } from './miniLessons'
import styles from './StudytomyLanding.module.css'

const RAINDROPS = Array.from({ length: 22 }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  delay: `${-((index * 53) % 100) / 60}s`,
  duration: `${1.1 + ((index * 29) % 50) / 60}s`,
  // Where the drop sits when motion is reduced.
  '--rest': (index * 41) % 90,
}))

export default function JoiningWordActivity() {
  const { t } = useTranslation()
  const [choice, setChoice] = useState<JoiningWord | null>(null)
  const world = useLessonWorld({ subject: 'english', word: choice, correct: choice === CORRECT_JOINING_WORD })

  const feedback =
    choice === null
      ? t('landing.home.english.start')
      : {
          because: t('landing.home.english.because'),
          although: t('landing.home.english.although'),
          so: t('landing.home.english.so'),
        }[choice]

  return (
    <ActivityLayout
      title={t('landing.home.english.title')}
      task={t('landing.home.english.task')}
      feedback={feedback}
      solved={choice === CORRECT_JOINING_WORD}
      controls={
        <div role="group" aria-label={t('landing.home.english.choices')} className="flex flex-wrap gap-2.5">
          {/* The sentence and its words are the lesson, so they stay in English. */}
          {JOINING_WORDS.map((word) => (
            <button
              key={word}
              type="button"
              lang="en"
              aria-pressed={choice === word}
              onClick={() => setChoice(word)}
              className={cn(
                'min-h-12 rounded-lg border px-5 text-lg font-semibold transition-colors',
                FOCUS_RING,
                choice === word
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-primary hover:bg-accent'
              )}
            >
              {word}
            </button>
          ))}
        </div>
      }
      world={world}
      hint={t('landing.home.english.hint')}
      scene={
        <>
          <p lang="en" className="sr-only">
            The match continued {choice ?? t('landing.home.english.gap')} it was raining.
          </p>
          {/* Behind the canvas, so the rain falls in front of the sentence. */}
          <SceneLabel anchor="above" className="z-10 text-2xl sm:text-4xl xl:text-5xl">The match continued</SceneLabel>
          <SceneLabel anchor="below" className="z-10 text-2xl sm:text-4xl xl:text-5xl">it was raining.</SceneLabel>
        </>
      }
      stageClassName="bg-primary"
      stage={
        <>
          <div aria-hidden="true" className="absolute inset-0">
            {RAINDROPS.map((drop, index) => (
              <span
                key={index}
                className={styles.raindrop}
                style={{ left: drop.left, animationDelay: drop.delay, animationDuration: drop.duration, '--rest': drop['--rest'] } as React.CSSProperties}
              />
            ))}
          </div>
          <p
            lang="en"
            dir="ltr"
            className="relative flex h-full min-h-72 flex-col justify-center gap-2 p-6 text-3xl font-extrabold leading-snug tracking-tight text-primary-foreground sm:p-10 sm:text-4xl lg:min-h-[26rem]"
          >
            <span>The match continued</span>
            <span
              key={choice ?? 'gap'}
              className={cn(
                'w-fit min-w-44 rounded-lg px-3 py-1',
                choice === null && 'border-2 border-dashed border-chart-2',
                choice !== null && styles.wordDrop,
                choice !== null && (choice === CORRECT_JOINING_WORD ? 'bg-chart-2 text-primary' : 'bg-primary-foreground text-primary')
              )}
            >
              {choice ?? <span className="sr-only">{t('landing.home.english.gap')}</span>}
              {choice === null && <span aria-hidden="true">&nbsp;</span>}
            </span>
            <span>it was raining.</span>
          </p>
        </>
      }
    />
  )
}
