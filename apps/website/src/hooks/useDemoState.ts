import { createContext, useContext, type Dispatch } from 'react';
import type { DemoAction, DemoState } from '@/lib/demos/demoState';
import type { RunClock } from '@/lib/demos/runClock';

export interface DemoContextValue {
  state: DemoState;
  dispatch: Dispatch<DemoAction>;
  /** The momentum run's clock. Kept here so a paused run survives a change of tab. */
  clock: RunClock;
  /** Brings the preview into view, for buttons elsewhere on the page. */
  showStage: () => void;
}

export const DemoContext = createContext<DemoContextValue | null>(null);

export function useDemoState(): DemoContextValue {
  const value = useContext(DemoContext);
  if (!value) throw new Error('useDemoState needs a DemoProvider above it');
  return value;
}
