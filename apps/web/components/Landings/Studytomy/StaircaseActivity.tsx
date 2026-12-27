'use client'

import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ActivityLayout, FOCUS_RING, SceneLabel, Stepper } from './ActivityParts'
import { useLessonWorld } from './lessonWorld'
import { checkStaircase, MAX_STEPS, MIN_STEPS, staircaseChoices, staircaseTotal } from './miniLessons'

const BUTTON = cn('min-h-12 rounded-lg border px-4 text-base font-semibold transition-colors', FOCUS_RING)
const BUTTON_OFF = 'border-border bg-background text-primary hover:bg-accent'

/** The staircase as a flat drawing, with the turned copy filling the space above it. */
function StaircasePicture({ steps, joined, label }: { steps: number; joined: boolean; label: string }) {
  const cells = Array.from({ length: steps * (steps + 1) }, (_, n) => ({ column: n % steps, row: Math.floor(n / steps) }))
  return (
    <svg viewBox={`-1.6 -0.2 ${steps + 3.2} ${steps + 2.4}`} role="img" aria-label={label} className="mx-auto h-full max-h-96 w-full">
      {cells.map(({ column, row }) => {
        const original = row <= column
        if (!original && !joined) return null
        return (
          <rect
            key={`${column}-${row}`}
            x={column + 0.04}
            y={steps - row + 0.04}
            width={0.92}
            height={0.92}
            rx={0.08}
            className={original ? 'fill-primary' : 'fill-background'}
          />
        )
      })}
      <g aria-hidden="true" className="fill-primary font-extrabold" fontSize={0.62} textAnchor="middle">
        {joined ? (
          <>
            <text x={steps / 2} y={steps + 1.8}>{steps}</text>
            <text x={-0.7} y={(steps + 1) / 2 + 0.2}>{steps + 1}</text>
          </>
        ) : (
          Array.from({ length: steps }, (_, n) => <text key={n} x={n + 0.5} y={steps + 1.8}>{n + 1}</text>)
        )}
      </g>
    </svg>
  )
}

export default function StaircaseActivity() {
  const { t } = useTranslation()
  const [steps, setSteps] = useState(6)
  const [joined, setJoined] = useState(false)
  const [answer, setAnswer] = useState<number | null>(null)
  const result = answer === null ? null : checkStaircase(answer, steps)
  const solved = result === 'right'

  const turn = () => {
    setJoined(!joined)
    setAnswer(null)
  }
  const world = useLessonWorld({ subject: 'maths', steps, joined, solved }, { onTurn: turn })

  const total = staircaseTotal(steps)
  const facts = { steps, up: steps + 1, both: total * 2, total, square: steps * steps }
  const feedback = result
    ? {
        right: t('landing.home.maths.right', facts),
        both: t('landing.home.maths.both', facts),
        square: t('landing.home.maths.square', facts),
      }[result]
    : joined
      ? t('landing.home.maths.joined', facts)
      : t('landing.home.maths.start')
  const picture = joined ? t('landing.home.maths.picture_joined', facts) : t('landing.home.maths.picture', facts)

  return (
    <ActivityLayout
      title={t('landing.home.maths.title')}
      task={t('landing.home.maths.task', { sum: Array.from({ length: steps }, (_, n) => n + 1).join(' + ') })}
      feedback={feedback}
      solved={solved}
      controls={
        <div>
          <Stepper
            label={t('landing.home.maths.steps')}
            value={steps}
            min={MIN_STEPS}
            max={MAX_STEPS}
            onChange={(next) => {
              setSteps(next)
              setAnswer(null)
            }}
            decreaseLabel={t('landing.home.maths.steps_less')}
            increaseLabel={t('landing.home.maths.steps_more')}
          />
          <button type="button" onClick={turn} className={cn(BUTTON, BUTTON_OFF, 'mt-3 flex w-full items-center justify-center gap-2')}>
            <RotateCcw className="size-4" aria-hidden="true" />
            {joined ? t('landing.home.maths.remove') : t('landing.home.maths.add')}
          </button>
          <p id="staircase-answers" className="mt-5 text-sm font-semibold text-foreground">{t('landing.home.maths.answers')}</p>
          <div role="group" aria-labelledby="staircase-answers" className="mt-2 grid grid-cols-3 gap-2.5">
            {staircaseChoices(steps).map((choice) => (
              <button
                key={choice}
                type="button"
                aria-pressed={answer === choice}
                onClick={() => {
                  // The finished rectangle is what explains every answer.
                  setAnswer(choice)
                  setJoined(true)
                }}
                className={cn(BUTTON, 'text-lg tabular-nums', answer === choice ? 'border-primary bg-primary text-primary-foreground' : BUTTON_OFF)}
              >
                {choice}
              </button>
            ))}
          </div>
        </div>
      }
      world={world}
      hint={t('landing.home.maths.hint')}
      scene={
        <>
          <span role="img" aria-label={picture} className="sr-only" />
          {Array.from({ length: steps }, (_, n) => (
            <SceneLabel key={n} anchor={`step${n + 1}`} className="text-lg sm:text-2xl">{n + 1}</SceneLabel>
          ))}
          <SceneLabel anchor="across" className="text-2xl sm:text-4xl">{steps}</SceneLabel>
          <SceneLabel anchor="up" className="text-2xl sm:text-4xl">{steps + 1}</SceneLabel>
          <SceneLabel anchor="half" className="text-4xl text-primary-foreground sm:text-6xl">{total}</SceneLabel>
          <SceneLabel anchor="otherHalf" className="text-4xl text-primary sm:text-6xl">{total}</SceneLabel>
        </>
      }
      stageClassName="bg-chart-1"
      stage={
        <div dir="ltr" className="flex h-full min-h-72 items-center p-6 sm:p-10 lg:min-h-[26rem]">
          <StaircasePicture steps={steps} joined={joined} label={picture} />
        </div>
      }
    />
  )
}
