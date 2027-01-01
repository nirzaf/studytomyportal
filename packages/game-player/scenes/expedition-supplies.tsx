import { OP_SYMBOL, expeditionEquation } from '@studytomy/game-engine/expedition-supplies';
import type { Model3D } from '../three-d/model';
import {
  Label,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Outdoor } from './backdrops';
import { bench, clamp } from './physics-kit';
import { fir, lawn, posts, sign } from './set-3d';

const canvas = '#e07a3f';
const teal = '#147689';

function Tent({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-46 34L0-38L46 34Z"
        fill={canvas}
        stroke="#8a4a1d"
        strokeWidth="3"
      />
      <path d="M-15 34L0-8L15 34Z" fill="#5b3a1e" />
      <path d="M0-38v-14" stroke={ink} strokeWidth="3" />
      <path d="M0-52l20 6-20 6z" fill="#c94f30" />
    </g>
  );
}

function Pack({ x, y, kind }: { x: number; y: number; kind: 'oat' | 'date' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="-24"
        y="-17"
        width="48"
        height="34"
        rx="6"
        fill={kind === 'oat' ? '#f2c14e' : '#8a5a7a'}
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M-24-5h48" stroke={ink} strokeWidth="2" strokeDasharray="5 4" />
      <Label x={0} y={12} size={15} fill={kind === 'oat' ? ink : '#ffffff'}>
        {kind === 'oat' ? 'OAT' : 'DATE'}
      </Label>
    </g>
  );
}

/** Every crate is drawn, in fives and tens, so the picture can be counted. */
function CrateDots({ count, y }: { count: number; y: number }) {
  const shown = Math.min(Math.max(count, 0), 100);
  const perRow = shown > 60 ? 20 : 10;
  const step = shown > 60 ? 11 : shown > 30 ? 12 : 17;
  const width = perRow * step + (perRow / 5 - 1) * 5;
  return (
    <g>
      <g data-count="bar">
        {list(shown).map((i) => {
          const col = i % perRow;
          return (
            <rect
              key={i}
              x={240 - width / 2 + col * step + Math.floor(col / 5) * 5}
              y={y + Math.floor(i / perRow) * step}
              width={step - 3}
              height={step - 3}
              rx="2.5"
              fill={Math.floor(i / 10) % 2 ? teal : '#f2c14e'}
              stroke={ink}
              strokeWidth="1"
            />
          );
        })}
      </g>
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'plan' || level.mode === 'design-plan') {
    const oat = Number(setup.oatPacks);
    const date = Number(setup.datePacks);
    const bars = 4 * oat + 6 * date;
    const target = level.mode === 'plan' ? 30 : 42;
    const budget = level.mode === 'plan' ? 42 : 57;
    return (
      <>
        <Outdoor look="camp" horizon={196} />
        <Tent x={56} y={158} s={0.85} />
        <Label x={270} y={32} size={17}>
          {`Need ${target} bars · at most QAR ${budget}`}
        </Label>
        <Label x={236} y={58} size={16}>
          {`Oat packs: ${oat} (4 bars, QAR 5)`}
        </Label>
        <g data-count="pack">
          {list(Math.min(oat, 10)).map((i) => (
            <Pack
              key={`o${i}`}
              x={132 + (i % 5) * 52}
              y={84 + Math.floor(i / 5) * 38}
              kind="oat"
            />
          ))}
        </g>
        <Label x={236} y={158} size={16}>
          {`Date packs: ${date} (6 bars, QAR 9)`}
        </Label>
        <g data-count="pack">
          {list(date).map((i) => (
            <Pack
              key={`d${i}`}
              x={132 + (i % 5) * 52}
              y={184 + Math.floor(i / 5) * 38}
              kind="date"
            />
          ))}
        </g>
        <Label x={428} y={110} size={16}>
          {`Spend`}
        </Label>
        <Label x={428} y={134} size={17}>
          {`QAR ${setup.spend}`}
        </Label>
        <Label x={428} y={196} size={16}>
          {tested ? `${bars} bars` : 'Count bars'}
        </Label>
        <Label x={428} y={220} size={15}>
          {tested ? `of ${target}` : 'after testing'}
        </Label>
      </>
    );
  }
  const g = level.goal;
  const amount =
    level.mode === 'choose'
      ? Number(setup.result)
      : level.mode === 'missing'
        ? Number(setup.missing)
        : Number(setup.final);
  const x = Number(g.x);
  const y = Number(g.y);
  const sums: Record<string, number> = {
    '+': x + y,
    '−': x - y,
    '×': x * y,
    '÷': x / y,
  };
  const known = Number(g.known);
  const whole = Number(g.check);
  const unequal =
    level.mode === 'choose'
      ? sums[OP_SYMBOL[String(setup.op)]] !== amount
      : level.mode === 'missing' &&
        (g.position === 'first'
          ? { add: amount + known, multiply: amount * known }[
              String(g.equationOp)
            ] !== whole
          : g.position === 'second-subtract'
            ? whole - amount !== known
            : amount * known !== whole);
  const heading =
    level.mode === 'choose'
      ? `${g.x} ${OP_SYMBOL[String(setup.op)] ?? '?'} ${g.y}`
      : level.mode === 'missing'
        ? 'Find the missing number □'
        : `Two steps: ${OP_SYMBOL[String(setup.op1)] ?? '?'} then ${OP_SYMBOL[String(setup.op2)] ?? '?'}`;
  return (
    <>
      <Outdoor look="camp" horizon={196} sun={[442, 32]} />
      <Tent x={66} y={148} />
      <Tent x={414} y={156} s={0.75} />
      <rect
        x="112"
        y="44"
        width="256"
        height="72"
        rx="10"
        fill="#fffdf4"
        stroke={teal}
        strokeWidth="3"
      />
      <Label x={240} y={74} size={18}>
        {heading}
      </Label>
      <Label x={240} y={102} size={16}>
        {expeditionEquation(level, setup)}
      </Label>
      <Label x={240} y={140} size={16}>
        {`Your amount: ${amount}`}
      </Label>
      <CrateDots count={amount} y={148} />
      <Label x={240} y={242} size={16}>
        {tested
          ? unequal
            ? 'The two sides are not equal yet'
            : 'Noor checks the board against the story'
          : 'Choose carefully, then check the supplies'}
      </Label>
    </>
  );
}

