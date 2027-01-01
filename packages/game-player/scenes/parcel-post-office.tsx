import { parcelTotal } from '@studytomy/game-engine/parcel-post-office';
import {
  Label,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
  fitSize,
  textWidth,
} from '../scene-kit';
import { Room as Backdrop } from './backdrops';
import { bench, clamp } from './physics-kit';
import type { Model3D } from '../three-d/model';
import { milo, place } from './cast-3d';
import { room, sign } from './set-3d';

const darkBrown = '#6b4423';
const blue = '#2f6f8f';
const gold = '#f2c14e';

function Mole({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="8" rx="21" ry="24" fill="#5d4a3a" />
      <ellipse cx="0" cy="2" rx="13" ry="11" fill="#d9b48f" />
      <circle
        cx="-6"
        cy="-2"
        r="5"
        fill="none"
        stroke={ink}
        strokeWidth="2.5"
      />
      <circle cx="6" cy="-2" r="5" fill="none" stroke={ink} strokeWidth="2.5" />
      <circle cx="-6" cy="-2" r="1.8" fill={ink} />
      <circle cx="6" cy="-2" r="1.8" fill={ink} />
      <ellipse cx="0" cy="6" rx="4" ry="3" fill="#c97b8a" />
      <path d="M-16-12q16-14 32 0l-3 7h-26z" fill={blue} />
      <rect x="-19" y="-7" width="38" height="5" rx="2" fill="#1d4a61" />
      <Label x={0} y={48} size={15}>
        Milo
      </Label>
    </g>
  );
}

function Room({ bare = false }: { bare?: boolean }) {
  if (bare) return <Backdrop look="post" floor={204} />;
  return (
    <>
      <Backdrop look="post" floor={204} />
      <rect
        x="366"
        y="18"
        width="98"
        height="64"
        rx="6"
        fill="#fff"
        stroke={darkBrown}
        strokeWidth="3"
      />
      <Label x={415} y={46} size={16}>
        POST
      </Label>
      <Label x={415} y={68} size={14}>
        QAR stamps
      </Label>
      {list(4).map((i) => (
        <rect
          key={i}
          x={24 + i * 34}
          y="22"
          width="28"
          height="22"
          rx="3"
          fill={i % 2 ? gold : '#e8a2a2'}
          stroke={darkBrown}
          strokeWidth="2"
        />
      ))}
    </>
  );
}

function Parcel({
  x,
  y,
  w,
  label,
  color = '#c98a3d',
}: {
  x: number;
  y: number;
  w: number;
  label: string;
  color?: string;
}) {
  const size = fitSize([label], w < 60 ? 13 : 16, w - 16);
  // The tag grows with its words, but never past the parcel.
  const tag = Math.min(Math.max(68, textWidth(label, size) + 12), w - 6);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x={-w / 2}
        y={-w / 2}
        width={w}
        height={w}
        rx="5"
        fill={color}
        stroke={darkBrown}
        strokeWidth="3"
      />
      <path
        d={`M0 ${-w / 2}v${w}M${-w / 2} 0h${w}`}
        stroke={darkBrown}
        strokeWidth="2.5"
      />
      <rect
        x={-tag / 2}
        y="-14"
        width={tag}
        height="28"
        rx="4"
        fill="#fff"
        stroke={ink}
        strokeWidth="2"
      />
      <Label x={0} y={6} size={size}>
        {label}
      </Label>
    </g>
  );
}

/** Some stories weigh parcels and some count money. */
const amountLabel = (goal: SceneProps['level']['goal'], value: unknown) =>
  goal.unit === 'QAR' || goal.kind === 'change' ? `QAR ${value}` : `${value} g`;

