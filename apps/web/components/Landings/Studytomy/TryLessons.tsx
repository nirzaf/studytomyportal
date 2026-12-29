'use client'

import dynamic from 'next/dynamic'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import * as Tabs from '@radix-ui/react-tabs'
import { cn } from '@/lib/utils'
import { CONTAINER, FOCUS_RING, SECTION_TITLE } from './ActivityParts'
import JoiningWordActivity from './JoiningWordActivity'
import { LessonWorldContext, useCanRunWorld } from './lessonWorld'
import { SUBJECTS, type Subject } from './miniLessons'
import StaircaseActivity from './StaircaseActivity'
import TrolleyActivity from './TrolleyActivity'
import styles from './StudytomyLanding.module.css'
import type { LessonWorld } from './world/engine'

const Tomy = dynamic(() => import('../../Studytomy/Tomy/Tomy'), { ssr: false })
const ACTIVITIES: Record<Subject, React.ComponentType> = {
  english: JoiningWordActivity,
  maths: StaircaseActivity,
  science: TrolleyActivity,
}
const SUBJECT_DOT: Record<Subject, string> = {
  english: 'bg-primary',
  maths: 'bg-chart-1',
  science: 'bg-chart-2',
}
const SUBJECT_GROUND: Record<Subject, string> = {
  english: 'bg-primary',
  maths: 'bg-chart-1',
  science: 'bg-chart-2',
}
const OPENING_GROUND = 'bg-secondary'

interface TryLessonsProps {
  id: string
  subject: Subject
  onSubjectChange: (_subject: Subject) => void
}

function Panels() {
  return SUBJECTS.map((subject) => {
    const Activity = ACTIVITIES[subject]
    return (
      <Tabs.Content key={subject} value={subject} className={cn('rounded-2xl', FOCUS_RING)}>
        <Activity />
      </Tabs.Content>
    )
  })
}

/** Three small lessons to try: a 3D world where the browser can run it, flat pictures where it can't. */
export default function TryLessons({ id }: { id: string }) {
  const [subject, setSubject] = useState<Subject>('maths')
  const canRun = useCanRunWorld()
  const [failed, setFailed] = useState(false)
  const props = { id, subject, onSubjectChange: setSubject }
  const { t } = useTranslation()
  const label = (item: Subject) => t(`landing.home.subjects.${item}`)
  const choose = (item: Subject) => {
    setSubject(item)
    requestAnimationFrame(() => {
      const tab = document.getElementById(id)?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
      tab?.focus({ preventScroll: true })
      tab?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
    })
  }
  return <>
    {canRun && !failed ? <WorldLessons {...props} onFail={() => setFailed(true)} /> : <FlatLessons {...props} />}
    <Tomy area="landing" topic={label(subject)} clue={subject} actions={SUBJECTS.map(item => ({
      label: 'Try ' + label(item), run: () => choose(item),
    }))} />
  </>
}

