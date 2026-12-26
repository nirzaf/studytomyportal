'use client'

import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FOCUS_RING } from './ActivityParts'
import { SUBJECTS, type Subject } from './miniLessons'
import styles from './StudytomyLanding.module.css'

interface Lobe {
  circles: [cx: number, cy: number, r: number][]
  /** Each trace starts at its node. */
  traces: { node: [number, number]; path: string }[]
  fill: string
  signal: string
  /** Where the lobe leans when its subject is picked out. */
  shift: string
  label: string
  delay: string
}

// The Studytomy mark redrawn as three lobes, one for each subject.
const LOBES: Record<Subject, Lobe> = {
  english: {
    circles: [[122, 292, 104], [168, 172, 98], [282, 128, 108], [262, 270, 120], [216, 372, 92], [318, 356, 74]],
    traces: [
      { node: [246, 92], path: 'M246 92C250 150 160 128 152 196S96 262 31 262' },
      { node: [280, 176], path: 'M280 176C282 232 224 226 214 276' },
      { node: [150, 346], path: 'M150 346C152 392 208 380 212 456' },
      { node: [300, 306], path: 'M300 306C302 352 268 360 266 440' },
    ],
    fill: 'fill-primary',
    signal: 'stroke-chart-2',
    shift: 'translate(-12px, -4px)',
    label: 'start-[13%] top-[43%]',
    delay: '0ms',
  },
  maths: {
    circles: [[428, 146, 106], [530, 196, 92], [566, 290, 70], [436, 254, 84], [500, 290, 74]],
    traces: [
      { node: [412, 92], path: 'M412 92C468 86 470 146 524 138S576 168 611 168' },
      { node: [396, 294], path: 'M396 294C444 342 468 262 520 296S590 316 627 298' },
    ],
    fill: 'fill-chart-1',
    signal: 'stroke-primary',
    shift: 'translate(12px, -8px)',
    label: 'start-[64%] top-[30%]',
    delay: '120ms',
  },
  science: {
    circles: [[418, 408, 80], [504, 424, 78], [570, 398, 58]],
    traces: [
      { node: [574, 404], path: 'M574 404C576 446 536 440 530 493' },
    ],
    fill: 'fill-chart-2',
    signal: 'stroke-primary',
    shift: 'translate(10px, 10px)',
    label: 'start-[62.5%] top-[68%]',
    delay: '240ms',
  },
}

const DRAW_ORDER: Subject[] = ['science', 'english', 'maths']

export default function HeroBrain({
  targetId,
  onPick,
}: {
  targetId: string
  onPick: (subject: Subject) => void
}) {
  const { t } = useTranslation()
  const [active, setActive] = useState<Subject | null>(null)

  return (
    <div dir="ltr" className="relative mx-auto w-full max-w-[40rem]">
      <svg viewBox="0 0 660 600" fill="none" aria-hidden="true" focusable="false" className="block w-full overflow-visible">
        <path d="M360 410C392 470 372 530 336 620H398C424 540 452 500 470 440Z" className="fill-primary" />
        {DRAW_ORDER.map((subject) => {
          const lobe = LOBES[subject]
          return (
            <g key={subject} className={styles.lobe} style={{ animationDelay: lobe.delay }}>
              <g className={styles.lobeShift} style={{ transform: active === subject ? lobe.shift : 'none' }}>
                {/* A wider copy underneath leaves the pale gap between lobes. */}
                <g className="fill-accent">
                  {lobe.circles.map(([cx, cy, r]) => (
                    <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r + 11} />
                  ))}
                </g>
                <g className={lobe.fill}>
                  {lobe.circles.map(([cx, cy, r]) => (
                    <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
                  ))}
                </g>
                {lobe.traces.map(({ node: [cx, cy], path }, index) => (
                  <g key={path}>
                    <path d={path} className="stroke-accent" strokeWidth="9" strokeLinecap="round" />
                    <path
                      d={path}
                      pathLength={100}
                      className={cn(styles.signal, active === subject && styles.signalFast, lobe.signal)}
                      style={{ animationDelay: `${-index * 1.3}s` }}
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <circle cx={cx} cy={cy} r="13" className="fill-accent" />
                  </g>
                ))}
              </g>
            </g>
          )
        })}
      </svg>
      {SUBJECTS.map((subject) => (
        <a
          key={subject}
          href={`#${targetId}`}
          onClick={() => onPick(subject)}
          onPointerEnter={() => setActive(subject)}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive(subject)}
          onBlur={() => setActive(null)}
          className={cn(
            'absolute inline-flex min-h-11 items-center gap-2 rounded-lg bg-background px-3.5 text-base font-bold text-primary shadow-md transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none sm:min-h-12 sm:px-4 sm:text-lg',
            FOCUS_RING,
            LOBES[subject].label
          )}
        >
          {t(`landing.home.subjects.${subject}`)}
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      ))}
    </div>
  )
}
