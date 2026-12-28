import { useEffect } from 'react';
import { GRAPH_CHALLENGES } from '@/content/demos/questions';
import { PLAYGROUND_ACTIVITIES } from '@/content/demos/learningActivities';
import { useDemoState } from '@/hooks/useDemoState';
import type { DemoState } from '@/lib/demos/demoState';
import { analyseCurve, formatCurve, formatNumber, sampleCurve } from '@/lib/demos/mathematics';
import { ActivityHeading, Button, Feedback, Slider } from '../controls';

const INFO = PLAYGROUND_ACTIVITIES.find(({ id }) => id === 'graph')!;
const VIEW = { minX: -7, maxX: 7, minY: -10, maxY: 10 };
const WIDTH = 700;
const HEIGHT = 560;
const px = (x: number) => ((x - VIEW.minX) / (VIEW.maxX - VIEW.minX)) * WIDTH;
const py = (y: number) => ((VIEW.maxY - y) / (VIEW.maxY - VIEW.minY)) * HEIGHT;
const inView = (x: number, y: number) => x >= VIEW.minX && x <= VIEW.maxX && y >= VIEW.minY && y <= VIEW.maxY;
const point = (x: number, y: number) => `(${formatNumber(x)}, ${formatNumber(y)})`;

const GRID_LINES = [
  ...Array.from({ length: 15 }, (_, index) => `M${px(index - 7)} 0V${HEIGHT}`),
  ...Array.from({ length: 11 }, (_, index) => `M0 ${py(index * 2 - 10)}H${WIDTH}`),
].join('');

function Mark({ x, y, colour, label, below, left }: { x: number; y: number; colour: string; label?: string; below?: boolean; left?: boolean }) {
  if (!inView(x, y)) return null;
  const leftwards = left || px(x) > WIDTH - 190;
  return (
    <g>
      <circle cx={px(x)} cy={py(y)} r="8.5" fill={colour} stroke="#fff" strokeWidth="3" />
      {label && (
        <text x={px(x) + (leftwards ? (left ? -46 : -14) : 14)} y={py(y) + (below ? 30 : -14)} textAnchor={leftwards ? 'end' : 'start'} fontSize="21" fontWeight="700" fill="#01304c" stroke="#fff" strokeWidth="6" paintOrder="stroke" strokeLinejoin="round">{label}</text>
      )}
    </g>
  );
}

