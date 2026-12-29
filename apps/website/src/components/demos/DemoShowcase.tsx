import dynamic from 'next/dynamic';
import Image from 'next/image';
import { ChevronRight, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PREVIEW_LABEL, topicById } from '@/content/demos/conversations';
import { DEMOS, LABS, PLAYGROUND_ACTIVITIES } from '@/content/demos/learningActivities';
import { ASSISTANT_GUIDE, LAB_GUIDES, PLAYGROUND_GUIDES } from '@/content/guide/steps';
import Guide, { GuideButton } from '@/components/guide/Guide';
import { useGuides } from '@/components/guide/GuideProvider';
import { useDemoState } from '@/hooks/useDemoState';
import { trackDemo } from '@/lib/demos/demoAnalytics';
import { DEFAULT_MOMENTUM } from '@/lib/demos/momentumPhysics';
import DemoCTA from './DemoCTA';
import DemoErrorBoundary from './DemoErrorBoundary';
import DemoFullscreen, { useFullscreen } from './DemoFullscreen';
import DemoLoading from './DemoLoading';
import DemoNavigation from './DemoNavigation';
import { STAGE_ID } from './DemoProvider';
import VirtualLabDemo from './labs/VirtualLabDemo';

/* The lab is on screen first, so it comes with the page. The others load when opened. */
const AssistantDemo = dynamic(() => import('./assistant/AssistantDemo'), { loading: () => <DemoLoading label="Opening the assistant…" /> });
const PlaygroundDemo = dynamic(() => import('./playground/PlaygroundDemo'), { loading: () => <DemoLoading label="Opening the playground…" /> });

function useBreadcrumb(): string[] {
  const { state } = useDemoState();
  const demo = DEMOS.find((item) => item.id === state.demo)!.name;
  if (state.demo === 'assistant') {
    const topic = state.assistant.topic && topicById(state.assistant.topic);
    return topic ? [topic.subject, topic.strand, topic.lesson.title] : [demo];
  }
  const item = state.demo === 'labs' ? LABS.find(({ id }) => id === state.lab)! : PLAYGROUND_ACTIVITIES.find(({ id }) => id === state.playground)!;
  return [item.subject, item.strand, item.name];
}

/** Every activity in the window, in the order its guide leads through them. */
const ORDER = [
  ...LABS.map(({ id, name }) => ({ name, demo: 'labs', lab: id }) as const),
  ...PLAYGROUND_ACTIVITIES.map(({ id, name }) => ({ name, demo: 'playground', playground: id }) as const),
  { name: DEMOS[0].name, demo: 'assistant' } as const,
];
const guideId = (stop: (typeof ORDER)[number]) => `window-${stop.demo}${'lab' in stop ? `-${stop.lab}` : 'playground' in stop ? `-${stop.playground}` : ''}`;

/** The guide for whatever is open, and the one after it. */
function useWindowGuide() {
  const { state, dispatch } = useDemoState();
  const at = ORDER.findIndex((stop) => stop.demo === state.demo && (!('lab' in stop) || stop.lab === state.lab) && (!('playground' in stop) || stop.playground === state.playground));
  const { runs, setup, guide } = state.momentum;
  // Carts brought from the Playground are run first, not replaced by the guided experiment.
  const [carried, setCarried] = useState(false);
  const brought = ORDER[at].demo === 'labs' && state.lab === 'momentum' && setup !== DEFAULT_MOMENTUM && guide === null && runs.length === 0;
  const [before, setBefore] = useState(at);
  if (before !== at) {
    setBefore(at);
    setCarried(brought);
  }
  const { name, ...open } = ORDER[(at + 1) % ORDER.length];
  const steps = state.demo === 'assistant' ? ASSISTANT_GUIDE : state.demo === 'playground' ? PLAYGROUND_GUIDES[state.playground] : LAB_GUIDES[carried && state.lab === 'momentum' ? 'carried' : state.lab];
  return {
    id: `${guideId(ORDER[at])}${carried ? '-carried' : ''}`,
    steps,
    restart: (id: string) => {
      dispatch({ type: 'reset-open' });
      // The carts that were brought along are gone after that.
      setCarried(false);
      return id.replace('-carried', '');
    },
    next: { name, id: guideId(ORDER[(at + 1) % ORDER.length]), go: () => dispatch({ type: 'open', ...open }) },
  };
}

