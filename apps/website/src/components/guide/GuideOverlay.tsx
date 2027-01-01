import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Check, Eye, Grab, Keyboard, MoveHorizontal, Pointer, RotateCcw, X } from 'lucide-react';
import { driver, type AdvanceOn, type Driver } from 'driver.js/headless';
import { useReducedMotion } from '@/hooks/useRenderQuality';
import {
  alreadyThere, comfortablySeen, handleAt, overlap, placeRemote, reached, stepToResume, type Avoid, type Box, type Gesture, type GuideStep, type Place, type Point,
} from '@/lib/guide/guide';
import { find } from './find';
import { FINISHED, useGuides } from './GuideProvider';

export interface OverlayProps {
  /** Only the current turn may show or listen for learner interactions. */
  active: boolean;
  /** The demo to point inside. */
  demo: HTMLElement;
  place: string;
  id: string;
  steps: readonly GuideStep[];
  next?: { name: string; id: string; go: () => void };
  top?: number;
}

const TICK_MS = 100;
/** Lets the page answer one step before the hand moves to the next. */
const SETTLE_MS = 380;
/** Time to look at a result, and at something with no clear end. */
const RESULT_MS = 1200;
const LOOK_MS = 3000;
/** The hand steps aside for this long when the visitor tries something else. */
const ASIDE_MS = { following: 5000, hinting: 12_000 };
/** After this long without the thing pointed at, the guide looks for a step that works. */
const LOST_MS = 1500;
const DRAG_PX = 16;

const CONTROL = 'button, input, label, [role="button"]';
const ICONS: Record<Gesture, typeof Pointer> = { tap: Pointer, slide: MoveHorizontal, drag: Grab, type: Keyboard, watch: Eye };

const isRange = (element: Element): element is HTMLInputElement => element instanceof HTMLInputElement && element.type === 'range';
const rangeOf = (input: HTMLInputElement) => ({ min: Number(input.min), max: Number(input.max) });
const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
const nextFrame = () => new Promise(requestAnimationFrame);

/** What the hand taps: the thing itself, or the first choice in a group. */
function tapped(root: Element, step: GuideStep, thing: Element): Element {
  const chosen = step.hand && find(root, step.hand);
  if (chosen) return chosen;
  return thing.matches(CONTROL) ? thing : (thing.querySelector(CONTROL) ?? thing);
}

function click(element: Element) {
  if (element instanceof HTMLElement) element.click();
  else element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
}

/** Writes to a field the way typing does, so React sees it. */
function write(input: HTMLInputElement, value: string, finished: boolean) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  if (finished) input.dispatchEvent(new Event('change', { bubbles: true }));
}

/** The part of the window that nothing is fixed over. */
function clearWindow(root: Element): Box {
  const { clientWidth, clientHeight } = document.documentElement;
  const whole = root.closest('[data-fullscreen]') !== null;
  const top = whole ? 0 : Math.max(0, document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0);
  const bottom = whole ? window.innerHeight : (document.querySelector('.cookie-panel')?.getBoundingClientRect().top ?? clientHeight);
  return { x: 0, y: top, width: clientWidth, height: Math.max(0, bottom - top) };
}

/** A floating object can leave the viewport mid-scroll. Centre its stationary
 * frame when it fits, while keeping the object itself as the action target. */
function scrollTarget(thing: Element, screen: Box): Element {
  const frame = thing.closest('[data-guide-scroll-frame]');
  if (!frame) return thing;
  const { width, height } = frame.getBoundingClientRect();
  return width <= screen.width && height <= screen.height ? frame : thing;
}

/** The part of a thing that can be seen, after every box that scrolls or cuts it off. */
function seenPart(thing: Element, root: Element, screen: Box): Box {
  let seen = overlap(thing.getBoundingClientRect(), screen);
  for (let box = thing.parentElement; box && box !== root; box = box.parentElement) {
    if (box instanceof HTMLElement && getComputedStyle(box).overflow !== 'visible') seen = overlap(seen, box.getBoundingClientRect());
  }
  return seen;
}

