import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type RefObject,
} from 'react';
import {
  ANTIC_MS,
  nextBeat,
  nextStop,
  startRoutine,
  type AnticClock,
  type Routine,
} from '@/packages/tomy/antics';
import { findPerch, type Box, type Perch } from '@/packages/tomy/perch';
import { protect } from '@/packages/tomy/clearance';
import { isStop, stopLine, stops, type StopId } from '@/lib/guide/stops';

/** What the bubble's button does at a stop. */
export type StopAction =
  | { readonly kind: 'link'; readonly href: string }
  | { readonly kind: 'focus' | 'click'; readonly element: HTMLElement };

export interface Visit {
  readonly id: StopId;
  readonly key: number;
  readonly perch: Perch;
  readonly line: string;
  readonly label: string;
  readonly action: StopAction;
  /** The middle of what he points at, in viewport pixels. */
  readonly aim: { readonly x: number; readonly y: number };
}

/** Where the routine is allowed to go right now. */
export interface LivelyOptions {
  /** Antics may play: nothing else is going on. */
  readonly on: boolean;
  /** Trips around the page are allowed too. */
  readonly visits: boolean;
  /** Changes on every navigation, so each page starts fresh. */
  readonly page: string;
}

const VISITS_OFF_KEY = 'studytomy:tomy-visits-off';
/** Opts automated browsers in, as `{"speed": 10}`. */
export const LIVELY_TEST_KEY = 'studytomy:tomy-lively';
/** How long a speech bubble stays up once Tomy has arrived. */
const VISIT_MS = 7_500;
/** A "not now" keeps him off his travels for this long. */
const BACK_OFF_MS = 180_000;
/** Scrolling or typing holds the routine for this long after it stops. */
const BUSY_MS = 3_500;
const BUBBLE_WIDTHS = [264, 224, 184, 148];

/** Off for automated browsers unless a test asks for it, so the other
 * browser tests see a still, predictable Tomy. */
function livelySpeed() {
  if (!navigator.webdriver) return 1;
  try {
    const raw = window.sessionStorage.getItem(LIVELY_TEST_KEY);
    if (!raw) return 0;
    const speed = Number(JSON.parse(raw)?.speed ?? 1);
    return Number.isFinite(speed) && speed > 0 ? speed : 1;
  } catch {
    return 0;
  }
}

function visitsOff() {
  try {
    return window.sessionStorage.getItem(VISITS_OFF_KEY) === '1';
  } catch {
    return false;
  }
}

function isEditable(element: Element | null) {
  return (
    element instanceof HTMLElement &&
    (element.isContentEditable ||
      element instanceof HTMLTextAreaElement ||
      element instanceof HTMLSelectElement ||
      (element instanceof HTMLInputElement &&
        !['button', 'submit', 'reset', 'checkbox', 'radio', 'range'].includes(
          element.type,
        )))
  );
}

const visible = (rect: DOMRect, width: number, height: number) => {
  const shown =
    Math.max(0, Math.min(rect.bottom, height) - Math.max(rect.top, 0)) *
    Math.max(0, Math.min(rect.right, width) - Math.max(rect.left, 0));
  return (
    rect.width * rect.height > 0 && shown / (rect.width * rect.height) > 0.8
  );
};

/** Every control and every line of text on screen, outside Tomy himself. */
function obstacles(dock: Element, width: number, height: number) {
  const boxes: Box[] = [];
  const onScreen = (r: DOMRect) =>
    r.width > 0 &&
    r.height > 0 &&
    r.bottom > 0 &&
    r.top < height &&
    r.right > 0 &&
    r.left < width;
  document.querySelectorAll(`${protect},header`).forEach((element) => {
    if (dock.contains(element) || element.checkVisibility?.() === false) return;
    const rect = element.getBoundingClientRect();
    if (onScreen(rect)) boxes.push(rect);
  });
  // Text is measured line by line, so the space beside a short heading is free.
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const checked = new Map<Element, boolean>();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (!parent || !node.textContent?.trim() || dock.contains(parent)) continue;
    let show = checked.get(parent);
    if (show === undefined) {
      show =
        parent.checkVisibility?.() !== false &&
        onScreen(parent.getBoundingClientRect());
      checked.set(parent, show);
    }
    if (!show) continue;
    range.selectNodeContents(node);
    for (const rect of range.getClientRects())
      if (onScreen(rect)) boxes.push(rect);
  }
  range.detach?.();
  return boxes;
}

