import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { TOPICS } from '@/content/demos/conversations';
import { DEMOS, LABS, PLAYGROUND_ACTIVITIES, type DemoId } from '@/content/demos/learningActivities';
import { useDemoState } from '@/hooks/useDemoState';
import { PortalLink } from './DemoCTA';

const LOOK: Record<DemoId, { band: string; heading: string; body: string; line: string; hover: string }> = {
  assistant: { band: 'bg-white', heading: 'text-navy', body: 'text-navy-soft', line: 'border-navy/15', hover: 'hover:bg-cream' },
  playground: { band: 'bg-cream', heading: 'text-navy', body: 'text-navy-soft', line: 'border-navy/15', hover: 'hover:bg-white' },
  labs: { band: 'bg-navy', heading: 'text-white', body: 'text-[#c3d5df]', line: 'border-white/20', hover: 'hover:bg-white/10' },
};

interface EntryProps { look: (typeof LOOK)[DemoId]; title: string; note?: string; strand: string; onOpen: () => void }

function Entry({ look, title, note, strand, onOpen }: EntryProps) {
  return (
    <li className={`border-t last:border-b ${look.line}`}>
      <button type="button" onClick={onOpen} className={`demo-focus group flex min-h-16 w-full items-center gap-4 px-2 py-3.5 text-left transition-colors sm:px-4 ${look.hover}`}>
        <span className="min-w-0 flex-1">
          <span className={`block text-lg font-semibold leading-snug sm:text-xl ${look.heading}`}>{title}</span>
          {note && <span className={`mt-0.5 block text-[15px] leading-snug ${look.body}`}>{note}</span>}
        </span>
        <span className={`shrink-0 text-sm font-medium max-sm:hidden ${look.body}`}>{strand}</span>
        <ArrowRight aria-hidden="true" size={20} className={`shrink-0 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none ${look.heading}`} />
      </button>
    </li>
  );
}

function Chapter({ id, children, foot }: { id: DemoId; children: ReactNode; foot?: ReactNode }) {
  const demo = DEMOS.find((item) => item.id === id)!;
  const look = LOOK[id];
  return (
    <section aria-labelledby={`chapter-${id}`} className={look.band}>
      <div className="mx-auto grid w-[min(89%,1260px)] gap-x-16 gap-y-8 py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-24">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id={`chapter-${id}`} className={`max-w-[14ch] text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-6xl ${look.heading}`}>{demo.headline}</h2>
          <p className={`mt-5 max-w-[46ch] text-[17px] leading-relaxed ${look.body}`}>{demo.copy}</p>
          {foot}
        </div>
        <ul>{children}</ul>
      </div>
    </section>
  );
}

/** Everything a visitor can try, one line each. Choosing a line opens it in the window above. */
export default function DemoChapters() {
  const { dispatch, showStage } = useDemoState();
  return (
    <>
      <Chapter id="assistant" foot={<p className={`mt-4 max-w-[46ch] text-sm ${LOOK.assistant.body}`}>This preview uses sample responses written for this page. It is not a live AI.</p>}>
        {TOPICS.map((topic) => (
          <Entry
            key={topic.id} look={LOOK.assistant} title={topic.question} strand={`${topic.subject} · ${topic.strand}`}
            onOpen={() => {
              dispatch({ type: 'open', demo: 'assistant' });
              dispatch({ type: 'ask', text: topic.question, reply: { kind: 'answer', topic: topic.id, action: 'explain' } });
              showStage();
            }}
          />
        ))}
      </Chapter>
      <Chapter id="playground">
        {PLAYGROUND_ACTIVITIES.map((activity) => (
          <Entry
            key={activity.id} look={LOOK.playground} title={activity.name} note={activity.goal} strand={`${activity.subject} · ${activity.strand}`}
            onOpen={() => {
              dispatch({ type: 'open', demo: 'playground', playground: activity.id });
              showStage();
            }}
          />
        ))}
      </Chapter>
      <Chapter
        id="labs"
        foot={
          <PortalLink demo="labs" location="chapters" className="demo-press demo-focus mt-8 inline-flex min-h-13 items-center gap-2 rounded-lg bg-brand px-6 text-base font-semibold text-navy hover:bg-white">
            Explore Studytomy Portal
          </PortalLink>
        }
      >
        {LABS.map((lab) => (
          <Entry
            key={lab.id} look={LOOK.labs} title={lab.name} note={lab.goal} strand={`${lab.subject} · ${lab.strand}`}
            onOpen={() => {
              dispatch({ type: 'open', demo: 'labs', lab: lab.id });
              showStage();
            }}
          />
        ))}
      </Chapter>
    </>
  );
}
