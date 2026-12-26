'use client'

import React from 'react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { ArrowDown, ChevronDown } from 'lucide-react'
import CourseThumbnail from '@components/Objects/Thumbnails/CourseThumbnail'
import { CourseCatalogLoadError } from '@components/Objects/Catalog/CourseCatalogRecovery'
import { getUriWithOrg } from '@services/config/config'
import { cn } from '@/lib/utils'
import { CONTAINER, FOCUS_RING, SECTION_TITLE } from './ActivityParts'
import HeroMark from './HeroMark'
import LandingFooter, { CONTACT_URL } from './LandingFooter'
import LearningLoop from './LearningLoop'
import TryLessons from './TryLessons'
import { getLandingFacts } from './landingFacts'
import styles from './StudytomyLanding.module.css'

const TRY_ID = 'try-a-lesson'
const STEPS_ID = 'how-learning-works'
const PARENTS_ID = 'for-parents'
const MAX_COURSES = 8

const BUTTON = cn('inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 text-base font-bold transition-colors', FOCUS_RING)
const SOLID_BUTTON = cn(BUTTON, 'bg-primary text-primary-foreground hover:bg-primary/90')
const OUTLINE_BUTTON = cn(BUTTON, 'border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground')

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
  const { aiEnabled, reportsEnabled, inviteOnly, footerNote } = getLandingFacts(org)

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
        <div className={cn(CONTAINER, 'grid items-center gap-x-8 gap-y-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:py-12')}>
          <div>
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
          <HeroMark targets={{ teachers: STEPS_ID, practice: TRY_ID, parents: PARENTS_ID }} reportsEnabled={reportsEnabled} />
        </div>
      </section>

      <TryLessons id={TRY_ID} />

      <section id={STEPS_ID} className="scroll-mt-16 bg-primary py-16 text-primary-foreground lg:py-24">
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

      <section id={PARENTS_ID} className="scroll-mt-16 bg-accent py-16 lg:py-24">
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

      <section className="bg-chart-1 py-16 text-primary lg:py-20">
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

      <LandingFooter orgslug={orgslug} note={footerNote} />
    </div>
  )
}
