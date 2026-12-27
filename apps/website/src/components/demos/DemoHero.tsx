import { DEMOS, type DemoId } from '@/content/demos/learningActivities';
import { useDemoState } from '@/hooks/useDemoState';
import { PortalLink } from './DemoCTA';
import DemoShowcase from './DemoShowcase';

/** What each word of "Ask. Explore. Experiment." opens. */
const OPENS = {
  assistant: { demo: 'assistant' },
  playground: { demo: 'playground', playground: 'cell' },
  labs: { demo: 'labs', lab: 'momentum' },
} as const satisfies Record<DemoId, { demo: DemoId; playground?: 'cell'; lab?: 'momentum' }>;

export default function DemoHero() {
  const { state, dispatch, showStage } = useDemoState();

  const tryIt = () => {
    dispatch({ type: 'open', demo: 'labs', lab: 'momentum' });
    if (state.momentum.status === 'ready') dispatch({ type: 'patch', slice: 'momentum', value: { status: 'playing' } });
    showStage();
  };

  return (
    <div className="relative">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[calc(100%-22rem)] bg-brand" />
      <div className="relative mx-auto px-3 pb-14 pt-9 sm:w-[min(89%,1260px)] sm:px-0 sm:pt-12 lg:pt-14">
        <div className="px-1 text-navy sm:px-0">
          <h1 className="text-[clamp(2.75rem,8.6vw,7.25rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">Learning comes alive.</h1>
          <div className="mt-5 grid gap-x-10 gap-y-6 lg:mt-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <p className="flex flex-wrap gap-x-3 text-2xl font-bold tracking-tight sm:text-3xl">
                {DEMOS.map((demo) => (
                  <button
                    key={demo.id}
                    type="button"
                    onClick={() => {
                      dispatch({ type: 'open', ...OPENS[demo.id] });
                      showStage();
                    }}
                    className="demo-press demo-focus min-h-11 underline decoration-navy/35 decoration-2 underline-offset-[7px] hover:decoration-navy focus-visible:!outline-navy"
                  >
                    {demo.verb}
                    <span className="sr-only"> Open {demo.name}</span>
                  </button>
                ))}
              </p>
              <p className="mt-2.5 max-w-[60ch] text-[17px] font-medium leading-relaxed">
                Discover how Studytomy helps you understand difficult concepts, practise what you learn and explore science through interactive experiments.
              </p>
            </div>
            <div className="lg:text-right">
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <button type="button" onClick={tryIt} className="demo-press demo-focus min-h-13 rounded-lg bg-navy px-5 text-base font-semibold text-white hover:bg-[#024469] focus-visible:!outline-navy sm:px-6">
                  Try It Now — No Sign-Up Required
                </button>
                <PortalLink demo={state.demo} location="hero" className="demo-press demo-focus inline-flex min-h-13 items-center gap-2 rounded-lg border-2 border-navy px-5 text-base font-semibold text-navy hover:bg-navy hover:text-white focus-visible:!outline-navy">
                  Explore Studytomy Portal
                </PortalLink>
              </div>
              <p className="mt-3 text-sm font-medium">Free interactive previews. No account required. No credit card.</p>
            </div>
          </div>
        </div>
        <div className="mt-8 lg:mt-10"><DemoShowcase /></div>
      </div>
    </div>
  );
}
