'use client'

import { type ReactNode, useCallback, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ChevronRight, Lightbulb, ListChecks, Minus, RotateCcw, Square, Volume2, VolumeX, X } from 'lucide-react'
import Figure from './Figure'
import { placement, relativePosition, type Position } from './position'
import { useTomyPosition } from '../tomy-position'
import { pickTrick, TRICK_MS, type Reaction, type Trick } from '../reaction'
import { clues, welcome } from './lines'
import { current, startRound, SUBJECTS, type Round } from './challenge'
import { finishLine, reactionLine } from './dialogue'
import { QuickCheck } from './QuickCheck'
import { NarrationTools, SpokenText } from '../narration'
import { useVoice } from './useVoice'
import styles from './Tomy.module.css'

import { useIdleTime } from '../clearance'
import { GUIDE_PREFS_KEY, loadPrefs, storePrefs } from '../prefs'
import { readTranslate, useTomyTravel } from '../tomy-travel'
import { usePanelClearance } from '../panel-clearance'
import { boundedPanelStyle, usePresentedPanelBounds } from '../panel-bounds'
import { register, expression, moods, type Action as TomyAction } from '../core'
export type { TomyAction }

export type TomyProps = {
  area: 'website' | 'landing' | 'portal' | 'lesson'
  topic: string
  // Challenge-specific hints are text-only.
  clue: keyof typeof clues | { text: string }
  actions: TomyAction[]
  tools?: ReactNode
  restricted?: boolean
  intro?: string
  reading?: readonly string[]
  busy?: boolean
  contextKey?: string
  routeKey?: string
  voiceWorker?: boolean
}

// The Portal landing and lesson panels form their own stacking contexts.
export default function Tomy(props: TomyProps) {
  if (props.area === 'website') return <Companion key={props.contextKey} {...props} />
  if (typeof document === 'undefined' || new URLSearchParams(window.location.search).get('chrome') === 'none') return null
  return createPortal(<Companion key={props.contextKey} {...props} />, document.body)
}

