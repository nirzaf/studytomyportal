'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Play, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ActivityLayout, FOCUS_RING, SceneLabel, Stepper } from './ActivityParts'
import { useLessonWorld } from './lessonWorld'
import { joinedSpeed, roundForDisplay, trolleyFrame, TROLLEY_WIDTH, type TrolleySetup } from './miniLessons'

const MAX_MASS = 4
const MAX_SPEED = 5
const MAX_MOMENTUM = MAX_MASS * MAX_SPEED
/** Time for the trolleys to go back to the start before another push. */
const RETURN_SECONDS = 0.7

function Trolley({ left, mass, className }: { left: number; mass: number; className: string }) {
  return (
    <div className="absolute bottom-0" style={{ left: `${left}%`, width: `${TROLLEY_WIDTH}%` }}>
      <div
        className={cn('flex items-center justify-center rounded-md text-sm font-bold tabular-nums', className)}
        style={{ height: `${2.25 + mass * 0.5}rem` }}
      >
        {mass} kg
      </div>
      <div className="flex justify-around">
        <span className="-mt-1 size-3.5 rounded-full border-[3px] border-primary bg-chart-2" />
        <span className="-mt-1 size-3.5 rounded-full border-[3px] border-primary bg-chart-2" />
      </div>
    </div>
  )
}

export default function TrolleyActivity() {
  const { t } = useTranslation()
  const [setup, setSetup] = useState<TrolleySetup>({ massA: 2, massB: 1, speed: 3 })
  const [seconds, setSeconds] = useState(0)
  const animation = useRef(0)

  useEffect(() => () => cancelAnimationFrame(animation.current), [])

  const frame = trolleyFrame(setup, seconds)
  const momentum = setup.massA * setup.speed
  const after = joinedSpeed(setup)

  const change = (patch: Partial<TrolleySetup>) => {
    cancelAnimationFrame(animation.current)
    setSeconds(0)
    setSetup((current) => ({ ...current, ...patch }))
  }

  const push = () => {
    cancelAnimationFrame(animation.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSeconds(60)
      return
    }
    const wait = seconds > 0 ? RETURN_SECONDS : 0
    let startedAt: number | null = null
    const step = (now: number) => {
      startedAt ??= now
      const elapsed = Math.max(0, (now - startedAt) / 1000 - wait)
      setSeconds(elapsed)
      if (!trolleyFrame(setup, elapsed).done) animation.current = requestAnimationFrame(step)
    }
    setSeconds(0)
    animation.current = requestAnimationFrame(step)
  }

  const world = useLessonWorld({ subject: 'science', setup, seconds }, { onSpeed: (speed) => change({ speed }), onPush: push })

  const feedback = frame.done
    ? t('landing.home.science.result', {
        momentum,
        before: setup.speed,
        after: roundForDisplay(after),
        total: setup.massA + setup.massB,
      })
    : t('landing.home.science.start')

  const share = (mass: number) => `${((mass * (frame.joined ? after : 0)) / MAX_MOMENTUM) * 100}%`
  const kg = (key: 'moving' | 'still') => ({
    decreaseLabel: t(`landing.home.science.${key}_less`),
    increaseLabel: t(`landing.home.science.${key}_more`),
  })

  return (
    <ActivityLayout
      title={t('landing.home.science.title')}
      task={t('landing.home.science.task')}
      feedback={feedback}
      controls={
        <div>
          <Stepper label={t('landing.home.science.moving')} unit="kg" value={setup.massA} min={1} max={MAX_MASS} onChange={(massA) => change({ massA })} {...kg('moving')} />
          <Stepper label={t('landing.home.science.still')} unit="kg" value={setup.massB} min={1} max={MAX_MASS} onChange={(massB) => change({ massB })} {...kg('still')} />
          <Stepper
            label={t('landing.home.science.speed')}
            unit="m/s"
            value={setup.speed}
            min={1}
            max={MAX_SPEED}
            onChange={(speed) => change({ speed })}
            decreaseLabel={t('landing.home.science.speed_less')}
            increaseLabel={t('landing.home.science.speed_more')}
          />
          <button
            type="button"
            onClick={push}
            className={cn(
              'mt-4 inline-flex min-h-12 items-center gap-2 rounded-lg bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90',
              FOCUS_RING
            )}
          >
            {frame.done ? <RotateCcw className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
            {frame.done ? t('landing.home.science.again') : t('landing.home.science.push')}
          </button>
        </div>
      }
      world={world}
      hint={t('landing.home.science.hint')}
      scene={
        <>
          <span role="img" aria-label={t('landing.home.science.picture', { ...setup })} className="sr-only" />
          <SceneLabel anchor="massA" className="text-sm text-primary-foreground sm:text-lg">{setup.massA} kg</SceneLabel>
          <SceneLabel anchor="massB" className="text-sm sm:text-lg">{setup.massB} kg</SceneLabel>
          {/* Each speed stays beside the stretch of track it belongs to. */}
          <SceneLabel anchor="speedBefore" className="text-lg sm:text-3xl">{setup.speed} m/s</SceneLabel>
          <SceneLabel anchor="speedAfter" className="text-lg sm:text-3xl">{frame.joined ? roundForDisplay(after) : '?'} m/s</SceneLabel>
          <SceneLabel anchor="momentumBefore" className="text-xs sm:text-lg">{momentum} kg m/s</SceneLabel>
          <SceneLabel anchor="momentumA" className="text-xs sm:text-lg">{roundForDisplay(setup.massA * after)} kg m/s</SceneLabel>
          <SceneLabel anchor="momentumB" className="text-xs sm:text-lg">{roundForDisplay(setup.massB * after)} kg m/s</SceneLabel>
        </>
      }
      stageClassName="bg-chart-2"
      stage={
        <div
          dir="ltr"
          role="img"
          aria-label={t('landing.home.science.picture', { ...setup })}
          className="flex h-full min-h-72 flex-col justify-between gap-7 p-6 text-primary sm:p-10 lg:min-h-[26rem]"
        >
          <div className="space-y-4 text-sm font-semibold">
            <div>
              <p className="mb-1.5">{t('landing.home.science.before')}</p>
              <div className="h-5 rounded bg-background/50">
                <div
                  className="h-full rounded bg-primary transition-[width] duration-300 motion-reduce:transition-none"
                  style={{ width: `${(momentum / MAX_MOMENTUM) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <p className="mb-1.5">{t('landing.home.science.after')}</p>
              <div className="flex h-5 overflow-hidden rounded bg-background/50">
                <div className="h-full bg-primary transition-[width] duration-500 motion-reduce:transition-none" style={{ width: share(setup.massA) }} />
                <div className="h-full bg-background transition-[width] duration-500 motion-reduce:transition-none" style={{ width: share(setup.massB) }} />
              </div>
            </div>
          </div>
          <div>
            <p className="mb-3 text-3xl font-extrabold tabular-nums tracking-tight">
              {roundForDisplay(frame.joined ? after : setup.speed)} m/s
            </p>
            <div className="relative h-24 border-b-4 border-primary">
              <Trolley left={frame.a} mass={setup.massA} className="bg-primary text-primary-foreground" />
              <Trolley left={frame.b} mass={setup.massB} className="bg-background text-primary" />
            </div>
          </div>
        </div>
      }
    />
  )
}
