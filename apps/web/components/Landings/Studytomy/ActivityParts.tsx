'use client'

import React from 'react'
import { CircleCheck, Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

export const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

/** Instructions and controls on one side, the moving picture on the other. */
export function ActivityLayout({
  title,
  task,
  controls,
  feedback,
  solved = false,
  stage,
  stageClassName,
}: {
  title: string
  task: string
  controls: React.ReactNode
  feedback: string
  solved?: boolean
  stage: React.ReactNode
  stageClassName: string
}) {
  return (
    <div className="grid overflow-hidden rounded-2xl border border-border bg-background lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex flex-col p-6 sm:p-8 lg:p-10">
        <h3 className="text-2xl font-bold tracking-tight text-foreground">{title}</h3>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">{task}</p>
        <div className="mt-7">{controls}</div>
        <p
          role="status"
          className={cn(
            'mt-7 flex min-h-20 items-start gap-2.5 border-t border-border pt-5 text-base leading-relaxed text-foreground',
            solved && 'font-semibold'
          )}
        >
          {solved && <CircleCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />}
          <span>{feedback}</span>
        </p>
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
    <div className="flex items-center justify-between gap-4 py-1.5">
      <span className="text-sm font-semibold text-foreground">{label}</span>
      <div className="flex items-center gap-1">
        <button type="button" className={button} aria-label={decreaseLabel} disabled={value <= min} onClick={() => onChange(value - 1)}>
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <span className="min-w-16 text-center text-base font-bold tabular-nums text-foreground">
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