export default function GraphExplorer() {
  const { state, dispatch } = useDemoState();
  const { a, b, c, challenge } = state.graph;
  const curve = { a, b, c };
  const change = (value: Partial<DemoState['graph']>) => dispatch({ type: 'patch', slice: 'graph', value });
  const facts = analyseCurve(curve);
  const equation = formatCurve(curve);
  const task = challenge === null ? null : GRAPH_CHALLENGES[challenge];
  const missing = task?.missing(curve) ?? [];
  const done = task !== null && missing.length === 0;

  useEffect(() => {
    if (done) dispatch({ type: 'finish', demo: 'playground', cta: 'maths' });
  }, [done, dispatch]);

  const line = sampleCurve(curve, VIEW, 280).map(({ x, y }, index) => `${index ? 'L' : 'M'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join('');
  const crossings = facts.liesOnXAxis ? 'Everywhere, because the line lies on the axis' : facts.xIntercepts.length ? facts.xIntercepts.map((x) => point(x, 0)).join(' and ') : 'None';
  const shape = {
    quadratic: `Opens ${facts.opens === 'up' ? 'upwards, because a is positive' : 'downwards, because a is negative'}`,
    linear: `A straight line with gradient ${formatNumber(b)}, because a is 0`,
    constant: 'A flat line, because a and b are both 0',
  }[facts.kind];

  return (
    <div className="p-4 sm:p-6">
      <ActivityHeading title={INFO.name} goal={INFO.goal}>
        <Button data-guide="challenge" look={task ? 'quiet' : 'accent'} onClick={() => change({ challenge: task ? null : 0 })}>{task ? 'Back to exploring' : 'Try a challenge'}</Button>
      </ActivityHeading>
      {task && <p className="mt-4 rounded-xl bg-navy px-4 py-3.5 text-lg font-semibold leading-snug text-white sm:px-5" aria-live="polite">{task.question}</p>}
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-7 gap-y-5 lg:grid-cols-[minmax(0,1fr)_272px]">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full rounded-xl bg-soft" role="img" aria-label={`Graph of ${equation}. ${shape}.`}>
          <path d={GRID_LINES} stroke="#d5dee4" strokeWidth="1.5" />
          <path d={`M0 ${py(0)}H${WIDTH}M${px(0)} 0V${HEIGHT}`} stroke="#01304c" strokeWidth="2.5" />
          <g fontSize="17" fill="#47616f" fontWeight="500">
            {[-6, -4, -2, 2, 4, 6].map((x) => <text key={x} x={px(x)} y={py(0) + 22} textAnchor="middle">{formatNumber(x)}</text>)}
            {[-8, -4, 4, 8].map((y) => <text key={y} x={px(0) - 9} y={py(y) + 6} textAnchor="end">{formatNumber(y)}</text>)}
            <text x={WIDTH - 12} y={py(0) - 11} textAnchor="end" fontWeight="700">x</text>
            <text x={px(0) + 13} y={20} fontWeight="700">y</text>
          </g>
          {facts.vertex && Math.abs(facts.vertex.x) <= 7 && <path d={`M${px(facts.vertex.x)} 0V${HEIGHT}`} stroke="#d52927" strokeWidth="2.5" strokeDasharray="9 7" />}
          <path d={line} fill="none" stroke="#f27b1f" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
          {facts.xIntercepts.map((x) => <Mark key={x} x={x} y={0} colour="#01304c" />)}
          <Mark x={0} y={c} colour="#01304c" label={point(0, c)} below={c < 0} left={facts.vertex !== null && facts.vertex.x >= 0} />
          {facts.vertex && facts.vertex.x !== 0 && <Mark x={facts.vertex.x} y={facts.vertex.y} colour="#d52927" label={`turning point ${point(facts.vertex.x, facts.vertex.y)}`} below={facts.opens === 'up'} />}
          {facts.vertex && facts.vertex.x === 0 && <Mark x={0} y={facts.vertex.y} colour="#d52927" />}
        </svg>
        <div>
          <p className="text-2xl font-bold tracking-tight text-navy" aria-live="polite">{equation}</p>
          <div className="mt-3 space-y-1">
            <Slider guide="a" label="a, the coefficient of x²" value={a} min={-3} max={3} step={0.25} colour="#f27b1f" onChange={(value) => change({ a: value })} />
            <Slider guide="b" label="b, the gradient at x = 0" value={b} min={-6} max={6} step={0.5} onChange={(value) => change({ b: value })} />
            <Slider guide="c" label="c, the height at x = 0" value={c} min={-8} max={8} step={0.5} onChange={(value) => change({ c: value })} />
          </div>
          <dl className="mt-4 divide-y divide-navy/12 border-y border-navy/12 text-[15px] [&>div]:py-2 [&_dd]:font-semibold [&_dd]:text-navy [&_dt]:text-[13px] [&_dt]:text-navy-soft">
            <div><dt>Shape</dt><dd>{shape}</dd></div>
            <div><dt>Turning point</dt><dd>{facts.vertex ? point(facts.vertex.x, facts.vertex.y) : 'None, a straight line has no turning point'}</dd></div>
            <div><dt>Vertical line of symmetry</dt><dd>{facts.vertex ? `x = ${formatNumber(facts.vertex.x)}` : b === 0 ? 'Any vertical line' : 'None'}</dd></div>
            <div><dt>x-intercepts</dt><dd>{crossings}</dd></div>
            <div><dt>y-intercept</dt><dd>{point(0, c)}</dd></div>
          </dl>
        </div>
        {task && (
          <div className="flex flex-wrap items-start gap-3 lg:col-span-2">
            <div className="min-w-0 flex-1 basis-72">{done ? <Feedback tone="right">{task.success}</Feedback> : <Feedback tone="hint">{missing.join(' ')}</Feedback>}</div>
            {done && <Button look="accent" onClick={() => change({ challenge: (challenge! + 1) % GRAPH_CHALLENGES.length, a: 1, b: -2, c: -3 })}>Next challenge</Button>}
          </div>
        )}
      </div>
    </div>
  );
}
