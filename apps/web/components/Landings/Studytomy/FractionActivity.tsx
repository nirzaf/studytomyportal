'use client'

import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { ActivityLayout, SceneLabel, Stepper } from './ActivityParts'
import { useLessonWorld } from './lessonWorld'
import { checkFraction, FRACTION_TARGET, MAX_PARTS, MIN_PARTS } from './miniLessons'

function FractionLabel({ top, bottom }: { top: number; bottom: number }) {
  return (
    <span className="inline-flex w-12 shrink-0 flex-col items-center text-2xl font-extrabold leading-none tabular-nums text-primary sm:w-14 sm:text-3xl">
      <span className="pb-1.5">{top}</span>
      <span className="w-full border-t-[3px] border-primary pt-1.5 text-center">{bottom}</span>
    </span>
  )
}

function Bar({ shaded, parts }: { shaded: number; parts: number }) {
  return (
    <div className="flex h-20 flex-1 gap-[3px] overflow-hidden rounded-lg sm:h-24">
      {Array.from({ length: parts }, (_, index) => (
        <span
          key={index}
          className={cn(
            'h-full flex-1 transition-colors duration-150 motion-reduce:transition-none',
            index < shaded ? 'bg-primary' : 'bg-background'
          )}
        />
      ))}
    </div>
  )
}

export default function FractionActivity() {
  const { t } = useTranslation()
  const [parts, setParts] = useState(4)
  const [shaded, setShaded] = useState(2)
  const result = checkFraction(shaded, parts)
  const world = useLessonWorld({ subject: 'maths', shaded, parts, solved: result === 'match' }, { onShade: setShaded })

  const changeParts = (next: number) => {
    setParts(next)
    setShaded((current) => Math.min(current, next))
  }

  const feedback = {
    match: t('landing.home.maths.match', { shaded, parts, factor: parts / FRACTION_TARGET.parts }),
    'same-as-target': t('landing.home.maths.same_as_target'),
    'wrong-parts': t('landing.home.maths.wrong_parts', { parts }),
    'too-little': t('landing.home.maths.too_little', { shaded, parts }),
    'too-much': t('landing.home.maths.too_much', { shaded, parts }),
  }[result]

  return (
    <ActivityLayout
      title={t('landing.home.maths.title')}
      task={t('landing.home.maths.task')}
      feedback={feedback}
      solved={result === 'match'}
      controls={
        <div>
          <Stepper
            label={t('landing.home.maths.parts')}
            value={parts}
            min={MIN_PARTS}
            max={MAX_PARTS}
            onChange={changeParts}
            decreaseLabel={t('landing.home.maths.parts_less')}
            increaseLabel={t('landing.home.maths.parts_more')}
          />
          <Stepper
            label={t('landing.home.maths.shaded')}
            value={shaded}
            min={0}
            max={parts}
            onChange={setShaded}
            decreaseLabel={t('landing.home.maths.shaded_less')}
            increaseLabel={t('landing.home.maths.shaded_more')}
          />
        </div>
      }
      world={world}
      hint={t('landing.home.maths.hint')}
      scene={
        <>
          <span role="img" aria-label={t('landing.home.maths.picture', { shaded, parts })} className="sr-only" />
          <SceneLabel anchor="target" className="text-xl sm:text-3xl">{FRACTION_TARGET.shaded}/{FRACTION_TARGET.parts}</SceneLabel>
          <SceneLabel anchor="yours" className="text-xl sm:text-3xl">{shaded}/{parts}</SceneLabel>
        </>
      }
      stageClassName="bg-chart-1"
      stage={
        <div
          dir="ltr"
          role="img"
          aria-label={t('landing.home.maths.picture', { shaded, parts })}
          className="relative flex h-full min-h-72 flex-col justify-center gap-8 p-6 sm:p-10 lg:min-h-[26rem]"
        >
          <div className="flex items-center gap-4 sm:gap-6">
            <FractionLabel top={FRACTION_TARGET.shaded} bottom={FRACTION_TARGET.parts} />
            <Bar shaded={FRACTION_TARGET.shaded} parts={FRACTION_TARGET.parts} />
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <FractionLabel top={shaded} bottom={parts} />
            <Bar shaded={shaded} parts={parts} />
          </div>
          {/* Drops the edge of 2/3 down onto the learner's bar. */}
          <div className="pointer-events-none absolute inset-y-8 end-6 start-6 flex gap-4 sm:inset-y-10 sm:end-10 sm:start-10 sm:gap-6">
            <span className="w-12 shrink-0 sm:w-14" />
            <span className="relative flex-1">
              <span className="absolute inset-y-0 start-2/3 border-s-2 border-dashed border-primary" />
            </span>
          </div>
        </div>
      }
    />
  )
}
