import type { Model3D } from '../three-d/model';
import {
  AMOUNTS,
  DIRECTIONS,
  FACING,
  FOLDS,
  SHAPES,
} from '@studytomy/game-engine/angle-architects';
import {
  Arrow,
  Label,
  ink,
  list,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Room } from './backdrops';
import { mira, place } from './cast-3d';
import { bench } from './physics-kit';
import { bush, lawn, posts, sign, tree } from './set-3d';

const clamp = (value: unknown, min: number, max: number) =>
  Math.max(min, Math.min(max, Number(value) || 0));

/** Mira the meerkat architect, set-square hat and all. */
function Mira({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M14 34q22 10 18 30"
        stroke="#8a623d"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse
        cx="0"
        cy="26"
        rx="17"
        ry="24"
        fill="#c9a06b"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="32" rx="10" ry="16" fill="#f3e2c2" />
      <circle
        cx="0"
        cy="-4"
        r="16"
        fill="#c9a06b"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="-14"
        cy="-14"
        r="6"
        fill="#8a623d"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="14"
        cy="-14"
        r="6"
        fill="#8a623d"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="2" rx="8" ry="6" fill="#f3e2c2" />
      <circle cx="0" cy="-1" r="3" fill={ink} />
      <circle cx="-6" cy="-8" r="2.6" fill={ink} />
      <circle cx="6" cy="-8" r="2.6" fill={ink} />
      <path
        d="M-16 -18 L16 -18 L-16 -38 Z"
        fill="#f2b01e"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-9 -21 L4 -21 L-9 -32 Z"
        fill="#fff8ec"
        stroke={ink}
        strokeWidth="1.5"
      />
      <Label x={0} y={70} size={15}>
        Mira
      </Label>
    </g>
  );
}

/**
 * The exact corners of each panel, in shares of its radius with y upwards.
 * The flat picture and the 3D view both draw from these points.
 */
export function shapeCorners(shape: string): [number, number][] {
  if (shape === 'rectangle')
    return [
      [-1, -0.62],
      [1, -0.62],
      [1, 0.62],
      [-1, 0.62],
    ];
  if (shape === 'parallelogram')
    return [
      [-1, -0.62],
      [0.7, -0.62],
      [1, 0.62],
      [-0.7, 0.62],
    ];
  if (shape === 'square')
    return [
      [-0.76, -0.76],
      [0.76, -0.76],
      [0.76, 0.76],
      [-0.76, 0.76],
    ];
  const sides = shape.includes('triangle')
    ? 3
    : shape.includes('pentagon')
      ? 5
      : 6;
  // Only the isosceles triangle is narrower than a regular shape.
  const wide = shape === 'isosceles-triangle' ? 0.78 : 1;
  return list(sides).map((i) => {
    const angle = Math.PI / 2 + (i * 2 * Math.PI) / sides;
    return [wide * Math.cos(angle), Math.sin(angle)];
  });
}

const polygonPoints = (shape: string, cx: number, cy: number, r: number) =>
  shapeCorners(shape)
    .map(([x, y]) => `${(cx + r * x).toFixed(1)},${(cy - r * y).toFixed(1)}`)
    .join(' ');

function FlatShape({
  shape,
  cx,
  cy,
  r,
  fill,
}: {
  shape: string;
  cx: number;
  cy: number;
  r: number;
  fill: string;
}) {
  return (
    <polygon
      points={polygonPoints(shape, cx, cy, r)}
      fill={fill}
      stroke={ink}
      strokeWidth="3"
      strokeLinejoin="round"
    />
  );
}

/** How far the back of a solid is drawn from its front. */
const DEPTH: Record<string, [number, number]> = {
  cube: [34, -26],
  cuboid: [34, -26],
  'triangular-prism': [58, -30],
  'square-pyramid': [40, -30],
};

/**
 * A solid seen from the front, the right and a little above. It stands on the
 * line y. Dashed lines are the edges behind it, so every edge can be counted.
 */