/** Big pictures: he may stand in front of one, but his bubble shouldn't hide it. */
function pictures(dock: Element, width: number, height: number) {
  const boxes: Box[] = [];
  document
    .querySelectorAll('img,picture,video,canvas,svg')
    .forEach((element) => {
      if (dock.contains(element)) return;
      const rect = element.getBoundingClientRect();
      if (
        rect.width * rect.height > 12_000 &&
        // A backdrop as big as the screen is lighting, not a picture to keep clear.
        rect.width * rect.height < width * height * 0.5 &&
        rect.bottom > 0 &&
        rect.top < height &&
        rect.right > 0 &&
        rect.left < width &&
        element.checkVisibility?.() !== false
      )
        boxes.push(rect);
    });
  return boxes;
}

function actionFor(element: HTMLElement): StopAction | null {
  const how = element.dataset.tomyDo;
  const link = element.matches('a[href]')
    ? (element as HTMLAnchorElement)
    : element.querySelector<HTMLAnchorElement>('a[href]');
  if ((how === 'link' || !how) && link)
    return { kind: 'link', href: link.getAttribute('href') ?? '/' };
  if (how === 'click') return { kind: 'click', element };
  const focusable =
    element.querySelector<HTMLElement>(
      '[aria-pressed="true"]:not(:disabled)',
    ) ??
    (element.matches('input,select,textarea,button,a[href]')
      ? element
      : element.querySelector<HTMLElement>(
          'input:not(:disabled),select:not(:disabled),button:not(:disabled),a[href]',
        ));
  return focusable ? { kind: 'focus', element: focusable } : null;
}

/**
 * Tomy's routine on the browsing pages: little antics in place, the odd
 * nap, and trips to useful parts of the page with a speech bubble and one
 * way to go on. It holds still while the learner scrolls or types, and
 * backs off after a "not now".
 */
