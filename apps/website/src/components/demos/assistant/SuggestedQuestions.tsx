import { TOPICS, type Topic } from '@/content/demos/conversations';

/** The questions this preview has answers for, listed by subject. */
export default function SuggestedQuestions({ onAsk }: { onAsk: (topic: Topic) => void }) {
  return (
    <ul data-guide="ask" className="divide-y divide-navy/12 border-y border-navy/12">
      {TOPICS.map((topic) => (
        <li key={topic.id}>
          <button type="button" onClick={() => onAsk(topic)} className="demo-press group flex min-h-13 w-full flex-wrap items-baseline gap-x-4 px-2 py-2.5 text-left hover:bg-soft">
            <span className="w-24 shrink-0 text-sm text-navy-soft">{topic.strand === 'Grammar' || topic.strand === 'Fractions' ? topic.subject : topic.strand}</span>
            <span className="min-w-0 text-[16px] font-semibold text-navy underline decoration-transparent decoration-2 underline-offset-4 group-hover:decoration-brand">{topic.question}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
