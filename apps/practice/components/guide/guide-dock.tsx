import {
  memo,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import {
  Bell,
  BellOff,
  Eye,
  Lightbulb,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GUIDE_NAME, buttonLabels } from '@/lib/guide/copy';
import { GUIDE_TIMING } from '@studytomy/tomy/coach';
import type { GuideMood } from '@studytomy/tomy/pose';
import {
  pickTrick,
  TRICK_MS,
  type Reaction,
  type Trick,
} from '@studytomy/tomy/reaction';
import { useTomyPosition } from '@studytomy/tomy/tomy-position';
import { useTomyVoice } from './tomy-voice';
import type { GuideDockProps } from './guide-provider';
import { TomyFigure } from '@studytomy/tomy/tomy-figure';
import {
  lessonBand,
  NarrationTools,
  SpokenText,
} from '@studytomy/tomy/narration';
import { NextIdeas } from './guide-next';
import { useClearance } from '@studytomy/tomy/clearance';
import { useTomyTravel } from '@studytomy/tomy/tomy-travel';
import {
  boundedPanelStyle,
  usePresentedPanelBounds,
} from '@studytomy/tomy/panel-bounds';
import { register, expression, moods } from '@studytomy/tomy/core';
import { useLively, type Visit } from './tomy-lively';
import '@studytomy/tomy/styles.css';
import './guide.css';

const HELPER = `${GUIDE_NAME}, your helper`;

function useMedia(media: string) {
  const [matches, setMatches] = useState(
    () => window.matchMedia(media).matches,
  );
  useEffect(() => {
    const query = window.matchMedia(media);
    const update = () => setMatches(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, [media]);
  return matches;
}
const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');
/** Trips around the page need room beside the content: desktops only. */
const ROOMY = '(min-width: 1024px) and (min-height: 620px)';

function GuideDock({
  task,
  message,
  cheers,
  idleMs,
  prefs,
  page,
  dockRef,
  onTap,
  onClose,
  onClue,
  onPrefs,
}: GuideDockProps) {
  const reduced = useReducedMotion();
  const avatar = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const bubbleId = useId();
  const moveId = useId();
  const position = useTomyPosition(avatar, prefs.hidden);
  const pinned = !!position.pinned;
  const roomy = useMedia(ROOMY);
  // Between jobs on a browsing page, Tomy keeps busy and shows the way round.
  const lively = useLively(avatar, dockRef, 'tg-quip', {
    on: !reduced && !prefs.hidden && !task && !message && !position.dragging,
    visits: roomy && !pinned && !prefs.quiet && page === '/',
    page,
  });
  const visit: Visit | null = pinned ? null : lively.visit;
  const bubble = useRef<HTMLDivElement>(null);
  const shift = useClearance(avatar, pinned || prefs.hidden || !!visit, {
    view: position.view,
    grab: position.grab,
    bubble,
    open: !!message,
    anchor: !reduced && message?.anchored ? task?.anchor : undefined,
  });
  const [reaction, setReaction] = useState<Reaction | null>(null);
  const lastTrick = useRef<Trick | undefined>(undefined);
  useEffect(() => {
    if (!reaction) return;
    const timer = window.setTimeout(() => setReaction(null), TRICK_MS);
    return () => window.clearTimeout(timer);
  }, [reaction]);
  const voice = useTomyVoice(!prefs.muted && !prefs.hidden);
  const { speaking, stop } = voice;
  const lines = message
    ? message.title
      ? [message.title, message.text]
      : [message.text]
    : [];
  const [cheering, setCheering] = useState(false);
  const labels = buttonLabels(message?.audience ?? task?.audience ?? 'older');

  // A cheer for each solved task, even when Tomy is quiet.
  const seenCheers = useRef(cheers);
  useEffect(() => {
    if (cheers === seenCheers.current) return;
    seenCheers.current = cheers;
    setCheering(true);
    const timer = window.setTimeout(() => setCheering(false), 2_400);
    return () => window.clearTimeout(timer);
  }, [cheers]);

  // Keep the visual celebration for every success, but space unsolicited readings.
  const lastAutomatic = useRef(-Infinity);
  const readMessage = useEffectEvent(() => {
    if (!message || prefs.muted || prefs.hidden || document.hidden) return;
    if (!message.asked) {
      if (
        prefs.quiet ||
        performance.now() - lastAutomatic.current < GUIDE_TIMING.quietGapMs
      )
        return;
      lastAutomatic.current = performance.now();
    }
    voice.sayUnprompted(lines);
  });
  useEffect(() => {
    readMessage();
    return stop;
  }, [message?.id, prefs.muted, prefs.hidden, stop]);

  // Keep greetings and cheers open during a replay.
  useEffect(() => {
    if (
      speaking ||
      !message ||
      message.asked ||
      (message.kind !== 'praise' && message.kind !== 'greet')
    )
      return;
    const timer = window.setTimeout(
      onClose,
      message.kind === 'praise' ? 4_000 : 9_000,
    );
    return () => window.clearTimeout(timer);
  }, [message, speaking, onClose]);

  const open = !!message;
  const { grab } = position;
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', escape);
    const outside = (event: Event) => {
      if (grab.current) return;
      if (
        event.target instanceof Node &&
        !dockRef.current?.contains(event.target)
      )
        onClose();
    };
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('focusin', outside);
    };
  }, [open, onClose, dockRef, grab]);

  const restingDir: -1 | 1 = visit
    ? visit.perch.dir
    : position.pinned && position.pinned.dock.left < window.innerWidth / 2
      ? 1
      : -1;
  // Runs on every render, hidden or not, so hooks keep their order.
  const spot = position.pinned
    ? `${position.pinned.dock.left},${position.pinned.dock.top}`
    : visit
      ? `visit:${visit.perch.left},${visit.perch.top}`
      : `auto:${shift.x},${shift.y}`;
  const travel = useTomyTravel(dockRef, body, avatar, {
    spot: `${spot}@${position.view?.width}x${position.view?.height}`,
    // A stored relative pin needs the viewport size before it exists in
    // pixels. Do not start a journey from the provisional first-render
    // default to a position that Tomy had already saved.
    off: prefs.hidden || !position.view,
    suspended: position.dragging,
    // Reduced-motion relocation can fade the closed mascot, not an open
    // interactive help message: its text must stay fully contrasted.
    instant: reduced && (open || (!pinned && !!shift.scrollAdjusted)),
    reduced,
    dir: restingDir,
  });
  usePresentedPanelBounds(bubble, open, !!travel || position.dragging, spot);
  const travelling = !!travel && travel.plan.kind !== 'fade';
  // Speak up once he has arrived, never mid-leap.
  const quip = visit && !travel && !message ? visit : null;
  const { leave } = lively;
  useEffect(() => {
    if (!quip) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') leave(true);
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [quip, leave]);

  if (prefs.hidden)
    return (
      <aside className="tg-dock" aria-label={HELPER} ref={dockRef}>
        <button
          type="button"
          className="tg-show"
          onClick={() => onPrefs({ ...prefs, hidden: false })}
        >
          <Eye size={18} aria-hidden="true" />
          Show {GUIDE_NAME}
        </button>
      </aside>
    );

  const hintAction = {
    capability: 'hint' as const,
    label: message?.clueLabel ?? 'Hint',
    disabled: !task || task.solved || !message?.offerClue,
    run: onClue,
  };
  const requestClue = () => {
    const guide = register(
      {
        platform: 'practice',
        role: 'visitor',
        assessment: false,
        page: task?.support?.daily ? 'daily' : (task?.kind ?? 'landing'),
        hintsLeft: task ? task.clues.length - task.cluesShown : 0,
      },
      [hintAction],
    );
    guide.select(hintAction);
  };
  const state = expression({
    talking: voice.talking,
    loading: voice.loading,
    cheer: cheering,
    help: message?.kind === 'clue',
    mistake: !!message && task?.afterMistake,
    question: message?.kind === 'offer-clue',
    open: !!message,
    idleMs,
    quiet: prefs.quiet,
  });
  const dir = travelling ? travel.plan.dir : restingDir;
  const mood: GuideMood =
    position.dragging || travelling
      ? 'move'
      : quip
        ? 'point'
        : lively.napping
          ? 'rest'
          : message?.kind === 'greet'
            ? 'wave'
            : message?.kind === 'praise'
              ? 'celebrate'
              : moods[state];
  const spoken = lines.join('. ');
  const autoPosition: CSSProperties & Record<'--tg-x' | '--tg-y', string> = {
    '--tg-x': shift.x + 'px',
    '--tg-y': shift.y + 'px',
  };
  const visitPosition: CSSProperties | undefined = visit
    ? {
        left: visit.perch.left,
        top: visit.perch.top,
        right: 'auto',
        bottom: 'auto',
      }
    : undefined;

  return (
    <aside
      className="tg-dock"
      aria-label={HELPER}
      data-clarity-mask="true"
      data-expression={state}
      data-speaking={voice.talking}
      ref={dockRef}
      data-flying={shift.flying && !pinned}
      data-compact={shift.crowded && !pinned && !message}
      data-pinned={pinned}
      data-dragging={position.dragging}
      data-travel={travel?.plan.kind}
      data-visiting={!!visit}
      data-napping={lively.napping}
      style={position.pinned?.dock ?? visitPosition ?? autoPosition}
    >
      <button
        ref={avatar}
        type="button"
        className="tg-avatar"
        aria-label={`${HELPER}: ask for help`}
        aria-expanded={!!message}
        aria-controls={bubbleId}
        aria-describedby={moveId}
        title="Tap for a trick and help, or drag to move Tomy"
        data-trick={!reduced ? reaction?.trick : undefined}
        data-antic={lively.antic?.antic}
        style={{ animationDuration: TRICK_MS + 'ms' }}
        {...position.controls}
        onPointerEnter={lively.wake}
        onClick={(event) => {
          try {
            if (event.detail && position.wasDragged()) return;
            lively.wake();
            const trick = pickTrick(lastTrick.current);
            lastTrick.current = trick;
            if (!reduced) setReaction({ trick, start: performance.now() });
            voice.react(trick);
            onTap();
          } finally {
            position.finishTap();
          }
        }}
      >
        {/* The body hops and squashes on its own layer, above the shadow. */}
        <span className="tg-body" ref={body}>
          <TomyFigure
            mood={mood}
            dir={dir}
            still={reduced}
            active={!reduced}
            mouth={voice.mouth}
            speaking={voice.talking}
            muted={prefs.muted}
            reaction={reduced ? null : reaction}
            travel={travelling ? travel : null}
            antic={lively.antic}
            napping={lively.napping}
            gaze={lively.gaze}
          />
          {lively.napping && (
            <span className="tg-zzz" aria-hidden="true">
              <i>z</i>
              <i>z</i>
              <i>Z</i>
            </span>
          )}
          {reaction && !reduced && (
            <span className="tg-sparks" aria-hidden="true" key={reaction.trick}>
              <i />
              <i />
              <i />
              <i />
            </span>
          )}
        </span>
      </button>
      <span className="sr-only" id={moveId}>
        Drag or use the arrow keys to move Tomy. Press Home to reset.
      </span>
      <div
        style={
          position.pinned
            ? boundedPanelStyle(position.pinned.bubble)
            : shift.x < -12
              ? { left: 0, right: 'auto' }
              : undefined
        }
        ref={bubble}
        id={bubbleId}
        className="tg-bubble"
        hidden={!message}
        data-kind={message?.kind}
      >
        {message && (
          <>
            <p className="tg-name">
              {GUIDE_NAME}
              {message.title && <span>{message.title}</span>}
              <button
                type="button"
                className="tg-link tg-voice"
                aria-label={prefs.muted ? 'Unmute Tomy' : 'Mute Tomy'}
                onClick={() => onPrefs({ ...prefs, muted: !prefs.muted })}
              >
                {prefs.muted ? (
                  <VolumeX size={18} aria-hidden="true" />
                ) : (
                  <Volume2 size={18} aria-hidden="true" />
                )}
                {prefs.muted ? 'Unmute' : 'Mute'}
              </button>
              {pinned && (
                <button
                  type="button"
                  className="tg-link tg-reset"
                  onClick={position.reset}
                  aria-label="Reset position"
                  title="Reset position"
                >
                  <RotateCcw size={17} aria-hidden="true" />
                </button>
              )}
            </p>
            <p className="tg-text">
              <SpokenText
                text={message.text}
                voice={voice}
                skip={message.title?.split(/\s+/).length ?? 0}
              />
            </p>
            {(message.asked || speaking) && (
              <NarrationTools
                voice={voice}
                tipsFor={
                  lessonBand(task?.gradeLevel) ??
                  (message.audience === 'young' ? '1–3' : '4–6')
                }
              />
            )}
            {message.asked && (
              <NextIdeas key={message.id} support={task?.support} />
            )}
            {voice.failed && (
              <p role="status">
                Audio unavailable. You can still read the text or try again.
              </p>
            )}
            <div className="tg-actions">
              {message.offerClue && (
                <button
                  type="button"
                  className="tg-button tg-primary"
                  onClick={requestClue}
                >
                  <Lightbulb size={18} aria-hidden="true" />
                  {message.clueLabel}
                </button>
              )}
              {(speaking || voice.available(lines)) && (
                <button
                  type="button"
                  className={
                    message.offerClue ? 'tg-button' : 'tg-button tg-primary'
                  }
                  onClick={() => (speaking ? stop() : voice.say(lines))}
                >
                  {speaking ? (
                    <Square size={14} fill="currentColor" aria-hidden="true" />
                  ) : (
                    <Volume2 size={18} aria-hidden="true" />
                  )}
                  {speaking ? 'Stop' : labels.read}
                </button>
              )}
              <button
                type="button"
                className="tg-button tg-close"
                aria-label={`${labels.close}: ${GUIDE_NAME}’s message`}
                onClick={onClose}
              >
                <X size={18} aria-hidden="true" />
                {labels.close}
              </button>
            </div>
            {(message.asked || message.kind === 'greet') && (
              <div className="tg-settings">
                <button
                  type="button"
                  className="tg-link"
                  aria-pressed={prefs.quiet}
                  onClick={() => onPrefs({ ...prefs, quiet: !prefs.quiet })}
                >
                  {prefs.quiet ? (
                    <BellOff size={16} aria-hidden="true" />
                  ) : (
                    <Bell size={16} aria-hidden="true" />
                  )}
                  Only help when I tap
                </button>
                <button
                  type="button"
                  className="tg-link"
                  onClick={() => onPrefs({ ...prefs, hidden: true })}
                >
                  Hide {GUIDE_NAME}
                </button>
              </div>
            )}
          </>
        )}
      </div>
      {quip && (
        <div
          key={quip.key}
          className="tg-quip"
          data-stop={quip.id}
          style={{
            left: quip.perch.bubble.left,
            top: quip.perch.bubble.top,
            width: quip.perch.bubble.width,
          }}
          onPointerEnter={() => lively.hold(true)}
          onPointerLeave={() => lively.hold(false)}
          onFocus={() => lively.hold(true)}
          onBlur={() => lively.hold(false)}
        >
          <p>{quip.line}</p>
          {quip.action.kind === 'link' ? (
            <a
              className="tg-button tg-primary"
              href={quip.action.href}
              onClick={() => leave()}
            >
              {quip.label} →
            </a>
          ) : (
            <button
              type="button"
              className="tg-button tg-primary"
              onClick={() => {
                const { action } = quip;
                leave();
                if (action.kind === 'link') return;
                if (action.kind === 'click') return action.element.click();
                action.element.scrollIntoView({ block: 'nearest' });
                action.element.focus();
              }}
            >
              {quip.label} →
            </button>
          )}
          <button
            type="button"
            className="tg-quip-close"
            aria-label={`Not now, ${GUIDE_NAME}`}
            title="Not now"
            onClick={() => leave(true)}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {message ? `${GUIDE_NAME} says: ${spoken}` : ''}
      </p>
    </aside>
  );
}

export default memo(GuideDock);
