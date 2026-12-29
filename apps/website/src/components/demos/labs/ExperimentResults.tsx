import { useSyncExternalStore } from 'react';
import { CART_A, CART_B, TOTAL } from '@/content/demos/experiments';
import { formatNumber } from '@/lib/demos/mathematics';
import { stateAt, type MomentumResult, type MomentumRun } from '@/lib/demos/momentumPhysics';
import type { RunClock } from '@/lib/demos/runClock';
import { Reading } from '../controls';

/** Rounds the displayed time to the nearest 1/40 second while the run is in progress. */
function useRoughTime(clock: RunClock, run: MomentumRun): number {
  return useSyncExternalStore(
    clock.subscribe,
    () => (clock.time >= run.endTime || clock.time === 0 ? clock.time : Math.round(clock.time * 40) / 40),
    () => 0,
  );
}

export function RunTimer({ run, clock }: { run: MomentumRun; clock: RunClock }) {
  const time = useRoughTime(clock, run);
  const { isolated, collided, finished } = stateAt(run, time);
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-start justify-between gap-2">
      <p className="rounded-lg bg-navy px-3 py-1.5 text-lg font-bold tabular-nums leading-tight text-white max-sm:px-2 max-sm:py-1 max-sm:text-sm">
        <span className="sr-only">Time </span>{time.toFixed(2)} s
      </p>
      {isolated && time > 0 && !(finished && !collided) && (
        <p className="rounded-lg bg-white px-3 py-1.5 text-[13px] font-semibold leading-snug text-navy">Total momentum conserved</p>
      )}
      {!isolated && (
        <p className="max-w-60 rounded-lg bg-white px-3 py-1.5 text-[13px] font-medium leading-snug text-navy">
          End stop reached. An outside force acts now.
        </p>
      )}
    </div>
  );
}

/** Live numbers for both carts and the whole system. */
export function Telemetry({ run, clock }: { run: MomentumRun; clock: RunClock }) {
  const state = stateAt(run, useRoughTime(clock, run));
  return (
    <dl className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-4 lg:grid-cols-2">
      <Reading label="Cart A" colour={CART_A} value={`${formatNumber(state.velocityA)} m/s`} note={`${formatNumber(state.momentumA)} kg m/s`} />
      <Reading label="Cart B" colour={CART_B} value={`${formatNumber(state.velocityB)} m/s`} note={`${formatNumber(state.momentumB)} kg m/s`} />
      <Reading label="Total momentum" colour={TOTAL} value={`${formatNumber(state.totalMomentum)} kg m/s`} />
      <Reading label="Kinetic energy" value={`${formatNumber(state.totalKinetic)} J`} />
    </dl>
  );
}

const WIDTH = 460;
const HEIGHT = 190;
const LEFT = 46;
const BASE = 160;
const TOP = 14;