export function useLively(
  avatar: RefObject<HTMLButtonElement | null>,
  dock: RefObject<HTMLElement | null>,
  quipClass: string,
  { on, visits, page }: LivelyOptions,
) {
  const [speed] = useState(livelySpeed);
  const [antic, setAntic] = useState<AnticClock | null>(null);
  const [napping, setNapping] = useState(false);
  const [visit, setVisit] = useState<Visit | null>(null);
  const routine = useRef<Routine>(startRoutine());
  const seen = useRef<StopId[]>([]);
  const lastLine = useRef<Partial<Record<StopId, string>>>({});
  const busyUntil = useRef(0);
  const holding = useRef(false);
  const visitEnds = useRef(0);
  const visitKey = useRef(0);
  const backOff = useRef({ count: 0, until: 0 });
  const pointer = useRef<{ x: number; y: number; at: number } | null>(null);
  const visitRef = useRef<Visit | null>(null);
  visitRef.current = visit;
  const enabled = on && speed > 0;
  const travels = enabled && visits;

  // A new page starts a fresh round of stops.
  useEffect(() => {
    seen.current = [];
    routine.current = startRoutine();
    setVisit(null);
  }, [page]);

  // Scrolling, typing and the tab going away all hold the routine.
  useEffect(() => {
    if (!enabled) return;
    const busy = (event?: Event) => {
      busyUntil.current = Date.now() + BUSY_MS;
      // A learner getting on with something doesn't need him in the way.
      if (event && isEditable(event.target as Element)) setVisit(null);
    };
    const pressed = (event: PointerEvent) => {
      if (!dock.current?.contains(event.target as Node)) setVisit(null);
    };
    const scrolled = () => {
      busy();
      // He'd be pointing at the wrong place once the page moves.
      setVisit(null);
    };
    const moved = (event: PointerEvent) => {
      if (event.pointerType === 'mouse')
        pointer.current = {
          x: event.clientX,
          y: event.clientY,
          at: Date.now(),
        };
    };
    window.addEventListener('scroll', scrolled, {
      passive: true,
      capture: true,
    });
    window.addEventListener('resize', scrolled);
    document.addEventListener('keydown', busy, true);
    document.addEventListener('input', busy, true);
    window.addEventListener('pointermove', moved, { passive: true });
    document.addEventListener('pointerdown', pressed, true);
    return () => {
      document.removeEventListener('pointerdown', pressed, true);
      window.removeEventListener('scroll', scrolled, true);
      window.removeEventListener('resize', scrolled);
      document.removeEventListener('keydown', busy, true);
      document.removeEventListener('input', busy, true);
      window.removeEventListener('pointermove', moved);
    };
  }, [enabled, dock]);

  useEffect(() => {
    if (!enabled) {
      setAntic(null);
      setNapping(false);
      setVisit(null);
    }
  }, [enabled]);
  useEffect(() => {
    if (!travels) setVisit(null);
  }, [travels]);

  const planVisit = useEffectEvent((): Visit | null => {
    const home = dock.current,
      button = avatar.current;
    if (!home || !button || !travels || visitsOff()) return null;
    if (Date.now() < backOff.current.until) return null;
    const width = document.documentElement.clientWidth,
      height = window.innerHeight;
    const candidates = new Map<StopId, HTMLElement>();
    document.querySelectorAll<HTMLElement>('[data-tomy-stop]').forEach((el) => {
      const id = el.dataset.tomyStop;
      if (
        isStop(id) &&
        !candidates.has(id) &&
        el.checkVisibility?.() !== false &&
        visible(el.getBoundingClientRect(), width, height)
      )
        candidates.set(id, el);
    });
    if (!candidates.size) return null;
    const blockers = obstacles(home, width, height);
    const art = pictures(home, width, height);
    const size = button.offsetWidth;
    const measure = document.createElement('div');
    measure.className = quipClass;
    measure.style.cssText = 'position:fixed;visibility:hidden;left:0;top:0';
    home.appendChild(measure);
    try {
      const tried: StopId[] = [...seen.current];
      for (let i = 0; i < candidates.size; i++) {
        const id = nextStop([...candidates.keys()], tried);
        if (!id) break;
        tried.push(id);
        const element = candidates.get(id)!;
        const action = actionFor(element);
        if (!action) continue;
        const line = stopLine(id, lastLine.current[id]);
        const label = stops[id].action;
        // The real bubble's height at each width, with its text and button.
        measure.innerHTML = '';
        const text = document.createElement('p');
        text.textContent = line;
        const go = document.createElement('span');
        go.className = 'tg-button tg-primary';
        go.textContent = label + ' →';
        measure.appendChild(text);
        measure.appendChild(go);
        const bubbles = BUBBLE_WIDTHS.map((w) => {
          measure.style.width = w + 'px';
          return { width: w, height: Math.ceil(measure.offsetHeight) };
        });
        const target = element.getBoundingClientRect();
        const perch = findPerch({
          target,
          size,
          bubbles,
          view: { width, height },
          soft: art,
          obstacles: blockers.filter(
            (box) =>
              // The target's own words and controls don't block pointing at it.
              !(
                box.left >= target.left - 1 &&
                box.top >= target.top - 1 &&
                box.left + box.width <= target.right + 1 &&
                box.top + box.height <= target.bottom + 1
              ),
          ),
        });
        if (!perch) continue;
        seen.current = [...seen.current, id].slice(-candidates.size);
        lastLine.current[id] = line;
        const aim = {
          x: target.left + target.width / 2,
          y: target.top + target.height / 2,
        };
        return { id, key: ++visitKey.current, perch, line, label, action, aim };
      }
    } finally {
      measure.remove();
    }
    return null;
  });

  const playAntic = useCallback(
    (name: AnticClock['antic']) => {
      const button = avatar.current;
      const middle = button
        ? button.getBoundingClientRect().left + button.offsetWidth / 2
        : 0;
      setAntic({
        antic: name,
        start: performance.now(),
        dir: middle > window.innerWidth / 2 ? -1 : 1,
      });
    },
    [avatar],
  );

  const step = useEffectEvent(() => {
    const now = Date.now();
    const typing = isEditable(document.activeElement);
    if (document.hidden || typing || now < busyUntil.current || holding.current)
      return 1_500;
    // A visit in progress finishes before anything else.
    if (visit) {
      if (now < visitEnds.current)
        return Math.min(1_000, visitEnds.current - now);
      setVisit(null);
      return 2_500;
    }
    if (napping) return 1_000;
    const calm = backOff.current.count > 0;
    const { beat, routine: next } = nextBeat(routine.current, {
      visits: travels && !visitsOff() && now >= backOff.current.until,
      calm,
    });
    routine.current = next;
    if (beat.kind === 'visit') {
      const planned = planVisit();
      if (planned) {
        visitEnds.current = now + VISIT_MS + 1_500;
        setVisit(planned);
      } else playAntic('look-around');
    } else if (beat.kind === 'nap') {
      playAntic('yawn');
      window.setTimeout(() => setNapping(true), ANTIC_MS.yawn / speed);
      window.setTimeout(
        () => setNapping(false),
        (ANTIC_MS.yawn + beat.length) / speed,
      );
    } else playAntic(beat.antic);
    return beat.wait;
  });

  useEffect(() => {
    if (!enabled) return;
    let timer = 0;
    const loop = (delay: number) => {
      timer = window.setTimeout(() => loop(step()), delay / speed);
    };
    loop(1_200);
    return () => window.clearTimeout(timer);
  }, [enabled, speed]);

  // Each antic clears itself when it ends.
  useEffect(() => {
    if (!antic) return;
    const timer = window.setTimeout(
      () => setAntic((shown) => (shown === antic ? null : shown)),
      ANTIC_MS[antic.antic],
    );
    return () => window.clearTimeout(timer);
  }, [antic]);

  return {
    antic,
    napping,
    visit,
    /** Where the cursor is, from -1 to 1 around Tomy, while it's near. */
    gaze: useCallback(() => {
      // On a visit he looks at what he's showing, even if it's below him.
      const shown = visitRef.current;
      const seenAt = shown ? { ...shown.aim, at: Date.now() } : pointer.current;
      const button = avatar.current;
      if (!seenAt || !button || Date.now() - seenAt.at > 2_500) return null;
      const box = button.getBoundingClientRect();
      const dx = seenAt.x - (box.left + box.width / 2),
        dy = seenAt.y - (box.top + box.height * 0.4);
      if (Math.hypot(dx, dy) > 640) return null;
      return { x: dx / 260, y: -dy / 260 };
    }, [avatar]),
    /** The cursor reached him: a nap ends with a start. */
    wake: useCallback(() => {
      setNapping((was) => {
        if (was) playAntic('hop');
        return false;
      });
    }, [playAntic]),
    /** The bubble is being read or used: don't take it away. */
    hold: useCallback((on: boolean) => {
      holding.current = on;
      if (!on)
        visitEnds.current = Math.max(visitEnds.current, Date.now() + 3_000);
    }, []),
    /** Ends a visit; `declined` when the learner said "not now". */
    leave: useCallback((declined = false) => {
      holding.current = false;
      setVisit(null);
      if (!declined) return;
      const count = backOff.current.count + 1;
      backOff.current = { count, until: Date.now() + BACK_OFF_MS };
      if (count >= 2)
        try {
          window.sessionStorage.setItem(VISITS_OFF_KEY, '1');
        } catch {
          // Memory alone keeps him calm for this page.
        }
    }, []),
  };
}
