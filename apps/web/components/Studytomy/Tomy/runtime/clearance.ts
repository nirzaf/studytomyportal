import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';

import { relativePosition, type Position } from './position';

type Box = Pick<DOMRectReadOnly, 'left' | 'top' | 'width' | 'height'>;

// Return the closest clear spot on either edge. The visitor's own pinned
// position is kept separately so temporary obstructions never overwrite it.
export function clearance(
  home: Box,
  controls: Box[],
  width: number,
  height: number,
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
        top < 12 ||
        top + home.height > height - 12 ||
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
  return shift;
}

const protect =
  'input,select,textarea,button,a[href],video,audio[controls],iframe,canvas,summary,[contenteditable="true"],[role="slider"],[role="button"],[data-tomy-avoid],[data-guide-hand] .guide-ring';

const SETTLE_MS = 140;
type Avoidance = { x: number; y: number; point: Position };

/** Only the resting dock yields. Keep its last clear spot while the user interacts. */
export function useClearance(
  ref: RefObject<HTMLButtonElement | null>,
  suspended: boolean,
  pinned = false,
) {
  const [offset, setOffset] = useState<Avoidance | null>(null);
  // Forget automatic clearance only when a pin is committed, never mid-drag.
  if (pinned && offset) setOffset(null);
  useLayoutEffect(() => {
    const button = ref.current;
    const dock = button?.parentElement;
    if (!button || !dock || pinned || suspended || !window.requestAnimationFrame) return;

    let frame = 0;
    let settling = 0;
    const measure = () => {
      frame = 0;
      if (document.hidden || !button.isConnected || settling) return;
      // offsetLeft/Top ignore the temporary translation and avatar animations.
      const home = {
        left: dock.offsetLeft, top: dock.offsetTop,
        width: dock.offsetWidth, height: dock.offsetHeight,
      };
      if (!home.width) return;
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const visible: Box[] = [];
      document.querySelectorAll(protect).forEach((control) => {
        if (dock.contains(control)) return;
        const rect = control.getBoundingClientRect();
        if (rect.width && rect.height && rect.bottom > 0 && rect.top < height)
          visible.push(rect);
      });
      const { x, y } = clearance(home, visible, width, height);
      if (!x && !y) {
        setOffset(null);
        return;
      }
      const point = relativePosition(home.left + x, home.top + y, { width, height, size: home.width });
      setOffset(old => old && old.x === x && old.y === y &&
        old.point.x === point.x && old.point.y === point.y ? old : { x, y, point });
    };
    const schedule = () => {
      if (!frame && !settling && !document.hidden) frame = window.requestAnimationFrame(measure);
    };
    // Lazy-loaded activities also resize and mutate during a fling. They must
    // not bypass the scroll gate or move the tap target under the pointer.
    const scroll = () => {
      clearTimeout(settling);
      settling = window.setTimeout(() => {
        settling = 0;
        schedule();
      }, SETTLE_MS);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    observer.observe(button);
    const changes = new window.MutationObserver(entries => {
      if (settling || frame) return;
      if (entries.some(entry => !dock.contains(entry.target) && (
        entry.type === 'attributes' ||
        [...entry.addedNodes, ...entry.removedNodes].some(n =>
          n instanceof Element && (n.matches(protect) || n.querySelector(protect)))
      ))) schedule();
    });
    changes.observe(document.body, {
      childList: true, subtree: true, attributeFilter: ['data-guide-hand', 'data-tomy-avoid', 'hidden', 'open'],
    });
    const resize = () => {
      // A phone rotation can put a previous edge outside the new viewport.
      clearTimeout(settling);
      settling = 0;
      schedule();
    };
    const events = ['focusin', 'visibilitychange', 'change'];
    window.addEventListener('resize', resize);
    events.forEach(type => window.addEventListener(type, schedule, true));
    window.addEventListener('scroll', scroll, { capture: true, passive: true });
    schedule();
    return () => {
      clearTimeout(settling);
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      changes.disconnect();
      events.forEach(type => window.removeEventListener(type, schedule, true));
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', scroll, true);
    };
  }, [ref, suspended, pinned]);
  return pinned ? null : offset;
}

export function useIdleTime(enabled = true) {
  const [idle, setIdle] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let timer: number;
    let last = performance.now();
    let resting = false;
    const check = () => {
      const elapsed = performance.now() - last;
      if (elapsed >= 21000) {
        setIdle(elapsed);
        resting = true;
      }
      if (elapsed < 61000)
        timer = window.setTimeout(check, Math.ceil((elapsed < 21000 ? 21000 : 61000) - elapsed));
    };
    const reset = () => {
      last = performance.now();
      resting = false;
      clearTimeout(timer);
      setIdle(0);
      if (!document.hidden) timer = window.setTimeout(check, 21000);
    };
    const activity = () => {
      // A stream of scroll events should only update the timestamp.
      if (resting) reset();
      else last = performance.now();
    };
    const events = ['keydown', 'pointerdown', 'scroll'];
    events.forEach(type => document.addEventListener(type, activity, true));
    document.addEventListener('visibilitychange', reset);
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach(type => document.removeEventListener(type, activity, true));
      document.removeEventListener('visibilitychange', reset);
    };
  }, [enabled]);
  return enabled ? idle : 0;
}
