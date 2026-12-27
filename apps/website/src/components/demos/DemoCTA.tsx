import { ArrowUpRight } from 'lucide-react';
import { destination } from '@/config/portal';
import { PORTAL_CTA, type DemoId, type PortalCtaId } from '@/content/demos/learningActivities';
import { trackDemo, type CtaLocation } from '@/lib/demos/demoAnalytics';
import type { ReactNode } from 'react';

export function PortalLink({ demo, location, className = '', children }: { demo: DemoId; location: CtaLocation; className?: string; children: ReactNode }) {
  return (
    <a href={destination('home')} target="_blank" rel="noopener" referrerPolicy="no-referrer" className={className} onClick={() => trackDemo('portal_cta_clicked', demo, location)}>
      {children}
      <ArrowUpRight size={18} aria-hidden="true" className="shrink-0" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

const LINES: Record<PortalCtaId, string> = {
  assistant: 'Take this further with lessons and practice in the Portal.',
  check: 'You got it. See what else you can learn in the Portal.',
  maths: 'You worked that out by moving things, not memorising a rule.',
  cell: 'You found your way around a plant cell.',
  lab: 'You ran an experiment and read the results.',
};

/** An invitation shown under a finished preview. It never covers or interrupts the work. */
export default function DemoCTA({ demo, cta }: { demo: DemoId; cta: PortalCtaId }) {
  return (
    <aside aria-label="Studytomy Portal" className="demo-arrive flex flex-wrap items-center justify-between gap-x-8 gap-y-4 bg-cream px-4 py-4 sm:px-6">
      <div className="min-w-0 flex-1 basis-72">
        <p className="text-base font-bold text-navy">{LINES[cta]}</p>
        <p className="mt-0.5 text-sm text-navy-soft">What you can open in the Portal depends on your plan. Work in this preview isn’t saved or transferred.</p>
      </div>
      <PortalLink demo={demo} location="preview" className="demo-press inline-flex min-h-12 items-center gap-2 rounded-lg bg-navy px-5 font-semibold text-white hover:bg-[#024469]">
        {PORTAL_CTA[cta]}
      </PortalLink>
    </aside>
  );
}
