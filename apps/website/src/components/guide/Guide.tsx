import { useEffect, useRef, useState, type ComponentType } from 'react';
import { Pointer } from 'lucide-react';
import { stepToResume, type GuideStep } from '@/lib/guide/guide';
import type { OverlayProps } from './GuideOverlay';
import { find } from './find';
import { FINISHED, useGuides } from './GuideProvider';

interface Props {
  /** The demo this guide belongs to. It must stay the same while the demo is on the page. */
  place: string;
  id: string;
  steps: readonly GuideStep[];
  /** Puts the demo back to its start. It may return another guide to show, if that one no longer fits. */
  restart: (id: string) => string | void;
  /** What to offer once this guide is finished. */
  next?: OverlayProps['next'];
  /** Height of a bar at the top of the demo that must not be covered. */
  top?: number;
}

/** Points at the real controls of the demo it is placed in. That demo needs `position: relative`. */
export default function Guide({ place, id, steps, restart, next, top }: Props) {
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);
  const { on, turn, completed, asked, join, steps: saved } = useGuides();
  const [Overlay, setOverlay] = useState<ComponentType<OverlayProps> | null>(null);
  const showing = on && turn === place;
  // Responsive reflow (or ordinary scrolling) may give another demo its
  // turn. Keep only the most recently completed remote parked, not visible
  // or focusable, so returning to this demo doesn't lose its final actions.
  const parked = on && !showing && completed?.place === place && completed.id === id;

  const demo = layer?.parentElement;

  // A guide begins at its first step, so a demo that has been taken to its end goes back to its start.
  // Work in progress is left alone, as long as the guide can point at some of it.
  const begin = useRef((asked: string) => asked);
  useEffect(() => {
    begin.current = (asked) => {
      const here = (step: GuideStep) => find(demo!, step.at) !== null;
      const stuck = asked === id && !here(steps[0]) && stepToResume(steps, 0, here) === null;
      return ((stuck || saved.get(asked) === FINISHED) && restart(asked)) || asked;
    };
  });
  useEffect(() => (demo ? join(place, demo, (asked) => begin.current(asked)) : undefined), [join, place, demo]);

  useEffect(() => {
    // If the guide can't be fetched, the demo simply works without one.
    if (showing && !Overlay) import('./GuideOverlay').then((module) => setOverlay(() => module.default), () => {});
  }, [showing, Overlay]);

  return (
    <div ref={setLayer} data-guide-layer hidden={parked} inert={parked} className="pointer-events-none absolute inset-0 z-30 rounded-[inherit]">
      {(showing || parked) && demo && Overlay && <Overlay key={`${id} ${asked}`} active={showing} demo={demo} place={place} id={id} steps={steps} next={next} top={top} />}
    </div>
  );
}

const LOOKS = {
  bar: 'size-11 rounded-lg sm:w-auto sm:gap-2 sm:px-3',
  page: 'min-h-11 gap-2 rounded-full border border-navy/25 bg-white px-4',
} as const;

/** Starts a guide from its first step, or puts it away. */
export function GuideButton({ place, id, look = 'page', className = '' }: { place: string; id: string; look?: keyof typeof LOOKS; className?: string }) {
  const { on, following, ask, stop } = useGuides();
  const showing = on && following === id;
  return (
    <button
      type="button"
      data-guide-button={id}
      aria-pressed={showing}
      onClick={(event) => (showing ? stop() : ask(place, id, event.detail === 0))}
      className={`demo-press demo-focus inline-flex items-center justify-center text-sm font-semibold text-navy hover:bg-navy/[0.07] aria-pressed:border-brand aria-pressed:bg-brand/20 ${LOOKS[look]} ${className}`}
    >
      <Pointer size={18} aria-hidden="true" />
      <span className={look === 'bar' ? 'max-sm:sr-only' : ''}>Show me</span>
    </button>
  );
}
