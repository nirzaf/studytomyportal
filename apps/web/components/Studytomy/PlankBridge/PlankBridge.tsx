'use client'

import { useEffect, useReducer, useRef } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Award, CheckCircle2, Lightbulb, Minus, Plus, RotateCcw } from 'lucide-react'
import { canPlayBonus, currentLevel, earnedBadges, newSession, reduce, sessionXp, skillStatus, SUPPORT_AFTER } from '@studytomy/game-engine'
import { plankBridge as game } from '@studytomy/game-engine/plank-bridge'
import { STAGE_NAMES, type Action, type Control, type Session, type Value } from '@studytomy/learning-types'
import { getUriWithOrg } from '@services/config/config'
import { CONTAINER, FOCUS_RING, OUTLINE_BUTTON, SOLID_BUTTON } from '@components/Landings/Studytomy/ActivityParts'
import { cn } from '@/lib/utils'
import BridgeScene from './BridgeScene'

const stepButton = cn(FOCUS_RING, 'grid size-11 shrink-0 place-items-center rounded-lg bg-secondary text-primary hover:bg-accent disabled:opacity-40')
const play = (session: Session, action: Action) => reduce(game, session, action)
const start = () => play(newSession, { type: 'start' })

function Setting({ control, session, change }: {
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

export default function PlankBridge({ orgslug }: { orgslug: string }) {
  const [session, dispatch] = useReducer(play, undefined, start)
  const { index, queue, setup, outcome, hints, misconception, unsuccessful } = session
  const level = currentLevel(game, session)
  const solved = outcome === 'solved'
  const heading = useRef<HTMLHeadingElement>(null)
  const previousLevel = useRef(level)

  // Keep keyboard users at the next task, including bonus and replay.
  useEffect(() => {
    if (previousLevel.current !== level) {
      heading.current?.focus()
      heading.current?.scrollIntoView({ block: 'start' })
      previousLevel.current = level
    }
  }, [level])

  return (
    <main className={cn(CONTAINER, 'pt-3 pb-24 text-foreground sm:pt-9')} lang="en" dir="ltr">
      <Link href={getUriWithOrg(orgslug, '/')} className={cn(FOCUS_RING, 'inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:underline')}>
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to home
      </Link>
      <div className="mb-4 mt-2 flex flex-wrap items-end justify-between gap-3 sm:mb-6 sm:mt-4">
        <div>
          <h1 className="text-balance text-2xl font-extrabold tracking-tight text-primary sm:text-4xl">{game.title}</h1>
          <p className="mt-1 text-xs text-muted-foreground sm:mt-2 sm:text-sm">Ungraded practice · Progress resets on reload.</p>
        </div>
        {level && (
          <div className="w-full sm:w-64">
            <div className="mb-2 flex justify-between gap-3 text-sm font-bold">
              <span>Level {index + 1} of {queue.length}</span><span>{sessionXp(session)} XP this game</span>
            </div>
            <div aria-hidden="true" className="flex gap-1">
              {queue.map((id, position) => (
                <div key={id} className={cn('h-2 flex-1 rounded-full bg-secondary', position === index && 'bg-primary/45', session.results[id] && 'bg-primary')} />
              ))}
            </div>
          </div>
        )}
      </div>
      {level ? (
        <div className="grid items-start gap-3 lg:grid-cols-[1.4fr_1fr] lg:gap-9">
          <div>
            <p className="mb-1 hidden text-sm font-semibold sm:block text-muted-foreground">{STAGE_NAMES[level.stage]} · Fractions</p>
            <h2 ref={heading} tabIndex={-1} className="scroll-mt-20 text-xl font-extrabold tracking-tight outline-none sm:text-2xl">{level.name}</h2>
            <p className="mb-2 mt-1 text-sm sm:mb-4 sm:mt-2 sm:text-base sm:leading-relaxed">{level.story}</p>
            <BridgeScene level={level} setup={setup} solved={solved} />
          </div>
          <section aria-label="Build your bridge" className="rounded-2xl border bg-card p-3 text-card-foreground shadow-sm sm:p-6">
            <h3 className="font-bold leading-snug text-primary sm:text-lg">{level.task}</h3>
            <fieldset disabled={solved} className={cn('my-3 grid gap-2 sm:my-5 sm:gap-4', level.mode === 'order' && 'grid-cols-2')}>
              <legend className="sr-only">Bridge settings</legend>
              {game.controls(level, setup).map(control => (
                <Setting key={control.key} control={control} session={session}
                  change={value => dispatch({ type: 'set', key: control.key, value })} />
              ))}
            </fieldset>
            <div role="status" className="space-y-2 leading-relaxed">
              {solved && <p className="mb-4 rounded-xl bg-secondary p-4 font-semibold text-primary"><CheckCircle2 className="me-2 inline size-5" aria-hidden="true" />{level.success}</p>}
              {outcome === 'try-again' && misconception && <p className="mb-4">{game.misconceptions[misconception]}</p>}
              {outcome === 'unchanged' && <p className="mb-4">Change the bridge before testing again.</p>}
              {!solved && unsuccessful >= SUPPORT_AFTER && <p className="mb-4 rounded-xl bg-secondary p-3 text-primary">{level.support}</p>}
              {!solved && hints > 0 && <p className="mb-4"><strong>Hint {hints}. </strong>{level.hints[hints - 1]}</p>}
            </div>
            <div className="flex flex-wrap gap-3">
              <button className={cn(SOLID_BUTTON, 'grow px-4')}
                onClick={() => dispatch({ type: solved ? 'next' : 'test' })}>
                {solved ? index + 1 === queue.length ? 'See results' : 'Next level' : game.testLabel}
                {solved && <ArrowRight className="size-5" aria-hidden="true" />}
              </button>
              {!solved && hints < level.hints.length && (
                <button className={cn(OUTLINE_BUTTON, 'grow px-3')} onClick={() => dispatch({ type: 'hint' })}>
                  <Lightbulb className="size-5" aria-hidden="true" />{hints ? 'Next hint' : 'Hint'}
                </button>
              )}
            </div>
          </section>
        </div>
      ) : (
        <section className="mx-auto max-w-2xl space-y-5 rounded-2xl bg-secondary p-6 text-primary sm:p-10">
          <Award className="size-12" aria-hidden="true" />
          <h2 tabIndex={-1} ref={heading} className="scroll-mt-20 text-3xl font-extrabold outline-none">You rebuilt the bridges!</h2>
          <p className="font-bold">{queue.length} bridges · {sessionXp(session)} XP this game</p>
          <p>Badges earned · {earnedBadges(game, session).join(' · ')}</p>
          <ul className="space-y-3">
            {game.skills.map(skill => (
              <li key={skill.id} className="flex items-center justify-between gap-3 border-t border-current/20 pt-3">
                {skill.label}<strong className="capitalize">{skillStatus(game, session, skill.id)}</strong>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            {canPlayBonus(game, session) && <button className={SOLID_BUTTON} onClick={() => dispatch({ type: 'bonus' })}>Play bonus level</button>}
            <button className={OUTLINE_BUTTON} onClick={() => dispatch({ type: 'start' })}><RotateCcw className="size-5" aria-hidden="true" />Play again</button>
          </div>
        </section>
      )}
    </main>
  )
}
