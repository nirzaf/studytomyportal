'use client'

import { useEffect, useReducer, useRef, useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { ArrowLeft, ArrowRight, CheckCircle2, FlaskConical, Gamepad2, Lightbulb, RotateCcw } from 'lucide-react'
import { currentLevel, newSession, reduce, sessionXp, SUPPORT_AFTER } from '@studytomy/game-engine'
import { successLine } from '@studytomy/game-engine/ending'
import { experiment, newExperiment } from '@studytomy/game-engine/lab'
import type { GameId } from '@studytomy/game-engine/ids'
import { STAGE_NAMES, type Action, type Session, type Value } from '@studytomy/learning-types'
import { loadGame, type LoadedGame } from '@studytomy/game-player/load'
import { ControlInput, inputsReady, SceneFigure, use3DView } from '@studytomy/game-player/player-parts'
import '@studytomy/game-player/base.css'
import '@studytomy/game-player/game.css'
import { getUriWithOrg } from '@services/config/config'
import { CONTAINER, FOCUS_RING, OUTLINE_BUTTON, SOLID_BUTTON } from '@components/Landings/Studytomy/ActivityParts'
import { cn } from '@/lib/utils'
import BridgeSetting from './BridgeSetting'
import LabNotebook from './LabNotebook'
import Results from './Results'

const BridgeScene = dynamic(() => import('../PlankBridge/BridgeScene'))

export default function GameStudio({ orgslug, gameId, initialLab }: {
  orgslug: string
  gameId: GameId
  initialLab: boolean
}) {
  const [loaded, setLoaded] = useState<LoadedGame>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    loadGame(gameId).then(
      result => { if (active) setLoaded(result) },
      () => { if (active) setFailed(true) },
    )
    return () => { active = false }
  }, [gameId, attempt])

  return (
    <div lang="en" dir="ltr" className={cn(CONTAINER, 'pb-24 pt-4 text-foreground sm:pt-7')}>
      <Link href={getUriWithOrg(orgslug, '/games')} className={cn(FOCUS_RING, 'mb-4 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:underline')}>
        <ArrowLeft aria-hidden className="size-4" /> All games
      </Link>
      {loaded ? <Studio loaded={loaded} initialLab={initialLab} /> : failed ? (
        <div className="space-y-4 rounded-2xl border p-6">
          <p role="alert">This game couldn’t load. Check your connection and try again.</p>
          <button className={SOLID_BUTTON} onClick={() => { setFailed(false); setAttempt(n => n + 1) }}>Retry</button>
        </div>
      ) : <p role="status" className="rounded-2xl bg-secondary p-12 text-center text-primary">Loading your game…</p>}
    </div>
  )
}

