import { FRACTION_ROUNDS } from '@/content/demos/questions';
import { PLAYGROUND_ACTIVITIES } from '@/content/demos/learningActivities';
import { useDemoState } from '@/hooks/useDemoState';
import type { DemoState } from '@/lib/demos/demoState';
import { missingNumerator, scaleFraction, type Fraction } from '@/lib/demos/mathematics';
import { ActivityHeading, Button, Feedback, Formula, Slider } from '../controls';

const INFO = PLAYGROUND_ACTIVITIES.find(({ id }) => id === 'fractions')!;
const FACTORS = [1, 2, 3, 4, 5, 6];
const say = ({ numerator, denominator }: Fraction) => `${numerator} out of ${denominator}`;

/**
 * One bar. Thick lines are the original parts and thin lines are the new cuts, so
 * cutting never moves the end of the shaded length.
 */
function Bar({ base, factor, height }: { base: Fraction; factor: number; height: string }) {
  const { numerator, denominator } = base;
  return (
    <div className={`relative overflow-hidden rounded-lg border-[3px] border-navy bg-white ${height}`} aria-hidden="true">
      <div className="absolute inset-y-0 left-0 bg-brand transition-[width] duration-300 ease-out motion-reduce:transition-none" style={{ width: `${(numerator / denominator) * 100}%` }} />
      {Array.from({ length: denominator - 1 }, (_, line) => (
        <span key={`${denominator}-${line}`} className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-navy" style={{ left: `${((line + 1) / denominator) * 100}%` }} />
      ))}
      {factor > 1 &&
        Array.from({ length: denominator * factor - 1 }, (_, line) => line + 1)
          .filter((line) => line % factor !== 0)
          .map((line) => (
            <span
              key={`${denominator}-${factor}-${line}`}
              className="absolute inset-y-0 w-[2px] origin-top -translate-x-1/2 bg-navy/75 motion-safe:animate-[demo-cut_420ms_cubic-bezier(0.23,1,0.32,1)_backwards]"
              style={{ left: `${(line / (denominator * factor)) * 100}%`, animationDelay: `${Math.min(line * 18, 260)}ms` }}
            />
          ))}
    </div>
  );
}

