import {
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
  const [dragging, setDragging] = useState(false);
  const grab = useRef<Grab | null>(null);
  const moved = useRef(false);

  useLayoutEffect(() => {
    const button = avatar.current;
    if (!button || hidden) return;
    const measure = () =>
      setView({
        width: document.documentElement.clientWidth,
        height: window.innerHeight,
        size: button.offsetWidth,
      });
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(button);
    resize.observe(document.documentElement);
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('resize', measure);
      resize.disconnect();
    };
  }, [avatar, hidden]);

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
    if (!event.isPrimary || event.button !== 0 || !view) return;
    const { left, top } = event.currentTarget.getBoundingClientRect();
    grab.current = {
      pointer: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      left,
      top,
    };
    moved.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const hold = grab.current;
    if (!view || !hold || event.pointerId !== hold.pointer) return;
    const dx = event.clientX - hold.start.x,
      dy = event.clientY - hold.start.y;
    if (!moved.current && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    moved.current = true;
    setDragging(true);
    setPosition(relativePosition(hold.left + dx, hold.top + dy, view));
  }

  function end(event: PointerEvent<HTMLButtonElement>) {
    const hold = grab.current;
    if (!hold || event.pointerId !== hold.pointer) return;
    grab.current = null;
    setDragging(false);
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
  return {
    width: !persist && view ? bubbleWidth(view.width) : undefined,
    pinned:
      position && view ? placement(position, view, persist ? 320 : 352) : null,
    dragging,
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
