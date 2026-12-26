'use client'

import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { FOCUS_RING } from './ActivityParts'
import { MARK_LEFT, MARK_LEFT_STOPS, MARK_RIGHT, MARK_RIGHT_STOPS } from './studytomyMark'
import styles from './StudytomyLanding.module.css'

const PURPOSES = ['teachers', 'practice', 'parents'] as const
type Purpose = (typeof PURPOSES)[number]

interface Circuit {
  /** Where the line outside the mark starts, beside its label. */
  start: [number, number]
  /** The part of the line outside the mark. It is always drawn. */
  lead: string
  /** The whole way from the label to the ends of the logo's own circuit lines. Drawn when picked. */
  paths: string[]
  nodes: [number, number][]
  color: string
  nodeColor: string
  label: string
}

// Teachers come in at the root of the mark. The other two follow its circuit lines.
const CIRCUITS: Record<Purpose, Circuit> = {
  teachers: {
    start: [1090, 1560],
    lead: 'M1090 1560H1000',
    paths: [
      'M1090 1560H1000C950 1560 950 1530 965 1480C1000 1360 1070 1190 1113 1077C1150 975 1190 872 1290 872H1421',
    ],
    nodes: [[1421, 872]],
    color: 'stroke-chart-2',
    nodeColor: 'fill-chart-2',
    label: 'sm:start-[50.4%] sm:top-[81.4%] sm:w-[49.6%]',
  },
  practice: {
    start: [-96, 1096],
    lead: 'M-96 1096C-96 950 90 862 350 859',
    paths: [
      'M-96 1096C-96 950 90 862 350 859C373 856 397 855 420 849C434 845 448 839 460 831C475 821 490 809 500 794C513 775 523 753 528 730C537 694 536 657 542 620C548 580 553 539 563 500C567 486 573 471 582 460C599 439 621 423 640 405',
      'M470 930C480 928 490 926 500 923C514 919 527 913 540 907C551 902 562 896 572 888C586 877 600 866 612 852C625 836 639 819 646 800C658 768 664 734 670 700C678 660 680 620 688 580C692 560 697 539 706 520C714 502 722 482 738 470C765 449 799 438 830 422',
      'M722 898C726 892 730 885 734 879C740 870 748 863 752 853C762 829 770 805 775 780C782 747 783 713 788 680C790 666 790 651 798 640C813 620 835 607 854 590',
    ],
    nodes: [[640, 405], [830, 422], [854, 590]],
    color: 'stroke-chart-1',
    nodeColor: 'fill-chart-1',
    label: 'sm:start-[1.4%] sm:top-[57.2%] sm:w-[36%]',
  },
  parents: {
    start: [1350, 1096],
    lead: 'M1350 1096C1350 1056 1384 1040 1440 1040C1640 1040 1735 950 1735 712',
    paths: [
      'M1350 1096C1350 1056 1384 1040 1440 1040C1640 1040 1735 950 1735 712C1732 691 1733 669 1726 649C1718 626 1706 603 1690 584C1676 567 1659 554 1640 543C1621 532 1601 525 1580 519C1561 514 1540 510 1520 510C1500 510 1479 513 1460 519C1439 525 1419 535 1400 546C1379 558 1360 573 1340 587C1320 601 1301 615 1280 628C1261 640 1243 658 1220 660C1190 663 1161 649 1132 643',
    ],
    nodes: [[1132, 643], [1490, 295], [1668, 441]],
    color: 'stroke-primary',
    nodeColor: 'fill-primary',
    label: 'sm:start-[61.2%] sm:top-[57.2%] sm:w-[38.8%]',
  },
}

/** The Studytomy mark with what the Portal is for: each purpose lights its own path through the brain. */
export default function HeroMark({
  targets,
  reportsEnabled,
}: {
  targets: Record<Purpose, string>
  reportsEnabled: boolean
}) {
  const { t } = useTranslation()
  const [active, setActive] = useState<Purpose | null>(null)
  const pick = (purpose: Purpose) => ({
    onPointerEnter: () => setActive(purpose),
    // A finger always leaves as it lifts, so only a mouse clears the choice.
    onPointerLeave: (event: React.PointerEvent) => event.pointerType === 'mouse' && setActive(null),
  })
  const text = {
    teachers: t('landing.home.hero.teachers_text'),
    practice: t('landing.home.hero.practice_text'),
    parents: t(reportsEnabled ? 'landing.home.hero.parents_text_reports' : 'landing.home.hero.parents_text'),
  }

  return (
    // The labels belong to fixed points on the logo, so they never mirror.
    <div dir="ltr" className="relative mx-auto w-full max-w-[44rem]">
      <svg viewBox="-160 20 2420 1940" fill="none" aria-hidden="true" focusable="false" className="block w-full">
        <defs>
          <linearGradient id="studytomy-mark-left" gradientUnits="userSpaceOnUse" x1="433" y1="230" x2="1236" y2="657">
            {MARK_LEFT_STOPS.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color} />)}
          </linearGradient>
          <linearGradient id="studytomy-mark-right" gradientUnits="userSpaceOnUse" x1="984" y1="0" x2="1782" y2="0">
            {MARK_RIGHT_STOPS.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color} />)}
          </linearGradient>
        </defs>
        <g className={styles.grow}>
          <path d={MARK_LEFT} fill="url(#studytomy-mark-left)" {...pick('practice')} />
          <path d={MARK_RIGHT} fill="url(#studytomy-mark-right)" {...pick('parents')} />
          {/* The Y answers for teachers. */}
          <path d="M790 1035H1220L1000 1960H760Z" fill="transparent" {...pick('teachers')} />
        </g>
        {PURPOSES.map((purpose) => {
          const { start, lead, paths, nodes, color, nodeColor } = CIRCUITS[purpose]
          return (
            <g key={purpose} className={cn('pointer-events-none', active === purpose && styles.lit)}>
              <g className={cn(styles.lead, 'hidden sm:block')}>
                <path d={lead} className="stroke-primary/35" strokeWidth="9" />
                <circle cx={start[0]} cy={start[1]} r="17" className="fill-primary" />
              </g>
              {paths.map((path) => (
                <path key={path} d={path} pathLength={100} className={cn(styles.current, color)} strokeWidth="16" />
              ))}
              {nodes.map(([cx, cy]) => (
                <circle key={cx} cx={cx} cy={cy} r="26" className={cn(styles.node, nodeColor)} />
              ))}
            </g>
          )
        })}
      </svg>
      <ul className="mt-6 grid gap-1 sm:mt-0 sm:block">
        {PURPOSES.map((purpose) => (
          <li key={purpose} className={cn(styles.label, 'sm:absolute', CIRCUITS[purpose].label)}>
            <a
              href={`#${targets[purpose]}`}
              {...pick(purpose)}
              onFocus={() => setActive(purpose)}
              onBlur={() => setActive(null)}
              className={cn('block rounded-md py-2 text-primary sm:py-0', FOCUS_RING)}
            >
              <span
                className={cn(
                  'text-lg font-extrabold leading-snug decoration-chart-1 decoration-[3px] underline-offset-4 lg:text-base xl:text-lg',
                  active === purpose && 'underline'
                )}
              >
                {t(`landing.home.hero.${purpose}_title`)}
              </span>
              <span className="mt-0.5 block text-pretty text-base leading-snug text-primary/80 sm:text-sm xl:text-base">{text[purpose]}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
