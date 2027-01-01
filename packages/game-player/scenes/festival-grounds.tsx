import { clockLabel } from '@studytomy/game-engine/festival-grounds';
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
import { felix, place } from './cast-3d';
import { flower, lawn, posts, sign } from './set-3d';

const FENCE = '#b9770e';

/** Felix the fox, festival keeper, with his tape measure. */
function Felix({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M18 26q30 6 26 34q-22 4 -34 -14z" fill="#e2603f" />
      <path d="M38 44q8 8 6 16q-12 2 -20 -6z" fill="#fff" />
      <ellipse cx="0" cy="22" rx="24" ry="30" fill="#e8843f" />
      <ellipse cx="0" cy="32" rx="14" ry="19" fill="#fff3e0" />
      <path d="M-22 -26l-6 -22 20 10zM22 -26l6 -22-20 10z" fill="#e8843f" />
      <path d="M-20 -30l-3 -12 11 6zM20 -30l3 -12-11 6z" fill="#7a3b1e" />
      <circle cx="0" cy="-14" r="23" fill="#e8843f" />
      <path d="M-23 -8q23 26 46 0q-4 22 -23 22t-23 -22z" fill="#fff3e0" />
      <circle cx="-9" cy="-16" r="3.5" fill={ink} />
      <circle cx="9" cy="-16" r="3.5" fill={ink} />
      <ellipse cx="0" cy="-2" rx="5" ry="4" fill={ink} />
      <path d="M-24 -30q24 -14 48 0l-4 8q-20 -10 -40 0z" fill="#2e7d32" />
      <circle
        cx="24"
        cy="34"
        r="11"
        fill="#f2b01e"
        stroke={ink}
        strokeWidth="2.5"
      />
      <circle cx="24" cy="34" r="4" fill="#fff" stroke={ink} strokeWidth="2" />
      <path d="M-12 50v10M12 50v10" stroke="#7a3b1e" strokeWidth="5" />
      <Label x={0} y={80} size={15}>
        Felix
      </Label>
    </g>
  );
}

function Bunting() {
  return (
    <g transform="translate(0 -22)">
      <path
        d="M0 26q120 34 240 0t240 0"
        fill="none"
        stroke={ink}
        strokeWidth="2.5"
      />
      {list(12).map((i) => {
        const x = 14 + i * 40;
        const y = 34 + Math.sin((i / 11) * Math.PI * 2) * 7;
        return (
          <path
            key={i}
            d={`M${x} ${y}h22l-11 20z`}
            fill={['#c0397a', '#f2b01e', '#3a86c8', '#2e9e6b'][i % 4]}
          />
        );
      })}
    </g>
  );
}

/** A rectangular pen from above, with fence posts and side labels. */
function Pen({ length, width }: { length: number; width: number }) {
  // One scale for every size, so a bigger pen always looks bigger.
  const scale = 16;
  const w = length * scale;
  const h = width * scale;
  const x = 190 - w / 2;
  const y = 140 - h / 2;
  const posts: Array<[number, number]> = [];
  for (let i = 0; i <= length; i++) {
    posts.push([x + i * scale, y]);
    posts.push([x + i * scale, y + h]);
  }
  for (let i = 1; i < width; i++) {
    posts.push([x, y + i * scale]);
    posts.push([x + w, y + i * scale]);
  }
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="#d9efc4"
        stroke={FENCE}
        strokeWidth="5"
      />
      {list(Math.max(1, Math.floor(length / 2))).map((i) => (
        <circle
          key={i}
          cx={x + (w * (i + 0.5)) / Math.max(1, Math.floor(length / 2))}
          cy={y + h / 2}
          r="9"
          fill="#e88ca0"
          stroke={ink}
          strokeWidth="2"
        />
      ))}
      {posts.map(([px, py], i) => (
        <circle key={i} cx={px} cy={py} r="4.5" fill="#7a4a12" />
      ))}
      <Label x={x + w / 2} y={y - 12} size={17}>
        {`${length} m`}
      </Label>
      <Label x={x - 24} y={y + h / 2 + 6} size={17}>
        {`${width} m`}
      </Label>
    </g>
  );
}

/**
 * The ribbon, flour or juice the learner has built, read against a scale.
 * The amount is in whole units: 3 metres and 50 centimetres is 3.5.
 */