function Companion({ area, topic, clue, actions, tools, busy, restricted, intro, reading, routeKey, voiceWorker }: TomyProps) {
  const id = useId()
  const moveId = useId()
  const avatar = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const dock = useRef<HTMLElement>(null)
  const body = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState(false)
  // A learner can tap a moving, manually pinned Tomy too. Keep that panel at
  // the presented position, without rewriting their chosen keyboard/drag pin.
  const [interactionPosition, setInteractionPosition] = useState<Position | null>(null)
  const host = open ? register({
    platform: area === 'website' ? 'website' : 'portal', page: area,
    role: area === 'lesson' || area === 'portal' ? 'learner' : 'visitor',
    assessment: false, language: 'en-GB',
  }, actions) : null
  const [small, setSmall] = useState(false)
  const [disabled, setDisabled] = useState(() => {
    try { return sessionStorage.getItem('studytomy:hide-tomy') === 'yes' } catch { return false }
  })
  function disable(value: boolean) {
    setDisabled(value)
    stop()
    setReaction(null)
    setOpen(false)
    setScreen('home')
    setRound(startRound('Maths'))
    try {
      if (value) sessionStorage.setItem('studytomy:hide-tomy','yes')
      else sessionStorage.removeItem('studytomy:hide-tomy')
    } catch { /* memory only */ }
  }
  const [screen, setScreen] = useState<'home' | 'subjects' | 'round'>('home')
  const [passage, setPassage] = useState<number | null>(null)
  const paragraph = passage === null ? undefined : reading?.[passage]
  const [hint, setHint] = useState(false)
  const [round, setRound] = useState<Round>(() => startRound('Maths'))
  const [calm, setCalm] = useState(true)
  // These two hosts historically began with automatic narration off. Keep
  // that default, but use the same origin-local mute preference as Practice.
  const [auto, setAuto] = useState(false)
  useEffect(() => {
    try {
      if (localStorage.getItem(GUIDE_PREFS_KEY) !== null) setAuto(!loadPrefs(localStorage).muted)
    } catch { /* memory only; no cross-origin transfer */ }
  }, [])
  const [reaction, setReaction] = useState<Reaction | null>(null)
  const previous = useRef<Trick>(undefined)
  const position = useTomyPosition(avatar, disabled, false)
  const idleMs = useIdleTime(!disabled && !open && !small && !position.held)
  const { offset, freeze } = usePanelClearance(avatar, open || disabled || position.held, !!position.pinned && !position.dragging)
  useLayoutEffect(() => {
    if (!open || position.dragging) setInteractionPosition(null)
  }, [open, position.dragging])
  const { release } = position
  const voice = useVoice(voiceWorker)
  const { speaking, say, stop, mouth, failed, react } = voice
  const priorRoute = useRef(routeKey)
  useLayoutEffect(() => {
    if (priorRoute.current === routeKey) return
    priorRoute.current = routeKey
    // Keep the learner's avatar and pin. Never carry a conversation to a new route.
    release()
    stop()
    setOpen(false)
    setHint(false)
    setPassage(null)
    setReaction(null)
    setScreen('home')
    setRound(startRound('Maths'))
  }, [routeKey, release, stop])

  const item = current(round)
  const localHint = typeof clue !== 'string'
  const message = screen === 'home' ? (paragraph ?? (hint ? (localHint ? clue.text : clues[clue]) : intro ?? welcome[area]))
    : screen === 'subjects' ? null : !item ? welcome.finish
    : round.hint ? item.hint : item.option?.says ?? item.question.ask
  const narration = screen === 'home' && hint && localHint ? null : message
  const reply = screen !== 'round' ? undefined : !item ? finishLine(round)
    : item.option && !round.hint ? reactionLine(round, item.right) : undefined
  const successful = screen === 'round' && (!item || item.right)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const update = () => setCalm(media.matches || !!connection?.saveData)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!reaction) return
    const timeout = window.setTimeout(() => setReaction(null), Math.max(0, reaction.start + TRICK_MS - performance.now()))
    return () => clearTimeout(timeout)
  }, [reaction])

  const { grab } = position
  useEffect(() => {
    if (!open) return
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        setOpen(false)
        avatar.current?.focus({ preventScroll: true })
      }
    }
    const outside = (event: Event) => {
      // Some touch/pointer browsers move focus to the document while a
      // captured avatar is being dragged. This is not a request to dismiss
      // the open help; ordinary outside focus/click still dismisses it.
      if (event.type === 'focusin' && grab.current) return
      if (event.target instanceof Node && !avatar.current?.parentElement?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('keydown', escape, true)
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside, true)
    return () => {
      document.removeEventListener('keydown', escape, true)
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside, true)
    }
  }, [open, grab])

  useEffect(() => {
    if (open) {
      panel.current?.focus({ preventScroll: true })
      panel.current?.scrollTo(0, 0)
    }
  }, [open, screen, round.count, round.reviewing])

  useEffect(() => {
    if (open && screen === 'round' && (round.choice !== null || round.hint)) {
      const next = panel.current?.querySelector<HTMLButtonElement>('[data-next-question]')
      next?.focus({ preventScroll: true })
      const target = next ?? panel.current?.querySelector('[role="status"]')
      target?.scrollIntoView({ block: 'nearest' })
    }
  }, [screen, open, round.choice, round.hint])

  // Voice settings affect the next utterance. Changing speed or highlighting
  // must not replay a stopped prompt or a previous tap sound.
  const lastFeedback = useRef(-Infinity)
  const readPrompt = useEffectEvent((text: string) => {
    // Keep rapid guesses silent. An explicit replay always reads the current feedback.
    if (reply && item) {
      if (performance.now() - lastFeedback.current < 8000) return
      lastFeedback.current = performance.now()
    }
    void say(text, reply)
  })
  useEffect(() => {
    if (open && auto && narration) readPrompt(narration)
    return stop
  }, [auto, narration, reply, open, stop])

  const respond = useCallback(() => {
    if (calm) return
    const trick = pickTrick(previous.current)
    previous.current = trick
    setReaction({ start: performance.now(), trick })
  }, [calm])
  const sound = useEffectEvent((trick: Trick) => {
    if (auto && open && !calm) react(trick)
  })
  useEffect(() => {
    if (reaction) sound(reaction.trick)
  }, [reaction])

  function toggle() {
    setInteractionPosition(null)
    if (!open) {
      if (!position.pinned) freeze()
      else if (dock.current && position.view) {
        const motion = readTranslate(dock.current)
        if (motion.x || motion.y) {
          const box = dock.current.getBoundingClientRect()
          setInteractionPosition(relativePosition(box.left, box.top, position.view))
        }
      }
    }
    respond()
    setPassage(null)
    setSmall(false)
    setHint(false)
    setOpen(!open)
  }

  function close() {
    setOpen(false)
    avatar.current?.focus({ preventScroll: true })
  }

  const move = useCallback((next: Round) => {
    if (next.choice !== null && next.choice !== round.choice && current(next)?.right) respond()
    setRound(next)
    setScreen('round')
  }, [respond, round.choice])

  const pinned = position.pinned
  // The anchor and its bubble share a single coordinate system. Opening an
  // automatically displaced avatar must neither move it nor create a user pin.
  const interaction = open && !position.dragging && interactionPosition && position.view
    ? placement(interactionPosition, position.view) : null
  const anchor = interaction ?? pinned ?? (open && offset && position.view ? placement(offset.point, position.view) : null)
  const dockStyle = anchor?.dock ?? (offset ? { transform: `translate(${offset.x}px, ${offset.y}px)` } : undefined)
  const restDir = position.view && pinned && pinned.dock.left > position.view.width / 2 ? -1 : 1
  const spot = `${interaction?.dock.left ?? pinned?.dock.left ?? offset?.x ?? 0},${interaction?.dock.top ?? pinned?.dock.top ?? offset?.y ?? 0}@${position.view?.width}x${position.view?.height}`
  const travel = useTomyTravel(dock, body, avatar, {
    spot,
    // Do not animate from provisional coordinates before the first
    // measured viewport exists.
    off: disabled || small || !position.view,
    // A pointerdown pauses the existing flight in useTomyPosition; cancelling
    // it here would teleport out from under a real touch before click fires.
    // Only a committed drag cancels travel. Opening captures its visible spot.
    suspended: position.dragging,
    instant: calm || open,
    reduced: calm,
    dir: restDir,
  })
  usePresentedPanelBounds(panel, open && !small && !disabled, !!travel || position.dragging, spot)
  const travelling = !!travel && travel.plan.kind !== 'fade'
  const state = expression({ idleMs, talking: voice.talking, loading: busy || voice.loading, cheer: open && successful, mistake: open && screen==='round' && !round.hint && !!item?.option && !item.right,
    help: open && (screen === 'round' ? round.hint : hint), question: open && screen==='round', open, quiet: small })
  const mood = position.dragging || travelling ? 'move' : moods[state]
  if (disabled) return <button type="button" className={styles.restore} onClick={() => disable(false)}>Enable Tomy</button>
  return (
    <aside lang="en" dir="ltr" aria-label="Tomy, study companion" data-clarity-mask="true" ref={dock} className={styles.dock + ' tg-dock ph-no-capture sentry-mask'}
      data-expression={state} data-area={area} data-speaking={voice.talking} data-small={small} data-pinned={!!pinned} data-dragging={position.dragging}
      style={dockStyle}>
      <button ref={avatar} type="button" aria-label={small ? 'Show Tomy' : open ? 'Close Tomy' : 'Ask Tomy'}
        aria-describedby={small ? undefined : moveId} className={styles.avatar + ' tg-avatar'} aria-expanded={open} aria-controls={open ? id : undefined}
        title="Tomy · Drag or use arrow keys to move. Home resets position."
        data-trick={calm ? undefined : reaction?.trick}
        {...(small ? {} : position.controls)}
        onKeyDown={small ? undefined : event => {
          position.controls.onKeyDown(event)
          if (event.defaultPrevented) setInteractionPosition(null)
        }}
        onClick={event => {
          try {
            if (small || event.detail === 0 || !position.wasDragged()) toggle()
          } finally {
            // Freeze the presented location while the native tap still
            // owns it, then release even if activation was not accepted.
            position.finishTap()
          }
        }}>
        <span className="tg-body" ref={body}>
          <Figure active={!calm && !small} mood={mood} reaction={reaction} mouth={mouth}
            speaking={voice.talking} muted={!auto} dir={travelling ? travel.plan.dir : restDir} travel={travel} />
        </span>
        {!small && <span className={styles.tag}>{area === 'website' && !open ? 'Ask Tomy' : 'Tomy'}</span>}
      </button>
      <span hidden id={moveId}>Drag or use arrow keys to move Tomy. Press Home to reset.</span>
      {open && (
        <div id={id} ref={panel} tabIndex={-1} role="region" aria-label="Tomy’s help" onClick={e => { if (e.target instanceof Element && e.target.closest('a[href]')) setOpen(false) }} className={styles.panel} style={{ ...(anchor ? boundedPanelStyle(anchor.bubble) : undefined), width: position.width }}>
          <div className={styles.head}>
            {screen !== 'home' && <button type="button" aria-label="Back" onClick={() => setScreen(screen === 'round' ? 'subjects' : 'home')}><ArrowLeft /></button>}
            <strong>{screen !== 'home' ? 'Quick challenge' : hint ? topic : 'Tomy'}</strong>
            <button type="button" aria-label="Minimise Tomy" title="Minimise Tomy" onClick={() => { close(); setSmall(true) }}><Minus /></button>
            <button type="button" aria-label="Close help" onClick={close}><X /></button>
          </div>
          <div className={styles.content}>
            {screen === 'home' ? <>
              <p role="status">{message && <SpokenText text={message} voice={voice} />}</p>
              {reading?.length && !hint ? <div className={styles.links}>
                {passage === null ? <button type="button" onClick={() => setPassage(0)}>Read the lesson with me</button>
                  : <>
                    <p>Passage {passage + 1} of {reading.length}</p>
                    {passage > 0 && <button type="button" onClick={() => setPassage(passage - 1)}>Previous passage</button>}
                    {passage + 1 < reading.length && <button type="button" onClick={() => setPassage(passage + 1)}>Next passage</button>}
                    <button type="button" onClick={() => setPassage(null)}>Back to lesson tools</button>
                  </>}
              </div> : null}
              {!restricted && passage === null && <button className={styles.tip} type="button" aria-pressed={hint} onClick={() => setHint(!hint)}>
                <Lightbulb />{hint ? 'Hide clue' : 'Clue · ' + topic}
              </button>}
              {!hint && passage === null && <>
                <div className={styles.links}>
                  {host?.actions.map(action => (
                    <button key={action.label} type="button" disabled={action.disabled} onClick={() => { close(); host.select(action) }}>
                      {action.label}<ChevronRight />
                    </button>
                  ))}
                </div>
                {tools}
                {!restricted && <button className={styles.primary} type="button" onClick={() => setScreen('subjects')}><ListChecks /> Quick challenge</button>}
              </>}
            </> : screen === 'subjects' ? <>
              <p>Pick a subject. Try two questions, then revisit any you missed.</p>
              <div className={styles.links}>
                {SUBJECTS.map(name => (
                  <button type="button" key={name} onClick={() => move(startRound(name))}>{name}<ChevronRight /></button>
                ))}
              </div>
              <p className={styles.note}>Sample practice only. No grades or saved answers.</p>
            </> : <QuickCheck round={round} change={move} />}
          </div>
          <div className={styles.tools}>
            {(speaking || narration) && <button type="button" onClick={() => speaking ? stop() : narration && void say(narration, reply)}>
              {speaking ? <><Square /> Stop</> : <><Volume2 /> Read to me</>}
            </button>}
            <button type="button" aria-label={auto ? 'Mute Tomy' : 'Unmute Tomy'} title="Toggle automatic speech" onClick={() => {
              const next = !auto
              if (!next) voice.silence()
              else voice.unlock() // start the browser output in the actual user gesture
              setAuto(next)
              try { storePrefs(localStorage, { ...loadPrefs(localStorage), muted: !next }) } catch { /* memory only */ }
            }}>
              {auto ? <Volume2 /> : <VolumeX />} {auto ? 'Mute' : 'Unmute'}
            </button>
            <button type="button" onClick={() => disable(true)}>Hide for this tab</button>
            <NarrationTools voice={voice} tipsFor={!restricted && screen === 'home' && passage === null && !hint && !busy ? '7–9' : undefined} />
            {pinned && <button type="button" title="Reset position" aria-label="Reset position" onClick={position.reset}><RotateCcw /></button>}
          </div>
          {failed && <p role="status" className={styles.error}>Audio unavailable. You can still read the text or try again.</p>}
        </div>
      )}
    </aside>
  )
}