function FlatLessons({ id, subject, onSubjectChange }: TryLessonsProps) {
  const { t, i18n } = useTranslation()
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-16 bg-secondary/40 py-16 lg:py-24">
      <div className={CONTAINER}>
        <h2 id={`${id}-title`} className={cn(SECTION_TITLE, 'text-primary')}>{t('landing.home.try.title')}</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{t('landing.home.try.text')}</p>
        <Tabs.Root dir={i18n.dir()} value={subject} onValueChange={(value) => onSubjectChange(value as Subject)} className="mt-8">
          <Tabs.List aria-label={t('landing.home.try.subjects')} className="mb-5 flex gap-1 border-b border-border sm:gap-3">
            {SUBJECTS.map((item) => (
              <Tabs.Trigger
                key={item}
                value={item}
                className={cn(
                  '-mb-px inline-flex min-h-12 items-center gap-2 border-b-[3px] border-transparent px-3 text-base font-bold text-muted-foreground transition-colors hover:text-primary data-[state=active]:border-primary data-[state=active]:text-primary sm:px-4 sm:text-lg',
                  FOCUS_RING
                )}
              >
                <span aria-hidden="true" className={cn('size-3 rounded-full', SUBJECT_DOT[item])} />
                {t(`landing.home.subjects.${item}`)}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <Panels />
        </Tabs.Root>
      </div>
    </section>
  )
}

function WorldLessons({ id, subject, onSubjectChange, onFail }: TryLessonsProps & { onFail: () => void }) {
  const { t, i18n } = useTranslation()
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const [engine, setEngine] = useState<LessonWorld | null>(null)
  const [opened, setOpened] = useState(false)
  const [origin, setOrigin] = useState<string | null>(null)

  const ground = opened ? SUBJECT_GROUND[subject] : OPENING_GROUND
  const [grounds, setGrounds] = useState({ over: ground, under: ground })
  // The new colour spreads over the old one.
  if (grounds.over !== ground) setGrounds({ over: ground, under: grounds.over })

  const failed = useRef(onFail)
  useEffect(() => {
    failed.current = onFail
  })
  useEffect(() => {
    if (!slot) return
    let live = true
    let running: LessonWorld | null = null
    import('./world/engine')
      .then(({ LessonWorld }) => {
        if (!live) return
        running = new LessonWorld({
          canvas: canvas.current!,
          section: section.current!,
          slot,
          onUnfold: () => setOpened(true),
          onFail: () => failed.current(),
        })
        setEngine(running)
      })
      .catch(() => {
        if (live) failed.current()
      })
    return () => {
      live = false
      running?.dispose()
    }
  }, [slot])

  const world = useMemo(() => slot && { slot, engine }, [slot, engine])

  const pick = (value: string) => {
    const tab = section.current?.querySelector(`[data-subject="${value}"]`)
    if (tab && section.current) {
      const from = tab.getBoundingClientRect()
      const box = section.current.getBoundingClientRect()
      setOrigin(`${from.left + from.width / 2 - box.left}px ${from.top + from.height / 2 - box.top}px`)
    }
    onSubjectChange(value as Subject)
  }

  return (
    <section
      ref={section}
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        'relative isolate scroll-mt-16 overflow-hidden transition-colors duration-500',
        opened && subject === 'english' ? 'text-primary-foreground' : 'text-primary'
      )}
    >
      <div aria-hidden="true" className={cn('absolute inset-0', grounds.under)} />
      <div
        key={grounds.over}
        aria-hidden="true"
        className={cn('absolute inset-0', styles.spread, grounds.over)}
        style={{ '--origin': origin ?? undefined } as React.CSSProperties}
      />
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-20 h-full w-full" />

      <Tabs.Root dir={i18n.dir()} value={subject} onValueChange={pick} className={cn(CONTAINER, 'relative py-14 lg:min-h-[56rem]')}>
        <div className="relative z-30 lg:w-[27rem]">
          <h2 id={`${id}-title`} className={SECTION_TITLE}>{t('landing.home.try.title')}</h2>
          <p className="mt-3 text-lg leading-relaxed">{t('landing.home.try.text')}</p>
          <Tabs.List aria-label={t('landing.home.try.subjects')} className="mt-5 flex gap-1">
            {SUBJECTS.map((item) => (
              <Tabs.Trigger
                key={item}
                value={item}
                data-subject={item}
                className={cn(
                  'inline-flex min-h-12 items-center border-b-[3px] border-transparent px-3 text-lg font-bold transition-colors hover:border-current/40 data-[state=active]:border-current sm:px-4',
                  FOCUS_RING,
                  'focus-visible:outline-current'
                )}
              >
                {t(`landing.home.subjects.${item}`)}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </div>
        <div className="relative -mx-4 h-[21rem] sm:-mx-6 sm:h-[30rem] lg:absolute lg:inset-y-0 lg:end-0 lg:start-[31rem] lg:mx-0 lg:h-auto">
          <div ref={setSlot} dir="ltr" data-open={opened} className="group/slot absolute inset-0 touch-pan-y select-none" />
        </div>
        <div className="lg:mt-5 lg:w-[27rem]">
          {world && (
            <LessonWorldContext.Provider value={world}>
              <Panels />
            </LessonWorldContext.Provider>
          )}
        </div>
      </Tabs.Root>
    </section>
  )
}