function SolidShape({
  shape,
  cx,
  y,
}: {
  shape: string;
  cx: number;
  y: number;
}) {
  type Point = readonly [number, number];
  const [dx, dy] = DEPTH[shape] ?? DEPTH.cube;
  const wide =
    shape === 'cuboid' ? 150 : shape === 'triangular-prism' ? 112 : 88;
  // A cube is as tall as it is wide.
  const tall =
    shape === 'cube'
      ? wide
      : shape === 'cuboid'
        ? 76
        : shape === 'triangular-prism'
          ? 84
          : 94;
  const left = cx - (wide + dx) / 2;
  const back = ([px, py]: Point): Point => [px + dx, py + dy];
  const a: Point = [left, y];
  const b: Point = [left + wide, y];
  const faces: [string, Point[]][] = [];
  const hidden: [Point, Point][] = [
    [a, back(a)],
    [back(a), back(b)],
  ];
  if (shape === 'triangular-prism') {
    const top: Point = [left + wide / 2, y - tall];
    faces.push(
      ['#f2b01e', [a, b, top]],
      ['#d9812f', [b, back(b), back(top), top]],
    );
    hidden.push([back(a), back(top)]);
  } else if (shape === 'square-pyramid') {
    // The point is above the middle of the square base.
    const top: Point = [left + (wide + dx) / 2, y + dy / 2 - tall];
    faces.push(['#7fb5b5', [a, b, top]], ['#4f8f8f', [b, back(b), top]]);
    hidden.push([back(a), top]);
  } else {
    const c: Point = [left + wide, y - tall];
    const d: Point = [left, y - tall];
    faces.push(
      ['#e88ca0', [a, b, c, d]],
      ['#f4b8c6', [d, c, back(c), back(d)]],
      ['#c96a86', [b, back(b), back(c), c]],
    );
    hidden.push([back(a), back(d)]);
  }
  return (
    <g stroke={ink} strokeLinejoin="round" strokeLinecap="round">
      {faces.map(([fill, points]) => (
        <polygon
          key={fill}
          points={points.map((point) => point.join(',')).join(' ')}
          fill={fill}
          strokeWidth="3"
        />
      ))}
      {hidden.map(([[x1, y1], [x2, y2]], i) => (
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          strokeWidth="1.8"
          strokeDasharray="4 5"
          opacity="0.55"
        />
      ))}
    </g>
  );
}

const HEADING: Record<string, number> = {
  north: -90,
  east: 0,
  south: 90,
  west: 180,
};
const TURN_DEGREES: Record<string, number> = {
  quarter: 90,
  half: 180,
  'three-quarter': 270,
  full: 360,
};

