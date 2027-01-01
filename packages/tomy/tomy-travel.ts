import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import {
  planTravel,
  travelKeyframes,
  type BodyState,
  type TravelPlan,
} from './travel';
import { nextPresentedTime } from './presented-travel';

/** Every travel animation carries this id, so a grab can pause them. */
export const TRAVEL_ID = 'tg-travel';

export interface TravelClock {
  readonly plan: TravelPlan;
  /** Milliseconds into the journey, or null once it has stopped. */
  time(): number | null;
}

interface Point {
  x: number;
  y: number;
}

const numbers = (value: string) =>
  value === 'none' || !value ? [] : value.split(/\s+/).map(parseFloat);

/** The animated `translate` of an element, in pixels. */
export function readTranslate(element: Element): Point {
  const [x = 0, y = 0] = numbers(element.ownerDocument.defaultView?.getComputedStyle(element).translate ?? '');
  return { x: x || 0, y: y || 0 };
}

function readBody(element: Element): BodyState {
  const style = element.ownerDocument.defaultView?.getComputedStyle(element);
  const [, lift = 0] = numbers(style?.translate ?? '');
  const [sx = 1, sy = sx] = numbers(style?.scale ?? '');
  const [rot = 0] = numbers(style?.rotate ?? '');
  return { lift: -lift || 0, sx: sx || 1, sy: sy || 1, rot: rot || 0 };
}

/**
 * Watches where the dock lands after each render. When the spot changes,
 * the dock jumps there at once in layout (so measurements and clicks stay
 * honest) and an animation carries Tomy visibly from the old spot: the
 * dock follows the ground, the body hops, squashes and leans, and the
 * shadow shrinks under him. A new spot mid-journey starts from wherever he
 * is, without a fresh crouch. Viewport changes and drags never animate.
 */
export function useTomyTravel(
  dock: RefObject<HTMLElement | null>,
  body: RefObject<HTMLElement | null>,
  shadow: RefObject<HTMLElement | null>,
  {
    spot,
    off,
    suspended,
    instant,
    reduced,
    dir,
  }: {
    /** Changes whenever the dock's spot or the viewport may have changed. */
    spot: string;
    /** Tomy is hidden: forget the last spot. */
    off: boolean;
    /** Being dragged: follow the pointer exactly. */
    suspended: boolean;
    /** Reduced-motion scroll clearance relocates without a visibility fade. */
    instant?: boolean;
    reduced: boolean;
    dir: -1 | 1;
  },
) {
  const [travel, setTravel] = useState<TravelClock | null>(null);
  const memory = useRef<{
    at?: Point;
    view?: string;
    dragged?: boolean;
    running: Animation[];
    cancelPacing?: () => void;
  }>({ running: [] });

  // A layout effect runs before paint, so the first frame at the new spot
  // already shows Tomy setting off from the old one.
  useLayoutEffect(() => {
    const element = dock.current;
    const state = memory.current;
    const stop = () => {
      state.cancelPacing?.();
      state.cancelPacing = undefined;
      if (!state.running.length) return;
      for (const animation of state.running) animation.cancel();
      state.running = [];
      setTravel(null);
    };
    if (!element || off) {
      stop();
      state.at = undefined;
      return;
    }
    const offset = readTranslate(element);
    const box = element.getBoundingClientRect();
    const at = { x: box.left - offset.x, y: box.top - offset.y };
    const view = `${window.innerWidth}x${window.innerHeight}`;
    const before = state.at;
    const sameView = state.view === view;
    // A drag ends where the finger left Tomy, or snaps back when cancelled.
    const dropped = state.dragged;
    state.at = at;
    state.view = view;
    state.dragged = suspended;
    if (suspended || !sameView || dropped || instant) return stop();
    if (!before || Math.hypot(before.x - at.x, before.y - at.y) < 2) return;
    if (typeof element.animate !== 'function') return;

    const airborne = state.running.length > 0;
    const caught =
      airborne && body.current ? readBody(body.current) : undefined;
    state.cancelPacing?.();
    state.cancelPacing = undefined;
    for (const animation of state.running) animation.cancel();
    state.running = [];
    // Start from where he is drawn now, which mid-journey is not the old spot.
    const plan = planTravel(
      before.x + offset.x - at.x,
      before.y + offset.y - at.y,
      { reduced, airborne, dir },
    );
    if (!plan) return setTravel(null);
    const frames = travelKeyframes(plan, caught);
    const timing: KeyframeAnimationOptions = {
      duration: plan.duration,
      easing: 'linear',
      id: TRAVEL_ID,
    };
    const lead = element.animate(frames.dock, timing);
    state.running.push(lead);
    if (frames.body.length && body.current)
      state.running.push(body.current.animate(frames.body, timing));
    if (frames.shadow.length && shadow.current) {
      try {
        state.running.push(
          shadow.current.animate(frames.shadow, {
            ...timing,
            pseudoElement: '::before',
          }),
        );
      } catch {
        // Older browsers cannot animate the shadow; he still travels.
      }
    }
    // Keep all four clocks (dock, body, shadow and feet) in step on slow
    // devices. A busy main thread can miss hundreds of milliseconds; blindly
    // seeking wall time then makes the character appear to teleport. Drive
    // native keyframed effects only while a journey is visible. A targetless
    // timing animation preserves the browser's animation-speed controls.
    if (
      plan.kind !== 'fade' &&
      typeof Animation === 'function' &&
      typeof KeyframeEffect === 'function'
    ) {
      const pace = new Animation(
        new KeyframeEffect(null, [], { duration: Infinity }),
        document.timeline,
      );
      pace.play();
      const effects = [...state.running];
      for (const effect of effects) {
        effect.playbackRate = 0;
        effect.currentTime = 0;
      }
      let at = 0;
      let last: number | null = null;
      let frame = 0;
      const tick = () => {
        if (state.running[0] !== lead) return;
        const now = Number(pace.currentTime ?? 0);
        if (last !== null && lead.playState !== 'paused' && !document.hidden)
          at = nextPresentedTime(at, now - last, plan.duration);
        last = now;
        for (const effect of effects) effect.currentTime = at;
        if (at >= plan.duration) {
          pace.cancel();
          state.cancelPacing = undefined;
          for (const effect of effects) {
            effect.playbackRate = 1;
            effect.finish();
          }
        } else frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      state.cancelPacing = () => {
        cancelAnimationFrame(frame);
        pace.cancel();
      };
    }
    const clock: TravelClock = {
      plan,
      time: () => {
        const time = lead.currentTime;
        return typeof time === 'number' && lead.playState !== 'idle'
          ? time
          : null;
      },
    };
    lead.onfinish = () => {
      if (state.running[0] !== lead) return;
      state.running = [];
      setTravel(null);
    };
    setTravel(clock);
  }, [spot, off, suspended, instant, reduced, dir, dock, body, shadow]);

  useEffect(
    () => () => {
      memory.current.cancelPacing?.();
      for (const animation of memory.current.running) animation.cancel();
    },
    [],
  );

  return travel;
}
