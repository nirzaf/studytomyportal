import { useEffect, useState, type RefObject } from 'react';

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
        top < 4 ||
        top + home.height > height - 4 ||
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
  'input,select,textarea,button,a[href],video,audio[controls],iframe,canvas,summary,[contenteditable="true"],[role="slider"],[role="button"],[data-tomy-avoid]';

export function useClearance(
  ref: RefObject<HTMLButtonElement | null>,
  suspended: boolean,
) {
  useEffect(() => {
    const button = ref.current;
    if (
      !button ||
      suspended ||
      typeof window.requestAnimationFrame !== 'function'
    )
      return;
    const dock = button.parentElement;
    let frame = 0,
      dx = 0,
      dy = 0;
    const measure = () => {
      frame = 0;
      if (document.hidden || !button.isConnected) return;
      const box = button.getBoundingClientRect();
      if (!box.width) return;
      const height = window.innerHeight;
      const visible: Box[] = [];
      document.querySelectorAll(protect).forEach((control) => {
        if (dock?.contains(control)) return;
        const rect = control.getBoundingClientRect();
        if (rect.width && rect.height && rect.bottom > 0 && rect.top < height)
          visible.push(rect);
      });
      const next = clearance(
        {
          left: box.left - dx,
          top: box.top - dy,
          width: box.width,
          height: box.height,
        },
        visible,
        document.documentElement.clientWidth,
        height,
      );
      dx = next.x;
      dy = next.y;
      button.style.translate = dx || dy ? dx + 'px ' + dy + 'px' : '';
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    observer.observe(button);
    const changes = new window.MutationObserver((entries) => {
      if (
        entries.some(
          (entry) =>
            !dock?.contains(entry.target) &&
            [...entry.addedNodes, ...entry.removedNodes].some(
              (n) =>
                n instanceof Element &&
                (n.matches(protect) || n.querySelector(protect)),
            ),
        )
      )
        schedule();
    });
    changes.observe(document.body, { childList: true, subtree: true });
    const events = [
      'resize',
      'scroll',
      'focusin',
      'visibilitychange',
      'change',
    ];
    events.forEach((type) => window.addEventListener(type, schedule, true));
    schedule();
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      changes.disconnect();
      events.forEach((type) =>
        window.removeEventListener(type, schedule, true),
      );
      button.style.translate = '';
    };
  }, [ref, suspended]);
}

export function useIdleTime() {
  const [idle, setIdle] = useState(0);
  useEffect(() => {
    let wait: number, rest: number;
    const reset = () => {
      clearTimeout(wait);
      clearTimeout(rest);
      setIdle(0);
      wait = window.setTimeout(() => setIdle(21000), 21000);
      rest = window.setTimeout(() => setIdle(61000), 61000);
    };
    const events = ['keydown', 'pointerdown', 'visibilitychange'];
    events.forEach((type) => document.addEventListener(type, reset, true));
    reset();
    return () => {
      clearTimeout(wait);
      clearTimeout(rest);
      events.forEach((type) => document.removeEventListener(type, reset, true));
    };
  }, []);
  return idle;
}
