import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
  type PointerEvent,
  type KeyboardEvent,
} from 'react';
import {
  placement,
  bubbleWidth,
  readPosition,
  relativePosition,
  type Position,
  type Viewport,
} from './position';

const KEY = 'studytomy:guide-position';
const STEP = 24;
const DRAG_THRESHOLD = 6;

interface Grab {
  pointer: number;
  start: Position;
  left: number;
  top: number;
  frame?: number;
  pending?: Position;
}

export function useTomyPosition(
  avatar: RefObject<HTMLButtonElement | null>,
  hidden: boolean,
  persist = true,
) {
  const [position, setPosition] = useState<Position | null>(() => {
    try {
      return persist ? readPosition(window.sessionStorage.getItem(KEY)) : null;
    } catch {
      return null;
    }
  });
  const [view, setView] = useState<Viewport>();
  // A cancelled gesture discards only the preview, never the last committed pin.
  const [preview, setPreview] = useState<Position | null>(null);
  const [held, setHeld] = useState(false);
  const grab = useRef<Grab | null>(null);
  const moved = useRef(false);

  const release = useCallback(() => {
    const hold = grab.current;
    if (!hold) return;
    if (hold.frame !== undefined) window.cancelAnimationFrame(hold.frame);
    grab.current = null;
    setHeld(false);
    setPreview(null);
  }, []);

  useLayoutEffect(() => {
    const button = avatar.current;
    if (!button || hidden) return;
    let previous: Viewport | undefined;
    const measure = () => {
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const size = button.getBoundingClientRect().width;
      if (!size) return; // Temporarily covered by a modal.
      if (previous && previous.width === width && previous.height === height && previous.size === size) return;
      // A transform computed before an orientation change is no longer valid.
      if (previous && previous.width !== width) release();
      previous = { width, height, size };
      setView(previous);
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(button);
    window.addEventListener('resize', measure);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('blur', release);
      resize.disconnect();
      release();
    };
  }, [avatar, hidden, release]);

  function remember(next: Position | null) {
    setPosition(next);
    if (!persist) return;
    try {
      if (next) window.sessionStorage.setItem(KEY, JSON.stringify(next));
      else window.sessionStorage.removeItem(KEY);
    } catch {
      // Moving the guide also works when storage is disabled.
    }
  }

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || !view || grab.current) return;
    const { left, top } = event.currentTarget.getBoundingClientRect();
    grab.current = {
      pointer: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      left,
      top,
    };
    moved.current = false;
    setHeld(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const hold = grab.current;
    if (!view || !hold || event.pointerId !== hold.pointer) return;
    const dx = event.clientX - hold.start.x,
      dy = event.clientY - hold.start.y;
    if (!moved.current && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    moved.current = true;
    hold.pending = relativePosition(hold.left + dx, hold.top + dy, view);
    if (hold.frame !== undefined) return;
    hold.frame = window.requestAnimationFrame(() => {
      hold.frame = undefined;
      if (hold === grab.current && hold.pending) setPreview(hold.pending);
    });
  }

  function end(event: PointerEvent<HTMLButtonElement>) {
    const hold = grab.current;
    if (!hold || event.pointerId !== hold.pointer) return;
    release();
    if (moved.current && view && event.type === 'pointerup') {
      remember(
        relativePosition(
          hold.left + event.clientX - hold.start.x,
          hold.top + event.clientY - hold.start.y,
          view,
        ),
      );
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!view || event.ctrlKey || event.metaKey || event.altKey) return;
    if (grab.current || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(event.key)) return;
    const { left, top } = event.currentTarget.getBoundingClientRect();
    const step = event.shiftKey ? STEP * 3 : STEP;
    let x = left,
      y = top;
    switch (event.key) {
      case 'ArrowLeft':
        x -= step;
        break;
      case 'ArrowRight':
        x += step;
        break;
      case 'ArrowUp':
        y -= step;
        break;
      case 'ArrowDown':
        y += step;
        break;
      case 'Home':
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    remember(event.key === 'Home' ? null : relativePosition(x, y, view));
  }
  const point = preview ?? position;
  return {
    view,
    held,
    release,
    width: !persist && view ? bubbleWidth(view.width) : undefined,
    pinned:
      point && view ? placement(point, view, persist ? 320 : 352) : null,
    dragging: preview !== null,
    wasDragged: () => moved.current,
    reset: () => remember(null),
    controls: {
      onPointerDown: start,
      onPointerMove: move,
      onPointerUp: end,
      onPointerCancel: end,
      onLostPointerCapture: end,
      onKeyDown,
    },
  };
}