export function model({ level, setup }: ModelProps): Model3D {
  const b = bench();
  const { solids, box, disc, plate, cone } = b;
  const g = level.goal;
  lawn(b, 6, 4);
  // Snowy peaks and firs behind the camp.
  for (const [x, z, s] of [
    [-1.9, -1.75, 1],
    [0.3, -1.85, 1.25],
    [2.1, -1.75, 0.9],
  ]) {
    cone(x, 0.85 * s, z, 1.9 * s, 1.7 * s, 0.5, '#7f95ad', { sides: 6 });
    cone(x, 1.45 * s, z, 0.58 * s, 0.52 * s, 0.17, '#f7fbff', { sides: 6 });
  }
  fir(b, -2.75, -0.95, 0.85);
  fir(b, 2.7, -1.05, 0.95);
  // A ridge tent: two sloping sheets, a back wall and an open doorway.
  for (const side of [-1, 1])
    box(-2.05 + side * 0.33, 0.52, -0.55, 0.05, 1.24, 1.3, '#e2703a', {
      turn: [0, 0, side * 32],
    });
  plate(-2.05, 0.52, -1.17, 1.3, 1.02, 0.03, '#b9552a', { outline: PEAK });
  plate(-2.05, 0.4, 0.1, 0.62, 0.76, 0.02, '#5a2c18', { outline: PEAK });
  disc(-2.05, 1.28, -0.55, 0.035, 0.5, 0.035, '#5b3a1e');
  plate(-1.88, 1.44, -0.55, 0.32, 0.2, 0.02, '#c94f30', {
    outline: [
      [-0.5, -0.5],
      [0.5, 0],
      [-0.5, 0.5],
    ],
  });
  // The campfire, away from the tent.
  for (const turn of [20, 80, 140])
    disc(2.35, 0.07, 1.3, 0.09, 0.62, 0.09, '#6b4423', { turn: [turn, 90] });
  cone(2.35, 0.3, 1.3, 0.3, 0.46, 0.3, '#ff9a3c', { glow: 0.6 });
  cone(2.35, 0.24, 1.3, 0.17, 0.3, 0.17, '#ffe08a', { glow: 0.8 });

  if (level.mode === 'plan' || level.mode === 'design-plan') {
    // Packs carry their own numbers of bars, printed on the front.
    for (const [count, bars, name, color, ink, row] of [
      [setup.oatPacks, 4, 'OAT', '#f2c14e', '#172b3a', 0],
      [setup.datePacks, 6, 'DATE', '#8a5a7a', '#ffffff', 1],
    ] as const) {
      for (let i = 0; i < clamp(Number(count) || 0, 0, 10); i++)
        box(
          -0.95 + (i % 5) * 0.52,
          0.19 + Math.floor(i / 5) * 0.34,
          0.1 + row * 1.05,
          0.47,
          0.32,
          0.4,
          color,
          { print: { text: `${name}\n${bars} bars`, ink, letters: 0.11 } },
        );
    }
    sign(
      b,
      [0.55, 1.75, -0.75],
      [2.3, 0.72],
      `Need ${g.bars} bars\nat most QAR ${g.budget}`,
      { letters: 0.2 },
    );
    posts(b, 0.55, -0.82, 1.7, 1.4);
    sign(b, [2.15, 0.62, -0.25], [0.95, 0.5], `Spend\nQAR ${setup.spend}`, {
      letters: 0.15,
      turn: [-14, 0],
    });
    posts(b, 2.15, -0.32, 0.6, 0.5);
  } else {
    const count = clamp(
      Math.round(
        Number(
          level.mode === 'choose'
            ? setup.result
            : level.mode === 'missing'
              ? setup.missing
              : setup.final,
        ),
      ) || 0,
      0,
      100,
    );
    const gap = Math.min(0.3, 1.8 / Math.ceil(Math.max(count, 1) / 10));
    // Bars lie in rows of ten, so tens and ones can be read at a glance.
    box(0.2, 0.05, 0.62, 2.9, 0.06, 1.95, '#d8b98a');
    for (let i = 0; i < count; i++)
      box(
        -0.98 + (i % 10) * 0.26 + (i % 10 > 4 ? 0.1 : 0),
        0.13,
        -0.24 + Math.floor(i / 10) * gap,
        0.22,
        0.09,
        0.15,
        Math.floor(i / 10) % 2 ? teal : '#f2c14e',
      );
    sign(
      b,
      [0.3, 1.62, -0.75],
      [3, 0.76],
      `${expeditionEquation(level, setup)}\nYour amount: ${count}`,
      { letters: 0.17 },
    );
    posts(b, 0.3, -0.82, 2, 1.3);
  }
  return {
    solids,
    focus: [0, 0.6, 0],
    distance: 6.4,
    sky: '#9fd0ee',
    horizon: '#f2f8ff',
    lighting: 'day',
    shadowSpan: 3.8,
  };
}

const PEAK = [
  [-0.5, -0.5],
  [0.5, -0.5],
  [0, 0.5],
] as const;
