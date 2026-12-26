'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import styles from './StudytomyLanding.module.css'

const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as React.CSSProperties

/** Small line drawings of each step. They carry no text or figures on purpose. */
const DRAWINGS = {
  learn: (
    <>
      <rect x="6" y="8" width="60" height="50" rx="7" className={cn(styles.pop, 'fill-chart-1')} style={delay(200)} />
      <path d="M30 24v18l15-9z" className={cn(styles.pop, 'fill-primary')} style={delay(420)} />
      <path d="M80 14h54M80 30h66M80 46h40M6 76h128M6 92h104" pathLength={100} className={cn(styles.draw, 'stroke-accent')} style={delay(500)} />
    </>
  ),
  practise: (
    <>
      {[16, 50, 84].map((y, index) => (
        <g key={y}>
          <circle cx="17" cy={y} r="10" className={cn(styles.pop, index === 1 ? 'fill-chart-2' : 'stroke-accent')} style={delay(700 + index * 140)} />
          <path d={`M42 ${y}h${[84, 100, 66][index]}`} pathLength={100} className={cn(styles.draw, 'stroke-accent')} style={delay(700 + index * 140)} />
        </g>
      ))}
      <path d="M12 50l4 4 7-8" pathLength={100} className={cn(styles.draw, 'stroke-primary')} style={delay(1300)} />
    </>
  ),
  help: (
    <>
      <path d="M58 8h84a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H58a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8z" className={cn(styles.pop, 'fill-chart-1')} style={delay(1200)} />
      <path d="M66 26h60" pathLength={100} className={cn(styles.draw, 'stroke-primary')} style={delay(1400)} />
      <path d="M14 56h96a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8V64a8 8 0 0 1 8-8z" className={cn(styles.pop, 'fill-accent')} style={delay(1700)} />
      <path d="M22 70h78M22 84h48" pathLength={100} className={cn(styles.draw, 'stroke-primary')} style={delay(1900)} />
    </>
  ),
  progress: (
    <>
      <path d="M8 92h30V68h36V44h36V20h38" pathLength={100} className={cn(styles.draw, 'stroke-accent')} style={delay(1700)} />
      {[[38, 68], [74, 44], [110, 20]].map(([x, y], index) => (
        <circle key={x} cx={x} cy={y} r="8" className={cn(styles.pop, 'fill-chart-2')} style={delay(1950 + index * 160)} />
      ))}
    </>
  ),
}

export default function LearningLoop({ aiEnabled }: { aiEnabled: boolean }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setInView(true)
        observer.disconnect()
      },
      { threshold: 0.2 }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const steps = [
    { id: 'learn', title: t('landing.home.loop.learn_title'), text: t('landing.home.loop.learn_text') },
    { id: 'practise', title: t('landing.home.loop.practise_title'), text: t('landing.home.loop.practise_text') },
    {
      id: 'help',
      title: t('landing.home.loop.help_title'),
      text: aiEnabled ? t('landing.home.loop.help_text_ai') : t('landing.home.loop.help_text'),
    },
    { id: 'progress', title: t('landing.home.loop.progress_title'), text: t('landing.home.loop.progress_text') },
  ] as const

  return (
    <div ref={ref} className={cn('relative', inView && styles.inView)}>
      <span aria-hidden="true" className={cn(styles.trace, 'absolute inset-x-0 top-[8.5rem] hidden h-1 rounded-full bg-chart-1 lg:block')} />
      <span aria-hidden="true" className={cn(styles.traceDown, 'absolute bottom-0 start-[0.5rem] top-10 w-1 rounded-full bg-chart-1 lg:hidden')} />
      <ol className="grid gap-12 lg:grid-cols-4 lg:gap-8">
        {steps.map((step) => (
        <li key={step.id} className="relative ps-12 lg:ps-0">
          <svg viewBox="0 0 156 104" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className="h-24 rtl:-scale-x-100">
            {DRAWINGS[step.id]}
          </svg>
          <span aria-hidden="true" className="absolute start-0 top-9 size-5 rounded-full border-4 border-primary bg-chart-2 ring-2 ring-chart-1 lg:top-[8rem]" />
          <h3 className="mt-6 text-xl font-bold tracking-tight lg:mt-[5rem]">{step.title}</h3>
          <p className="mt-2 max-w-sm text-base leading-relaxed text-primary-foreground/80">{step.text}</p>
        </li>
        ))}
      </ol>
    </div>
  )
}