export function Scene({ level, setup, onSet }: SceneProps) {
  const background = (
    <>
      <Room look="drawing" floor={226} furnished={false} />
      <rect
        x="18"
        y="52"
        width="54"
        height="174"
        fill="#e8cfa3"
        stroke="#b08954"
        strokeWidth="2"
      />
      {list(5).map((i) => (
        <line
          key={i}
          x1="18"
          y1={86 + i * 34}
          x2="72"
          y2={86 + i * 34}
          stroke="#b08954"
          strokeWidth="2"
        />
      ))}
      <Mira x={434} y={150} />
    </>
  );

  if (level.mode === 'turn') {
    const start = HEADING[String(level.goal.startFacing)] ?? -90;
    const swing =
      (TURN_DEGREES[String(setup.amount)] ?? 90) *
      (setup.direction === 'anticlockwise' ? -1 : 1);
    const end = start + swing;
    const cx = 220;
    const cy = 128;
    const point = (degrees: number, r: number) =>
      [
        cx + r * Math.cos((degrees * Math.PI) / 180),
        cy + r * Math.sin((degrees * Math.PI) / 180),
      ] as const;
    return (
      <>
        {background}
        <circle
          cx={cx}
          cy={cy}
          r="88"
          fill="#fff8ec"
          stroke="#b08954"
          strokeWidth="3"
        />
        {(['north', 'east', 'south', 'west'] as const).map((dir) => {
          const [x, y] = point(HEADING[dir], 72);
          return (
            <Label key={dir} x={x} y={y + 6} size={17}>
              {dir[0].toUpperCase()}
            </Label>
          );
        })}
        <Arrow from={[cx, cy]} to={point(start, 48)} color="#9aa7b1" dashed />
        <Arrow from={[cx, cy]} to={point(end, 52)} color="#c0392b" />
        <circle
          cx={cx}
          cy={cy}
          r="9"
          fill="#f2b01e"
          stroke={ink}
          strokeWidth="2"
        />
        <Label x={220} y={30} size={17}>
          {`${DIRECTIONS[String(setup.direction)]?.split(' (')[0] ?? ''} · ${AMOUNTS[String(setup.amount)] ?? ''}`}
        </Label>
        <Label x={220} y={248} size={16}>
          {`${setup.rightAngles} right angles · faces ${FACING[String(setup.facing)] ?? ''}`}
        </Label>
        <rect
          className="ls-game-touch"
          x="132"
          y="40"
          width="176"
          height="176"
          fill="transparent"
          onClick={() =>
            onSet(
              'amount',
              setup.amount === 'quarter'
                ? 'half'
                : setup.amount === 'half'
                  ? 'three-quarter'
                  : setup.amount === 'three-quarter'
                    ? 'full'
                    : 'quarter',
            )
          }
        />
      </>
    );
  }

  if (level.mode === 'lines') {
    const rail = String(setup.railPair);
    const rung = String(setup.rungJoin);
    // Each rail leans by this much, so perpendicular rails meet at 90 degrees.
    const railTilt = rail === 'parallel' ? 0 : rail === 'crossing' ? 14 : 45;
    const rungTilt = rung === 'perpendicular' ? 0 : 24;
    return (
      <>
        {background}
        <rect
          x="96"
          y="24"
          width="264"
          height="196"
          rx="10"
          fill="#fff8ec"
          stroke="#b08954"
          strokeWidth="3"
        />
        <g transform={`rotate(${-railTilt} 180 122)`}>
          <line
            x1="180"
            y1="44"
            x2="180"
            y2="202"
            stroke="#7b5233"
            strokeWidth="10"
            strokeLinecap="round"
          />
        </g>
        <g transform={`rotate(${railTilt} 292 122)`}>
          <line
            x1="292"
            y1="44"
            x2="292"
            y2="202"
            stroke="#7b5233"
            strokeWidth="10"
            strokeLinecap="round"
          />
        </g>
        {list(4).map((i) =>
          rung === 'parallel' ? (
            <line
              key={i}
              x1={206 + i * 20}
              y1="60"
              x2={206 + i * 20}
              y2="186"
              stroke="#c0392b"
              strokeWidth="8"
              strokeLinecap="round"
            />
          ) : (
            <line
              key={i}
              x1="168"
              y1={66 + i * 38}
              x2="304"
              y2={66 + i * 38}
              transform={`rotate(${rungTilt} 236 ${66 + i * 38})`}
              stroke="#c0392b"
              strokeWidth="8"
              strokeLinecap="round"
            />
          ),
        )}
        {/* Square corners only where a rung and the rails really make them. */}
        {rung === 'perpendicular' && rail === 'parallel' && (
          <path
            d="M185 90h14v-20M287 90h-14v-20"
            stroke={ink}
            strokeWidth="3"
            fill="none"
          />
        )}
        <Label x={228} y={248} size={16}>
          {`Rails: ${rail} · Rungs: ${rung} · ${setup.rightAngles} right angles`}
        </Label>
      </>
    );
  }

  if (
    level.mode === 'shape-2d' ||
    level.mode === 'symmetry' ||
    level.mode === 'design-frame'
  ) {
    const shape = String(setup.shape);
    const fold = String(setup.fold ?? 'none');
    return (
      <>
        {background}
        <rect
          x="96"
          y="24"
          width="264"
          height="196"
          rx="10"
          fill="#fff8ec"
          stroke="#b08954"
          strokeWidth="3"
        />
        <FlatShape shape={shape} cx={228} cy={116} r={66} fill="#7fb5b5" />
        {fold === 'vertical' && (
          <line
            x1="228"
            y1="49"
            x2="228"
            y2="198"
            stroke="#c0392b"
            strokeWidth="4"
            strokeDasharray="9 7"
          />
        )}
        {fold === 'horizontal' && (
          <line
            x1="146"
            y1="116"
            x2="310"
            y2="116"
            stroke="#c0392b"
            strokeWidth="4"
            strokeDasharray="9 7"
          />
        )}
        {fold === 'diagonal' && (
          <line
            x1="166"
            y1="54"
            x2="290"
            y2="178"
            stroke="#c0392b"
            strokeWidth="4"
            strokeDasharray="9 7"
          />
        )}
        <Label x={228} y={42} size={17}>
          {SHAPES[shape]?.label ?? 'Shape'}
        </Label>
        <Label x={228} y={248} size={16}>
          {level.mode === 'shape-2d'
            ? `${setup.sides} sides · ${setup.vertices} vertices · ${setup.rightAngles} right angles`
            : `${setup.symmetryLines} symmetry lines · ${fold === 'none' ? 'no fold line' : `fold: ${FOLDS[fold]?.split(' (')[0] ?? fold}`}`}
        </Label>
        <rect
          className="ls-game-touch"
          x="150"
          y="48"
          width="156"
          height="140"
          fill="transparent"
          onClick={() =>
            'symmetryLines' in setup &&
            onSet('symmetryLines', (clamp(setup.symmetryLines, 0, 6) + 1) % 7)
          }
        />
      </>
    );
  }

  const shape = String(setup.shape);
  return (
    <>
      {background}
      <rect
        x="96"
        y="24"
        width="264"
        height="196"
        rx="10"
        fill="#fff8ec"
        stroke="#b08954"
        strokeWidth="3"
      />
      {level.mode === 'structure' && (
        <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
          <polygon points="116,186 292,186 344,146 168,146" fill="#f3e2c0" />
          <polygon points="292,186 344,146 344,172 292,212" fill="#cfae78" />
          <rect x="116" y="186" width="176" height="26" fill="#e8cfa3" />
        </g>
      )}
      <SolidShape
        shape={shape}
        cx={level.mode === 'structure' ? 230 : 228}
        y={level.mode === 'structure' ? 180 : 188}
      />
      <Label x={228} y={42} size={17}>
        {SHAPES[shape]?.label ?? 'Solid'}
      </Label>
      <Label x={228} y={248} size={16}>
        {`${setup.faces} faces · ${setup.vertices} vertices · ${setup.edges} edges`}
      </Label>
    </>
  );
}

