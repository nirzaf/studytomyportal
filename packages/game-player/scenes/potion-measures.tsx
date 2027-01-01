import {
  comparedWith,
  INGREDIENTS,
  LABELS,
  ingredientTwentieths,
} from '@studytomy/game-engine/potion-measures';
import type { Model3D } from '../three-d/model';
import {
  Label,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Room } from './backdrops';
import { bench, clamp } from './physics-kit';
import { mina, place } from './cast-3d';
import { room, sign } from './set-3d';

const MOON = '#3a86c8';
const BERRY = '#c0397a';
const GLASS = '#eaf6fb';

/** Mina the owl, watching from her potion stall. */
function Mina({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="8" rx="27" ry="34" fill="#7a5c9e" />
      <ellipse cx="0" cy="18" rx="17" ry="22" fill="#e9ddf7" />
      <path d="M-24 -22l-8 -16 18 6zM24 -22l8 -16-18 6z" fill="#7a5c9e" />
      <circle cx="-11" cy="-12" r="11" fill="#fff" />
      <circle cx="11" cy="-12" r="11" fill="#fff" />
      <circle cx="-11" cy="-12" r="4.5" fill={ink} />
      <circle cx="11" cy="-12" r="4.5" fill={ink} />
      <circle
        cx="-11"
        cy="-12"
        r="13"
        fill="none"
        stroke="#b9770e"
        strokeWidth="3"
      />
      <circle
        cx="11"
        cy="-12"
        r="13"
        fill="none"
        stroke="#b9770e"
        strokeWidth="3"
      />
      <path d="M-5 -1l5 7 5 -7z" fill="#f2b01e" />
      <path d="M-27 2q-14 16 -6 30q12 -8 12 -24z" fill="#5d4480" />
      <path d="M27 2q14 16 6 30q-12 -8 -12 -24z" fill="#5d4480" />
      <path d="M-10 42v8M10 42v8" stroke="#b9770e" strokeWidth="4" />
      <Label x={0} y={70} size={15}>
        Mina
      </Label>
    </g>
  );
}

/** Berry juice is pink and moonwater is blue, whichever is poured first. */
const liquid = (ingredient: unknown) =>
  INGREDIENTS[String(ingredient)]?.includes('berry') ? BERRY : MOON;

