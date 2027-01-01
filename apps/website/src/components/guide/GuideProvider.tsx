import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { whoseTurn } from '@/lib/guide/guide';

/** Saved in place of a step number once a guide is over. */
export const FINISHED = Infinity;

/** Gets a demo ready for a guide that was asked for. Returns the guide to show. */
type Begin = (id: string) => string;

interface Guides {
  /** False once the visitor has closed a guide. "Show me" turns them on again. */
  on: boolean;
  /** The demo whose guide may show now. */
  turn: string | null;
  /** The guide someone asked for, or let do a step. Any other guide only points, and never moves the page. */
  following: string | null;
  /** The sole completed guide whose controls may be restored when its demo returns to view. */
  completed: { place: string; id: string } | null;
  complete: (place: string, id: string) => void;
  dismissCompleted: (id: string) => void;
  /** Goes up each time a guide is asked for, so it starts afresh. */
  asked: number;
  /** Puts a demo in line for a turn. Returns a function that takes it out again. */
  join: (place: string, element: Element, begin: Begin) => () => void;
  ask: (place: string, id: string, byKeyboard?: boolean) => void;
  follow: (id: string | null) => void;
  stop: () => void;
  /** True once after a guide was asked for with the keyboard. */
  takeFocus: () => boolean;
  /** The step each guide had got to, for a visitor who scrolls away and comes back. */
  steps: Map<string, number>;
}

const GuideContext = createContext<Guides>({
  on: false, turn: null, following: null, completed: null, complete: () => {}, dismissCompleted: () => {}, asked: 0, join: () => () => {}, ask: () => {}, follow: () => {}, stop: () => {}, takeFocus: () => false, steps: new Map(),
});
export const useGuides = () => useContext(GuideContext);

/** How long a guide that was asked for keeps its turn while the page scrolls to it. */
const HOLD_MS = 1500;

/** Lets one guide show at a time, on whichever demo is in view. Kept in memory only. */
export default function GuideProvider({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(true);
  const [turn, setTurn] = useState<string | null>(null);
  const [following, follow] = useState<string | null>(null);
  const [completed, setCompleted] = useState<Guides['completed']>(null);
  const [asked, setAsked] = useState(0);
  const [steps] = useState(() => new Map<string, number>());
  const places = useRef(new Map<string, Element>());
  const begins = useRef(new Map<string, Begin>());
  const hold = useRef(0);
  const followed = useRef(false);
  useEffect(() => { followed.current = following !== null; }, [following]);
  const focus = useRef(false);

  const look = useCallback(() => {
    if (performance.now() < hold.current) return;
    const boxes = new Map([...places.current].map(([id, element]) => [id, element.getBoundingClientRect()]));
    setTurn((now) => whoseTurn(boxes, now, window.innerHeight, followed.current));
  }, []);

  // A lazy section can mount, resize the page and scroll it in the same frame.
  // Wait for registrations to settle before deciding which overlay owns it.
  const frame = useRef<number | null>(null);
  const soon = useCallback(() => {
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      look();
    });
  }, [look]);

  useEffect(() => {
    const observer = new ResizeObserver(soon);
    observer.observe(document.body);
    window.addEventListener('scroll', soon, { passive: true });
    window.addEventListener('resize', soon);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
      observer.disconnect();
      window.removeEventListener('scroll', soon);
      window.removeEventListener('resize', soon);
    };
  }, [soon]);

  const join = useCallback((place: string, element: Element, begin: Begin) => {
    places.current.set(place, element);
    begins.current.set(place, begin);
    soon();
    return () => {
      if (places.current.get(place) !== element) return;
      places.current.delete(place);
      begins.current.delete(place);
      setCompleted(old => old?.place === place ? null : old);
      soon();
    };
  }, [soon]);

  const complete = useCallback((place: string, id: string) => {
    steps.set(id, FINISHED);
    follow(null);
    setCompleted({ place, id });
  }, [steps]);

  const dismissCompleted = useCallback((id: string) => {
    setCompleted(old => old?.id === id ? null : old);
  }, []);

  const ask = useCallback((place: string, id: string, byKeyboard = false) => {
    setCompleted(null);
    focus.current = byKeyboard;
    hold.current = performance.now() + HOLD_MS;
    const first = begins.current.get(place)?.(id) ?? id;
    steps.set(first, 0);
    setOn(true);
    setTurn(place);
    follow(first);
    setAsked((count) => count + 1);
  }, [steps]);

  const stop = useCallback(() => {
    setOn(false);
    follow(null);
    setCompleted(null);
  }, []);

  const takeFocus = useCallback(() => {
    const wanted = focus.current;
    focus.current = false;
    return wanted;
  }, []);

  const value = useMemo(
    () => ({ on, turn, following, completed, complete, dismissCompleted, asked, join, ask, follow, stop, takeFocus, steps }),
    [on, turn, following, completed, complete, dismissCompleted, asked, join, ask, stop, takeFocus, steps],
  );
  return <GuideContext.Provider value={value}>{children}</GuideContext.Provider>;
}