function Measured({ unit, amount }: { unit: string; amount: number }) {
  if (unit === 'litres') {
    const litre = 30;
    return (
      <g>
        <path
          d="M256 104h16q14 0 14 16v44q0 16-14 16h-16"
          fill="none"
          stroke={ink}
          strokeWidth="6"
        />
        <rect
          x="134"
          y="73"
          width="122"
          height="133"
          rx="6"
          fill="#eaf6fb"
          stroke={ink}
          strokeWidth="3"
        />
        <rect
          x="136"
          y={204 - amount * litre}
          width="118"
          height={amount * litre}
          fill="#f2b01e"
        />
        {list(16).map((i) => {
          const y = 204 - ((i + 1) * litre) / 4;
          const whole = (i + 1) % 4 === 0;
          return (
            <g key={i}>
              <path
                d={`M136 ${y}h${whole ? 26 : 13}`}
                stroke={ink}
                strokeWidth={whole ? 3 : 1.5}
              />
              {whole && (
                <Label x={184} y={y + 5} size={14}>
                  {`${(i + 1) / 4} l`}
                </Label>
              )}
            </g>
          );
        })}
        <Label x={195} y={228} size={15}>
          Juice jug
        </Label>
      </g>
    );
  }
  const kilograms = unit === 'kilograms';
  const step = kilograms ? 40 : 36;
  const parts = unit === 'centimetres' ? 10 : 4;
  const units = kilograms ? 6 : 7;
  const from = 195 - (units * step) / 2;
  const top = kilograms ? 190 : 162;
  const grow = 0.55 + 0.45 * Math.cbrt(amount / 5.75);
  return (
    <g>
      {kilograms ? (
        <>
          {amount > 0 && (
            <g transform={`translate(195 176) scale(${grow})`}>
              <path
                d="M-50 -72q50 -28 100 0l10 72h-120z"
                fill="#e8dcc3"
                stroke="#b9770e"
                strokeWidth="3"
              />
              <path
                d="M-26 -84q26 -16 52 0"
                fill="none"
                stroke="#b9770e"
                strokeWidth="6"
              />
              <Label x={0} y={-24} size={19}>
                Flour
              </Label>
            </g>
          )}
          <rect x="110" y="176" width="170" height="9" rx="4" fill="#7a4a12" />
        </>
      ) : (
        amount > 0 && (
          <rect
            x={from}
            y="116"
            width={amount * step}
            height="34"
            fill="#c0397a"
            stroke={ink}
            strokeWidth="2"
          />
        )
      )}
      <rect
        x={from - 14}
        y={top}
        width={units * step + 28}
        height="42"
        rx="5"
        fill="#f2e3c6"
        stroke={ink}
        strokeWidth="3"
      />
      {list(units * parts + 1).map((i) => {
        const whole = i % parts === 0;
        const x = from + (i * step) / parts;
        return (
          <g key={i}>
            <path
              d={`M${x} ${top + 2}v${whole ? 16 : 8}`}
              stroke={ink}
              strokeWidth={whole ? 2.5 : parts > 4 ? 0.8 : 1.3}
            />
            {whole && (
              <Label x={x} y={top + 34} size={15}>
                {`${i / parts}`}
              </Label>
            )}
          </g>
        );
      })}
      {kilograms && (
        <path
          d={`M${from + amount * step} ${top + 18}l-7 -16h14z`}
          fill="#c0392b"
          stroke={ink}
          strokeWidth="1.5"
        />
      )}
      {!kilograms && (
        <path
          d={`M${from + amount * step} 112V${top}`}
          stroke="#c0392b"
          strokeWidth="2"
          strokeDasharray="5 4"
        />
      )}
      {!kilograms && (
        <Label x={195} y={102} size={15}>
          {`Ruler in ${unit}`}
        </Label>
      )}
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  const background = (
    <>
      <Outdoor look="festival" horizon={196} />
      <Bunting />
      <Felix x={424} y={118} />
    </>
  );

  if (level.mode === 'clock') {
    const hour = clamp(Number(setup.hour) || 12, 1, 12);
    const minute = clamp(Number(setup.minute) || 0, 0, 55);
    const cx = 185;
    const cy = 138;
    const minuteAngle = (minute / 60) * Math.PI * 2 - Math.PI / 2;
    const hourAngle =
      (((hour % 12) + minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    return (
      <>
        {background}
        <circle
          cx={cx}
          cy={cy}
          r="82"
          fill="#fff8ec"
          stroke="#2e7d32"
          strokeWidth="7"
        />
        {list(12).map((i) => {
          const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
          return (
            <Label
              key={i}
              x={cx + Math.cos(angle) * 64}
              y={cy + Math.sin(angle) * 64 + 6}
              size={17}
            >
              {`${i === 0 ? 12 : i}`}
            </Label>
          );
        })}
        <line
          x1={cx}
          y1={cy}
          x2={cx + Math.cos(hourAngle) * 42}
          y2={cy + Math.sin(hourAngle) * 42}
          stroke={ink}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <line
          x1={cx}
          y1={cy}
          x2={cx + Math.cos(minuteAngle) * 62}
          y2={cy + Math.sin(minuteAngle) * 62}
          stroke="#c0392b"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r="7" fill={ink} />
        <Label x={cx} y={246} size={19}>
          {clockLabel(setup)}
        </Label>
        {tested && outcome === 'solved' && (
          <Label x={422} y={216} size={14.5} fill="#2e7d32">
            Right on time!
          </Label>
        )}
        <rect
          className="ls-game-touch"
          x="95"
          y="48"
          width="180"
          height="180"
          fill="transparent"
          onClick={() => onSet('minute', String(minute >= 55 ? 0 : minute + 5))}
        />
      </>
    );
  }

  if (level.mode === 'convert') {
    const big = clamp(Number(setup.big) || 0, 0, 9);
    const small = Number(setup.small) || 0;
    const unit = String(level.goal.bigUnit ?? '');
    const amount = big + small / (Number(level.goal.perBig) || 1);
    return (
      <>
        {background}
        <Label x={195} y={64} size={18}>
          {`${big} ${big === 1 ? unit.slice(0, -1) : unit} and ${small} ${level.goal.smallUnit}`}
        </Label>
        <Measured unit={unit} amount={amount} />
        <Label x={195} y={252} size={17}>
          {`Total: ${setup.total} ${level.goal.smallUnit}`}
        </Label>
        <rect
          className="ls-game-touch"
          x="55"
          y="75"
          width="285"
          height="150"
          fill="transparent"
          onClick={() => onSet('big', big >= 9 ? 0 : big + 1)}
        />
      </>
    );
  }

  if (level.mode === 'lshape') {
    const width = clamp(Number(setup.width) || 5, 5, 11);
    const height = clamp(Number(setup.height) || 5, 5, 11);
    // At this scale the widest stall still leaves its label clear of the flags.
    const scale = 15;
    const w = width * scale;
    const h = height * scale;
    const x = 185 - w / 2;
    const y = 144 - h / 2;
    const points = plan(true, width, height)
      .corners.map(([px, py]) => `${x + px * scale},${y + py * scale}`)
      .join(' ');
    return (
      <>
        {background}
        <polygon
          points={points}
          fill="#f6c453"
          stroke={FENCE}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <Label x={x + w / 2 - 20} y={y + h - 16} size={16}>
          Cake stall
        </Label>
        <Label x={x + w / 2} y={y - 12} size={17}>
          {`Whole width ${width} m`}
        </Label>
        <Label x={x - 8} y={y + h / 2} size={16} anchor="end">
          {`${height} m`}
        </Label>
        <Label x={195} y={248} size={17}>
          {`Perimeter: ${setup.perimeter} m`}
        </Label>
      </>
    );
  }

  // fence and design pens
  const length = clamp(Number(setup.length) || 3, 3, 10);
  const width = clamp(Number(setup.width) || 3, 3, 10);
  return (
    <>
      {background}
      <Pen length={length} width={width} />
      <Label x={190} y={248} size={17}>
        {`Perimeter: ${setup.perimeter} m of fence`}
      </Label>
      {tested && outcome === 'solved' && (
        <Label x={424} y={216} size={16} fill="#2e7d32">
          Fence fits!
        </Label>
      )}
      <rect
        className="ls-game-touch"
        x="45"
        y="45"
        width="300"
        height="185"
        fill="transparent"
        onClick={() => onSet('width', width >= 10 ? 3 : width + 1)}
      />
    </>
  );
}

export function model({ level, setup }: ModelProps): Model3D {
  const b = bench();
  const { solids, box, disc, ball, plate, rod, ring, pill } = b;
  lawn(b, 6.4, 4.2);
  // Bunting between striped poles at the back.
  for (const x of [-2.9, 2.9]) {
    disc(x, 1.25, -1.75, 0.1, 2.5, 0.1, '#fff3e0');
    ball(x, 2.55, -1.75, 0.2, 0.2, 0.2, '#f2b01e');
  }
  for (let i = 0; i < 13; i++) {
    const x = -2.64 + i * 0.44;
    plate(
      x,
      2.2 - Math.sin(((i + 0.5) / 13) * Math.PI) * 0.36,
      -1.75,
      0.34,
      0.4,
      0.02,
      FLAGS[i % 4],
      {
        outline: [
          [-0.5, 0.5],
          [0, -0.5],
          [0.5, 0.5],
        ],
      },
    );
  }
  // Two striped tents behind the field.
  for (const [x, color] of [
    [-2.2, '#e2603f'],
    [2.25, '#3a86c8'],
  ] as const) {
    disc(x, 0.4, -1.35, 0.95, 0.8, 0.95, '#fff8ec', { sides: 8 });
    b.cone(x, 1.12, -1.35, 1.24, 0.66, 1.24, color, { sides: 8 });
    ball(x, 1.48, -1.35, 0.1, 0.1, 0.1, '#f2b01e');
    box(x, 0.3, -0.88, 0.3, 0.56, 0.05, color);
  }
  solids.push(...place(felix(), [2.45, 0, 0.75], 0.72, -26));

  if (level.mode === 'clock') {
    const hour = clamp(Number(setup.hour) || 12, 1, 12);
    const minute = clamp(Number(setup.minute) || 0, 0, 55);
    const y = 1.72;
    const z = 0.44;
    box(-0.2, 0.18, 0, 1.5, 0.36, 0.9, '#b98a5c');
    box(-0.2, 1.36, 0, 1.24, 2.1, 0.7, '#2e7d32');
    b.cone(-0.2, 2.68, 0, 1.75, 0.6, 1.1, '#c0392b', {
      sides: 4,
      turn: [45, 0],
    });
    disc(-0.2, y, 0.36, 1.16, 0.06, 1.16, '#f2b01e', { turn: [0, 90] });
    disc(-0.2, y, 0.39, 1.06, 0.06, 1.06, '#fff8ec', { turn: [0, 90] });
    for (let i = 1; i <= 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      box(
        -0.2 + Math.sin(angle) * 0.42,
        y + Math.cos(angle) * 0.42,
        0.425,
        0.17,
        0.14,
        0.01,
        '#fff8ec',
        {
          print: { text: String(i), letters: 0.12 },
          castShadow: false,
        },
      );
    }
    const hand = (
      turn: number,
      length: number,
      width: number,
      color: string,
      depth: number,
    ) =>
      rod(
        -0.2,
        y,
        -0.2 + Math.sin(turn) * length,
        y + Math.cos(turn) * length,
        depth,
        width,
        color,
      );
    hand(
      (((hour % 12) + minute / 60) / 12) * Math.PI * 2,
      0.24,
      0.05,
      '#172b3a',
      z + 0.02,
    );
    hand((minute / 60) * Math.PI * 2, 0.36, 0.032, '#c0392b', z + 0.05);
    ball(-0.2, y, z + 0.07, 0.08, 0.08, 0.06, '#172b3a');
    sign(b, [-0.2, 0.78, 0.38], [1.06, 0.3], clockLabel(setup), {
      letters: 0.14,
    });
  } else if (level.mode === 'convert') {
    const unit = String(level.goal.bigUnit ?? '');
    const amount =
      clamp(Number(setup.big) || 0, 0, 9) +
      (Number(setup.small) || 0) / (Number(level.goal.perBig) || 1);
    box(-0.35, 0.5, 0.3, 3.9, 0.1, 1.1, '#b98a5c');
    for (const x of [-2.1, 1.4]) box(x, 0.24, 0.3, 0.14, 0.46, 0.8, '#7a4a12');
    if (unit === 'litres') {
      // A jug marked in quarter litres, holding exactly the amount built.
      const litre = 0.36;
      disc(-0.35, 0.55 + litre * 2.1, 0.3, 1.1, litre * 4.2, 1.1, '#e8f7ff', {
        clear: 0.8,
        rough: 0.05,
        castShadow: false,
      });
      ring(0.3, 1.35, 0.3, 0.7, 0.1, 0.7, '#bfe0ee', {
        turn: [0, 90],
        rough: 0.1,
      });
      if (amount > 0)
        disc(
          -0.35,
          0.55 + (amount * litre) / 2,
          0.3,
          1.04,
          amount * litre,
          1.04,
          '#f2b01e',
          { rough: 0.2, glow: 0.1 },
        );
      for (let i = 1; i <= 16; i++) {
        ring(
          -0.35,
          0.55 + (i * litre) / 4,
          0.3,
          1.13,
          i % 4 ? 0.012 : 0.028,
          1.13,
          '#172b3a',
          { castShadow: false },
        );
        if (i % 4 === 0)
          box(
            -0.35,
            0.55 + (i * litre) / 4,
            0.88,
            0.26,
            0.16,
            0.02,
            '#fff8ec',
            {
              print: { text: `${i / 4} l`, letters: 0.13 },
            },
          );
      }
    } else {
      const kilograms = unit === 'kilograms';
      const units = kilograms ? 6 : 7;
      const step = 3.3 / units;
      const at = (n: number) => -2 + n * step;
      const ruler = kilograms ? 0.66 : 0.6;
      box(
        -0.35,
        ruler,
        0.7,
        3.6,
        kilograms ? 0.42 : 0.06,
        kilograms ? 0.12 : 0.5,
        '#f2e3c6',
      );
      const parts = unit === 'centimetres' ? 10 : 4;
      const face = kilograms ? 0.77 : 0.955;
      for (let i = 0; i <= units * parts; i++) {
        const whole = i % parts === 0;
        const tall = whole ? 0.14 : 0.08;
        if (kilograms)
          box(
            at(i / parts),
            0.86 - tall / 2,
            face,
            0.016,
            tall,
            0.012,
            '#172b3a',
          );
        else
          box(
            at(i / parts),
            0.635,
            0.46 + tall / 2,
            0.014,
            0.012,
            tall,
            '#172b3a',
          );
        if (whole)
          if (kilograms)
            box(
              at(i / parts),
              0.56,
              face - 0.003,
              0.2,
              0.16,
              0.012,
              '#f2e3c6',
              {
                print: { text: String(i / parts), letters: 0.15 },
              },
            );
          else
            box(at(i / parts), 0.632, 0.78, 0.22, 0.012, 0.2, '#f2e3c6', {
              print: { text: String(i / parts), letters: 0.16, face: 'top' },
            });
      }
      if (kilograms) {
        plate(at(amount), 0.95, 0.76, 0.16, 0.2, 0.03, '#c0392b', {
          outline: [
            [-0.5, 0.5],
            [0, -0.5],
            [0.5, 0.5],
          ],
        });
        box(-0.35, 0.84, 0.2, 2, 0.06, 0.8, '#7a4a12');
        if (amount > 0) {
          const s = 0.55 + 0.45 * Math.cbrt(amount / 5.75);
          pill(
            -0.35,
            0.87 + 0.5 * s,
            0.2,
            1.05 * s,
            1.05 * s,
            0.7 * s,
            '#e8dcc3',
            { rough: 1 },
          );
          ring(
            -0.35,
            0.87 + 1 * s,
            0.2,
            0.42 * s,
            0.09 * s,
            0.32 * s,
            '#b9770e',
          );
          box(
            -0.35,
            0.87 + 0.48 * s,
            0.2 + 0.36 * s,
            0.56 * s,
            0.26 * s,
            0.03,
            '#fff8ec',
            {
              print: { text: 'Flour', letters: 0.17 * s },
            },
          );
        }
      } else {
        if (amount > 0)
          box(
            at(0) + (amount * step) / 2,
            0.59,
            0.22,
            amount * step,
            0.05,
            0.36,
            '#c0397a',
            { rough: 0.35 },
          );
        disc(1.75, 0.8, 0.1, 0.5, 0.2, 0.5, '#c0397a', { turn: [0, 90] });
        disc(1.75, 0.8, 0.1, 0.2, 0.24, 0.2, '#f2e3c6', { turn: [0, 90] });
      }
    }
    const big = Number(setup.big) || 0;
    sign(
      b,
      [-0.35, 2.5, -0.6],
      [3.2, 0.66],
      `${big} ${big === 1 ? unit.slice(0, -1) : unit} and ${setup.small} ${level.goal.smallUnit}\nyour total: ${setup.total} ${level.goal.smallUnit}`,
      { letters: 0.19 },
    );
    posts(b, -0.35, -0.66, 2.6, 2.2);
  } else {
    const isL = level.mode === 'lshape';
    const across = isL
      ? clamp(Number(setup.width) || 5, 5, 11)
      : clamp(Number(setup.length) || 3, 3, 10);
    const deep = isL
      ? clamp(Number(setup.height) || 5, 5, 11)
      : clamp(Number(setup.width) || 3, 3, 10);
    // One scale for every size, so a longer side is always drawn longer.
    const metre = 0.25;
    const x0 = -0.5 - (across * metre) / 2;
    const z0 = 0.1 - (deep * metre) / 2;
    const { corners, floors } = plan(isL, across, deep);
    for (const [x, z, w, d] of floors)
      box(
        x0 + (x + w / 2) * metre,
        0.05,
        z0 + (z + d / 2) * metre,
        w * metre,
        0.06,
        d * metre,
        isL ? '#f6c453' : '#c9ebae',
        {
          print: {
            grid: [w, d],
            face: 'top',
            ink: isL ? '#b9770e' : '#7fae62',
          },
        },
      );
    // The fence follows every side of the shape, with a post at each metre.
    corners.forEach(([x, z], i) => {
      const [nx, nz] = corners[(i + 1) % corners.length];
      const length = Math.abs(nx - x) + Math.abs(nz - z);
      for (const y of [0.2, 0.36])
        box(
          x0 + ((x + nx) / 2) * metre,
          y,
          z0 + ((z + nz) / 2) * metre,
          Math.max(Math.abs(nx - x) * metre, 0.035),
          0.045,
          Math.max(Math.abs(nz - z) * metre, 0.035),
          '#c98a3d',
        );
      for (let k = 0; k < length; k++)
        box(
          x0 + (x + ((nx - x) * k) / length) * metre,
          0.23,
          z0 + (z + ((nz - z) * k) / length) * metre,
          0.055,
          0.46,
          0.055,
          '#7a4a12',
        );
    });
    if (!isL)
      for (let i = 0; i < Math.floor(across / 2); i++)
        flower(b, x0 + (i * 2 + 1) * metre, 0.1, FLAGS[i % 4], 0.8);
    sign(
      b,
      [x0 + (across * metre) / 2, 0.17, z0 + deep * metre + 0.22],
      [0.72, 0.24],
      `${across} m`,
      { letters: 0.17 },
    );
    sign(b, [x0 - 0.36, 0.17, 0.1], [0.56, 0.24], `${deep} m`, {
      letters: 0.17,
    });
    sign(
      b,
      [-0.1, 1.5, -1.5],
      [2.6, 0.42],
      `Your fence: ${setup.perimeter} m`,
      {
        letters: 0.24,
      },
    );
    posts(b, -0.1, -1.56, 2, 1.3);
  }
  return {
    solids,
    focus: [0, 0.8, 0],
    distance: 6.6,
    sky: '#a9dbf5',
    horizon: '#f1fbe6',
    lighting: 'day',
    shadowSpan: 3.8,
  };
}

const FLAGS = ['#c0397a', '#f2b01e', '#3a86c8', '#2e9e6b'];

/**
 * The outline of a pen or stall in metres, and the rectangles that floor it.
 * The L-shaped stall has a corner cut out, matching the flat picture.
 */
export function plan(isL: boolean, across: number, deep: number) {
  if (!isL)
    return {
      corners: [
        [0, 0],
        [across, 0],
        [across, deep],
        [0, deep],
      ],
      floors: [[0, 0, across, deep]],
    } as const;
  // The cut-out keeps to whole metres, so every side can be counted.
  const arm = Math.round(across * 0.58);
  const step = Math.round(deep * 0.45);
  return {
    corners: [
      [0, 0],
      [arm, 0],
      [arm, step],
      [across, step],
      [across, deep],
      [0, deep],
    ],
    floors: [
      [0, 0, arm, step],
      [0, step, across, deep - step],
    ],
  } as const;
}
