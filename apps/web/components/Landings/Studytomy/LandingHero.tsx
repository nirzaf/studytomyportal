'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { ArrowDown, Pause, Play } from 'lucide-react'
import { getUriWithOrg } from '@services/config/config'
import { cn } from '@/lib/utils'
import { CONTAINER, FOCUS_RING, OUTLINE_BUTTON, SOLID_BUTTON } from './ActivityParts'
import { MARK_LEFT, MARK_LEFT_STOPS, MARK_RIGHT, MARK_RIGHT_STOPS } from './studytomyMark'
import styles from './StudytomyLanding.module.css'

const PURPOSES = ['teachers', 'practice', 'parents'] as const
type Purpose = (typeof PURPOSES)[number]

/** One signal's journey, in milliseconds. The timings in the CSS module are parts of this. */
const RUN = 2800
/** How long the stripes and the mark take to arrive before the first signal. */
const ARRIVAL = 1500

// Everything below is in the logo's own 2000 by 2000 space.
const STRIPE = 150
const BOTTOM = 1960
/** The stripes turn up around one shared centre, just clear of the stem of the Y. */
const INNER_RADIUS = 70
const TURN_X = 240
const TURN_Y = BOTTOM - 3 * STRIPE - INNER_RADIUS
/** Where each stripe's own node sits, after its text. */
const START_X = 130

interface Circuit {
  /** Stripe order from the top. */
  row: number
  stripe: string
  /** The logo's circuit line that carries the signal on, from the edge of the brain to its end. */
  line: string
  node: [number, number]
  /** Where the answer shows on the other side of the brain. */
  reply: [number, number]
  dot: string
}

const CIRCUITS: Record<Purpose, Circuit> = {
  teachers: {
    row: 0,
    stripe: 'stroke-chart-1',
    line: 'M350 859C373 856 397 855 420 849C434 845 448 839 460 831C475 821 490 809 500 794C513 775 523 753 528 730C537 694 536 657 542 620C548 580 553 539 563 500C567 486 573 471 582 460C599 439 621 423 640 405',
    node: [640, 405],
    reply: [1490, 295],
    dot: 'bg-chart-1',
  },
  practice: {
    row: 1,
    stripe: 'stroke-chart-4',
    line: 'M470 930C480 928 490 926 500 923C514 919 527 913 540 907C551 902 562 896 572 888C586 877 600 866 612 852C625 836 639 819 646 800C658 768 664 734 670 700C678 660 680 620 688 580C692 560 697 539 706 520C714 502 722 482 738 470C765 449 799 438 830 422',
    node: [830, 422],
    reply: [1668, 441],
    dot: 'bg-chart-4',
  },
  parents: {
    row: 2,
    stripe: 'stroke-primary',
    line: 'M722 898C726 892 730 885 734 879C740 870 748 863 752 853C762 829 770 805 775 780C782 747 783 713 788 680C790 666 790 651 798 640C813 620 835 607 854 590',
    node: [854, 590],
    reply: [1421, 872],
    dot: 'bg-primary',
  },
}
/** The right lobe's own circuit line, from its node out to the edge. Every signal leaves this way. */
const WAY_OUT =
  'M1132 643C1161 649 1190 663 1220 660C1243 658 1261 640 1280 628C1301 615 1320 601 1340 587C1360 573 1379 558 1400 546C1419 535 1439 525 1460 519C1479 513 1500 510 1520 510C1540 510 1561 514 1580 519C1601 525 1621 532 1640 543C1659 554 1676 567 1690 584C1706 603 1718 626 1726 649C1733 669 1732 691 1735 712'

/** The middle of a stripe from `from` on the left, up beside the stem and in behind the brain. */
function wayIn(row: number, from: number) {
  const radius = INNER_RADIUS + STRIPE * (row + 0.5)
  const y = TURN_Y + radius
  return `M${from} ${y}H${TURN_X}A${radius} ${radius} 0 0 0 ${TURN_X + radius} ${TURN_Y}V800`
}
/** The height at which a stripe leaves on the right. The order from the top stays the same. */
const outY = (row: number) => 400 + STRIPE * row

function useMovement(ref: React.RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState(false)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    const update = () => setAllowed(visible && !reduced.matches)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    if (ref.current) observer.observe(ref.current)
    reduced.addEventListener('change', update)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', update)
    }
  }, [ref])
  return allowed
}

/**
 * The first screen. What the Portal is for runs in as three stripes, passes through the
 * circuit lines of the Studytomy mark, and comes out on the other side.
 */
