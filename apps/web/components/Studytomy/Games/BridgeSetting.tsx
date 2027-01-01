import { Minus, Plus } from 'lucide-react'
import type { Control, Session, Value } from '@studytomy/learning-types'
import { FOCUS_RING } from '@components/Landings/Studytomy/ActivityParts'
import { cn } from '@/lib/utils'

const stepButton = cn(FOCUS_RING, 'grid size-11 shrink-0 place-items-center rounded-lg bg-secondary text-primary hover:bg-accent disabled:opacity-40')

export default function BridgeSetting({ control, session, change }: {
  control: Control
  session: Session
  change: (_value: Value) => void
}) {
  const { key, label } = control
  const value = session.setup[key]
  if (control.kind === 'choice') {
    return (
      <label className="grid gap-1.5 font-semibold">
        {label}
        <select className={cn(FOCUS_RING, 'min-h-11 w-full rounded-lg border border-input bg-background px-3')}
          value={value} onChange={event => change(event.target.value)}>
          {control.options.map(option => <option value={option.value} key={option.value}>{option.label}</option>)}
        </select>
      </label>
    )
  }
  const { min, step } = control
  const max = key === 'take' && session.setup.cut ? Number(session.setup.cut) : control.max
  const n = Number(value)
  return (
    <div>
      <div className="flex justify-between gap-2 font-semibold sm:mb-2">
        <label htmlFor={key}>{label}</label>
        <output htmlFor={key} className="font-extrabold tabular-nums">{n}</output>
      </div>
      <div className="flex items-center gap-3">
        <button className={stepButton} aria-label={`Decrease ${label}`} disabled={n <= min} onClick={() => change(n - step)}>
          <Minus className="size-5" aria-hidden="true" />
        </button>
        <input id={key} className={cn(FOCUS_RING, 'h-11 w-full min-w-0 cursor-pointer accent-primary')} type="range"
          min={min} max={max} step={step} value={n} onChange={event => change(event.target.valueAsNumber)} />
        <button className={stepButton} aria-label={`Increase ${label}`} disabled={n >= max} onClick={() => change(n + step)}>
          <Plus className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
