import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { track } from '@/lib/marketingAnalytics';

export type TourId = 'assistant' | 'sentence' | 'equation' | 'tank' | 'practice' | 'assignment' | 'path';

export interface Visit {
  done: boolean;
  /** What the visitor really did, in one short sentence. Never what they typed. */
  note: string;
}

interface TourValue {
  visits: Partial<Record<TourId, Visit>>;
  /** Notes what happened in a demo. Once finished, a demo stays finished. */
  record: (id: TourId, note: string, done?: boolean) => void;
}

const TourContext = createContext<TourValue>({ visits: {}, record: () => {} });
export const useTour = () => useContext(TourContext);

/** Remembers which demos were used, in memory, for as long as the page is open. */
export default function TourProvider({ children }: { children: ReactNode }) {
  const [visits, setVisits] = useState<TourValue['visits']>({});
  const sent = useRef(new Set<string>());

  const record = useCallback((id: TourId, note: string, done = false) => {
    const once = (event: 'demo_started' | 'demo_completed') => {
      const key = `${event} ${id}`;
      if (sent.current.has(key)) return;
      sent.current.add(key);
      track(event, `tour-${id}`);
    };
    once('demo_started');
    if (done) once('demo_completed');
    setVisits((before) => {
      const next = { note, done: done || before[id]?.done === true };
      return before[id]?.note === next.note && before[id]?.done === next.done ? before : { ...before, [id]: next };
    });
  }, []);

  const value = useMemo(() => ({ visits, record }), [visits, record]);
  return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
}