const count = (n: unknown, word: string) =>
  `${String(n)} ${word}${Number(n) === 1 ? '' : 's'}`;

export function model({ level, setup }: ModelProps): Model3D {
  const b = bench();
  const { solids, box, disc, ball, plate, cone } = b;
  lawn(b, 6.2, 4.2, '#d9bd8a');
  // The tower Mira is building, a crane mast and a stack of blocks.
  for (let i = 0; i < 3; i++)
    box(
      -2.45,
      0.36 + i * 0.68,
      -1.4,
      1.02 - i * 0.05,
      0.66,
      1.02 - i * 0.05,
      i % 2 ? '#e8cfa3' : '#dcbc86',
      {
        print: { grid: [3, 3], ink: '#b08954' },
      },
    );
  cone(-2.45, 2.36, -1.4, 1.42, 0.66, 1.42, '#c96a2b', {
    sides: 4,
    turn: [45, 0],
  });
  tree(b, 2.65, -1.5, 0.95);
  bush(b, 1.75, -1.7);
  for (const [x, y, color] of [
    [-2.65, 0.15, '#e88ca0'],
    [-2.3, 0.15, '#7fb5b5'],
    [-2.47, 0.45, '#f2b01e'],
  ] as const)
    box(x, y, 1.35, 0.3, 0.3, 0.3, color);
  solids.push(...place(mira(), [2.4, 0, 0.75], 0.75, -26));

  if (level.mode === 'turn') {
    // A map seen from above: north is away from you and east is to the right.
    const start = HEADING[String(level.goal.startFacing)] ?? -90;
    const swing =
      (TURN_DEGREES[String(setup.amount)] ?? 90) *
      (setup.direction === 'anticlockwise' ? -1 : 1);
    const radians = (degrees: number) => (degrees * Math.PI) / 180;
    const point = (degrees: number, r: number) =>
      [Math.cos(radians(degrees)) * r, Math.sin(radians(degrees)) * r] as const;
    disc(0, 0.06, 0, 3.3, 0.1, 3.3, '#b08954');
    disc(0, 0.09, 0, 3.12, 0.1, 3.12, '#fff8ec');
    for (const dir of ['north', 'east', 'south', 'west']) {
      const [x, z] = point(HEADING[dir], 1.33);
      box(x, 0.15, z, 0.34, 0.02, 0.34, '#fff8ec', {
        print: { text: dir[0].toUpperCase(), letters: 0.3, face: 'top' },
        castShadow: false,
      });
    }
    // The grey bar is where the crane began; the dots show the way it swung.
    const [sx, sz] = point(start, 0.55);
    box(sx, 0.17, sz, 1.1, 0.03, 0.08, '#9aa7b1', { turn: [-start, 0] });
    const dots = Math.round(Math.abs(swing) / 15);
    for (let i = 1; i < dots; i++) {
      const [x, z] = point(start + (swing * i) / dots, 0.78);
      ball(x, 0.19, z, 0.08, 0.08, 0.08, '#f2b01e');
    }
    // A square corner for every right angle in the turn.
    for (let q = 0; q < Math.round(Math.abs(swing) / 90); q++) {
      const middle = start + Math.sign(swing) * (q * 90 + 45);
      const [x, z] = point(middle, 0.3);
      box(x, 0.16, z, 0.3, 0.02, 0.3, '#7fd0c4', { turn: [45 - middle, 0] });
    }
    const end = start + swing;
    disc(0, 0.75, 0, 0.2, 1.3, 0.2, '#7b5233');
    const [ex, ez] = point(end, 0.55);
    box(ex, 1.45, ez, 1.7, 0.14, 0.14, '#c0392b', { turn: [-end, 0] });
    const [tx, tz] = point(end, 1.33);
    disc(tx, 1.12, tz, 0.02, 0.6, 0.02, '#172b3a');
    ball(tx, 0.78, tz, 0.16, 0.16, 0.16, '#f2b01e', { metal: true });
    const [bx, bz] = point(end + 180, 0.4);
    box(bx, 1.4, bz, 0.34, 0.34, 0.34, '#5b7180', { turn: [-end, 0] });
    sign(
      b,
      [0.1, 2.35, -1.55],
      [3, 0.66],
      `${DIRECTIONS[String(setup.direction)]?.split(' (')[0] ?? ''}, ${(AMOUNTS[String(setup.amount)] ?? '').toLowerCase()}\nYou say: ${count(setup.rightAngles, 'right angle')}, facing ${String(setup.facing)}`,
      { letters: 0.19 },
    );
    posts(b, 0.1, -1.62, 2.3, 2.05);
  } else if (level.mode === 'lines') {
    const tilt =
      setup.railPair === 'parallel'
        ? 0
        : setup.railPair === 'crossing'
          ? 14
          : 45;
    const cy = 1.35;
    box(0, cy, -0.5, 3.3, 2.55, 0.08, '#fff8ec', {
      print: { grid: [13, 10], ink: '#e2cfa8' },
    });
    box(0, cy, -0.56, 3.44, 2.69, 0.08, '#b08954');
    for (const side of [-1, 1])
      box(side * 0.72, cy, -0.35, 0.13, 2.1, 0.13, '#7b5233', {
        turn: [0, 0, side * -tilt],
      });
    for (let i = 0; i < 4; i++)
      if (setup.rungJoin === 'parallel')
        box(-0.39 + i * 0.26, cy, -0.3, 0.1, 1.65, 0.1, '#c0392b');
      else
        box(0, cy + 0.72 - i * 0.48, -0.3, 1.74, 0.1, 0.1, '#c0392b', {
          turn: [0, 0, setup.rungJoin === 'perpendicular' ? 0 : -24],
        });
    // Square corners only where a rung and the rails really make them.
    if (setup.rungJoin === 'perpendicular' && tilt === 0)
      for (const side of [-1, 1])
        box(side * 0.56, cy + 0.37, -0.3, 0.16, 0.16, 0.05, '#7fd0c4');
    sign(
      b,
      [0, 2.95, -0.5],
      [3.3, 0.34],
      `Rails: ${setup.railPair} · Rungs: ${setup.rungJoin}`,
      {
        letters: 0.17,
      },
    );
  } else if (
    level.mode === 'shape-2d' ||
    level.mode === 'symmetry' ||
    level.mode === 'design-frame'
  ) {
    const shape = String(setup.shape);
    const corners = shapeCorners(shape);
    const r = 0.95;
    const cy = 1.4;
    box(0, cy, -0.5, 3, 2.3, 0.08, '#fff8ec');
    box(0, cy, -0.56, 3.14, 2.44, 0.08, '#b08954');
    posts(b, 0, -0.62, 2.2, 1);
    plate(0, cy, -0.36, r * 2, r * 2, 0.16, '#7fb5b5', {
      outline: corners.map(([x, y]) => [x / 2, y / 2] as const),
    });
    // A dot at every vertex, so corners can be counted.
    for (const [x, y] of corners)
      ball(x * r, cy + y * r, -0.28, 0.12, 0.12, 0.12, '#172b3a');
    const fold = String(setup.fold ?? 'none');
    if (fold !== 'none')
      box(0, cy, -0.25, 2.25, 0.04, 0.04, '#c0392b', {
        turn: [0, 0, fold === 'vertical' ? 90 : fold === 'diagonal' ? -45 : 0],
      });
    sign(
      b,
      [0, 2.95, -0.5],
      [3, 0.4],
      level.mode === 'shape-2d'
        ? `${SHAPES[shape]?.label ?? 'Shape'}: you say ${count(setup.sides, 'side')}`
        : `${SHAPES[shape]?.label ?? 'Shape'}: you say ${count(setup.symmetryLines, 'symmetry line')}`,
      { letters: 0.18 },
    );
  } else {
    const shape = String(setup.shape);
    const roof = level.mode === 'structure';
    const base = roof ? 0.86 : 0.24;
    if (roof)
      box(0, 0.43, 0, 2.2, 0.84, 1.7, '#e8cfa3', {
        print: { grid: [6, 3], ink: '#b08954' },
      });
    else disc(0, 0.12, 0, 3, 0.22, 3, '#b08954');
    const w =
      shape === 'cuboid' ? 2.1 : shape === 'triangular-prism' ? 1.5 : 1.3;
    const h = shape === 'cuboid' ? 1 : 1.3;
    const d =
      shape === 'cuboid' ? 1.1 : shape === 'triangular-prism' ? 1.7 : 1.3;
    const vertices: [number, number, number][] = [];
    if (shape === 'triangular-prism') {
      const triangle = [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0, 0.5],
      ] as const;
      plate(0, base + h / 2, 0, w, h, d, '#f2b01e', { outline: triangle });
      for (const [x, y] of triangle)
        for (const z of [-d / 2, d / 2])
          vertices.push([x * w, base + h / 2 + y * h, z]);
    } else {
      if (shape === 'square-pyramid') {
        // A four-sided cone turned so its square base lines up with the front.
        cone(0, base + h / 2, 0, w * Math.SQRT2, h, w * Math.SQRT2, '#7fb5b5', {
          sides: 4,
          turn: [45, 0],
        });
        vertices.push([0, base + h, 0]);
      } else box(0, base + h / 2, 0, w, h, d, '#e88ca0');
      for (const x of [-w / 2, w / 2])
        for (const z of [-d / 2, d / 2])
          for (const y of shape === 'square-pyramid'
            ? [base]
            : [base, base + h])
            vertices.push([x, y, z]);
    }
    for (const [x, y, z] of vertices)
      ball(x, y, z, 0.13, 0.13, 0.13, '#172b3a');
    sign(
      b,
      [0.1, 2.75, -1.5],
      [3.2, 0.66],
      `${SHAPES[shape]?.label ?? 'Solid'}\nYou say: ${count(setup.faces, 'face')}, ${setup.vertices} vertices, ${count(setup.edges, 'edge')}`,
      { letters: 0.18 },
    );
    posts(b, 0.1, -1.57, 2.4, 2.45);
  }
  return {
    solids,
    focus: [0, 1.1, 0],
    distance: 7,
    sky: '#bfe0f2',
    horizon: '#fdf0d5',
    lighting: 'day',
    sun: [1.4, 3.4, 4.6],
    shadowSpan: 3.8,
  };
}
