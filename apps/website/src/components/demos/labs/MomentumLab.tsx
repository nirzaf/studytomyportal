import { Lightbulb } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CART_A, CART_B, GUIDED_ROUNDS, OUTCOMES } from '@/content/demos/experiments';
import { LABS } from '@/content/demos/learningActivities';
import { useDemoState } from '@/hooks/useDemoState';
import { useOnScreen } from '@/hooks/useOnScreen';
import { useReducedMotion } from '@/hooks/useRenderQuality';
import type { CameraView, MomentumLabState } from '@/lib/demos/demoState';
import { formatNumber } from '@/lib/demos/mathematics';
import {
  DEFAULT_MOMENTUM, MOMENTUM_LIMITS, STEP_SECONDS, describeOutcome, planRun, resultOf, velocitiesAfter,
  type MomentumResult, type MomentumRun, type MomentumSetup,
} from '@/lib/demos/momentumPhysics';
import { ActivityHeading, Button, Choice, Feedback, Slider, Toggle } from '../controls';
import SceneView from '../three/SceneView';
import ExperimentControls from './ExperimentControls';
import { MomentumGraph, RunComparison, RunTimer, Telemetry } from './ExperimentResults';
import MomentumDiagram from './MomentumDiagram';

const INFO = LABS.find(({ id }) => id === 'momentum')!;
const CAMERAS = [
  { value: 'bench', label: 'Bench' },
  { value: 'side', label: 'Side' },
  { value: 'above', label: 'Above' },
] as const satisfies readonly { value: CameraView; label: string }[];

const PRESETS: { name: string; setup: MomentumSetup }[] = [
  { name: 'Equal carts', setup: { massA: 2, massB: 2, velocityA: 5, velocityB: -3, restitution: 1 } },
  { name: 'Stick together', setup: { massA: 2, massB: 3, velocityA: 5, velocityB: 0, restitution: 0 } },
  { name: 'Light hits heavy', setup: { massA: 1, massB: 10, velocityA: 6, velocityB: 0, restitution: 1 } },
];