/** What the remote should leave in view: first the thing pointed at, then controls and words, then pictures. */
function keepClear(demo: Element, thing: Element | null, path: HandPath | null, flag: boolean): Avoid[] {
  const hand = ({ x, y }: Point): Box => ({ x: x - 24, y: y - 24, width: 64, height: 80 });
  const list: Avoid[] = thing ? [{ box: thing.getBoundingClientRect(), weight: path ? 12 : 0.4, interactive: !!path }] : [];
  if (path) list.push({ box: hand(path.tip), weight: 3 });
  if (path?.end) list.push({ box: hand(path.end), weight: 3 });
  if (path?.end && flag) list.push({ box: { x: path.end.x - 30, y: path.end.y - 54, width: 60, height: 32 }, weight: 6 });
  const interactive = 'button, input, select, textarea, summary, a[href], [role="button"], [role="link"], [contenteditable="true"]';
  for (const element of demo.querySelectorAll(interactive + ', label, p, h2, h3, h4, legend, output, dl, canvas, svg[role="img"]')) {
    if (element.closest('[data-guide-layer]') || (thing && element.contains(thing))) continue;
    const actionable = element.matches(interactive);
    const weight = element.matches('canvas, svg') ? 0.3 : actionable ? 1.5 : 1;
    list.push({ box: element.getBoundingClientRect(), weight, interactive: actionable });
  }
  return list;
}

const middle = ({ x, y, width, height }: Box): Point => ({ x: x + width / 2, y: y + height / 2 });

interface HandPath { tip: Point; end: Point | null }

/** Where the hand starts and where it goes, in window coordinates. */
function handPath(root: Element, step: GuideStep, thing: Element): HandPath | null {
  const box = thing.getBoundingClientRect();
  if (step.gesture === 'watch') return null;
  if (step.gesture === 'type') return { tip: { x: box.x + Math.min(40, box.width / 2), y: box.y + box.height * 0.6 }, end: null };
  if (step.gesture === 'slide' && isRange(thing)) {
    return { tip: handleAt(box, thing.valueAsNumber, rangeOf(thing)), end: handleAt(box, step.to!, rangeOf(thing)) };
  }
  if (step.path) {
    const [x1, y1, x2, y2] = step.path;
    const at = (x: number, y: number) => ({ x: box.x + x * box.width, y: box.y + y * box.height });
    return { tip: at(x1, y1), end: at(x2, y2) };
  }
  const onto = step.onto && find(root, step.onto);
  if (onto) return { tip: middle(box), end: middle(onto.getBoundingClientRect()) };
  const { x, y } = middle(tapped(root, step, thing).getBoundingClientRect());
  return { tip: { x, y: y + 4 }, end: null };
}

interface View { step: number; ring: Box; tip: Point | null; end: Point | null; remote: Place; away: 'up' | 'down' | null }

const sameView = (a: View | null, b: View | null) => a === b || JSON.stringify(a) === JSON.stringify(b);
const box = ({ x, y, width, height }: Box): CSSProperties => ({ transform: `translate(${x}px, ${y}px)`, width, height });

