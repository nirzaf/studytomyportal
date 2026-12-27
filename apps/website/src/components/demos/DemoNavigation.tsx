import { Atom, FlaskConical, MessageCircleQuestion } from 'lucide-react';
import { TOPICS } from '@/content/demos/conversations';
import { DEMOS, LABS, PLAYGROUND_ACTIVITIES, type DemoId } from '@/content/demos/learningActivities';
import { useDemoState } from '@/hooks/useDemoState';
import { sampleAnswers } from '@/lib/demos/assistantEngine';

const ICONS = { assistant: MessageCircleQuestion, playground: Atom, labs: FlaskConical } satisfies Record<DemoId, unknown>;
const LIST_NAMES: Record<DemoId, string> = { assistant: 'Sample lessons', playground: 'Activities', labs: 'Experiments' };

interface Entry {
  key: string;
  name: string;
  subject: string;
  open: boolean;
  go: () => void;
}

/** The Portal's side menu: the three previews, then what is inside the open one. */
export default function DemoNavigation() {
  const { state, dispatch } = useDemoState();

  const entries: Entry[] =
    state.demo === 'assistant'
      ? TOPICS.map((topic) => ({
          key: topic.id, name: topic.lesson.title, subject: topic.subject === topic.strand ? topic.subject : `${topic.subject} · ${topic.strand}`,
          open: state.assistant.topic === topic.id,
          go: () => dispatch({ type: 'ask', text: topic.question, reply: sampleAnswers.reply(topic.question, null) }),
        }))
      : state.demo === 'playground'
        ? PLAYGROUND_ACTIVITIES.map((item) => ({
            key: item.id, name: item.name, subject: `${item.subject} · ${item.strand}`, open: state.playground === item.id,
            go: () => dispatch({ type: 'open', demo: 'playground', playground: item.id }),
          }))
        : LABS.map((item) => ({
            key: item.id, name: item.name, subject: `${item.subject} · ${item.strand}`, open: state.lab === item.id,
            go: () => dispatch({ type: 'open', demo: 'labs', lab: item.id }),
          }));

  return (
    <nav aria-label="Interactive previews" className="min-w-0 bg-navy text-white lg:py-4">
      <ul className="grid grid-cols-3 gap-1 p-1.5 lg:grid-cols-1 lg:px-3 lg:py-0">
        {DEMOS.map((demo) => {
          const Icon = ICONS[demo.id];
          return (
            <li key={demo.id}>
              <button
                type="button"
                aria-current={state.demo === demo.id ? 'page' : undefined}
                onClick={() => dispatch({ type: 'open', demo: demo.id })}
                className="demo-press on-dark flex min-h-13 w-full flex-col items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[13px] font-semibold leading-tight text-white hover:bg-white/10 aria-[current]:bg-brand aria-[current]:text-navy sm:flex-row sm:gap-2.5 sm:text-[15px] lg:min-h-12 lg:justify-start lg:px-3.5"
              >
                <Icon size={19} aria-hidden="true" className="shrink-0" />
                {demo.name}
              </button>
            </li>
          );
        })}
      </ul>
      <div className={`border-t border-white/15 lg:mx-3 lg:mt-4 lg:pt-3 ${state.demo === 'assistant' ? 'max-lg:hidden' : ''}`}>
        <h3 className="px-3.5 pb-1 text-[13px] font-medium text-white/75 max-lg:sr-only">{LIST_NAMES[state.demo]}</h3>
        <ul className="demo-hide-scrollbar flex gap-1 overflow-x-auto p-1.5 lg:flex-col lg:overflow-visible lg:p-0">
          {entries.map((entry) => (
            <li key={entry.key} className="shrink-0">
              <button
                type="button"
                aria-current={entry.open ? 'true' : undefined}
                onClick={entry.go}
                className="demo-press on-dark flex min-h-11 w-full flex-col justify-center rounded-lg px-3.5 py-1.5 text-left text-sm font-medium leading-snug text-white hover:bg-white/10 aria-[current]:bg-white aria-[current]:text-navy"
              >
                {entry.name}
                <span className={`text-[12.5px] font-normal max-lg:hidden ${entry.open ? 'text-navy-soft' : 'text-white/75'}`}>{entry.subject}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