/** Drives the clock while a run is playing. This is the only loop: the pictures follow it. */
function usePlayback(run: MomentumRun, usable: boolean, visible: boolean, onEnd: () => void) {
  const { state, clock } = useDemoState();
  const { status, playback } = state.momentum;

  useEffect(() => {
    if (status === 'ready') clock.set(0);
  }, [status, clock]);

  useEffect(() => {
    if (status !== 'playing' || !usable || !visible) return;
    let last: number | null = null;
    let frame = requestAnimationFrame(function tick(now) {
      const ended = clock.advance(last === null ? 0 : (now - last) / 1000, playback, run.endTime);
      last = now;
      if (ended) onEnd();
      else frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [status, playback, usable, visible, run, clock, onEnd]);
}

function resultLine({ kind, before, kineticLost, after }: MomentumResult): string {
  const total = `${formatNumber(before.momentum)} kg m/s`;
  if (kind === 'no-collision') return 'The carts did not meet before an end stop. Try Cart A at +5 m/s and Cart B at −3 m/s.';
  if (kind === 'elastic') return `The carts bounced apart. Total momentum was ${total} before and after, and no kinetic energy was lost.`;
  if (kind === 'perfectly-inelastic') {
    const motion = after.velocityA === 0
      ? 'The carts stuck together and came to rest.'
      : `The carts stuck and moved together at ${formatNumber(after.velocityA, 4)} m/s.`;
    return `${motion} Total momentum stayed at ${total}, but ${formatNumber(kineticLost, 4)} J of kinetic energy was transferred to other forms.`;
  }
  return `Total momentum stayed at ${total}. ${formatNumber(kineticLost, 4)} J of kinetic energy was transferred to other forms.`;
}

function CartSliders({ name, colour, mass, velocity, onMass, onVelocity }: {
  name: string; colour: string; mass: number; velocity: number; onMass: (value: number) => void; onVelocity: (value: number) => void;
}) {
  return (
    <div role="group" aria-label={name} className="min-w-0 border-l-4 pl-3.5" style={{ borderColor: colour }}>
      <h4 className="mb-1 text-[15px] font-bold text-navy">{name}</h4>
      <div className="space-y-1">
        <Slider label="Mass" unit="kg" colour={colour} value={mass} {...MOMENTUM_LIMITS.mass} onChange={onMass} />
        <Slider
          label="Velocity" unit="m/s" colour={colour} value={velocity} {...MOMENTUM_LIMITS.velocity} onChange={onVelocity}
          valueText={`${formatNumber(Math.abs(velocity))} metres per second ${velocity === 0 ? '' : velocity > 0 ? 'to the right' : 'to the left'}`}
        />
      </div>
    </div>
  );
}

function GuidedPanel({ momentum, change, start }: { momentum: MomentumLabState; change: (value: Partial<MomentumLabState>) => void; start: () => void }) {
  const { guide, status } = momentum;
  if (!guide) return null;
  const round = GUIDED_ROUNDS[guide.round];
  const outcome = describeOutcome(round.setup);
  const after = velocitiesAfter(round.setup);
  const done = status === 'finished';
  const next = GUIDED_ROUNDS[guide.round + 1];
  return (
    <section aria-label="Predict and test" className="space-y-3.5">
      <p className="text-[15px] font-semibold leading-snug text-navy">{round.question}</p>
      <fieldset data-guide="outcomes" disabled={status !== 'ready'} className="space-y-2">
        <legend className="sr-only">Your prediction</legend>
        {round.choices.map((choice) => (
          <label
            key={choice}
            className="demo-press flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-navy/25 px-3.5 py-2 text-sm font-medium leading-snug text-navy hover:border-navy/60 has-checked:border-navy has-checked:bg-soft has-checked:font-semibold has-disabled:cursor-default has-focus-visible:outline-3 has-focus-visible:outline-brand"
          >
            <input
              type="radio" name="prediction" className="size-4.5 shrink-0 accent-navy" checked={guide.prediction === choice}
              onChange={() => change({ guide: { ...guide, prediction: choice } })}
            />
            {OUTCOMES[choice]}
          </label>
        ))}
      </fieldset>
      {!done && (
        <Button data-guide="test" look="accent" className="w-full" disabled={!guide.prediction || status !== 'ready'} onClick={start}>
          {status === 'ready' ? 'Test my prediction' : 'Running the experiment'}
        </Button>
      )}
      {done && (
        <>
          <Feedback tone={guide.prediction === outcome ? 'right' : 'wrong'}>
            {guide.prediction !== outcome && <>{OUTCOMES[outcome]}. You predicted something else, which is why it is worth testing. </>}
            Cart A ends at {formatNumber(after.velocityA)} m/s and Cart B at {formatNumber(after.velocityB)} m/s. {round.explanation}
          </Feedback>
          <div data-guide="result" className="flex flex-wrap gap-2">
            {next && (
              <Button look="accent" onClick={() => change({ guide: { round: guide.round + 1, prediction: null }, setup: next.setup, status: 'ready' })}>
                Swap the masses
              </Button>
            )}
            <Button data-guide="own-values" onClick={() => change({ guide: null })}>Change the values myself</Button>
          </div>
        </>
      )}
    </section>
  );
}

/** A still of the 3D bench at rest, so the page shows the lab without loading an engine. */
const POSTER = (
  <picture>
    <source media="(max-width: 639px)" srcSet="/demos/momentum-small.webp" width={780} height={585} />
    <img src="/demos/momentum.webp" alt="" width={1600} height={900} className="size-full object-cover" fetchPriority="high" />
  </picture>
);

export default function MomentumLab() {
  const { state, dispatch, clock } = useDemoState();
  const { momentum } = state;
  const { setup, status, guide } = momentum;
  const run = useMemo(() => planRun(setup), [setup]);
  const [usable, setUsable] = useState(true);
  const area = useRef<HTMLDivElement>(null);
  const visible = useOnScreen(area, '0px');
  const reducedMotion = useReducedMotion();
  // The still shows the first carts at rest, so it is only right until something changes.
  const posterIsTrue = setup === DEFAULT_MOMENTUM && status !== 'paused' && momentum.runs.length === 0;
  const canStart = run.endTime > 0 && (!guide || guide.prediction !== null);

  const change = useCallback((value: Partial<MomentumLabState>) => dispatch({ type: 'patch', slice: 'momentum', value }), [dispatch]);
  const adjust = (value: Partial<MomentumSetup>) => change({ setup: { ...setup, ...value }, status: 'ready' });

  const end = useCallback(() => {
    dispatch({ type: 'run-finished', result: resultOf(run) });
    dispatch({ type: 'finish', demo: 'labs', cta: 'lab' });
  }, [dispatch, run]);
  usePlayback(run, usable, visible, end);

  const start = () => {
    if (status === 'finished') clock.set(0);
    dispatch({ type: 'activate' });
    change({ status: 'playing' });
  };
  const step = () => {
    dispatch({ type: 'activate' });
    if (status === 'ready') change({ status: 'paused' });
    if (clock.advance(STEP_SECONDS, 1, run.endTime)) end();
  };

  return (
    <div className="p-4 sm:p-6">
      <ActivityHeading title="Momentum lab" goal={INFO.goal}>
        {!guide && (
          <Button data-guide="predict" onClick={() => change({ guide: { round: 0, prediction: null }, setup: GUIDED_ROUNDS[0].setup, status: 'ready' })}>
            <Lightbulb size={17} aria-hidden="true" />
            Predict, then test
          </Button>
        )}
      </ActivityHeading>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-5 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div ref={area} className="min-w-0">
          <SceneView
            scene="momentum"
            className="aspect-[4/3] sm:aspect-video"
            label={`Two carts on a track. Cart A is ${formatNumber(setup.massA)} kilograms and Cart B is ${formatNumber(setup.massB)} kilograms.`}
            flat={<MomentumDiagram run={run} clock={clock} vectors={momentum.vectors} />}
            poster={posterIsTrue ? POSTER : undefined}
            onUsable={setUsable}
            tools={
              <Choice
                label="Camera" hideLabel options={CAMERAS} value={momentum.camera} className="[&_label]:min-h-9"
                onChange={(camera) => {
                  dispatch({ type: 'activate' });
                  change({ camera });
                }}
              />
            }
          >
            <RunTimer run={run} clock={clock} />
          </SceneView>
          <div className="mt-2">
            <ExperimentControls
              status={status} playback={momentum.playback} canStart={canStart}
              onStart={start} onPause={() => change({ status: 'paused' })} onStep={step}
              onReset={() => change({ status: 'ready' })} onPlayback={(playback) => change({ playback })}
            />
            {run.endTime === 0 && <p role="status" className="mt-2 text-sm text-navy">Both carts are still. Give at least one of them a velocity to run the experiment.</p>}
            {reducedMotion && status === 'ready' && run.endTime > 0 && (
              <p className="mt-2 text-sm text-navy-soft">Your device asks for less motion. Use Step to move through the run a little at a time.</p>
            )}
          </div>
        </div>
        <div className="min-w-0 space-y-5">
          {guide ? (
            <GuidedPanel momentum={momentum} change={change} start={start} />
          ) : (
            <>
              <CartSliders name="Cart A" colour={CART_A} mass={setup.massA} velocity={setup.velocityA} onMass={(massA) => adjust({ massA })} onVelocity={(velocityA) => adjust({ velocityA })} />
              <CartSliders name="Cart B" colour={CART_B} mass={setup.massB} velocity={setup.velocityB} onMass={(massB) => adjust({ massB })} onVelocity={(velocityB) => adjust({ velocityB })} />
              <div>
                <Slider guide="bounce" label="Bounciness (restitution)" value={setup.restitution} {...MOMENTUM_LIMITS.restitution} onChange={(restitution) => adjust({ restitution })} />
                <p className="flex justify-between text-[13px] text-navy-soft"><span>0, they stick</span><span>1, perfectly elastic</span></p>
              </div>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((preset) => (
                  <Button key={preset.name} className="!min-h-10 !px-3 text-[13px]" onClick={() => adjust(preset.setup)}>{preset.name}</Button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      {status === 'finished' && momentum.runs[0] && !guide && (
        <div data-guide="result" className="mt-5"><Feedback tone="plain">{resultLine(momentum.runs[0])}</Feedback></div>
      )}
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-5 border-t border-navy/12 pt-5 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        <div>
          <Telemetry run={run} clock={clock} />
          <div className="mt-3 flex flex-wrap gap-x-6">
            <Toggle label="Show velocity vectors" checked={momentum.vectors} onChange={(vectors) => change({ vectors })} />
            <Toggle label="Show graphs" checked={momentum.graphs} onChange={(graphs) => change({ graphs })} />
          </div>
        </div>
        {momentum.graphs && <MomentumGraph run={run} clock={clock} />}
      </div>
      {momentum.runs.length > 0 && <div className="mt-6"><RunComparison runs={momentum.runs} /></div>}
    </div>
  );
}