/** A pointing hand. The tip of its finger is at 15, 4. */
const Hand = () => (
  <svg width="46" height="46" viewBox="0 0 24 24" className="block overflow-visible" aria-hidden="true">
    <path
      d="M6 15V4a2 2 0 0 1 4 0v5a2 2 0 0 1 4 0v.6a2 2 0 0 1 4 .4v1a2 2 0 0 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82Z"
      fill="#fff" stroke="#01304c" strokeWidth="1.6" strokeLinejoin="round"
    />
    <path d="M10 9v3M14 9.600v2.400M18 10.200v2.300" stroke="#01304c" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const remoteButton = 'demo-press on-dark grid size-11 shrink-0 place-items-center rounded-full text-white hover:bg-white/15';

/**
 * A guide without written steps. A hand shows the gesture on the real control, and the
 * guide moves on when the visitor makes it. Driver.js keeps track of the steps.
 */
export default function GuideOverlay({ active, demo, place, id, steps, next, top = 0 }: OverlayProps) {
  const { following, ask, follow, complete, dismissCompleted, stop, takeFocus, steps: saved } = useGuides();
  const calm = useReducedMotion();
  const engaged = following === id;
  const [index, setIndex] = useState<number | null>(null);
  const [phase, setPhase] = useState<'guiding' | 'done' | 'closed'>(() => (saved.get(id) === FINISHED ? 'closed' : 'guiding'));
  const [view, setView] = useState<View | null>(null);
  const [aside, setAside] = useState(false);
  const [holding, setHolding] = useState(false);
  /** What the hand is really doing, while it does a step for the visitor. */
  const [doing, setDoing] = useState<'press' | 'move' | null>(null);
  // Advances only after the handler accepts a real Perform/Bring action.
  const [actionSequence, setActionSequence] = useState(0);
  // The existing post-action guard is a real settling period, not a
  // second enabled action. Expose it until a step changes or it expires.
  const [settling, setSettling] = useState(false);
  const settleTimer = useRef<number | undefined>(undefined);
  const remote = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const tour = useRef<Driver | null>(null);
  const cancelDrag = useRef<(() => void) | null>(null);
  const now = useRef({ index: 0, pending: false, since: 0, from: 0, down: null as Point | null, typed: 0, resultSince: 0, lostSince: 0, broughtFor: -1, spotFor: -1, spot: 0, busy: false, dragging: false, helped: -Infinity, gone: false });
  const latest = useRef({ engaged, calm });
  useEffect(() => { latest.current = { engaged, calm }; }, [engaged, calm]);

  const bring = useCallback((thing: Element) => {
    // On the narrow tank layout WebKit can spend several seconds scrolling
    // one pixel per frame while the floating objects reset. Centre its fixed
    // frame immediately so the hand points at the object as it moves.
    const tank = thing.hasAttribute('data-guide-scroll-frame') && window.innerWidth < 768;
    thing.scrollIntoView({ block: 'center', inline: 'center', behavior: tank || latest.current.calm ? 'instant' : 'smooth' });
  }, []);

  /** Finds where everything is now. */
  const measure = useCallback((finished = false) => {
    if (now.current.dragging) return;
    const at = Math.min(now.current.index, steps.length - 1);
    const step = steps[at];
    const thing = finished ? null : find(demo, step.at);
    if (!thing && !finished) return;
    const origin = demo.getBoundingClientRect();
    const screen = clearWindow(demo);
    const room = overlap(origin, screen);
    // A completed guide no longer points to a step. Place its controls
    // around the current visible demo, even if the last target disappeared.
    const whole = thing ? thing.getBoundingClientRect() : room;
    const seen = thing ? seenPart(thing, demo, screen) : room;
    const visible = comfortablySeen(whole, seen, screen);
    const local = <T extends Point>(point: T): T => ({ ...point, x: Math.round(point.x - origin.x), y: Math.round(point.y - origin.y) });
    const bar = Math.max(0, origin.y + top - room.y);
    const cut = visible && seen.width > 0 ? { ...seen } : { x: whole.x, y: whole.y, width: whole.width, height: whole.height };
    const ring = { x: cut.x - 6, y: cut.y - 6, width: Math.round(cut.width + 12), height: Math.round(cut.height + 12) };
    const path = thing ? handPath(demo, step, thing) : null;
    const size = { width: remote.current?.offsetWidth ?? 170 + steps.length * 12, height: remote.current?.offsetHeight ?? 52 };
    const spot = now.current.spotFor === at ? now.current.spot : undefined;
    const avoid = keepClear(demo, thing, path, step.shows !== undefined);
    // The completed controls are free to occupy any clear part of the demo;
    // don't choose a spot over the separate study-companion button either.
    if (finished) {
      const tomy = document.querySelector('aside[data-area="website"]');
      if (tomy?.getClientRects().length) avoid.push({ box: tomy.getBoundingClientRect(), weight: 12, interactive: true });
    }
    const place = placeRemote(ring, size, { ...room, y: room.y + bar, height: Math.max(0, room.height - bar) }, avoid, spot);
    Object.assign(now.current, { spotFor: at, spot: place.spot });
    const next: View = {
      step: at,
      ring: local(ring),
      tip: path && local(path.tip),
      end: path?.end ? local(path.end) : null,
      remote: local(place),
      away: visible ? null : middle(whole).y < middle(screen).y ? 'up' : 'down',
    };
    setView((old) => (sameView(old, next) ? old : next));
  }, [demo, steps, top]);

  // The last step of a guide can open another activity. Whoever followed it there keeps being guided.
  useEffect(() => {
    if (active && following !== null && following !== id && saved.get(following) === FINISHED) follow(id);
  }, [active, follow, following, id, saved]);

  // Someone who asked with the keyboard can carry on from the remote.
  const ready = view !== null;
  useEffect(() => {
    if (active && ready && takeFocus()) main.current?.focus({ preventScroll: true });
  }, [active, ready, takeFocus]);

  // Driver.js decides which step is showing. It waits for controls, and hears the visitor use them.
  useEffect(() => {
    const start = saved.get(id) ?? 0;
    if (start === FINISHED) return;
    const state = now.current;
    state.gone = false;
    const trigger = (step: GuideStep): AdvanceOn => {
      if (step.until) return false;
      if (step.gesture === 'tap') {
        return {
          event: 'click',
          when: (thing, _, { event }) => {
            const used = thing.matches(CONTROL) || (event.target as Element).closest(CONTROL) !== null;
            if (used && step === steps.at(-1)) saved.set(id, FINISHED);
            return used;
          },
        };
      }
      if (step.gesture === 'slide') return { event: ['change', 'keyup'], when: (thing) => isRange(thing) && reached(state.from, step.to!, thing.valueAsNumber, rangeOf(thing)) };
      if (step.gesture === 'drag') {
        return {
          event: ['pointerup', 'keyup'],
          when: (_, __, { event }) => event instanceof PointerEvent
            ? state.down !== null && Math.hypot(event.clientX - state.down.x, event.clientY - state.down.y) >= DRAG_PX
            : (event as KeyboardEvent).key.startsWith('Arrow'),
        };
      }
      return false;
    };
    const guide = driver({
      waitForElement: Infinity,
      advanceDelay: SETTLE_MS,
      steps: steps.map((step) => ({
        element: () => find(demo, step.at) as Element,
        advanceOn: trigger(step),
        ...(step.optional && { skipMissingElement: true, waitForElement: 0 }),
      })),
      onWaitingForElement: (_, __, { index: at }) => {
        Object.assign(state, { index: at ?? 0, pending: true, lostSince: 0 });
        setIndex(null);
      },
      onHighlighted: (thing, _, { index: at = 0 }) => {
        const step = steps[at];
        const from = thing && isRange(thing) ? thing.valueAsNumber : 0;
        Object.assign(state, { index: at, pending: false, since: performance.now(), from, down: null, typed: 0, resultSince: 0, lostSince: 0, helped: -Infinity });
        saved.set(id, at);
        if (settleTimer.current !== undefined) window.clearTimeout(settleTimer.current);
        settleTimer.current = undefined;
        setSettling(false);
        setIndex(at);
        setAside(false);
        measure();
        if (thing && isRange(thing) && step.gesture === 'slide' && alreadyThere(from, step.to!, rangeOf(thing))) window.setTimeout(() => !state.gone && guide.moveNext());
      },
      onDestroyed: (_, __, { reason }) => {
        if (reason !== 'done') return;
        complete(place, id);
        setIndex(null);
        setPhase('done');
      },
    });
    tour.current = guide;
    guide.drive(start);
    return () => {
      state.gone = true;
      if (settleTimer.current !== undefined) window.clearTimeout(settleTimer.current);
      settleTimer.current = undefined;
      cancelDrag.current?.();
      guide.destroy();
    };
  }, [complete, demo, id, measure, place, saved, steps]);

  // Follows the thing pointed at, and notices results that no single click can announce.
  useEffect(() => {
    if (phase !== 'guiding') return;
    const state = now.current;
    const tick = () => {
      const guide = tour.current;
      const step = steps[state.index];
      if (!guide || !step || state.gone) return;
      const time = performance.now();
      if (step.until && find(demo, step.until)) {
        state.resultSince ||= time;
        if (step.gesture === 'watch' && time - state.resultSince < RESULT_MS) return measure();
        if (state.pending) guide.moveNext();
        else guide.advance();
        return;
      }
      state.resultSince = 0;
      const thing = find(demo, step.at);
      if (!thing) {
        state.lostSince ||= time;
        if (time - state.lostSince > LOST_MS) {
          const to = stepToResume(steps, state.index, (other) => find(demo, other.at) !== null);
          state.lostSince = 0;
          if (to !== null) guide.moveTo(to);
          else setIndex(null);
        }
        return;
      }
      state.lostSince = 0;
      measure();
      if (state.pending) return;
      if (step.gesture === 'watch' && !step.until && time - state.since > LOOK_MS) guide.advance();
      else if (step.gesture === 'type' && state.typed && time - state.typed > 900 && (thing as HTMLInputElement).value.trim()) guide.advance();
      // Someone following along is taken to the next control. A hint never moves the page.
      if (latest.current.engaged && state.broughtFor !== state.index && time - state.since > SETTLE_MS) {
        state.broughtFor = state.index;
        const screen = clearWindow(demo);
        const target = scrollTarget(thing, screen);
        if (!comfortablySeen(target.getBoundingClientRect(), seenPart(target, demo, screen), screen) ||
            !comfortablySeen(thing.getBoundingClientRect(), seenPart(thing, demo, screen), screen)) bring(target);
      }
    };
    tick();
    const timer = window.setInterval(tick, TICK_MS);
    let frame = 0;
    const soon = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };
    window.addEventListener('scroll', soon, { passive: true, capture: true });
    window.addEventListener('resize', soon);
    return () => {
      window.clearInterval(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', soon, { capture: true });
      window.removeEventListener('resize', soon);
    };
  }, [phase, bring, demo, measure, steps]);

  // A finished remote still offers Next, Replay and Close, but it must
  // remain clear of live controls as feedback, layout and the viewport move.
  // Observe only actual changes; don't restart the guide's polling or react
  // to its own transform/status mutations.
  useLayoutEffect(() => {
    if (!active || phase !== 'done') return;
    let frame = 0;
    const soon = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        measure(true);
      });
    };
    // The completed remote has a different width and no active hand.
    measure(true);
    const resize = new ResizeObserver(soon);
    resize.observe(demo);
    resize.observe(document.body);
    if (remote.current) resize.observe(remote.current);
    const content = new MutationObserver(records => {
      if (records.some(({ target }) => {
        const element = target instanceof Element ? target : target.parentElement;
        return element && !element.closest('[data-guide-layer]');
      })) soon();
    });
    content.observe(demo, {
      childList: true, characterData: true, subtree: true,
      attributes: true, attributeFilter: ['hidden', 'open', 'aria-hidden'],
    });
    window.addEventListener('scroll', soon, { passive: true, capture: true });
    window.addEventListener('resize', soon);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      content.disconnect();
      window.removeEventListener('scroll', soon, { capture: true });
      window.removeEventListener('resize', soon);
    };
  }, [active, phase, demo, measure]);

  // Steps aside for a visitor who is doing something else, and catches up with one who is ahead.
  useEffect(() => {
    if (!active) return;
    const state = now.current;
    let timer = 0;
    let catchUp = 0;
    const jump = (event: MouseEvent) => {
      const guide = tour.current;
      const target = event.target as Element;
      if (!guide || phase !== 'guiding' || !target.closest(CONTROL) || find(demo, steps[state.index].at)?.contains(target)) return;
      const ahead = steps.findIndex((step, i) => i > state.index && step.gesture === 'tap' && !step.until && find(demo, step.at)?.contains(target));
      if (ahead < 0) return;
      window.clearTimeout(catchUp);
      catchUp = window.setTimeout(() => {
        setAside(false);
        guide.moveTo(Math.min(ahead + 1, steps.length - 1));
        if (ahead + 1 === steps.length) guide.moveNext();
      }, SETTLE_MS);
    };
    const elsewhere = () => {
      if (phase === 'done') {
        dismissCompleted(id);
        return setPhase('closed');
      }
      setAside(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setAside(false), latest.current.engaged ? ASIDE_MS.following : ASIDE_MS.hinting);
    };
    const about = (event: Event) => {
      const target = event.target as Element;
      if (state.busy || remote.current?.contains(target)) return 'remote';
      const step = steps[state.index];
      return phase === 'guiding' && step && find(demo, step.at)?.contains(target) ? 'thing' : 'other';
    };
    const down = (event: PointerEvent) => {
      const what = about(event);
      if (what === 'other') return elsewhere();
      if (what === 'remote') return;
      state.down = { x: event.clientX, y: event.clientY };
      setHolding(true);
      setAside(false);
    };
    const up = () => setHolding(false);
    const key = (event: KeyboardEvent) => {
      if (event.key.length > 1 && !/^(Arrow|Enter|Page|Home|End|Backspace|Delete)/.test(event.key)) return;
      if (about(event) === 'other') elsewhere();
    };
    const input = (event: Event) => {
      const what = about(event);
      if (what === 'thing') state.typed = performance.now();
      const { by, gesture } = steps[state.index] ?? {};
      if (what !== 'other') return;
      // The slider that does the same as a drag counts too.
      if (gesture === 'drag' && by && find(demo, by) === event.target) {
        if (event.type === 'change') tour.current?.advance();
      } else elsewhere();
    };
    demo.addEventListener('click', jump, { capture: true });
    demo.addEventListener('pointerdown', down, { capture: true });
    demo.addEventListener('keydown', key, { capture: true });
    demo.addEventListener('input', input, { capture: true });
    demo.addEventListener('change', input, { capture: true });
    window.addEventListener('pointerup', up, { capture: true });
    window.addEventListener('pointercancel', up, { capture: true });
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(catchUp);
      demo.removeEventListener('click', jump, { capture: true });
      demo.removeEventListener('pointerdown', down, { capture: true });
      demo.removeEventListener('keydown', key, { capture: true });
      demo.removeEventListener('input', input, { capture: true });
      demo.removeEventListener('change', input, { capture: true });
      window.removeEventListener('pointerup', up, { capture: true });
      window.removeEventListener('pointercancel', up, { capture: true });
    };
  }, [active, demo, dismissCompleted, id, phase, steps]);

  /** Drags on the page itself, with the hand on top. The demo hears the same events a finger makes. */
  const drag = async (thing: Element, { tip, end }: HandPath) => {
    const target = thing.querySelector('canvas') ?? thing;
    const origin = demo.getBoundingClientRect();
    const ours = new WeakSet<Event>();
    const send = (type: string, { x, y }: Point) => {
      const event = new PointerEvent(type, {
        bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, pointerType: 'mouse', buttons: type === 'pointerup' || type === 'pointercancel' ? 0 : 1, clientX: x, clientY: y,
      });
      ours.add(event);
      target.dispatchEvent(event);
    };
    // There is no finger on the screen for the browser to capture.
    Object.assign(target, { setPointerCapture: () => {}, releasePointerCapture: () => {} });
    // The 3D controls follow every pointer on the page during a drag, and fail if a second one is let go. Until
    // this one ends, they hear the guide's pointer only. Buttons still work, because clicks are left alone.
    let at = tip;
    const events = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'];
    const ignore = (event: Event) => {
      if (ours.has(event)) return;
      // Let a real grab take over immediately, even while turning a 3D scene.
      if (event.type === 'pointerdown' && event.target instanceof Element &&
          event.target.closest('aside[data-area="website"]')) {
        cancel();
        return;
      }
      event.stopImmediatePropagation();
    };
    const finish = (type: 'pointerup' | 'pointercancel') => {
      if (cancelDrag.current !== cancel) return;
      cancelDrag.current = null;
      now.current.dragging = false;
      for (const event of events) window.removeEventListener(event, ignore, true);
      try {
        send(type, at);
      } finally {
        Reflect.deleteProperty(target, 'setPointerCapture');
        Reflect.deleteProperty(target, 'releasePointerCapture');
      }
    };
    const cancel = () => finish('pointercancel');
    cancelDrag.current = cancel;
    for (const event of events) window.addEventListener(event, ignore, { capture: true });
    now.current.dragging = true;
    try {
      send('pointerdown', tip);
      // Give the demo one frame to register the grab even with reduced motion.
      await nextFrame();
      await over(800, (share) => {
        if (cancelDrag.current !== cancel) return;
        at = { x: tip.x + (end!.x - tip.x) * share, y: tip.y + (end!.y - tip.y) * share };
        send('pointermove', at);
        setView((old) => old && { ...old, tip: { x: at.x - origin.x, y: at.y - origin.y } });
      });
      await nextFrame();
      if (cancelDrag.current !== cancel) return false;
      finish('pointerup');
      return true;
    } finally {
      cancel();
    }
  };

  /** Runs something from 0 to 1, or straight to 1 for a visitor who prefers no movement. */
  const over = async (ms: number, run: (share: number) => void) => {
    const begun = performance.now();
    for (let share = calm ? 1 : 0; share < 1 && !now.current.gone; share = Math.min(1, (performance.now() - begun) / ms)) {
      run(share * share * (3 - 2 * share));
      await nextFrame();
    }
    if (!now.current.gone) run(1);
  };

  const justHelped = () => performance.now() - now.current.helped < 3 * SETTLE_MS;

  /** Does the current step for the visitor, with the real control. */
  const perform = async () => {
    const state = now.current;
    const step = steps[state.index];
    const thing = find(demo, step.at);
    // A second press while the page is still answering the first could undo it.
    if (state.busy || state.pending || !thing || justHelped()) return;
    setActionSequence(sequence => sequence + 1);
    follow(id);
    if (view?.away) return bring(scrollTarget(thing, clearWindow(demo)));
    state.busy = true;
    setDoing(step.gesture === 'tap' ? 'press' : 'move');
    let completed = false;
    try {
      const path = handPath(demo, step, thing);
      if (step.gesture === 'tap') {
        await wait(calm ? 0 : 360);
        if (!state.gone) click(tapped(demo, step, thing));
      } else if (step.gesture === 'slide' && isRange(thing)) {
        const from = thing.valueAsNumber;
        await over(750, (share) => {
          write(thing, String(from + (step.to! - from) * share), share === 1);
          measure();
        });
      } else if (step.gesture === 'drag' && path?.end) {
        if (!await drag(thing, path)) return;
      } else if (step.types && thing instanceof HTMLInputElement) {
        write(thing, step.types, true);
      }
      if (!state.gone && step.gesture !== 'tap' && !step.until) tour.current?.advance();
      if (!state.gone && step.gesture === 'watch') tour.current?.advance();
      completed = !state.gone;
    } finally {
      state.busy = false;
      if (completed) {
        state.helped = performance.now();
        if (settleTimer.current !== undefined) window.clearTimeout(settleTimer.current);
        setSettling(true);
        settleTimer.current = window.setTimeout(() => {
          settleTimer.current = undefined;
          if (!state.gone) setSettling(false);
        }, 3 * SETTLE_MS);
      }
      if (!state.gone) setDoing(null);
    }
  };

  const close = () => {
    if (remote.current?.contains(document.activeElement)) document.querySelector<HTMLElement>(`[data-guide-button="${id}"]`)?.focus({ preventScroll: true });
    stop();
  };

  if (phase === 'closed' || !view) return null;
  const done = phase === 'done';
  // The real pointer/keyboard action must not be performed again while a
  // synthetic drag/press owns it or a new step is still being resolved.
  // Keep focus on the remote; aria-disabled and the existing handler
  // guards supply honest state without losing a keyboard visitor's focus.
  const actionBusy = doing !== null || settling || (!done && index === null);
  const at = index ?? view.step;
  const step = steps[at];
  // A hint waits out of sight until its control is on screen. Once it has been used, it says which way to go.
  const shown = done || (!aside && (engaged || (index !== null && (!view.away || index > 0))));
  const pointing = shown && !done && !view.away && view.step === index;
  const Icon = done ? Check : ICONS[step.gesture];
  const MainIcon = done ? (next ? ArrowRight : RotateCcw) : view.away === 'up' ? ArrowUp : view.away === 'down' ? ArrowDown : ArrowRight;
  const label = done ? (next ? `Next: ${next.name}` : 'Show me again') : view.away ? 'Go to this step' : 'Do this step for me';
  const { tip, end } = view;
  const moving = end !== null && doing === null;

  return (
    <>
      {engaged && index !== null && !calm && (
        <div key={index} aria-hidden="true" className="guide-sweep absolute left-0 top-0 rounded-xl" style={box(view.ring)} />
      )}
      <div aria-hidden="true" data-guide-hand={pointing ? step.at : undefined} className={`guide-layer absolute inset-0 ${pointing ? '' : 'is-away'}`}>
        <div className="guide-ring absolute left-0 top-0 rounded-xl" style={box(view.ring)} />
        {tip && end && (
          <>
            <svg className="absolute inset-0 size-full overflow-visible"><path d={`M${tip.x} ${tip.y}L${end.x} ${end.y}`} className="guide-trail" /></svg>
            <div className="guide-goal absolute left-0 top-0" style={{ transform: `translate(${end.x}px, ${end.y}px)` }}>
              {step.shows && <span className="absolute bottom-6 left-0 -translate-x-1/2 whitespace-nowrap rounded-md bg-navy px-2 py-0.5 text-sm font-bold tabular-nums text-white">{step.shows}</span>}
            </div>
          </>
        )}
        {tip && !holding && (
          <div className="absolute left-0 top-0" style={{ transform: `translate(${tip.x}px, ${tip.y}px)` }}>
            <div
              key={`${index} ${moving}`}
              className={`guide-hand ${doing === 'press' ? 'is-pressing' : doing ? '' : moving ? 'is-moving' : 'is-tapping'}`}
              style={end ? ({ '--dx': `${end.x - tip.x}px`, '--dy': `${end.y - tip.y}px` } as CSSProperties) : undefined}
            >
              <span className="guide-touch" />
              <span className="guide-fingers"><Hand /></span>
            </div>
          </div>
        )}
      </div>
      <div
        ref={remote}
        role="group"
        aria-label={done ? 'Guide finished' : `Guide, step ${at + 1} of ${steps.length}`}
        aria-busy={actionBusy}
        data-guide-action-sequence={actionSequence}
        className={`guide-remote absolute left-0 top-0 flex items-center gap-1 rounded-full bg-navy py-1 pl-3 pr-1 text-white ${shown ? '' : 'is-away'}`}
        style={{ transform: `translate(${view.remote.x}px, ${view.remote.y}px)` }}
      >
        <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full ${done ? 'demo-arrive bg-white text-navy' : ''}`}><Icon size={20} strokeWidth={done ? 3 : 2} /></span>
        {done ? next && (
          <button type="button" title="Show me again" aria-label="Show me again" className={remoteButton} onClick={(event) => ask(place, id, event.detail === 0)}><RotateCcw size={18} aria-hidden="true" /></button>
        ) : (
          <span aria-hidden="true" className="mx-1.5 flex items-center gap-1">
            {steps.map((_, i) => <span key={i} className={`h-2 rounded-full transition-[width,background-color] duration-200 ${i === at ? 'w-4 bg-brand' : i < at ? 'w-2 bg-white' : 'w-2 bg-white/35'}`} />)}
          </span>
        )}
        <button
          ref={main}
          type="button"
          title={label}
          aria-label={label}
          aria-disabled={actionBusy}
          className="demo-press on-dark grid size-11 shrink-0 place-items-center rounded-full bg-brand text-navy hover:bg-[#ff8d35]"
          onClick={(event) => {
            if (!done) return void perform();
            // Until a moment ago, this button meant “do this step for me”.
            if (justHelped()) return;
            next?.go();
            ask(place, next?.id ?? id, event.detail === 0);
          }}
        >
          <MainIcon size={20} aria-hidden="true" />
        </button>
        <button type="button" title="Close the guide" aria-label="Close the guide" className={remoteButton} onClick={close}><X size={18} aria-hidden="true" /></button>
      </div>
      {(engaged || done) && <p role="status" className="sr-only">{done ? 'That is the end of this guide.' : index !== null && step.say}</p>}
    </>
  );
}