export default function LandingHero({
  orgslug,
  tryId,
  targets,
  reportsEnabled,
}: {
  orgslug: string
  tryId: string
  targets: Record<Purpose, string>
  reportsEnabled: boolean
}) {
  const { t, i18n } = useTranslation()
  const stage = useRef<HTMLDivElement>(null)
  const mark = useRef<SVGGElement>(null)
  const [picked, setPicked] = useState<Purpose | null>(null)
  const [paused, setPaused] = useState(false)
  // Signals take turns by themselves until the visitor picks a stripe or pauses them.
  const [turn, setTurn] = useState(-1)
  const moving = useMovement(stage) && !paused
  const lit = picked ?? (moving && turn >= 0 ? PURPOSES[turn % PURPOSES.length] : null)

  useEffect(() => {
    if (!moving || picked) return
    const timer = setTimeout(() => setTurn(turn + 1), turn < 0 ? ARRIVAL : RUN)
    return () => clearTimeout(timer)
  }, [moving, picked, turn])

  // The mark gives a small beat as each signal reaches it.
  useEffect(() => {
    if (!moving || !lit) return
    const beat = mark.current?.animate(
      [{ transform: 'none' }, { transform: 'scale(1.028)', offset: 0.35 }, { transform: 'none' }],
      { duration: 620, delay: RUN * 0.24, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' }
    )
    return () => beat?.cancel()
  }, [moving, lit])

  const pick = (purpose: Purpose) => ({
    onPointerEnter: () => setPicked(purpose),
    // A finger always leaves as it lifts, so only a mouse clears the choice.
    onPointerLeave: (event: React.PointerEvent) => event.pointerType === 'mouse' && setPicked(null),
  })
  // The mark leans a little towards the mouse, over the stripes.
  const lean = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || !moving || !stage.current) return
    const box = event.currentTarget.getBoundingClientRect()
    stage.current.style.setProperty('--lean-x', ((event.clientX - box.left) / box.width - 0.5).toFixed(3))
    stage.current.style.setProperty('--lean-y', ((event.clientY - box.top) / box.height - 0.5).toFixed(3))
  }

  const text = {
    teachers: t('landing.home.hero.teachers_text'),
    practice: t('landing.home.hero.practice_text'),
    parents: t(reportsEnabled ? 'landing.home.hero.parents_text_reports' : 'landing.home.hero.parents_text'),
  }
  const direction = i18n.dir?.() ?? 'ltr'

  return (
    // The logo never mirrors, so neither does the layout around it. The text keeps its own direction.
    <section dir="ltr" onPointerMove={lean} className={cn(styles.hero, 'relative overflow-hidden bg-accent')}>
      <div className={cn(CONTAINER, 'relative lg:flex lg:min-h-[calc(var(--k)*1990)] lg:flex-col lg:justify-center lg:pb-[calc(var(--k)*450)]')}>
        <div dir={direction} className="pt-10 sm:pt-14 lg:w-[calc(100%-var(--k)*1540)] lg:py-10">
          <h1 className="text-balance text-[2.625rem] font-extrabold leading-[1.02] tracking-[-0.04em] text-primary sm:text-6xl lg:text-5xl xl:text-[4.25rem]">
            {t('landing.home.hero.title')}
          </h1>
          <p className="mt-5 max-w-xl text-lg font-medium leading-relaxed text-primary sm:text-xl lg:text-lg xl:text-xl">
            {t('landing.home.hero.text')}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={`#${tryId}`} className={SOLID_BUTTON}>
              {t('landing.home.hero.try')}
              <ArrowDown className="size-4" aria-hidden="true" />
            </a>
            <Link href={getUriWithOrg(orgslug, '/login')} className={OUTLINE_BUTTON}>
              {t('auth.login')}
            </Link>
          </div>
        </div>

        <div
          ref={stage}
          className={cn(!moving && styles.still, 'relative mx-auto mt-10 h-[calc(var(--k)*1960)] w-[calc(var(--k)*1500)] lg:absolute lg:bottom-0 lg:end-8 lg:mt-0')}
        >
          <svg viewBox="292 0 1500 1960" fill="none" aria-hidden="true" focusable="false" className="absolute inset-0 size-full overflow-visible">
            <defs>
              <linearGradient id="studytomy-mark-left" gradientUnits="userSpaceOnUse" x1="433" y1="230" x2="1236" y2="657">
                {MARK_LEFT_STOPS.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color} />)}
              </linearGradient>
              <linearGradient id="studytomy-mark-right" gradientUnits="userSpaceOnUse" x1="984" y1="0" x2="1782" y2="0">
                {MARK_RIGHT_STOPS.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color} />)}
              </linearGradient>
            </defs>
            {PURPOSES.map((purpose) => {
              const { row, stripe } = CIRCUITS[purpose]
              return (
                <g key={purpose} strokeWidth={STRIPE + 1} className={stripe} {...pick(purpose)}>
                  <path d={wayIn(row, -4000)} pathLength={1} className={styles.stripeIn} style={{ animationDelay: `${row * 90}ms` }} />
                  <path d={`M1300 ${outY(row)}H4400`} pathLength={1} className={styles.stripeOut} style={{ animationDelay: `${700 + row * 90}ms` }} />
                </g>
              )
            })}
          </svg>

          {/* The signals have their own layer, so the still artwork is not redrawn with them. */}
          <svg viewBox="292 0 1500 1960" fill="none" aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-0 size-full overflow-visible will-change-transform">
            {PURPOSES.map((purpose) => {
              const { row } = CIRCUITS[purpose]
              return (
                <g key={purpose} className={cn('stroke-background', moving && lit === purpose && styles.sending)} strokeWidth="46" strokeLinecap="round">
                  <path d={`M${START_X} ${TURN_Y + INNER_RADIUS + STRIPE * (row + 0.5)}h0`} className={styles.label} />
                  <path d={wayIn(row, START_X)} className={styles.signalIn} />
                  <path d={`M1560 ${outY(row)}H4400`} className={styles.signalOut} />
                </g>
              )
            })}
          </svg>

          <div className={cn(styles.lean, 'pointer-events-none absolute inset-0')}>
            <svg viewBox="292 0 1500 1960" fill="none" aria-hidden="true" focusable="false" className="absolute inset-0 size-full overflow-visible">
              <g ref={mark} className={styles.mark}>
                <g className={styles.grow}>
                  {/* A clear edge in the ground colour keeps the logo whole over the stripes. */}
                  <g className="fill-accent stroke-accent" strokeWidth="56" strokeLinejoin="round">
                    <path d={MARK_LEFT} />
                    <path d={MARK_RIGHT} />
                    {/* A stripe passes behind this hole in the logo, so it is closed. */}
                    <circle cx="1668" cy="441" r="20" />
                  </g>
                  <path d={MARK_LEFT} fill="url(#studytomy-mark-left)" />
                  <path d={MARK_RIGHT} fill="url(#studytomy-mark-right)" />
                </g>
                {PURPOSES.map((purpose) => {
                  const { line, node, reply } = CIRCUITS[purpose]
                  return (
                    <g key={purpose} className={cn('fill-background stroke-background', lit === purpose && styles.lit)}>
                      <path d={line} pathLength={100} className={styles.current} fill="none" strokeWidth="34" />
                      <circle cx={node[0]} cy={node[1]} r="46" stroke="none" className={styles.node} />
                      <path d={WAY_OUT} pathLength={100} className={cn(styles.current, styles.later)} fill="none" strokeWidth="34" />
                      <circle cx={reply[0]} cy={reply[1]} r="46" stroke="none" className={cn(styles.node, styles.later)} />
                    </g>
                  )
                })}
              </g>
            </svg>
          </div>

          <button
            type="button"
            onClick={() => setPaused(!paused)}
            aria-label={t(paused ? 'landing.home.hero.play' : 'landing.home.hero.pause')}
            title={t(paused ? 'landing.home.hero.play' : 'landing.home.hero.pause')}
            className={cn('absolute bottom-0 end-0 grid size-11 place-items-center rounded-full text-primary transition-colors hover:bg-primary hover:text-primary-foreground motion-reduce:hidden lg:bottom-4', FOCUS_RING, 'focus-visible:outline-primary')}
          >
            {paused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
          </button>
        </div>

        <ul className="relative mt-8 grid gap-2 pb-12 lg:absolute lg:bottom-0 lg:start-8 lg:mt-0 lg:block lg:w-[calc(100%-4rem-var(--k)*1720)] lg:pb-0">
          {PURPOSES.map((purpose) => (
            <li key={purpose} className="lg:h-[calc(var(--k)*150)]">
              <a
                dir={direction}
                href={`#${targets[purpose]}`}
                {...pick(purpose)}
                onFocus={() => setPicked(purpose)}
                onBlur={() => setPicked(null)}
                className={cn(
                  styles.label,
                  'flex h-full items-start gap-3 rounded-md py-2 text-primary lg:items-center lg:py-0',
                  FOCUS_RING,
                  'focus-visible:outline-primary',
                  purpose === 'teachers' && 'lg:dark:text-primary-foreground',
                  purpose === 'practice' && 'lg:text-white lg:focus-visible:outline-white',
                  purpose === 'parents' && 'lg:text-primary-foreground lg:focus-visible:outline-primary-foreground'
                )}
              >
                <span aria-hidden="true" className={cn('mt-1.5 size-4 shrink-0 rounded-full transition-transform duration-300 lg:hidden', CIRCUITS[purpose].dot, lit === purpose && 'scale-150')} />
                {/* Keep text legible while the desktop stripes draw behind it. */}
                <span className={cn('min-w-0', {
                  'lg:bg-chart-1': purpose === 'teachers',
                  'lg:bg-chart-4': purpose === 'practice',
                  'lg:bg-primary': purpose === 'parents',
                })}>
                  <span className={cn('block text-lg font-extrabold leading-tight decoration-2 underline-offset-4 lg:text-base xl:text-lg', picked === purpose && 'underline')}>
                    {t(`landing.home.hero.${purpose}_title`)}
                  </span>
                  <span className="block text-pretty text-base font-medium leading-snug lg:text-sm lg:leading-tight xl:text-base xl:leading-tight">{text[purpose]}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
