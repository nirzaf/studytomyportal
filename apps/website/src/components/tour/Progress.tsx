import DemoWalkthrough from '@/components/demos/DemoWalkthrough';
import { tourGuides } from '@/content/demos/walkthroughs';
import { ArrowRight, Check } from 'lucide-react';
import { PortalLink } from '@/components/marketing/Links';
import { InPortal, WRAP } from './parts';
import { useTour, type TourId } from './TourProvider';

const DEMOS: readonly { id: TourId; at: string; invite: string }[] = [
  { id: 'assistant', at: '#assistant', invite: 'Ask a lesson why things float' },
  { id: 'sentence', at: '#activities', invite: 'Move a comma and change the meaning' },
  { id: 'equation', at: '#balance', invite: 'Work out what’s in the box' },
  { id: 'tank', at: '#labs', invite: 'Make an egg float' },
  { id: 'practice', at: '#practice', invite: 'Get a question wrong and see why' },
  { id: 'assignment', at: '#assignments', invite: 'Hand in an assignment' },
  { id: 'path', at: '#paths', invite: 'Take the train to a certificate' },
];

/** What this visitor has done on this page, kept in memory only. */
export default function Progress() {
  const { visits } = useTour();
  const finished = DEMOS.filter(({ id }) => visits[id]?.done).length;
  return (
    <section id="progress" aria-labelledby="tour-progress" className="bg-navy py-16 text-white lg:py-24">
      <div className={`${WRAP} grid gap-x-20 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:grid-rows-[auto_1fr]`}>
        <div>
          <h2 id="tour-progress" className="max-w-[12ch] text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-6xl">Your visit so far.</h2>
          <p role="status" className="mt-6 text-2xl font-bold tracking-tight text-[#ffb27a]">{finished} of {DEMOS.length} finished</p>
          <p className="mt-2 max-w-[44ch] text-lg leading-relaxed text-[#c3d5df]">This list shows which of the seven demos you’ve tried. Your progress stays on this page and clears when you refresh.</p>
          <DemoWalkthrough guide={tourGuides.progress} className="mt-6 rounded-xl ring-1 ring-navy/10" />
        </div>
        <ol className="border-t border-white/20 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {DEMOS.map(({ id, at, invite }) => {
            const visit = visits[id];
            return (
              <li key={id} className="border-b border-white/20">
                <a href={at} className="demo-focus on-dark group flex min-h-16 items-center gap-4 py-3.5">
                  <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full ${visit?.done ? 'demo-arrive bg-brand text-navy' : 'border-2 border-white/45'}`}>
                    {visit?.done ? <Check size={19} strokeWidth={3} /> : visit && <span className="size-3 rounded-full bg-brand" />}
                  </span>
                  <span className={`min-w-0 flex-1 text-lg font-semibold leading-snug sm:text-xl ${visit ? 'text-white' : 'text-[#c3d5df] group-hover:text-white'}`}>
                    <span className="sr-only">{visit?.done ? 'Finished: ' : visit ? 'Started: ' : 'Not tried yet: '}</span>
                    {visit ? visit.note : invite}
                  </span>
                  {!visit?.done && <ArrowRight size={20} aria-hidden="true" className="shrink-0 text-[#c3d5df] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />}
                </a>
              </li>
            );
          })}
        </ol>
        <div className="lg:self-end">
          <InPortal className="border-white/25 text-[#c3d5df]">your Progress page keeps the courses, activities, paths and certificates in your own account. Nothing from this page is copied there.</InPortal>
          <PortalLink at="tour" to="signup" className="demo-press demo-focus mt-6 inline-flex min-h-13 items-center gap-2 rounded-lg bg-brand px-6 text-base font-bold text-navy hover:bg-[#ff8d35]">
            Create a free account <ArrowRight size={18} aria-hidden="true" />
          </PortalLink>
        </div>
      </div>
    </section>
  );
}
