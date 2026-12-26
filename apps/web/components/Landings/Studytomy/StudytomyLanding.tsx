'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import * as Tabs from '@radix-ui/react-tabs'
import { ArrowDown, ChevronDown } from 'lucide-react'
import CourseThumbnail from '@components/Objects/Thumbnails/CourseThumbnail'
import { CourseCatalogLoadError } from '@components/Objects/Catalog/CourseCatalogRecovery'
import { getUriWithOrg } from '@services/config/config'
import { cn } from '@/lib/utils'
import { FOCUS_RING } from './ActivityParts'
import FractionActivity from './FractionActivity'
import HeroBrain from './HeroBrain'
import JoiningWordActivity from './JoiningWordActivity'
import LearningLoop from './LearningLoop'
import TrolleyActivity from './TrolleyActivity'
import { getLandingFacts } from './landingFacts'
import { SUBJECTS, type Subject } from './miniLessons'
import styles from './StudytomyLanding.module.css'

const TRY_ID = 'try-a-lesson'
const CONTACT_URL = 'https://www.studytomy.com/contact/'
const MAX_COURSES = 8

const CONTAINER = 'mx-auto w-full max-w-(--breakpoint-xl) px-4 sm:px-6 lg:px-8'
const SECTION_TITLE = 'text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl'
const BUTTON = cn('inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 text-base font-bold transition-colors', FOCUS_RING)
const SOLID_BUTTON = cn(BUTTON, 'bg-primary text-primary-foreground hover:bg-primary/90')
const OUTLINE_BUTTON = cn(BUTTON, 'border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground')

const ACTIVITIES: Record<Subject, React.ComponentType> = {
  english: JoiningWordActivity,
  maths: FractionActivity,
  science: TrolleyActivity,
}
const SUBJECT_DOT: Record<Subject, string> = {
  english: 'bg-primary',
  maths: 'bg-chart-1',
  science: 'bg-chart-2',
}

interface StudytomyLandingProps {
  org: any
  orgslug: string
  courses: any[]
  coursesFailed: boolean
  isRetrying: boolean
  onRetry: () => void
}

