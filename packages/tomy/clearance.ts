import type { Viewport } from './position';
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useState,
  type RefObject,
} from 'react';

type Box = Pick<DOMRectReadOnly, 'left' | 'top' | 'width' | 'height'>;

// Return the closest clear spot on either edge. The visitor's own pinned
// position is kept separately so temporary obstructions never overwrite it.
export function clearance(
  home: Box,
  controls: Box[],
  width: number,
  height: number,
  verticalInset = 4,
) {
  let best = Infinity;
  let shift = { x: 0, y: 0 };
  for (const left of new Set([home.left, 12, width - home.width - 12])) {
    const column = controls.filter(
      (box) =>
        box.left < left + home.width + 6 && box.left + box.width > left - 6,
    );
    const candidates = [
      home.top,
      12,
      height - home.height - 12,
      ...column.flatMap((c) => [c.top - home.height - 8, c.top + c.height + 8]),
    ];
    for (const top of candidates) {
      if (
        top < verticalInset ||
        top + home.height > height - verticalInset ||
        left < 0 ||
        left + home.width > width
      )
        continue;
      const distance = Math.abs(left - home.left) + Math.abs(top - home.top);
      if (distance >= best) continue;
      if (
        column.some(
          (c) => c.top < top + home.height + 6 && c.top + c.height > top - 6,
        )
      )
        continue;
      best = distance;
      shift = { x: left - home.left, y: top - home.top };
      if (!distance) return shift;
    }
  }
  return best === Infinity ? { ...shift, crowded: true } : shift;
}

// Illustrated links can protect their label separately. On a narrow screen
// the decorative part of a cover may be the only space clear of text.
export const protect =
  'input,select,textarea,button,a[href]:not(:has(> [data-tomy-avoid="label"])),video,audio[controls],iframe,canvas,summary,[contenteditable="true"],[role="slider"],[role="button"],[data-tomy-avoid],[tabindex]:not([tabindex="-1"])';

type Shift = {
  x: number;
  y: number;
  flying: boolean;
  crowded?: boolean;
  /** Scroll-induced clearance must not fade the guide out under reduced motion. */
  scrollAdjusted?: boolean;
};
const homeShift: Shift = { x: 0, y: 0, flying: false };
const scrollDelay = 160;
const reservedRail = '[data-tomy-rail="comparison"]';
interface DockOptions {
  view?: Viewport;
  grab: RefObject<unknown>;
  bubble: RefObject<HTMLElement | null>;
  anchor?: RefObject<HTMLElement | null>;
  open: boolean;
}

/** Only a visible anchor with room for the entire panel can request a flight. */
function flight(
  home: Box,
  bubble: HTMLElement,
  spot: DOMRect,
  blockers: Box[],
  height: number,
) {
  if (spot.bottom <= 0 || spot.top >= height || !spot.height) return;
  const right = home.left + home.width;
  const left = right - Math.max(home.width, bubble.offsetWidth);
  const tall = home.height + 10 + bubble.offsetHeight;
  const base = home.top + home.height;
  for (const bottom of [
    spot.top + Math.min(spot.height, 240) / 2 + home.height / 2,
    spot.top - 8,
    spot.bottom + 8 + tall,
  ]) {
    const top = bottom - tall;
    if (top < 16 || bottom > base) continue;
    if (
      blockers.some(
        (b) =>
          b.left < right &&
          b.left + b.width > left &&
          b.top < bottom &&
          b.top + b.height > top,
      )
    )
      continue;
    if (base - bottom < 24) return;
    return { x: 0, y: Math.round(bottom - base), flying: true };
  }
}

/** The dock has one transform. Measure its untransformed layout box, never
 * the moving button (a trick can change its bounding rectangle every frame).
 * Wait for scrolling to settle before spending a layout pass on obstacles. */