function Explore({ fractions, change }: { fractions: DemoState['fractions']; change: (value: Partial<DemoState['fractions']>) => void }) {
  const { base, factor } = fractions;
  const scaled = scaleFraction(base, factor);
  const edge = `${(base.numerator / base.denominator) * 100}%`;
  const setBase = (next: Partial<Fraction>) => {
    const denominator = next.denominator ?? base.denominator;
    change({ base: { denominator, numerator: Math.min(next.numerator ?? base.numerator, denominator) } });
  };
  return (
    <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="min-w-0">
        <div data-tomy-avoid className="relative" role="img" aria-label={`Two bars of the same length. The top one has ${say(base)} parts shaded. The bottom one has ${say(scaled)} parts shaded. Both shaded lengths end at the same place.`}>
          <Bar base={base} factor={1} height="h-16 sm:h-20" />
          <div className="h-4" />
          <Bar base={base} factor={factor} height="h-16 sm:h-20" />
          <span aria-hidden="true" className="absolute -bottom-2 -top-2 border-l-[3px] border-dashed border-signal transition-[left] duration-300 ease-out motion-reduce:transition-none" style={{ left: edge }} />
        </div>
        <p data-tomy-avoid className="mt-4 text-[15px] text-navy">
          {factor === 1 ? 'Raise the slider to cut every part into smaller ones.' : `Each part is cut into ${factor}. There are ${factor} times as many parts, and ${factor} times as many are shaded. The shaded length has not moved.`}
        </p>
        <div className="mt-3 min-h-14 text-[1.15rem] sm:min-h-0 sm:text-[1.45rem]">
          <Formula
            parts={factor === 1
              ? [{ over: [`${base.numerator}`, `${base.denominator}`] }]
              : [{ over: [`${base.numerator}`, `${base.denominator}`] }, ' = ', { over: [`${base.numerator} × ${factor}`, `${base.denominator} × ${factor}`] }, ' = ', { over: [`${scaled.numerator}`, `${scaled.denominator}`] }]}
            label={`${say(base)}${factor === 1 ? '' : ` equals ${say(scaled)}`}`}
          />
        </div>
      </div>
      <div className="space-y-3">
        <Slider guide="cut" label="Cut each part into" value={factor} min={1} max={6} step={1} colour="#f27b1f" onChange={(value) => change({ factor: value })} />
        <Slider guide="shade" label="Shaded parts (numerator)" value={base.numerator} min={0} max={base.denominator} step={1} onChange={(numerator) => setBase({ numerator })} />
        <Slider label="Parts in the bar (denominator)" value={base.denominator} min={2} max={8} step={1} onChange={(denominator) => setBase({ denominator })} />
      </div>
      <div className="lg:col-span-2">
        <h4 className="text-[15px] font-semibold text-navy">The same amount, cut six ways</h4>
        <ul className="mt-2 grid gap-1">
          {FACTORS.map((item) => {
            const row = scaleFraction(base, item);
            return (
              <li key={item}>
                <button
                  type="button" data-guide={`row-${item}`} aria-pressed={factor === item} aria-label={`Show ${row.numerator}/${row.denominator}`} onClick={() => change({ factor: item })}
                  className="demo-press group flex min-h-9 w-full items-center gap-3 rounded-md px-1.5 hover:bg-soft aria-pressed:bg-cream"
                >
                  <span className="w-12 text-right text-[15px] font-semibold tabular-nums text-navy">{row.numerator}/{row.denominator}</span>
                  <span
                    aria-hidden="true" className="h-5 flex-1 rounded-[4px] border-2 border-navy"
                    style={{
                      // A line that falls on the right-hand end is left to the border.
                      backgroundSize: 'calc(100% + 1.5px) 100%',
                      backgroundImage: `repeating-linear-gradient(to right, transparent 0 calc(100% / ${row.denominator} - 1.5px), #01304c calc(100% / ${row.denominator} - 1.5px) calc(100% / ${row.denominator})), linear-gradient(to right, #f27b1f ${(base.numerator / base.denominator) * 100}%, #fff 0)`,
                    }}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function Challenge({ fractions, change }: { fractions: DemoState['fractions']; change: (value: Partial<DemoState['fractions']>) => void }) {
  const { dispatch } = useDemoState();
  const { round, answer, feedback } = fractions.challenge;
  const { known, parts } = FRACTION_ROUNDS[round % FRACTION_ROUNDS.length];
  const right = missingNumerator(known, parts)!;
  const factor = parts / known.denominator;
  const set = (value: number) => change({ challenge: { round, answer: value, feedback: null } });
  const check = () => {
    const correct = answer === right;
    change({ challenge: { round, answer, feedback: correct ? 'right' : 'wrong' } });
    if (correct) dispatch({ type: 'finish', demo: 'playground', cta: 'maths' });
  };
  return (
    <div className="mt-5 max-w-3xl">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <span className="text-[1.3rem]"><Formula parts={[{ over: [`${known.numerator}`, `${known.denominator}`] }, ' = ', { over: [answer ? `${answer}` : '?', `${parts}`] }]} label={`${say(known)} equals how many out of ${parts}?`} /></span>
        <p className="min-w-0 flex-1 basis-60 text-[15px] leading-relaxed text-navy">Shade the bottom bar until it holds the same amount as the top one.</p>
      </div>
      <div className="mt-4"><Bar base={known} factor={1} height="h-14 sm:h-16" /></div>
      <div className="mt-4 flex h-14 overflow-hidden rounded-lg border-[3px] border-navy sm:h-16" aria-hidden="true">
        {Array.from({ length: parts }, (_, index) => (
          <button
            key={index} type="button" tabIndex={-1} disabled={feedback === 'right'}
            onClick={() => set(index + 1 === answer ? index : index + 1)}
            className={`flex-1 border-navy/75 transition-colors duration-150 not-last:border-r-2 ${index < answer ? 'bg-brand' : 'bg-white hover:bg-cream'}`}
          />
        ))}
      </div>
      <div className="mt-4 max-w-md">
        <Slider label="Shaded parts" value={answer} min={0} max={parts} step={1} colour="#f27b1f" disabled={feedback === 'right'} onChange={set} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {feedback === 'right' ? (
          <Button look="accent" onClick={() => change({ challenge: { round: (round + 1) % FRACTION_ROUNDS.length, answer: 0, feedback: null } })}>Try another</Button>
        ) : (
          <Button look="accent" disabled={answer === 0} onClick={check}>Check</Button>
        )}
      </div>
      <div className="mt-4 min-h-14" aria-live="polite">
        {feedback === 'right' && <Feedback tone="right">Each part was cut into {factor}, so {known.numerator} parts became {right}. Both bars stop at the same place.</Feedback>}
        {feedback === 'wrong' && <Feedback tone="wrong">{answer < right ? 'The bottom bar stops too early' : 'The bottom bar goes too far'}. Compare where the orange ends. One part of the top bar covers {factor} parts below.</Feedback>}
      </div>
    </div>
  );
}

export default function FractionExplorer() {
  const { state, dispatch } = useDemoState();
  const change = (value: Partial<DemoState['fractions']>) => dispatch({ type: 'patch', slice: 'fractions', value });
  const challenge = state.fractions.mode === 'challenge';
  return (
    <div className="p-4 sm:p-6">
      <ActivityHeading title={INFO.name} goal={INFO.goal}>
        <Button data-guide="challenge" look={challenge ? 'quiet' : 'accent'} onClick={() => change({ mode: challenge ? 'explore' : 'challenge' })}>{challenge ? 'Back to exploring' : 'Try a challenge'}</Button>
      </ActivityHeading>
      {challenge ? <Challenge fractions={state.fractions} change={change} /> : <Explore fractions={state.fractions} change={change} />}
    </div>
  );
}