/** Momentum against time. Each line is flat except where the carts push on each other. */
export function MomentumGraph({ run, clock }: { run: MomentumRun; clock: RunClock }) {
  const time = useRoughTime(clock, run);
  const { setup, after, collisionTime, endTime } = run;
  const lines = [
    { name: 'A', colour: CART_A, before: setup.massA * setup.velocityA, after: setup.massA * after.velocityA },
    { name: 'B', colour: CART_B, before: setup.massB * setup.velocityB, after: setup.massB * after.velocityB },
  ];
  const all = [...lines, { name: 'Total', colour: TOTAL, before: lines[0].before + lines[1].before, after: lines[0].after + lines[1].after }];
  const peak = Math.max(1, ...all.flatMap((line) => [Math.abs(line.before), Math.abs(line.after)])) * 1.12;
  const x = (seconds: number) => LEFT + (endTime ? seconds / endTime : 0) * (WIDTH - LEFT - 50);
  const y = (value: number) => (TOP + BASE) / 2 - (value / peak) * ((BASE - TOP) / 2);
  const meet = collisionTime ?? Infinity;
  // Spread the labels when two or three lines share the same momentum.
  const labels = all.map((line) => ({ ...line, top: y(time >= meet ? line.after : line.before) }))
    .sort((a, b) => a.top - b.top);
  for (let i = 1; i < labels.length; i++) labels[i].top = Math.max(labels[i].top, labels[i - 1].top + 15);
  const shift = Math.max(0, labels[labels.length - 1].top - BASE);
  const path = (line: (typeof all)[number]) =>
    time < meet ? `M${x(0)} ${y(line.before)}H${x(time)}` : `M${x(0)} ${y(line.before)}H${x(meet)}V${y(line.after)}H${x(time)}`;
  return (
    <figure className="max-w-[600px]">
      <figcaption className="mb-1 text-sm font-semibold text-navy">Momentum (kg m/s) over time (s)</figcaption>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label={`Total momentum is ${formatNumber(all[2].before)} kilogram metres per second before and after. Cart A goes from ${formatNumber(all[0].before)} to ${formatNumber(all[0].after)}, and Cart B from ${formatNumber(all[1].before)} to ${formatNumber(all[1].after)}.`}>
        {[peak / 1.12, 0, -peak / 1.12].map((value) => (
          <g key={value}>
            <path d={`M${LEFT} ${y(value)}H${WIDTH - 50}`} stroke={value === 0 ? '#8ba0ac' : '#dbe3e8'} />
            <text x={LEFT - 7} y={y(value) + 4} textAnchor="end" fontSize="13.5" fill="#47616f">{formatNumber(value, 1)}</text>
          </g>
        ))}
        <text x={LEFT} y={HEIGHT - 6} fontSize="13.5" fill="#47616f">0 s</text>
        <text x={WIDTH - 50} y={HEIGHT - 6} textAnchor="end" fontSize="13.5" fill="#47616f">{formatNumber(endTime)} s</text>
        {collisionTime !== null && (
          <g>
            <path d={`M${x(collisionTime)} ${TOP}V${BASE}`} stroke="#8ba0ac" strokeDasharray="4 4" />
            <text x={x(collisionTime)} y={HEIGHT - 6} textAnchor="middle" fontSize="13.5" fill="#47616f">collision</text>
          </g>
        )}
        {all.map((line) => <path key={line.name} d={path(line)} fill="none" stroke={line.colour} strokeWidth={line.name === 'Total' ? 3.5 : 2.5} strokeDasharray={line.name === 'Total' ? '9 4' : undefined} />)}
        {labels.map((line) => (
          <text key={line.name} x={WIDTH - 44} y={line.top - shift + 4} fontSize="13" fontWeight="700" fill={line.name === 'A' ? '#a84a00' : line.colour}>{line.name}</text>
        ))}
      </svg>
    </figure>
  );
}

const KIND = {
  elastic: 'Elastic',
  'partly-inelastic': 'Partly inelastic',
  'perfectly-inelastic': 'Stuck together',
  'no-collision': 'No collision',
} as const;

/** Finished runs side by side, newest first. */
export function RunComparison({ runs }: { runs: MomentumResult[] }) {
  return (
    <div className="demo-scroll overflow-x-auto" tabIndex={0} role="region" aria-label="Compare your runs">
      <table className="w-full min-w-[560px] text-left text-sm tabular-nums text-navy">
        <caption className="mb-2 text-left text-sm font-semibold">Compare your runs (Cart A then Cart B)</caption>
        <thead className="text-[13px] text-navy-soft">
          <tr className="border-b border-navy/20 [&>th]:py-1.5 [&>th]:pr-3 [&>th]:font-medium">
            <th scope="col">Run</th>
            <th scope="col">Masses</th>
            <th scope="col">Initial velocities</th>
            <th scope="col">Final velocities</th>
            <th scope="col">Total momentum</th>
            <th scope="col">Kinetic energy lost</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((run, index) => (
            <tr key={runs.length - index} className="border-b border-navy/10 [&>td]:py-2 [&>td]:pr-3">
              <td className="font-semibold">{index === 0 ? 'Latest' : `${index} before`}<span className="block text-[13px] font-normal text-navy-soft">{KIND[run.kind]}</span></td>
              <td>{formatNumber(run.setup.massA)} and {formatNumber(run.setup.massB)} kg</td>
              <td>{formatNumber(run.before.velocityA)} and {formatNumber(run.before.velocityB)} m/s</td>
              <td>{formatNumber(run.after.velocityA)} and {formatNumber(run.after.velocityB)} m/s</td>
              <td>{formatNumber(run.before.momentum)} → {formatNumber(run.after.momentum)} kg m/s</td>
              <td>{formatNumber(run.kineticLost, 4)} J</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
