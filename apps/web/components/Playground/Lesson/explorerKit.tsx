'use client'

import type { ReactNode } from 'react'

export type ExplorerProps = { mode: string }

export function Slider({ label, value, min, max, step = 1, unit, onChange }: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (_value: number) => void
}) {
  return (
    <label className="grid gap-1 text-sm font-medium text-foreground">
      <span className="flex items-baseline justify-between gap-2">
        <span>{label}</span>
        <span className="rounded-md bg-accent px-2 py-0.5 font-semibold tabular-nums text-accent-foreground">{value}{unit ?? ''}</span>
      </span>
      <input
        type="range" min={min} max={max} step={step} value={value}
        className="h-8 w-full cursor-pointer accent-[hsl(var(--primary))] dark:accent-[hsl(var(--primary))]"
        onChange={event => onChange(event.currentTarget.valueAsNumber)}
      />
    </label>
  )
}

export function Choice<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (_value: T) => void
}) {
  return (
    <fieldset className="grid gap-1.5">
      <legend className="mb-1 text-sm font-medium text-foreground">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(option => (
          <button
            key={option.value} type="button" aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className="min-h-11 rounded-md border border-border bg-background px-3 text-sm font-semibold text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

/** The live result of the controls, read out to screen readers as it changes. */
export function Readout({ children }: { children: ReactNode }) {
  return (
    <output aria-live="polite" className="block rounded-lg border border-primary/20 bg-secondary px-4 py-3 text-base font-semibold text-secondary-foreground">
      {children}
    </output>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="text-sm leading-relaxed text-muted-foreground">{children}</p>
}

/** A drawing with a text alternative; the drawing itself is hidden from screen readers. */
export function Figure({ label, children, viewBox = '0 0 320 200', className = '' }: {
  label: string
  children: ReactNode
  viewBox?: string
  className?: string
}) {
  return (
    <figure className={`rounded-lg border border-border bg-background p-2 ${className}`}>
      <svg viewBox={viewBox} role="img" aria-label={label} className="mx-auto block h-auto max-h-64 w-full text-primary">
        {children}
      </svg>
    </figure>
  )
}

export function Controls({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>
}

export const polar = (cx: number, cy: number, radius: number, degrees: number) => {
  const angle = (degrees * Math.PI) / 180
  return { x: cx + radius * Math.cos(angle), y: cy - radius * Math.sin(angle) }
}

/** An SVG arc path from one direction to another, measured anticlockwise in degrees. */
export function arcPath(cx: number, cy: number, radius: number, from: number, to: number) {
  const start = polar(cx, cy, radius, from)
  const end = polar(cx, cy, radius, to)
  const sweep = ((to - from) % 360 + 360) % 360
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${sweep > 180 ? 1 : 0} 0 ${end.x} ${end.y} Z`
}