function Studio({ loaded, initialLab }: { loaded: LoadedGame, initialLab: boolean }) {
  const { game } = loaded
  const [session, dispatch] = useReducer(
    (state: Session, action: Action) => reduce(game, state, action),
    newSession, state => reduce(game, state, { type: 'start' }),
  )
  const [inLab, setInLab] = useState(initialLab)
  const [lab, setLab] = useState(() => newExperiment(game.levels[0]))
  // Reset local scene inspections and unfinished numeric input, even when the
  // underlying setup is still at its starting value.
  const [labRevision, resetTools] = useReducer((n: number) => n + 1, 0)
  const view = use3DView(!!loaded.model)
  const { index, queue, hints, unsuccessful } = session
  const level = inLab ? lab.level : currentLevel(game, session)
  const setup = inLab ? lab.setup : session.setup
  const observed = lab.latest?.setup === lab.setup ? lab.latest : undefined
  const outcome = !inLab ? session.outcome : !observed ? 'none' : observed.misconception ? 'try-again' : 'solved'
  const misconception = inLab ? observed?.misconception ?? null : session.misconception
  const solved = !inLab && outcome === 'solved'
  const supported = !inLab && !solved && unsuccessful >= SUPPORT_AFTER
  const bridge = game.id === 'plank-bridge' && !inLab
  const controls = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const previousIndex = useRef(session.index)
  const previousPhase = useRef(session.phase)

  useEffect(() => {
    if (previousIndex.current !== session.index || previousPhase.current !== session.phase) {
      heading.current?.focus()
      heading.current?.scrollIntoView({ block: 'start' })
      previousIndex.current = session.index
      previousPhase.current = session.phase
    }
  }, [session.index, session.phase])

  function change(key: string, value: Value) {
    if (inLab) setLab(state => experiment(game, state, { type: 'set', key, value }))
    else dispatch({ type: 'set', key, value })
  }

  function run() {
    if (!inputsReady(controls.current)) return
    if (inLab) setLab(state => experiment(game, state, { type: 'test' }))
    else dispatch({ type: solved ? 'next' : 'test' })
  }

  return (
    <>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-balance text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">{game.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">Ungraded practice · Progress resets on reload.</p>
        </div>
        <div role="group" aria-label="Game mode" className="inline-flex max-w-full rounded-2xl bg-secondary p-1 text-primary">
          {['Playground', 'Virtual lab'].map((label, i) => {
            const labMode = i === 1
            const Icon = labMode ? FlaskConical : Gamepad2
            return (
              <button key={label} aria-pressed={inLab === labMode} onClick={() => setInLab(labMode)}
                className={cn(FOCUS_RING, 'flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:px-5 sm:text-base')}>
                <Icon aria-hidden className="size-5" /> {label}
              </button>
            )
          })}
        </div>
      </header>
      {level ? (
        <>
          {inLab ? (
            <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl bg-secondary p-4 text-primary">
              <label htmlFor="scenario" className="font-bold">Experiment</label>
              <select id="scenario" className={cn(FOCUS_RING, 'min-h-11 min-w-0 max-w-full rounded-xl border bg-background px-3 text-sm font-bold')}
                value={level.id} onChange={event => setLab(newExperiment(game.levels[event.target.selectedIndex]))}>
                {game.levels.map((item, i) => <option key={item.id} value={item.id}>{i + 1}. {item.name}</option>)}
              </select>
              <p className="text-sm font-semibold sm:ms-auto">Free exploration · Your playground score stays the same.</p>
            </div>
          ) : (
            <div className="mb-6">
              <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm font-bold text-primary">
                <span>Level {index + 1} of {queue.length} · {STAGE_NAMES[level.stage]}</span>
                <span>{sessionXp(session)} XP this game</span>
              </div>
              <div aria-hidden className="flex gap-1.5">
                {queue.map((id, position) => (
                  <div key={id} className={cn('h-2 flex-1 rounded-full bg-secondary', position === index && 'bg-primary/45', session.results[id] && 'bg-primary')} />
                ))}
              </div>
            </div>
          )}
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-7">
            <div className="min-w-0">
              <h2 ref={heading} tabIndex={-1} className="scroll-mt-20 text-xl font-extrabold tracking-tight outline-none sm:text-2xl">{level.name}</h2>
              <p className="mb-3 mt-1 text-sm leading-relaxed sm:text-base">{level.story}</p>
              {bridge ? <BridgeScene level={level} setup={setup} solved={solved} /> : (
                <div className="learning-surface ls-game rounded-2xl p-2 sm:p-4 [&_.ls-viewer-controls]:flex [&_.ls-viewer-controls]:flex-wrap [&_.ls-viewer-controls]:gap-2">
                  <SceneFigure key={(inLab ? labRevision : 'play') + ':' + level.id} {...loaded} view={view} level={level} setup={setup}
                    previous={inLab ? (observed ? lab.previous : lab.latest)?.setup : outcome === 'none' ? session.observation : session.previous}
                    outcome={outcome} misconception={misconception} supported={supported} runs={inLab ? lab.runs : session.runs}
                    editableAfterSuccess={inLab} onSet={change} />
                </div>
              )}
            </div>
            <section aria-label={inLab ? 'Lab controls' : 'Challenge controls'} className="min-w-0 rounded-2xl border bg-card p-3 text-card-foreground shadow-sm sm:p-5">
              <h3 className="text-pretty font-bold leading-snug text-primary sm:text-lg">{level.task}</h3>
              <div ref={controls} key={(inLab ? labRevision : 'play') + ':' + level.id} className="my-4">
                {bridge ? (
                  <fieldset disabled={solved} className={cn('grid gap-3', level.mode === 'order' && 'grid-cols-2')}>
                    <legend className="sr-only">Bridge settings</legend>
                    {game.controls(level, setup).map(control => (
                      <BridgeSetting key={control.key} control={control} session={session} change={value => change(control.key, value)} />
                    ))}
                  </fieldset>
                ) : (
                  <div className="learning-surface ls-game ls-game-controls [&_.ls-viewer-controls]:flex [&_.ls-viewer-controls]:flex-wrap [&_.ls-viewer-controls]:gap-2">
                    {game.controls(level, setup).map(control => (
                      <ControlInput key={control.key} control={control} numeric={game.id === 'glass-detective'} value={setup[control.key]}
                        disabled={solved} onSet={value => change(control.key, value)} />
                    ))}
                  </div>
                )}
              </div>
              <div role="status" className="space-y-2 leading-relaxed">
                {inLab ? (
                  <p className="mb-4 text-sm">{observed
                    ? <>Run {lab.runs} recorded. {observed.feedback} <a className="font-bold underline" href="#observations">View notebook</a></>
                    : 'Predict what will happen, then run the experiment.'}</p>
                ) : (
                  <>
                    {solved && <p className="mb-4 rounded-xl bg-secondary p-4 font-semibold text-primary"><CheckCircle2 className="me-2 inline size-5" aria-hidden />{successLine(game, level, setup)}</p>}
                    {outcome === 'try-again' && misconception && <p className="mb-4">{game.feedback?.(level, setup, misconception) ?? game.misconceptions[misconception]}</p>}
                    {outcome === 'unchanged' && <p className="mb-4">{bridge ? 'Change the bridge' : 'Change a setting'} before testing again.</p>}
                    {supported && <p className="mb-4 rounded-xl bg-secondary p-3 text-primary">{level.support}</p>}
                    {!solved && hints > 0 && <p className="mb-4"><strong>Hint {hints}. </strong>{level.hints[hints - 1]}</p>}
                  </>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                <button className={cn(SOLID_BUTTON, 'grow px-4 disabled:opacity-60')} disabled={inLab && !!observed} onClick={run}>
                  {inLab ? 'Run experiment' : solved ? index + 1 === queue.length ? 'See results' : 'Next level' : game.testLabel}
                  {solved && <ArrowRight className="size-5" aria-hidden />}
                </button>
                {inLab ? (
                  <button className={cn(OUTLINE_BUTTON, 'px-3')} onClick={() => { setLab(newExperiment(level)); resetTools() }}>
                    <RotateCcw className="size-5" aria-hidden /> Reset lab
                  </button>
                ) : !solved && hints < level.hints.length && (
                  <button className={cn(OUTLINE_BUTTON, 'grow px-3')} onClick={() => dispatch({ type: 'hint' })}>
                    <Lightbulb className="size-5" aria-hidden />{hints ? 'Next hint' : 'Hint'}
                  </button>
                )}
              </div>
            </section>
          </div>
          {inLab && <div id="observations" className="scroll-mt-24"><LabNotebook game={game} lab={lab} /></div>}
        </>
      ) : <Results game={game} session={session} dispatch={dispatch} heading={heading} />}
    </>
  )
}