function ColumnBoard({
  top,
  bottom,
  sign,
  setup,
  note,
}: {
  top: string;
  bottom: string;
  sign: string;
  setup: SceneProps['setup'];
  note: string;
}) {
  const digits = [setup.hundreds, setup.tens, setup.ones];
  // Each digit stands under its own place, so 1000 needs a fourth column.
  const places = ['1000s', '100s', '10s', '1s'].slice(
    -Math.max(3, top.length, bottom.length),
  );
  const step = places.length > 3 ? 44 : 55;
  const columnX = (fromRight: number) =>
    (places.length > 3 ? 332 : 315) - fromRight * step;
  return (
    <g>
      <rect
        x="150"
        y="52"
        width="210"
        height="142"
        rx="10"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      {places.map((h, i) => (
        <Label
          key={h}
          x={columnX(places.length - 1 - i)}
          y={76}
          size={places.length > 3 ? 13 : 15}
          fill={blue}
        >
          {h}
        </Label>
      ))}
      <Label x={165} y={138} size={22}>
        {sign}
      </Label>
      {[top, bottom].map((row, r) =>
        row
          .padStart(places.length, ' ')
          .split('')
          .map((d, i) => (
            <Label
              key={`${r}-${i}`}
              x={columnX(places.length - 1 - i)}
              y={104 + r * 34}
              size={26}
            >
              {d.trim()}
            </Label>
          )),
      )}
      <path d="M168 146h176" stroke={ink} strokeWidth="3" />
      {digits.map((d, i) => (
        <g key={i}>
          <rect
            x={columnX(2 - i) - step / 2 + 4}
            y="152"
            width={step - 8}
            height="36"
            rx="6"
            fill="#fdf3d8"
            stroke={gold}
            strokeWidth="3"
          />
          <Label x={columnX(2 - i)} y={178} size={24}>
            {String(d ?? 0)}
          </Label>
        </g>
      ))}
      <Label x={255} y={218} size={15}>
        {note}
      </Label>
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const g = level.goal;
  if (level.mode === 'parcels') {
    const groups = [
      {
        n: clamp(Number(setup.small), 0, 4),
        label: '120 g',
        color: '#e8a2a2',
        size: 50,
      },
      {
        n: clamp(Number(setup.medium), 0, 4),
        label: '200 g',
        color: '#c98a3d',
        size: 57,
      },
      {
        n: clamp(Number(setup.large), 0, 4),
        label: '320 g',
        color: '#8fb573',
        size: 64,
      },
    ];
    return (
      <>
        <Room bare />
        <rect x="86" y="190" width="376" height="14" fill={darkBrown} />
        <Label x={240} y={36} size={18}>
          {`Van shelf: exactly ${g.target} g`}
        </Label>
        {/* Each size has its own stack, two wide and two high at most. */}
        <g data-count="parcel">
          {groups.map((grp, gi) =>
            list(grp.n).map((i) => (
              <Parcel
                key={`${gi}-${i}`}
                x={150 + gi * 124 + ((i % 2) - 0.5) * (grp.size + 2)}
                y={190 - grp.size * (Math.floor(i / 2) + 0.5) - 1.5}
                w={grp.size - 2}
                label={grp.label}
                color={grp.color}
              />
            )),
          )}
        </g>
        <Mole x={54} y={206} />
        <Label x={278} y={238} size={17}>
          {tested
            ? `Your load: ${parcelTotal(setup)} g`
            : `${setup.small} small, ${setup.medium} medium, ${setup.large} large`}
        </Label>
      </>
    );
  }
  if (level.mode === 'design-parcels') {
    const first = Number(setup.first);
    const second = Number(setup.second);
    return (
      <>
        <Room bare />
        <Label x={240} y={36} size={18}>
          Design a pair totalling 700 g
        </Label>
        <Parcel
          x={140}
          y={128}
          w={56 + first / 12}
          label={`${first} g`}
          color="#e8a2a2"
        />
        <Parcel
          x={340}
          y={128}
          w={56 + second / 12}
          label={`${second} g`}
          color="#8fb573"
        />
        <Mole x={54} y={206} />
        <Label x={278} y={238} size={17}>
          {tested
            ? `Together: ${first + second} g`
            : 'One at least 200 g heavier'}
        </Label>
      </>
    );
  }
  if (level.mode === 'missing') {
    const change = g.kind === 'change';
    return (
      <>
        <Room />
        <Parcel x={82} y={104} w={92} label={amountLabel(g, g.known)} />
        <Label x={82} y={172} size={15}>
          {change ? 'Parcel price' : 'Known parcel'}
        </Label>
        <ColumnBoard
          top={String(g.total)}
          bottom={String(g.known)}
          sign="−"
          setup={setup}
          note={
            change
              ? `Change from QAR ${g.total}`
              : `Whole ${g.total} g, find the missing part`
          }
        />
        <Mole x={428} y={206} />
        <Label x={255} y={238} size={15}>
          {!tested
            ? 'Whole − known = ?'
            : setup.method === 'add-back'
              ? 'Check: add back'
              : setup.method === 'double'
                ? 'Check: double it'
                : 'Check: subtract again'}
        </Label>
      </>
    );
  }
  const isAdd = level.mode === 'add';
  const amount = (value: unknown) => amountLabel(g, value);
  return (
    <>
      <Room />
      <Parcel x={78} y={86} w={84} label={amount(g.a)} />
      <Parcel x={78} y={168} w={72} label={amount(g.b)} color="#8fb573" />
      <ColumnBoard
        top={String(g.a)}
        bottom={String(g.b)}
        sign={isAdd ? '+' : '−'}
        setup={setup}
        note={
          isAdd
            ? `Regrouping: ${String(setup.regroup).replaceAll('-', ' ')}`
            : `Exchange: ${String(setup.exchange).replaceAll('-', ' ')}`
        }
      />
      <Mole x={428} y={206} />
    </>
  );
}

export function model({ level, setup }: ModelProps): Model3D {
  const b = bench();
  const { solids, box, disc, ball } = b;
  const g = level.goal;
  room(b, 5.6, 3.4, 3, {
    wall: '#f1dfbd',
    floor: '#c79a63',
    trim: '#8a5a2f',
  });
  // The counter, with panels on its front.
  box(0, 0.42, 0, 4.7, 0.84, 0.95, '#a9743f');
  for (let i = 0; i < 5; i++)
    box(-1.84 + i * 0.92, 0.42, 0.48, 0.78, 0.6, 0.03, '#bd8650');
  box(0, 0.88, 0, 4.9, 0.1, 1.15, '#6b4423', { rough: 0.35 });
  const top = 0.93;
  /** A tied parcel whose label says what it weighs or costs. */
  const parcel = (
    x: number,
    y: number,
    z: number,
    size: number,
    color: string,
    label: string,
  ) => {
    box(x, y + size / 2, z, size, size, size, color, { rough: 0.9 });
    box(x, y + size / 2, z, size * 0.12, size * 1.012, size * 1.012, '#6b4423');
    box(
      x,
      y + size * 0.5,
      z + size / 2 + 0.012,
      size * 0.86,
      size * 0.4,
      0.02,
      '#fff8ec',
      { print: { text: label, letters: 0.15 } },
    );
  };
  solids.push(...place(milo(), [2.2, 0, 0.95], 0.72, -26));

  if (level.mode === 'parcels') {
    sign(b, [0, 2.45, -1.55], [2.7, 0.42], `Van shelf: exactly ${g.target} g`, {
      letters: 0.19,
    });
    (
      [
        [setup.small, 0.42, '#eba9a2', 120],
        [setup.medium, 0.5, '#d29a55', 200],
        [setup.large, 0.58, '#96bd78', 320],
      ] as const
    ).forEach(([count, size, color, mass], kind) => {
      for (let i = 0; i < clamp(Number(count) || 0, 0, 4); i++)
        parcel(
          -1.55 + kind * 1.4 + ((i % 2) - 0.5) * (size + 0.04),
          top + Math.floor(i / 2) * size,
          0,
          size,
          color,
          `${mass} g`,
        );
    });
  } else if (level.mode === 'design-parcels') {
    sign(b, [0, 2.45, -1.55], [2.9, 0.42], `A pair totalling ${g.total} g`, {
      letters: 0.19,
    });
    [setup.first, setup.second].forEach((mass, i) =>
      parcel(
        i ? 1 : -1,
        top,
        0,
        0.42 + clamp(Number(mass) || 0, 0, 900) / 1500,
        i ? '#96bd78' : '#eba9a2',
        `${mass} g`,
      ),
    );
  } else {
    // The column board: the two numbers and the answer being built.
    const whole = Number(g.a ?? g.total);
    const other = Number(g.b ?? g.known);
    const operator = level.mode === 'add' ? '+' : '−';
    const digits = [setup.hundreds, setup.tens, setup.ones].map((d) =>
      clamp(Math.round(Number(d)) || 0, 0, 9),
    );
    box(-0.35, 1.98, -1.6, 2.7, 1.72, 0.08, '#6b4423');
    box(-0.35, 1.98, -1.54, 2.56, 1.58, 0.05, '#fff8ec');
    const cell = (text: string, col: number, y: number, h = 0.34) =>
      box(-0.55 + col * 0.52, y, -1.5, 0.46, h, 0.03, '#fff8ec', {
        print: { text, letters: h * 0.8 },
        castShadow: false,
      });
    ['H', 'T', 'O'].forEach((name, i) => cell(name, i, 2.62, 0.22));
    [whole, other].forEach((n, row) =>
      String(n)
        .split('')
        .reverse()
        .forEach((digit, place) => cell(digit, 2 - place, 2.32 - row * 0.36)),
    );
    cell(operator, -1, 1.96);
    box(-0.25, 1.75, -1.49, 2.1, 0.025, 0.02, '#172b3a');
    digits.forEach((digit, col) =>
      box(-0.55 + col * 0.52, 1.48, -1.49, 0.44, 0.4, 0.04, '#ffe3a3', {
        print: { text: String(digit), letters: 0.3 },
      }),
    );
    parcel(-1.55, top, 0, 0.72, '#d29a55', amountLabel(g, whole));
    parcel(
      -0.55,
      top,
      0,
      clamp((0.72 * other) / Math.max(whole, 1), 0.44, 0.72),
      '#96bd78',
      amountLabel(g, other),
    );
    // The answer again as place-value stamps: count each pile.
    digits.forEach((digit, col) => {
      const x = 0.4 + col * 0.52;
      box(x, top + 0.02, 0.1, 0.44, 0.03, 0.5, '#fff8ec');
      box(x, top + 0.08, 0.42, 0.42, 0.13, 0.03, '#172b3a', {
        print: { text: ['100s', '10s', '1s'][col], ink: '#fff', letters: 0.1 },
      });
      for (let i = 0; i < digit; i++)
        disc(
          x,
          top + 0.07 + i * 0.085,
          0.1,
          0.34,
          0.07,
          0.34,
          ['#2f6f8f', '#f2c14e', '#c0392b'][col],
        );
    });
  }
  // A brass bell and the post sign.
  disc(1.98, top + 0.03, -0.22, 0.26, 0.05, 0.26, '#6b4423');
  ball(1.98, top + 0.1, -0.22, 0.22, 0.2, 0.22, '#e3b04b', { metal: true });
  sign(b, [2.15, 2.45, -1.55], [0.86, 0.42], 'POST', {
    board: '#c0392b',
    ink: '#ffffff',
    frame: '#f2c14e',
    letters: 0.24,
  });
  return {
    solids,
    lighting: 'day',
    sky: '#f6ead0',
    horizon: '#e9d2a6',
    distance: 6.6,
    focus: [0, 1.05, 0],
    shadowSpan: 3.6,
  };
}