export function useClearance(
  ref: RefObject<HTMLButtonElement | null>,
  suspended: boolean,
  options?: DockOptions,
) {
  const { view, grab, anchor, bubble, open } = options ?? {};
  const [shift, setShift] = useState(homeShift);
  const managed = !!options;
  useLayoutEffect(() => {
    const button = ref.current;
    const dock = button?.parentElement;
    if (!button || !dock || suspended || (managed && !view)) {
      setShift(homeShift);
      return;
    }
    let frame = 0,
      settling = 0,
      scrollAdjusted = false;
    const measure = () => {
      frame = 0;
      if (document.hidden || !button.isConnected || grab?.current || settling)
        return;
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const home = {
        left: dock.offsetLeft,
        top: dock.offsetTop,
        width: button.offsetWidth,
        height: button.offsetHeight,
      };
      if (!home.width || !home.height) return;
      const causedByScroll = scrollAdjusted;
      scrollAdjusted = false;
      const panel = open && bubble?.current;
      // For an activity that explicitly reserves a narrow, clear right rail,
      // stay compact in the same edge location instead of chasing its dense
      // moving diagrams after every scroll. Manual pinning and an explicitly
      // opened help panel retain their usual behaviour.
      if (
        managed &&
        !panel &&
        width < 1024 &&
        document.querySelector(reservedRail)
      ) {
        const next = { ...homeShift, crowded: true, scrollAdjusted: true };
        setShift((old) => (sameShift(old, next) ? old : next));
        return;
      }
      const target = panel && width >= 1024 && anchor?.current;
      const visible: Box[] = [];
      if (!panel || target) {
        document.querySelectorAll(protect).forEach((control) => {
          // Controls inside a closed menu still report a box, but nobody sees it.
          if (dock.contains(control) || control.checkVisibility?.() === false)
            return;
          const rect = control.getBoundingClientRect();
          if (rect.width && rect.height && rect.bottom > 0 && rect.top < height)
            visible.push(rect);
        });
      }
      if (panel) {
        const destination =
          target &&
          flight(home, panel, target.getBoundingClientRect(), visible, height);
        const minimumY = Math.min(0, panel.offsetHeight + 20 - home.top);
        setShift((old) => {
          // Keep an existing avoidance offset when opening help. Only move
          // when the new panel would be clipped or the anchor calls for it.
          const next =
            destination ||
            (old.flying
              ? homeShift
              : {
                  x: old.x < -12 ? 12 - home.left : old.x,
                  y: Math.min(0, Math.max(minimumY, old.y)),
                  flying: false,
                });
          return sameShift(old, next)
            ? old
            : { ...next, scrollAdjusted: causedByScroll };
        });
        return;
      }
      const next = {
        ...clearance(home, visible, width, height),
        flying: false,
      };
      if (managed)
        setShift((old) =>
          sameShift(old, next)
            ? old
            : { ...next, scrollAdjusted: causedByScroll },
        );
      else
        button.style.translate =
          next.x || next.y ? next.x + 'px ' + next.y + 'px' : '';
    };
    const schedule = () => {
      if (!frame && !settling) frame = requestAnimationFrame(measure);
    };
    const scroll = (event: Event) => {
      if (event.target instanceof Node && dock.contains(event.target)) return;
      clearTimeout(settling);
      settling = window.setTimeout(() => {
        settling = 0;
        scrollAdjusted = true;
        schedule();
      }, scrollDelay);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    if (!managed) observer.observe(button);
    if (open && bubble?.current) observer.observe(bubble.current);
    if (anchor?.current) observer.observe(anchor.current);
    const changes = new MutationObserver((entries) => {
      // Enter/leave the reserved rail before a pending scroll-settle timer.
      // The marker is opt-in; ordinary page scrolls keep their cheap debounce.
      if (
        entries.some(
          (entry) =>
            !dock.contains(entry.target) &&
            (entry.attributeName === 'data-tomy-rail' ||
              [...entry.addedNodes, ...entry.removedNodes].some(
                (n) =>
                  n instanceof Element &&
                  (n.matches(reservedRail) || n.querySelector(reservedRail)),
              )),
        )
      ) {
        clearTimeout(settling);
        settling = 0;
        schedule();
        return;
      }
      if (
        entries.some(
          (entry) =>
            !dock.contains(entry.target) &&
            [...entry.addedNodes, ...entry.removedNodes].some(
              (n) =>
                n instanceof Element &&
                (n.matches(protect) || n.querySelector(protect)),
            ),
        )
      )
        schedule();
    });
    changes.observe(document.body, {
      childList: true,
      attributes: true,
      attributeFilter: ['data-tomy-rail'],
      subtree: true,
    });
    const events = ['focusin', 'visibilitychange', 'change'];
    if (!managed) events.push('resize');
    events.forEach((type) => window.addEventListener(type, schedule, true));
    window.addEventListener('scroll', scroll, { capture: true, passive: true });
    measure();
    return () => {
      if (frame) cancelAnimationFrame(frame);
      clearTimeout(settling);
      observer.disconnect();
      changes.disconnect();
      events.forEach((type) =>
        window.removeEventListener(type, schedule, true),
      );
      window.removeEventListener('scroll', scroll, true);
      if (!managed) button.style.translate = '';
    };
  }, [ref, suspended, managed, view, grab, anchor, bubble, open]);
  return shift;
}

function sameShift(a: Shift, b: Shift) {
  return (
    a.x === b.x &&
    a.y === b.y &&
    a.flying === b.flying &&
    a.crowded === b.crowded
  );
}

export function useIdleTime(activity?: boolean | ((event: Event) => void)) {
  const enabled = activity !== false;
  const [idle, setIdle] = useState(0);
  const notify = useEffectEvent((event: Event) => {
    if (typeof activity === "function") activity(event);
  });
  useEffect(() => {
    if (!enabled) return;
    let wait: number,
      rest: number,
      scrolled = -Infinity;
    const reset = (event?: Event) => {
      if (event?.type === 'scroll') {
        const now = Date.now();
        if (now - scrolled < 500) return;
        scrolled = now;
      }
      if (event) notify(event);
      clearTimeout(wait);
      clearTimeout(rest);
      setIdle(0);
      if (document.hidden) return;
      wait = window.setTimeout(() => setIdle(21000), 21000);
      rest = window.setTimeout(() => setIdle(61000), 61000);
    };
    // Let React read a controlled field before an idle reset can re-render it.
    document.addEventListener('input', reset, { passive: true });
    const events = [
      'keydown',
      'pointerdown',
      'pointerup',
      'pointercancel',
      'visibilitychange',
      'scroll',
    ];
    events.forEach((type) =>
      document.addEventListener(type, reset, { capture: true, passive: true }),
    );
    window.addEventListener('blur', reset);
    reset();
    return () => {
      clearTimeout(wait);
      clearTimeout(rest);
      events.forEach((type) => document.removeEventListener(type, reset, true));
      document.removeEventListener('input', reset);
      window.removeEventListener('blur', reset);
    };
  }, [enabled]);
  return enabled ? idle : 0;
}
