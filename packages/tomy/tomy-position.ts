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
import { readTranslate, TRAVEL_ID } from './tomy-travel';

const KEY = 'studytomy:guide-position';
const STEP = 24;
const DRAG_THRESHOLD = 6;

interface Grab {
  pointer: number;
  start: Position;
  left: number;
  top: number;
  preview?: Position;
  frame?: number;
  flights: Animation[];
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
  // A cancelled pointer must never change a saved position, even in memory.
  const [preview, setPreview] = useState<Position | null>(null);
  const [held, setHeld] = useState(false);
  const grab = useRef<Grab | null>(null);
  const moved = useRef(false);
  const finish = useCallback(() => {
    const hold = grab.current;
    if (!hold) return;
    grab.current = null;
    setHeld(false);
    if (hold.frame !== undefined) cancelAnimationFrame(hold.frame);
    for (const flight of hold.flights)
      if (flight.playState === 'paused') flight.play();
    setPreview(null);
  }, []);

  useLayoutEffect(() => {
    const button = avatar.current;
    if (!button || hidden) return;
    let previous: Viewport | undefined;
    const measure = () => {
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      // Prefer the untransformed layout size during animation. A visible
      // button may still have a valid rendered box in an embedded document or
      // before offset layout has been populated; preserve keyboard movement.
      const size = button.offsetWidth || button.getBoundingClientRect().width;
      if (
        !size ||
        (width === previous?.width &&
          height === previous.height &&
          size === previous.size)
      )
        return;
      if (previous) finish();
      previous = { width, height, size };
      setView(previous);
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(button);
    resize.observe(document.documentElement);
    window.addEventListener('resize', measure);
    window.addEventListener('blur', finish);
    document.addEventListener('visibilitychange', finish);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('blur', finish);
      document.removeEventListener('visibilitychange', finish);
      resize.disconnect();
      finish();
    };
  }, [avatar, hidden, finish]);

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
    const button = event.currentTarget;
    // A trick scales/rotates the button. The parent is the actual moving box.
    // Freeze a journey under the finger; a drag cancels it, a tap resumes it.
    const dock = button.parentElement ?? button;
    const flights = (dock.getAnimations?.({ subtree: true }) ?? [])
      .filter((a) => a.id === TRAVEL_ID && a.playState === 'running');
    for (const flight of flights) flight.pause();
    const dockBox = dock.getBoundingClientRect();
    const { left, top } = dockBox.width > 0 ? dockBox : button.getBoundingClientRect();
    grab.current = {
      pointer: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      left,
      top,
      flights,
    };
    moved.current = false;
    setHeld(true);
    button.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const hold = grab.current;
    if (!view || !hold || event.pointerId !== hold.pointer) return;
    const dx = event.clientX - hold.start.x,
      dy = event.clientY - hold.start.y;
    if (!moved.current && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    moved.current = true;
    hold.preview = relativePosition(hold.left + dx, hold.top + dy, view);
    if (hold.frame !== undefined) return;
    hold.frame = requestAnimationFrame(() => {
      hold.frame = undefined;
      if (hold.preview && grab.current === hold) setPreview(hold.preview);
    });
  }

  function end(event: PointerEvent<HTMLButtonElement>) {
    const hold = grab.current;
    if (!hold || event.pointerId !== hold.pointer) return;
    if (moved.current && view && event.type === 'pointerup') {
      remember(
        relativePosition(
          hold.left + event.clientX - hold.start.x,
          hold.top + event.clientY - hold.start.y,
          view,
        ),
      );
    }
    finish();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!view || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Escape') return finish();
    if (
      grab.current ||
      !['Home', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(
        event.key,
      )
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    if (event.key === 'Home') return remember(null);
    const dock = event.currentTarget.parentElement ?? event.currentTarget;
    // Step from where Tomy is heading, not from mid-hop.
    const dockBox = dock.getBoundingClientRect();
    const box = dockBox.width > 0 ? dockBox : event.currentTarget.getBoundingClientRect();
    const hop = readTranslate(dock);
    const left = box.left - hop.x,
      top = box.top - hop.y;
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
    }
    remember(relativePosition(x, y, view));
  }
  const current = preview ?? position;
  return {
    view,
    grab,
    held,
    release: finish,
    width: !persist && view ? bubbleWidth(view.width) : undefined,
    pinned:
      current && view ? placement(current, view, persist ? 320 : 352) : null,
    dragging: !!preview,
    wasDragged: () => moved.current,
    reset: () => {
      finish();
      remember(null);
    },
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
