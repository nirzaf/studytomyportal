import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
  type PointerEvent,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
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
// Native touch activation may deliver click after pointerup. Keep the
// presented tap target held until that click, with a bounded cancellation
// only for a browser that never delivers it (e.g. a cancelled touchend).
const TAP_HANDOFF_MS = 500;

interface Grab {
  pointer: number;
  device: string;
  button: HTMLButtonElement;
  start: Position;
  left: number;
  top: number;
  preview?: Position;
  frame?: number;
  released?: Position & { time: number };
  otherPointer?: boolean;
  releaseTimer?: number;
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
    if (hold.releaseTimer !== undefined) clearTimeout(hold.releaseTimer);
    for (const flight of hold.flights)
      if (flight.playState === 'paused') flight.play();
    setPreview(null);
  }, []);
  const cancel = useCallback(() => {
    if (!grab.current) return;
    // An interrupted pointer is not an activation, even if a browser later
    // delivers a compatibility click for it. Keyboard clicks are separate.
    moved.current = true;
    finish();
  }, [finish]);
  const cancelReleasedTap = useCallback(() => {
    if (grab.current?.released) cancel();
  }, [cancel]);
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
      if (previous) cancel();
      previous = { width, height, size };
      setView(previous);
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(button);
    resize.observe(document.documentElement);
    window.addEventListener('resize', measure);
    window.addEventListener('blur', cancel);
    document.addEventListener('visibilitychange', cancel);
    const anotherPress = (event: WindowEventMap['pointerdown']) => {
      const hold = grab.current;
      if (hold?.released) return cancel();
      if (hold && (hold.pointer !== event.pointerId || hold.device !== event.pointerType))
        hold.otherPointer = true;
    };
    window.addEventListener('pointerdown', anotherPress, true);
    window.addEventListener('keydown', cancelReleasedTap, true);
    const outsideClick = (event: Event) => {
      if (!(event.target instanceof Node) || !button.contains(event.target))
        cancelReleasedTap();
    };
    window.addEventListener('click', outsideClick, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('blur', cancel);
      document.removeEventListener('visibilitychange', cancel);
      window.removeEventListener('pointerdown', anotherPress, true);
      window.removeEventListener('keydown', cancelReleasedTap, true);
      window.removeEventListener('click', outsideClick, true);
      resize.disconnect();
      cancel();
    };
  }, [avatar, hidden, cancel, cancelReleasedTap]);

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
    cancelReleasedTap();
    if (grab.current) return;
    const button = event.currentTarget;
    // A trick scales/rotates the button. The parent is the actual moving box.
    // Freeze a journey under the finger; only an accepted native click or
    // cancellation releases the held tap, while a drag owns the position.
    const dock = button.parentElement ?? button;
    const flights = (dock.getAnimations?.({ subtree: true }) ?? [])
      .filter((a) => a.id === TRAVEL_ID && a.playState === 'running');
    for (const flight of flights) flight.pause();
    const dockBox = dock.getBoundingClientRect();
    const { left, top } = dockBox.width > 0 ? dockBox : button.getBoundingClientRect();
    grab.current = {
      pointer: event.pointerId,
      device: event.pointerType,
      button,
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
    if (!view || !hold || hold.released || event.pointerId !== hold.pointer) return;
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
    if (hold.released) {
      // Implicit pointer-capture release follows a genuine pointerup,
      // often before the compatibility click. It does not cancel that tap.
      if (event.type === 'pointercancel') cancel();
      return;
    }
    if (event.type !== 'pointerup') return cancel();
    if (moved.current && view) {
      remember(
        relativePosition(
          hold.left + event.clientX - hold.start.x,
          hold.top + event.clientY - hold.start.y,
          view,
        ),
      );
      return finish();
    }
    // Pointer capture can send an up from outside the visible avatar.
    // Only an up on the actual held target may become an activation.
    const hit = event.currentTarget.ownerDocument.elementFromPoint(
      event.clientX,
      event.clientY,
    );
    if (!hit || !event.currentTarget.contains(hit)) return cancel();

    // Keep the same grabbed box and paused animations through native click.
    // In particular the panel host must freeze the presented translation
    // before any frame is allowed to advance after pointerup.
    hold.released = {
      x: event.clientX,
      y: event.clientY,
      time: event.nativeEvent.timeStamp,
    };
    hold.releaseTimer = window.setTimeout(() => {
      if (grab.current === hold) cancel();
    }, TAP_HANDOFF_MS);
  }

  /** Run only the native click belonging to the released grab. Keep that
   * grab paused during activation, because the host may freeze its location. */
  function activate(event: ReactMouseEvent<HTMLButtonElement>, action: () => void) {
    const native = event.nativeEvent as typeof event.nativeEvent & {
      pointerId?: number;
      pointerType?: string;
      sourceCapabilities?: { firesTouchEvents?: boolean } | null;
    };
    // An explicit non-pointing activation is independent of pointer input.
    // Keep keyboard and assistive clicks, retiring any interrupted grab.
    if (event.detail === 0 || native.pointerId === -1) {
      try {
        action();
      } finally {
        cancel();
      }
      return;
    }

    const hold = grab.current;
    const released = hold?.released;
    if (
      !hold || !released || moved.current || !native.isTrusted ||
      hold.button !== event.currentTarget ||
      !(event.target instanceof Node) || !hold.button.contains(event.target) ||
      native.timeStamp < released.time ||
      Math.abs(native.clientX - released.x) > 1 ||
      Math.abs(native.clientY - released.y) > 1
    ) return;

    // Pointer clicks normally retain their up's identity. Legacy MouseEvent
    // clicks have no such identity, and some WebKit touch implementations
    // report the compatibility click as the primary mouse. Allow those
    // only at the matching released point/time, with no competing press.
    const identified = typeof native.pointerId === 'number' &&
      native.pointerId >= 0 && !!native.pointerType;
    const samePointer = identified &&
      native.pointerId === hold.pointer && native.pointerType === hold.device;
    const compatibleTouch = hold.device === 'touch' && native.pointerType === 'mouse' &&
      (native.sourceCapabilities?.firesTouchEvents === true ||
        (native.sourceCapabilities?.firesTouchEvents !== false &&
          (native.pointerId === 0 || native.pointerId === 1)));
    if (!samePointer && (hold.otherPointer || (identified && !compatibleTouch))) return;

    try {
      action();
    } finally {
      finish();
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!view || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Escape') return cancel();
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
    release: cancel,
    activate,
    width: !persist && view ? bubbleWidth(view.width) : undefined,
    pinned:
      current && view ? placement(current, view, persist ? 320 : 352) : null,
    dragging: !!preview,
    reset: () => {
      cancel();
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
