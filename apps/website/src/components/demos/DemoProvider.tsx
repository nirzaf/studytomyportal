import { useCallback, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { DemoContext } from '@/hooks/useDemoState';
import { eventsFor, trackDemo } from '@/lib/demos/demoAnalytics';
import { demoReducer, initialState, type DemoAction } from '@/lib/demos/demoState';
import { RunClock } from '@/lib/demos/runClock';

export const STAGE_ID = 'try-studytomy';

/** Holds everything a visitor does in the previews, for as long as the page is open. */
export default function DemoProvider({ children }: { children: ReactNode }) {
  const [state, update] = useReducer(demoReducer, undefined, initialState);
  const [clock] = useState(() => new RunClock());
  const latest = useRef(state);
  const sent = useRef(new Set<string>());

  const dispatch = useCallback((action: DemoAction) => {
    for (const { event, demo, once } of eventsFor(action, latest.current)) {
      const key = `${event} ${demo}`;
      if (once && sent.current.has(key)) continue;
      sent.current.add(key);
      trackDemo(event, demo);
    }
    latest.current = demoReducer(latest.current, action);
    update(action);
  }, []);

  const showStage = useCallback(() => {
    const stage = document.getElementById(STAGE_ID);
    if (!stage) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    stage.focus({ preventScroll: true });
    // Safari drops a smooth scroll if the page changes under it, so wait for the new
    // content, then make sure the window really came into view.
    requestAnimationFrame(() => stage.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }));
    window.setTimeout(() => {
      const { top, bottom } = stage.getBoundingClientRect();
      if (bottom < 0 || top > window.innerHeight) stage.scrollIntoView({ block: 'start' });
    }, 900);
  }, []);

  const value = useMemo(() => ({ state, dispatch, clock, showStage }), [state, dispatch, clock, showStage]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}
