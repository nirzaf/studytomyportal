'use client'

import React from 'react'
import { createPortal } from 'react-dom'
import { CircleCheck, Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { WorldLink } from './lessonWorld'

export const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

const BUTTON = cn('inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 text-base font-bold transition-colors', FOCUS_RING)
export const SOLID_BUTTON = cn(BUTTON, 'bg-primary text-primary-foreground hover:bg-primary/90')
export const OUTLINE_BUTTON = cn(BUTTON, 'border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground')

export const CONTAINER = 'mx-auto w-full max-w-(--breakpoint-xl) px-4 sm:px-6 lg:px-8'
export const SECTION_TITLE = 'text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl'

/** Text pinned to a point in the 3D scene. It stays hidden until the scene places it. */
export function SceneLabel({ anchor, className, children }: { anchor: string; className?: string; children: React.ReactNode }) {
  return (
    <span
      data-anchor={anchor}
      aria-hidden="true"
      className={cn('pointer-events-none absolute start-0 top-0 z-30 whitespace-nowrap font-extrabold tabular-nums opacity-0 will-change-transform', className)}
    >
      {children}
    </span>
  )
}

/**
 * Instructions and controls on one side, the moving picture on the other.
 * When the 3D world is running it is the picture, and the page adds its text.
 */
export function ActivityLayout({
  title,
  task,
  controls,
  feedback,
  solved = false,
  stage,
  stageClassName,
  world,
  scene,
  hint,
}: {
  title: string
  task: string
  controls: React.ReactNode
  feedback: string
  solved?: boolean
  stage: React.ReactNode
  stageClassName: string
  world: WorldLink | null
  /** Text for the 3D scene. */
  scene: React.ReactNode
  /** What a pointer or finger can do to the scene. The controls do the same. */
  hint: string
}) {
  const status = (
    <p
      role="status"
      className={cn(
        'flex min-h-20 items-start gap-2.5 border-t border-border text-base leading-relaxed text-foreground',
        world ? 'mt-5 pt-4' : 'mt-7 pt-5',
        solved && 'font-semibold'
      )}
    >
      {solved && <CircleCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />}
      <span>{feedback}</span>
    </p>
  )

  if (world) {
    return (
      <>
        <div className="relative z-30 rounded-2xl bg-background p-6 shadow-xl">
          <h3 className="text-2xl font-bold tracking-tight text-foreground">{title}</h3>
          <p className="mt-2 text-base leading-relaxed text-muted-foreground">{task}</p>
          <div className="mt-5">{controls}</div>
          {status}
        </div>
        {createPortal(
          <>
            {scene}
            <p dir="auto" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-3 z-30 opacity-0 transition-opacity duration-500 group-data-[open=true]/slot:opacity-100 px-4 text-center text-sm font-semibold lg:bottom-10 lg:text-base">
              {hint}
            </p>
          </>,
          world.slot
        )}
      </>
    )
  }

  return (
    <div className="grid overflow-hidden rounded-2xl border border-border bg-background lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex flex-col p-6 sm:p-8 lg:p-10">
        <h3 className="text-2xl font-bold tracking-tight text-foreground">{title}</h3>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">{task}</p>
        <div className="mt-7">{controls}</div>
        {status}
      </div>
      <div className={cn('relative order-first min-h-72 overflow-hidden lg:order-none lg:min-h-[26rem]', stageClassName)}>
        {stage}
      </div>
    </div>
  )
}

export function Stepper({
  label,
  value,
  unit,
  min,
  max,
  onChange,
  decreaseLabel,
  increaseLabel,
}: {
  label: string
  value: number
  unit?: string
  min: number
  max: number
  onChange: (value: number) => void
  decreaseLabel: string
  increaseLabel: string
}) {
  const button = cn(
    'flex size-11 items-center justify-center rounded-lg border border-border bg-background text-primary transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40',
    FOCUS_RING
  )
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <span className="text-sm font-semibold text-foreground">{label}</span>
      <div className="flex items-center gap-1">
        <button type="button" className={button} aria-label={decreaseLabel} disabled={value <= min} onClick={() => onChange(value - 1)}>
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <span dir="ltr" className="min-w-16 text-center text-base font-bold tabular-nums text-foreground">
          {value}
          {unit ? ` ${unit}` : ''}
        </span>
        <button type="button" className={button} aria-label={increaseLabel} disabled={value >= max} onClick={() => onChange(value + 1)}>
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
