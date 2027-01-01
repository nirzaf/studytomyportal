import { useLayoutEffect, useState, type RefObject } from 'react';
import { relativePosition, type Position } from './position';
import { clearance, protect } from './clearance';
import { readTranslate } from './tomy-travel';

type Box = Pick<DOMRectReadOnly, 'left' | 'top' | 'width' | 'height'>;

const SETTLE_MS = 140;
type Avoidance = { x: number; y: number; point: Position };

/** Only the resting dock yields. Keep its last clear spot while the user interacts. */
export function usePanelClearance(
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
      document.querySelectorAll(protect + ',[data-guide-hand] .guide-ring').forEach((control) => {
        if (dock.contains(control)) return;
        const rect = control.getBoundingClientRect();
        if (rect.width && rect.height && rect.bottom > 0 && rect.top < height)
          visible.push(rect);
      });
      const { x, y } = clearance(home, visible, width, height, 12);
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
  // An automatic journey can be grabbed and tapped before landing. Commit
  // its *presented* translation as a transient automatic clearance, not a
  // user pin, before opening the panel cancels the flight. Resting offsets
  // are unchanged, and ordinary clearance resumes when the panel closes.
  const freeze = () => {
    const dock = ref.current?.parentElement;
    const win = dock?.ownerDocument.defaultView;
    if (!dock || !win || pinned) return;
    const motion = readTranslate(dock);
    if (!motion.x && !motion.y) return;
    const box = dock.getBoundingClientRect();
    const size = dock.offsetWidth || box.width;
    if (!size) return;
    const x = (offset?.x ?? 0) + motion.x;
    const y = (offset?.y ?? 0) + motion.y;
    const point = relativePosition(box.left, box.top, {
      width: dock.ownerDocument.documentElement.clientWidth,
      height: win.innerHeight,
      size,
    });
    setOffset({ x, y, point });
  };
  return { offset: pinned ? null : offset, freeze };
}