/** A working miniature of Studytomy Portal, holding the three previews. */
export default function DemoShowcase() {
  const { state } = useDemoState();
  const { following, ask } = useGuides();
  const stage = useRef<HTMLElement>(null);
  const { open, enter, close } = useFullscreen(stage);
  const crumbs = useBreadcrumb();
  const [assistantVisited, setAssistantVisited] = useState(false);
  const cta = state.finished[state.demo];
  const guide = useWindowGuide();

  // The assistant stays on the page once opened, so answers given inside a message are kept.
  if (state.demo === 'assistant' && !assistantVisited) setAssistantVisited(true);

  useEffect(() => {
    if (open) stage.current?.scrollTo({ top: 0 });
  }, [open, state.demo]);

  return (
    <section
      ref={stage}
      id={STAGE_ID}
      tabIndex={-1}
      aria-label="Studytomy Portal, interactive preview"
      data-clarity-mask="true"
      data-fullscreen={open || undefined}
      className={`demo-stage bg-white text-left outline-none ${open ? 'fixed inset-0 z-[70] overflow-y-auto' : 'overflow-hidden rounded-2xl shadow-[0_24px_60px_-24px_rgb(1_48_76/0.45)] ring-1 ring-navy/15'}`}
    >
      <div className="relative rounded-[inherit]">
      <header className="@container flex items-center justify-between gap-2 border-b border-navy/12 px-3 py-1.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Image src="/apple-touch-icon.png" alt="" width={32} height={32} className="shrink-0 max-[379px]:hidden" />
          <h2 className="whitespace-nowrap text-[15px] font-bold text-navy">Studytomy Portal</h2>
          <ol aria-label="Where you are" className="hidden min-w-0 items-center text-sm text-navy-soft lg:flex">
            {/* The subject gives way first, so the name of what is open stays readable. */}
            {crumbs.map((crumb) => (
              <li key={crumb} className={`min-w-0 items-center last:flex last:font-semibold last:text-navy ${state.demo === 'assistant' ? 'hidden @min-[76rem]:flex' : 'hidden @min-[66rem]:flex'}`}>
                <ChevronRight size={15} aria-hidden="true" className="mx-0.5 shrink-0 opacity-60" />
                <span className="truncate">{crumb}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex shrink-0 items-center">
          <span className={`mr-2 hidden rounded-md bg-cream px-2.5 py-1 text-[13px] font-medium text-navy ${state.demo === 'assistant' ? '@min-[54rem]:block' : 'md:block'}`}>
            {state.demo === 'assistant' ? PREVIEW_LABEL : 'Interactive preview'}
          </span>
          <GuideButton place="window" id={guide.id} look="bar" />
          <button
            type="button"
            onClick={() => {
              // A reset can remove the control Tomy was pointing at. Restart an
              // active walkthrough explicitly, including after carrying carts.
              const id = guide.restart(guide.id);
              if (following === guide.id) ask('window', id);
            }}
            className="demo-press inline-flex size-11 items-center justify-center rounded-lg text-navy hover:bg-navy/[0.07] sm:w-auto sm:gap-2 sm:px-3 sm:text-sm sm:font-semibold"
          >
            <RotateCcw size={17} aria-hidden="true" />
            <span className="max-sm:sr-only">{state.demo === 'assistant' ? 'Clear conversation' : 'Reset'}</span>
          </button>
          <DemoFullscreen
            open={open}
            onToggle={() => {
              if (open) return close();
              trackDemo('demo_fullscreen_opened', state.demo);
              void enter();
            }}
          />
        </div>
      </header>
      <div className={`grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[228px_minmax(0,1fr)] ${open ? 'lg:min-h-[calc(100dvh-57px)]' : 'lg:min-h-[720px]'}`}>
        <DemoNavigation />
        <div className="flex min-w-0 flex-col">
          <div className="flex-1">
            <DemoErrorBoundary fallback={<p className="p-6 text-navy">This preview stopped working. Choose another one, or reload the page.</p>} key={state.demo === 'assistant' ? 'labs' : state.demo}>
              {state.demo === 'labs' && <VirtualLabDemo />}
              {state.demo === 'playground' && <PlaygroundDemo />}
            </DemoErrorBoundary>
            {assistantVisited && (
              <div hidden={state.demo !== 'assistant'} className="h-full">
                <DemoErrorBoundary fallback={<p className="p-6 text-navy">The assistant stopped working. Choose another preview, or reload the page.</p>}>
                  <AssistantDemo />
                </DemoErrorBoundary>
              </div>
            )}
          </div>
          {cta && <DemoCTA demo={state.demo} cta={cta} />}
        </div>
      </div>
      <Guide place="window" {...guide} top={60} />
      </div>
    </section>
  );
}