/** A bottle split into equal bands, filled from the bottom. */
function Bottle({
  x,
  parts,
  filled,
  colour = MOON,
  caption,
}: {
  x: number;
  parts: number;
  filled: number;
  colour?: string;
  caption: string;
}) {
  const top = 52;
  const height = 150;
  const band = height / parts;
  return (
    <g>
      <rect x={x + 22} y={30} width="26" height="22" rx="4" fill="#b9770e" />
      <rect
        x={x}
        y={top}
        width="70"
        height={height}
        rx="10"
        fill={GLASS}
        stroke={ink}
        strokeWidth="3"
      />
      {list(parts).map((i) => {
        const y = top + height - (i + 1) * band;
        const isFilled = i < filled;
        return (
          <g key={i}>
            <rect
              x={x + 3}
              y={y + 1}
              width="64"
              height={Math.max(1, band - 2)}
              fill={isFilled ? colour : '#ffffff'}
              opacity={isFilled ? 0.9 : 0.55}
            />
            {isFilled && (
              <circle
                cx={x + 20 + (i % 3) * 15}
                cy={y + band / 2}
                r="3.5"
                fill="#fff"
                opacity="0.8"
              />
            )}
            <line
              x1={x}
              x2={x + 70}
              y1={y}
              y2={y}
              stroke={ink}
              strokeWidth="1.6"
            />
          </g>
        );
      })}
      <Label x={x + 35} y={228} size={16}>
        {caption}
      </Label>
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  const background = (
    <>
      <Room look="potion" floor={222} />
      <path
        d="M0 6q60 22 120 0t120 0 120 0 120 0"
        fill="none"
        stroke="#7a5c9e"
        strokeWidth="4"
      />
      {list(8).map((i) => (
        <circle
          key={i}
          cx={30 + i * 60}
          cy={i % 2 ? 4 : 19}
          r="5"
          fill={i % 2 ? BERRY : '#f2b01e'}
        />
      ))}
      <Mina x={424} y={104} />
    </>
  );

  if (level.mode === 'pour') {
    const tenths = clamp(Number(setup.tenths) || 0, 0, 10);
    return (
      <>
        {background}
        <Bottle
          x={150}
          parts={10}
          filled={tenths}
          caption={`${tenths} ${tenths === 1 ? 'tenth' : 'tenths'} filled`}
        />
        <Label x={185} y={252} size={17}>
          {`Label: ${LABELS[String(setup.label)] ?? ''}`}
        </Label>
        {tested && outcome === 'solved' && (
          <Label x={424} y={196} size={16} fill="#2e7d32">
            Just right!
          </Label>
        )}
        <rect
          className="ls-game-touch"
          x="140"
          y="40"
          width="90"
          height="175"
          fill="transparent"
          onClick={() => onSet('tenths', tenths >= 10 ? 0 : tenths + 1)}
        />
      </>
    );
  }

  if (level.mode === 'bar') {
    const parts = clamp(Number(setup.parts) || 2, 2, 10);
    const shaded = clamp(Number(setup.shaded) || 0, 0, parts);
    return (
      <>
        {background}
        <Bottle
          x={110}
          parts={parts}
          filled={shaded}
          colour={BERRY}
          caption={`${shaded} of ${parts} parts`}
        />
        <Label x={300} y={110} size={19}>
          {`Label: ${LABELS[String(setup.label)] ?? ''}`}
        </Label>
        <Label x={300} y={142} size={16}>
          {`${parts} equal parts`}
        </Label>
        <rect
          className="ls-game-touch"
          x="100"
          y="40"
          width="90"
          height="175"
          fill="transparent"
          onClick={() => onSet('shaded', shaded >= parts ? 0 : shaded + 1)}
        />
      </>
    );
  }

  if (level.mode === 'unit') {
    const parts = clamp(Number(setup.parts) || 2, 2, 10);
    const shaded = clamp(Number(setup.shaded) || 0, 0, parts);
    return (
      <>
        {background}
        <Bottle
          x={70}
          parts={parts}
          filled={shaded}
          caption={`${shaded}/${parts} spoon`}
        />
        <Bottle
          x={230}
          parts={3}
          filled={1}
          colour={BERRY}
          caption="1/3 spoon"
        />
        <Label x={185} y={252} size={16}>
          {`${shaded}/${parts} is ${comparedWith(setup.verdict)} 1/3`}
        </Label>
        <rect
          className="ls-game-touch"
          x="60"
          y="40"
          width="90"
          height="175"
          fill="transparent"
          onClick={() => onSet('parts', parts >= 10 ? 2 : parts + 1)}
        />
      </>
    );
  }

  if (level.mode === 'line') {
    const tenths = clamp(Number(setup.tenths) || 0, 0, 10);
    const x0 = 50;
    const step = 32;
    return (
      <>
        {background}
        <Label x={210} y={66} size={18}>
          Number line from 0 to 1
        </Label>
        <line
          x1={x0}
          x2={x0 + step * 10}
          y1="150"
          y2="150"
          stroke={ink}
          strokeWidth="4"
        />
        {list(11).map((i) => (
          <g key={i}>
            <line
              x1={x0 + i * step}
              x2={x0 + i * step}
              y1={i === 5 ? 122 : 136}
              y2="164"
              stroke={i === 5 ? BERRY : ink}
              strokeWidth={i === 5 ? 5 : 3}
            />
            <Label
              x={x0 + i * step}
              y={i % 10 === 0 ? 188 : 181}
              size={14}
              fill={i === 5 ? BERRY : ink}
            >
              {i === 10 ? '1' : String(i)}
            </Label>
            {i % 10 !== 0 && (
              <>
                <path
                  d={`M${x0 + i * step - 9} 186h18`}
                  stroke={i === 5 ? BERRY : ink}
                  strokeWidth="2"
                />
                <Label
                  x={x0 + i * step}
                  y={200}
                  size={14}
                  fill={i === 5 ? BERRY : ink}
                >
                  10
                </Label>
              </>
            )}
          </g>
        ))}
        <Label x={x0 + 5 * step} y={108} size={16} fill={BERRY}>
          1/2
        </Label>
        <path
          d={`M${x0 + tenths * step - 13} 96h26l-13 24z`}
          fill="#f2b01e"
          stroke={ink}
          strokeWidth="2.5"
        />
        <Label x={210} y={228} size={17}>
          {`Marker at ${tenths}/10 — ${comparedWith(setup.verdict)} 1/2`}
        </Label>
        <rect
          className="ls-game-touch"
          x="40"
          y="90"
          width="340"
          height="110"
          fill="transparent"
          onClick={() => onSet('tenths', tenths >= 10 ? 0 : tenths + 1)}
        />
      </>
    );
  }

  if (level.mode === 'mix' || level.mode === 'design') {
    const first = ingredientTwentieths(setup.first);
    const second = ingredientTwentieths(setup.second);
    const top = 52;
    const height = 150;
    const firstH = (Math.min(first, 20) / 20) * height;
    const secondH = (Math.min(second, 20 - Math.min(first, 20)) / 20) * height;
    return (
      <>
        {background}
        <rect x={172} y={30} width="26" height="22" rx="4" fill="#b9770e" />
        <rect
          x={150}
          y={top}
          width="70"
          height={height}
          rx="10"
          fill={GLASS}
          stroke={ink}
          strokeWidth="3"
        />
        <rect
          x={153}
          y={top + height - firstH}
          width="64"
          height={firstH}
          fill={liquid(setup.first)}
          opacity="0.9"
        />
        <rect
          x={153}
          y={top + height - firstH - secondH}
          width="64"
          height={secondH}
          fill={liquid(setup.second)}
          stroke="#fff"
          strokeWidth="1.5"
          opacity="0.9"
        />
        {list(9).map((i) => (
          <line
            key={i}
            x1="150"
            x2="220"
            y1={top + ((i + 1) * height) / 10}
            y2={top + ((i + 1) * height) / 10}
            stroke={ink}
            strokeWidth="1.4"
            opacity="0.6"
          />
        ))}
        <Label x={185} y={228} size={15}>
          {INGREDIENTS[String(setup.first)] ?? ''}
        </Label>
        <Label x={185} y={250} size={15}>
          {`+ ${INGREDIENTS[String(setup.second)] ?? ''}`}
        </Label>
        {tested && outcome === 'solved' && (
          <Label x={424} y={196} size={16} fill="#2e7d32">
            Full bottle!
          </Label>
        )}
      </>
    );
  }

  // amount: equal piles of berries, taken piles ringed
  const groups = clamp(Number(setup.groups) || 2, 2, 10);
  const each = clamp(Number(setup.each) || 0, 0, 10);
  const taken = clamp(Number(setup.taken) || 0, 0, 30);
  const takenPiles = each > 0 ? Math.min(groups, Math.round(taken / each)) : 0;
  return (
    <>
      {background}
      <Label x={200} y={40} size={18}>
        {`${level.goal.total} to share into ${groups} equal piles`}
      </Label>
      {list(groups).map((pile) => {
        const cols = Math.min(groups, 5);
        const row = Math.floor(pile / cols);
        const col = pile % cols;
        const small = groups > 5;
        const cx = small ? 64 + col * 66 + row * 18 : 70 + col * 72;
        const cy = groups > 5 ? 94 + row * 78 : 150;
        return (
          <g key={pile}>
            <ellipse
              cx={cx}
              cy={cy + 34}
              rx={small ? 30 : 34}
              ry="11"
              fill="#e8dcc3"
              stroke="#b9770e"
              strokeWidth="3"
            />
            {pile < takenPiles && (
              <ellipse
                cx={cx}
                cy={cy + 17}
                rx={small ? 31 : 36}
                ry="31"
                fill="none"
                stroke="#2e7d32"
                strokeWidth="4"
                strokeDasharray="7 5"
              />
            )}
            {list(each).map((berry) => (
              <circle
                key={berry}
                cx={cx - 18 + (berry % 4) * 12}
                cy={cy + 24 - Math.floor(berry / 4) * 13}
                r="6"
                fill={berry % 2 ? BERRY : '#7a5c9e'}
                stroke={ink}
                strokeWidth="1.6"
              />
            ))}
            <Label x={cx} y={cy + 62} size={15}>
              {`${each}`}
            </Label>
          </g>
        );
      })}
      <Label x={200} y={252} size={16}>
        {`Taken for the potion: ${taken}`}
      </Label>
      <rect
        className="ls-game-touch"
        x="30"
        y="55"
        width="350"
        height="170"
        fill="transparent"
        onClick={() => onSet('each', each >= 10 ? 0 : each + 1)}
      />
    </>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const { solids, box, disc, ball, ring, cone, rod } = b;
  room(b, 5.4, 3.4, 2.9, {
    wall: '#e4d8f3',
    floor: '#b98a5c',
    trim: '#5d4480',
  });
  // The stall table with a cloth, and a shelf of finished potions.
  box(0, 0.62, 0.1, 4.2, 0.1, 1.3, '#8a6238');
  box(0, 0.68, 0.1, 3.7, 0.03, 1.34, '#7a5c9e');
  for (const x of [-1.9, 1.9])
    for (const z of [-0.4, 0.6]) box(x, 0.29, z, 0.14, 0.58, 0.14, '#6b4423');
  box(1.35, 1.98, -1.42, 1.9, 0.08, 0.36, '#5d4480');
  ['#3a86c8', '#c0397a', '#2e9e6b', '#f2b01e', '#e2603f'].forEach(
    (color, i) => {
      const x = 0.62 + i * 0.37;
      disc(x, 2.13, -1.42, 0.24, 0.22, 0.24, color, { rough: 0.15 });
      disc(x, 2.29, -1.42, 0.1, 0.12, 0.1, color, { rough: 0.15 });
      disc(x, 2.38, -1.42, 0.12, 0.07, 0.12, '#b98a5c');
    },
  );
  solids.push(...place(mina(), [2.15, 0, 0.95], 0.72, -26));
  const top = 0.7;
  const high = 1.3;
  /** A glass bottle marked in equal parts, holding layers of liquid. */
  const bottle = (
    x: number,
    parts: number,
    layers: readonly (readonly [share: number, color: string])[],
    label: string,
  ) => {
    disc(x, top + high / 2, 0.05, 0.78, high, 0.78, '#e8f7ff', {
      clear: 0.8,
      rough: 0.05,
      castShadow: false,
    });
    ring(x, top + high, 0.05, 0.8, 0.05, 0.8, '#bfe0ee', { rough: 0.1 });
    disc(x, top + high + 0.1, 0.05, 0.36, 0.2, 0.36, '#e8f7ff', {
      clear: 0.6,
      castShadow: false,
    });
    disc(x, top + high + 0.24, 0.05, 0.4, 0.14, 0.4, '#b98a5c');
    let from = 0;
    for (const [share, color] of layers) {
      if (share > 0)
        disc(
          x,
          top + (from + share / 2) * high,
          0.05,
          0.7,
          share * high,
          0.7,
          color,
          { rough: 0.2, glow: outcome === 'solved' ? 0.3 : 0.12 },
        );
      from += share;
    }
    // Thin rings mark the equal parts without hiding the potion.
    for (let i = 1; i < parts; i++)
      ring(x, top + (i * high) / parts, 0.05, 0.81, 0.018, 0.81, '#172b3a', {
        castShadow: false,
      });
    box(x, top + 0.09, 0.62, 1.08, 0.24, 0.04, '#fff8ec', {
      print: { text: label, letters: 0.13 },
    });
  };

  if (level.mode === 'pour') {
    const tenths = clamp(Number(setup.tenths) || 0, 0, 10);
    bottle(-0.7, 10, [[tenths / 10, MOON]], `${tenths}/10 filled`);
    sign(
      b,
      [-1.1, 2.25, -1.55],
      [1.9, 0.5],
      `You wrote ${LABELS[String(setup.label)] ?? '?'}`,
      { letters: 0.22 },
    );
  } else if (level.mode === 'bar') {
    const parts = clamp(Number(setup.parts) || 2, 2, 10);
    const shaded = clamp(Number(setup.shaded) || 0, 0, parts);
    // A bar of equal pieces, as in the flat picture.
    const width = 2.7 / parts;
    box(-0.3, 1.24, 0.05, 2.86, 0.74, 0.14, '#5d4480');
    for (let i = 0; i < parts; i++)
      box(
        -1.65 + (i + 0.5) * width,
        1.24,
        0.12,
        width - 0.03,
        0.62,
        0.1,
        i < shaded ? BERRY : '#fff8ec',
        { glow: i < shaded ? 0.15 : 0 },
      );
    sign(b, [-1.1, 2.25, -1.55], [1.9, 0.5], `${shaded}/${parts} coloured`, {
      letters: 0.22,
    });
  } else if (level.mode === 'unit') {
    const parts = clamp(Number(setup.parts) || 2, 2, 10);
    const shaded = clamp(Number(setup.shaded) || 0, 0, parts);
    bottle(-1.1, parts, [[shaded / parts, MOON]], `${shaded}/${parts}`);
    bottle(0.35, 3, [[1 / 3, BERRY]], '1/3');
    sign(
      b,
      [-1.1, 2.4, -1.55],
      [2.4, 0.42],
      `You say ${shaded}/${parts} is ${comparedWith(setup.verdict)} 1/3`,
      { letters: 0.18 },
    );
  } else if (level.mode === 'mix' || level.mode === 'design') {
    const first = clamp(ingredientTwentieths(setup.first) / 20, 0, 1);
    const second = clamp(ingredientTwentieths(setup.second) / 20, 0, 1 - first);
    bottle(
      -0.7,
      10,
      [
        [first, liquid(setup.first)],
        [second * 0.97, liquid(setup.second)],
      ],
      'One bottle',
    );
    sign(
      b,
      [-1.1, 2.25, -1.55],
      [2.4, 0.66],
      `${INGREDIENTS[String(setup.first)] ?? ''}\n+ ${INGREDIENTS[String(setup.second)] ?? ''}`,
      { letters: 0.19 },
    );
  } else if (level.mode === 'amount') {
    const groups = clamp(Number(setup.groups) || 2, 2, 10);
    const each = clamp(Number(setup.each) || 0, 0, 10);
    const taken = clamp(Number(setup.taken) || 0, 0, 30);
    // A dish turns green for each whole pile the taken berries would fill.
    const piles = each > 0 ? Math.floor(taken / each) : 0;
    for (let pile = 0; pile < groups; pile++) {
      const x = -1.5 + (pile % 5) * 0.68;
      const z = pile < 5 ? 0.42 : -0.24;
      disc(
        x,
        top + 0.03,
        z,
        0.6,
        0.06,
        0.6,
        pile < piles ? '#7fcf8a' : '#fff8ec',
        { taper: 1.12 },
      );
      for (let berry = 0; berry < each; berry++)
        ball(
          x - 0.16 + (berry % 4) * 0.108,
          top + 0.11,
          z - 0.12 + Math.floor(berry / 4) * 0.115,
          0.1,
          0.1,
          0.1,
          BERRY,
          { rough: 0.25 },
        );
    }
    sign(
      b,
      [-1.1, 2.25, -1.55],
      [2.3, 0.66],
      `${level.goal.total} in ${groups} equal piles\ntaken: ${taken}`,
      { letters: 0.19 },
    );
  } else {
    // The number line from 0 to 1, marked in tenths.
    const tenths = clamp(Number(setup.tenths) || 0, 0, 10);
    const at = (i: number) => -1.75 + i * 0.33;
    box(at(5), 0.98, 0.1, 3.5, 0.07, 0.1, '#5d4480');
    for (const x of [at(0), at(10)])
      disc(x, 0.83, 0.1, 0.08, 0.28, 0.08, '#5d4480');
    for (let i = 0; i <= 10; i++) {
      box(
        at(i),
        1.05,
        0.1,
        0.03,
        i % 5 ? 0.14 : 0.26,
        0.12,
        i === 5 ? BERRY : '#172b3a',
      );
      box(at(i), 0.8, 0.22, 0.28, 0.15, 0.03, i === 5 ? '#ffd3e6' : '#fff8ec', {
        print: {
          text: i === 0 ? '0' : i === 10 ? '1' : `${i}/10`,
          letters: 0.1,
        },
      });
    }
    cone(at(tenths), 1.36, 0.1, 0.22, 0.32, 0.22, '#f2b01e', {
      turn: [0, 180],
      glow: 0.3,
    });
    sign(
      b,
      [-1.1, 2.25, -1.55],
      [2.5, 0.5],
      `You say ${tenths}/10 is ${comparedWith(setup.verdict)} 1/2`,
      { letters: 0.19 },
    );
  }
  // A hanging star lantern.
  rod(-2.35, 2.9, -2.35, 2.2, -0.9, 0.02, '#5d4480');
  ball(-2.35, 2.06, -0.9, 0.3, 0.34, 0.3, '#ffd681', { glow: 0.7 });
  return {
    solids,
    focus: [0, 1.15, 0],
    distance: 6.7,
    sky: '#f3ecfb',
    horizon: '#e0d0f3',
    lighting: 'day',
    shadowSpan: 3.4,
    lamps: [{ at: [-2.2, 2, -0.6], color: '#ffd9a0', power: 2, reach: 4 }],
  };
}