/** The public home page signed-out visitors see when no custom landing page is set. */
export default function StudytomyLanding({
  org,
  orgslug,
  courses,
  coursesFailed,
  isRetrying,
  onRetry,
}: StudytomyLandingProps) {
  const { t } = useTranslation()
  const [subject, setSubject] = useState<Subject>('maths')
  const { aiEnabled, reportsEnabled, inviteOnly } = getLandingFacts(org)

  const questions = [
    { q: t('landing.home.parents.lessons_q'), a: t('landing.home.parents.lessons_a') },
    {
      q: t('landing.home.parents.marking_q'),
      a: [t('landing.home.parents.marking_a'), aiEnabled && t('landing.home.parents.marking_a_ai')].filter(Boolean).join(' '),
    },
    {
      q: t('landing.home.parents.progress_q'),
      a: reportsEnabled ? t('landing.home.parents.progress_a_reports') : t('landing.home.parents.progress_a'),
    },
    { q: t('landing.home.parents.device_q'), a: t('landing.home.parents.device_a') },
    {
      q: t('landing.home.parents.join_q'),
      a: inviteOnly ? t('landing.home.parents.join_a_invite') : t('landing.home.parents.join_a_open'),
    },
  ]

  return (
    <div className="w-full tracking-tight text-foreground">
      <section className="overflow-hidden bg-accent">
        <div className={cn(CONTAINER, 'grid items-end gap-x-8 gap-y-10 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:pt-14')}>
          <div className="self-center lg:pb-20">
            <h1 className="text-balance text-4xl font-extrabold leading-[1.05] tracking-[-0.035em] text-primary sm:text-5xl xl:text-[3.75rem]">
              {t('landing.home.hero.title')}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-primary/80 sm:text-xl">
              {t('landing.home.hero.text')}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`#${TRY_ID}`} className={SOLID_BUTTON}>
                {t('landing.home.hero.try')}
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>
              <Link href={getUriWithOrg(orgslug, '/login')} className={OUTLINE_BUTTON}>
                {t('auth.login')}
              </Link>
            </div>
          </div>
          <HeroBrain targetId={TRY_ID} onPick={setSubject} />
        </div>
      </section>

      <section id={TRY_ID} aria-labelledby={`${TRY_ID}-title`} className="scroll-mt-16 bg-secondary/40 py-16 lg:py-24">
        <div className={CONTAINER}>
          <h2 id={`${TRY_ID}-title`} className={cn(SECTION_TITLE, 'text-primary')}>{t('landing.home.try.title')}</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{t('landing.home.try.text')}</p>
          <Tabs.Root value={subject} onValueChange={(value) => setSubject(value as Subject)} className="mt-8">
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
            {SUBJECTS.map((item) => {
              const Activity = ACTIVITIES[item]
              return (
                <Tabs.Content key={item} value={item} className={cn('rounded-2xl', FOCUS_RING)}>
                  <Activity />
                </Tabs.Content>
              )
            })}
          </Tabs.Root>
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground lg:py-24">
        <div className={CONTAINER}>
          <h2 className={cn(SECTION_TITLE, 'max-w-3xl')}>{t('landing.home.loop.title')}</h2>
          <p className="mb-14 mt-4 max-w-2xl text-lg leading-relaxed text-primary-foreground/80 lg:mb-16">{t('landing.home.loop.text')}</p>
          <LearningLoop aiEnabled={aiEnabled} />
        </div>
      </section>

      {(courses.length > 0 || coursesFailed) && (
        <section className="bg-background py-16 lg:py-24">
          <div className={CONTAINER}>
            <h2 className={cn(SECTION_TITLE, 'mb-8 text-primary')}>{t('landing.home.courses.title')}</h2>
            {courses.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {courses.slice(0, MAX_COURSES).map((course) => (
                  <div key={course.course_uuid} className="flex">
                    <CourseThumbnail course={course} orgslug={orgslug} />
                  </div>
                ))}
              </div>
            ) : (
              <CourseCatalogLoadError onRetry={onRetry} isRetrying={isRetrying} />
            )}
            {courses.length > MAX_COURSES && (
              <Link href={getUriWithOrg(orgslug, '/courses')} className={cn(OUTLINE_BUTTON, 'mt-8')}>
                {t('courses.view_all_courses')}
              </Link>
            )}
          </div>
        </section>
      )}

      <section className="bg-accent py-16 lg:py-24">
        <div className={cn(CONTAINER, 'grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16')}>
          <div>
            <h2 className={cn(SECTION_TITLE, 'text-primary')}>{t('landing.home.parents.title')}</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-primary/80">{t('landing.home.parents.text')}</p>
            <a href={CONTACT_URL} className={cn(OUTLINE_BUTTON, 'mt-7')}>{t('landing.home.parents.contact')}</a>
          </div>
          <div className="border-t border-primary/20">
            {questions.map(({ q, a }, index) => (
              <details key={q} open={index === 0} className="group border-b border-primary/20">
                <summary className={cn('flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-bold text-primary [&::-webkit-details-marker]:hidden', FOCUS_RING)}>
                  {q}
                  <ChevronDown className="size-5 shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
                </summary>
                <p className={cn(styles.answer, 'max-w-2xl pb-6 text-base leading-relaxed text-primary/80')}>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="-mb-12 bg-chart-1 py-16 text-primary lg:py-20">
        <div className={cn(CONTAINER, 'flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center')}>
          <div>
            <h2 className={SECTION_TITLE}>{t('landing.home.close.title')}</h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed">
              {inviteOnly ? t('landing.home.close.text_invite') : t('landing.home.close.text_open')}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href={getUriWithOrg(orgslug, '/login')} className={SOLID_BUTTON}>{t('auth.login')}</Link>
            <Link href={getUriWithOrg(orgslug, '/signup')} className={OUTLINE_BUTTON}>
              {inviteOnly ? t('landing.home.close.use_invite') : t('landing.home.close.create')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
