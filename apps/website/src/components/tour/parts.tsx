import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode } from 'react';
import DemoErrorBoundary from '@/components/demos/DemoErrorBoundary';
import Guide from '@/components/guide/Guide';
import { PAGE_GUIDES, type PageGuideId } from '@/content/guide/steps';

export const WRAP = 'mx-auto w-[min(89%,1260px)]';

function Title({ id, children, className = 'text-navy' }: { id: string; children: ReactNode; className?: string }) {
  return (
    <h2 id={id} className={`max-w-[16ch] text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-6xl ${className}`}>
      {children}
    </h2>
  );
}

/** A band's headline, with its one or two sentences beside it where there is room. */
export function Opening({ id, title, children, dark }: { id: string; title: string; children: ReactNode; dark?: boolean }) {
  return (
    <div className="grid gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-end">
      <Title id={id} className={dark ? 'text-white' : 'text-navy'}>{title}</Title>
      <p className={`max-w-[52ch] text-lg leading-relaxed lg:pb-1.5 ${dark ? 'text-[#c3d5df]' : 'text-navy-soft'}`}>{children}</p>
    </div>
  );
}

/** Says what the matching feature is in Studytomy Portal, so a sample is never mistaken for it. */
export function InPortal({ children, className = 'border-navy/15 text-navy-soft' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`max-w-[78ch] border-t pt-4 text-[15px] leading-relaxed ${className}`}>
      <strong className="font-semibold">In the Portal: </strong>
      {children}
    </p>
  );
}

/** Loads a demo when the visitor gets close to it, and holds its place until then. */
export function Stage({ load, height = '', label, guide, className = '' }: { load: () => Promise<{ default: ComponentType }>; height?: string; label: string; guide: PageGuideId; className?: string }) {
  const place = useRef<HTMLDivElement>(null);
  const [Demo, setDemo] = useState<ComponentType | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const element = place.current;
    if (!element || Demo || failed) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        load().then((module) => setDemo(() => module.default), () => setFailed(true));
      },
      { rootMargin: '900px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [load, Demo, failed]);

  const problem = (
    <p className="p-6 text-navy">
      This demo didn’t load.{' '}
      <button type="button" className="demo-focus min-h-11 font-semibold underline underline-offset-4" onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Try again</button>
    </p>
  );
  return (
    <div ref={place} role="group" aria-label={label} data-clarity-mask="true" className={`demo-stage relative ${Demo ? '' : height} ${className}`}>
      {Demo ? <DemoErrorBoundary key={attempt} fallback={problem}><Demo /></DemoErrorBoundary> : failed && problem}
      {Demo && <Guide place={guide} id={guide} steps={PAGE_GUIDES[guide]} restart={() => setAttempt(attempt + 1)} />}
    </div>
  );
}

const WIDE = '(min-width: 1024px)';
const watchWidth = (changed: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener('change', changed);
  return () => query.removeEventListener('change', changed);
};

/** True when there is room for two columns. */
export const useWide = () => useSyncExternalStore(watchWidth, () => window.matchMedia(WIDE).matches, () => true);
