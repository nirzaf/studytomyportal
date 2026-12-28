import { useEffect, useState, type ComponentType } from 'react';
import { Pointer } from 'lucide-react';
import type { GuideStep } from '@/lib/guide/guide';
import type { OverlayProps } from './GuideOverlay';
import { useGuides } from './GuideProvider';

interface Props {
  /** The demo this guide belongs to. It must stay the same while the demo is on the page. */
  place: string;
  id: string;
  steps: readonly GuideStep[];
  /** What to offer once this guide is finished. */
  next?: OverlayProps['next'];
  /** Height of a bar at the top of the demo that must not be covered. */
  top?: number;
}

/** Points at the real controls of the demo it is placed in. That demo needs `position: relative`. */
export default function Guide({ place, id, steps, next, top }: Props) {
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);
  const { on, turn, asked, join } = useGuides();
  const [Overlay, setOverlay] = useState<ComponentType<OverlayProps> | null>(null);
  const showing = on && turn === place;

  const demo = layer?.parentElement;

  useEffect(() => (demo ? join(place, demo) : undefined), [join, place, demo]);

  useEffect(() => {
    // If the guide can't be fetched, the demo simply works without one.
    if (showing && !Overlay) import('./GuideOverlay').then((module) => setOverlay(() => module.default), () => {});
  }, [showing, Overlay]);

  return (
    <div ref={setLayer} data-guide-layer className="pointer-events-none absolute inset-0 z-30 rounded-[inherit]">
      {showing && demo && Overlay && <Overlay key={`${id} ${asked}`} demo={demo} place={place} id={id} steps={steps} next={next} top={top} />}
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
