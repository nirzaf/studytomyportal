import { builtTotal, starLine } from '@studytomy/game-engine/hundreds-observatory';
import {
  Label,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Night } from './backdrops';
import { bench, clamp } from './physics-kit';
import type { Model3D } from '../three-d/model';
import { aster, place } from './cast-3d';
import { sign } from './set-3d';

const gold = '#f2c14e';
const teal = '#2f8f83';
const coral = '#e2574c';

function Owl({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="6" rx="20" ry="24" fill="#7a5c3e" />
      <circle cx="-8" cy="-8" r="9" fill="#fff" />
      <circle cx="8" cy="-8" r="9" fill="#fff" />
      <circle cx="-8" cy="-8" r="4" fill={ink} />
      <circle cx="8" cy="-8" r="4" fill={ink} />
      <path d="M-4 0h8l-4 6z" fill={gold} />
      <path d="M-18 16q18 10 36 0l-4 10q-14 6-28 0z" fill={teal} />
      <Label x={0} y={46} size={15} fill="#fff">
        Aster
      </Label>
    </g>
  );
}

function Sky() {
  return (
    <>
      <Night horizon={224} moon={[438, 34]} />
    </>
  );
}

function BuildColumns({
  hundreds,
  tens,
  ones,
  y = 64,
}: {
  hundreds: number;
  tens: number;
  ones: number;
  y?: number;
}) {
  return (
    <g>
      <Label x={86} y={y - 14} size={16} fill="#fff">
        {`Hundreds: ${hundreds}`}
      </Label>
      <g data-count="hundred">
        {list(clamp(hundreds, 0, 9)).map((i) => (
          <g
            key={i}
            transform={`translate(${34 + (i % 3) * 36} ${y + Math.floor(i / 3) * 36})`}
          >
            <rect
              width="32"
              height="32"
              rx="3"
              fill={teal}
              stroke="#fff"
              strokeWidth="2"
            />
            {/* Ten rows of ten, so one square really holds a hundred. */}
            <path
              d={list(9)
                .map((k) => `M1 ${(k + 1) * 3.2}h30M${(k + 1) * 3.2} 1v30`)
                .join('')}
              stroke="#bfe6df"
              strokeWidth="0.7"
            />
          </g>
        ))}
      </g>
      <Label x={228} y={y - 14} size={16} fill="#fff">
        {`Tens: ${tens}`}
      </Label>
      <g data-count="ten">
        {list(clamp(tens, 0, 19)).map((i) => (
          <g
            key={i}
            transform={`translate(${186 + (i % 10) * 10} ${y + Math.floor(i / 10) * 54})`}
          >
            <rect
              width="7"
              height="46"
              rx="1.5"
              fill={gold}
              stroke="#8a6210"
              strokeWidth="1.5"
            />
            <path
              d={list(9)
                .map((k) => `M0 ${(k + 1) * 4.6}h7`)
                .join('')}
              stroke="#8a6210"
              strokeWidth="0.9"
            />
          </g>
        ))}
      </g>
      <Label x={378} y={y - 14} size={16} fill="#fff">
        {`Ones: ${ones}`}
      </Label>
      <g data-count="one">
        {list(clamp(ones, 0, 19)).map((i) => (
          <rect
            key={i}
            x={330 + (i % 5) * 20}
            y={y + Math.floor(i / 5) * 20}
            width="16"
            height="16"
            rx="3"
            fill={coral}
            stroke="#fff"
            strokeWidth="1.5"
          />
        ))}
      </g>
    </g>
  );
}

function Cluster({
  x,
  number,
  chosen,
  onClick,
}: {
  x: number;
  number: number;
  chosen: boolean;
  onClick?: () => void;
}) {
  return (
    <g>
      <circle
        cx={x}
        cy="86"
        r="52"
        fill={chosen ? '#8a5a12' : '#33477d'}
        stroke={gold}
        strokeWidth="3"
      />
      {/* One column of stars for each digit: hundreds, tens, ones. */}
      {String(number)
        .padStart(3, '0')
        .split('')
        .map((digit, col) =>
          list(Number(digit)).map((i) => (
            <circle
              key={`${col}-${i}`}
              cx={x - 28 + col * 28 + ((i % 2) - 0.5) * 10}
              cy={108 - Math.floor(i / 2) * 12}
              r="4"
              fill={['#8fe0d3', '#ffe08a', '#ffb3a6'][col]}
            />
          )),
        )}
      <rect
        x={x - 48}
        y="118"
        width="96"
        height="40"
        rx="8"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      <Label x={x} y={147} size={26}>
        {String(number)}
      </Label>
      {chosen && (
        <Label x={x} y={180} size={16} fill={gold}>
          Your pick
        </Label>
      )}
      {onClick && (
        <rect
          className="ls-game-touch"
          x={x - 58}
          y="28"
          width="116"
          height="140"
          fill="transparent"
          onClick={onClick}
        />
      )}
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  const g = level.goal;
  if (level.mode === 'compare') {
    return (
      <>
        <Sky />
        <Cluster
          x={125}
          number={Number(g.left)}
          chosen={setup.bigger === 'left'}
          onClick={() => onSet('bigger', 'left')}
        />
        <Cluster
          x={355}
          number={Number(g.right)}
          chosen={setup.bigger === 'right'}
          onClick={() => onSet('bigger', 'right')}
        />
        <Label x={240} y={30} size={17} fill="#fff">
          {`Built: ${setup.hundreds} hundreds, ${setup.tens} tens, ${setup.ones} ones`}
        </Label>
        <Owl x={240} y={206} />
      </>
    );
  }
  if (level.mode === 'order') {
    return (
      <>
        <Sky />
        {[g.a, g.b, g.c].map((n, i) => (
          <Cluster key={i} x={95 + i * 145} number={Number(n)} chosen={false} />
        ))}
        <Label x={240} y={206} size={17} fill="#fff">
          {`Order: ${String(setup.order).replaceAll('-', ' → ')}`}
        </Label>
        <Label x={240} y={234} size={16} fill={gold}>
          {`Middle built: ${setup.hundreds} hundreds, ${setup.tens} tens, ${setup.ones} ones`}
        </Label>
      </>
    );
  }
  if (level.mode === 'jump') {
    const { lo, hi, step } = starLine(g);
    const px = (v: number) => 40 + ((clamp(v, lo, hi) - lo) / (hi - lo)) * 400;
    const pos = Number(setup.position);
    const flag = Number(setup.flag);
    const ticks: number[] = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
    return (
      <>
        <Sky />
        {/* On the grass beside the owl, clear of every flag on the line. */}
        <g data-telescope transform="translate(68 169) scale(.52)">
          <path
            d="M70 120L150 60l14 10-70 62z"
            fill="#5b7180"
            stroke={ink}
            strokeWidth="3"
          />
          <circle
            cx="158"
            cy="64"
            r="14"
            fill={teal}
            stroke={ink}
            strokeWidth="3"
          />
        </g>
        <rect
          x="24"
          y="150"
          width="432"
          height="14"
          fill="#a9743f"
          stroke="#6b4423"
          strokeWidth="3"
        />
        {ticks.map((v) => (
          <g key={v}>
            <path d={`M${px(v)} 150v-14`} stroke="#fff" strokeWidth="3" />
            <Label x={px(v)} y={186} size={15} fill="#fff">
              {String(v)}
            </Label>
          </g>
        ))}
        <g transform={`translate(${px(flag)} 150)`}>
          <path d="M0 0V-56" stroke={coral} strokeWidth="4" />
          <path d="M0-56l32 11-32 11z" fill={coral} />
          <Label x={0} y={-66} size={15} fill="#fff">
            {`Flag ${flag}`}
          </Label>
        </g>
        <g transform={`translate(${px(pos)} 126)`}>
          <path
            d="M0-18l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z"
            fill={gold}
            stroke="#8a6210"
            strokeWidth="2"
          />
          <rect
            x="-21"
            y="21"
            width="42"
            height="20"
            rx="10"
            fill={ink}
            stroke={gold}
            strokeWidth="2"
          />
          <Label x={0} y={36} size={15} fill="#fff">
            {String(pos)}
          </Label>
        </g>
        <Owl x={66} y={210} />
        <Label x={290} y={238} size={16} fill="#fff">
          {tested
            ? `Star at ${pos}, flag at ${flag}`
            : `Start ${g.from} on the star line`}
        </Label>
      </>
    );
  }
  const total = builtTotal(setup);
  return (
    <>
      <Sky />
      <path
        d="M150 224a90 70 0 0 1 180 0z"
        fill="#33477d"
        stroke={gold}
        strokeWidth="3"
        opacity="0.55"
      />
      <BuildColumns
        hundreds={Number(setup.hundreds ?? 0)}
        tens={Number(setup.tens ?? 0)}
        ones={Number(setup.ones ?? 0)}
      />
      <rect
        x="148"
        y="196"
        width="184"
        height="42"
        rx="8"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      <Label x={240} y={224} size={18}>
        {level.mode === 'design-split'
          ? tested
            ? `You built ${total}`
            : 'Design 430 to 460'
          : tested
            ? `You built ${total}`
            : `Target ${g.target}`}
      </Label>
      <Owl x={62} y={206} />
    </>
  );
}

/** Everything is built from one small cube, so ten and a hundred look right. */
const CUBE = 0.066;

export function model({ level, setup }: ModelProps): Model3D {
  const b = bench();
  const { solids, box, ball, disc, ring, rod, plate } = b;
  const g = level.goal;
  // The hilltop deck and its boards.
  disc(0, -0.12, 0, 6.2, 0.24, 4.2, '#2f4a3c');
  disc(0, 0.02, 0, 5.5, 0.08, 3.6, '#6d4c33');
  // Telescope on a tripod, aimed at the sky.
  for (const [x, z] of [
    [-2.62, 0.95],
    [-2.1, 1.05],
    [-2.32, 0.55],
  ])
    rod(x, 0.06, -2.34, 0.95, z, 0.05, '#7a5230');
  ball(-2.34, 0.98, 0.85, 0.18, 0.18, 0.18, '#d9a441', { metal: true });
  disc(-2.3, 1.12, 0.85, 0.2, 1, 0.2, '#3f6f8f', { turn: [0, 0, -52] });
  disc(-1.9, 1.44, 0.85, 0.27, 0.18, 0.27, '#d9a441', {
    turn: [0, 0, -52],
    metal: true,
  });
  solids.push(...place(aster(), [2.35, 0.06, 0.55], 0.72, -24));

  if (level.mode === 'jump') {
    const { lo, hi, step } = starLine(g);
    const at = (v: number) =>
      -2.15 + ((clamp(v, lo, hi) - lo) / (hi - lo)) * 4.3;
    box(0, 0.95, -0.4, 4.7, 0.12, 0.2, '#a9743f');
    for (const x of [-2, 0, 2]) disc(x, 0.48, -0.4, 0.1, 0.9, 0.1, '#6b4423');
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
      box(at(v), 1.06, -0.4, 0.03, 0.12, 0.22, '#fff3d6');
      box(at(v), 0.74, -0.28, 0.36, 0.2, 0.03, '#fff8ec', {
        print: { text: String(v), letters: 0.13 },
      });
    }
    const flag = Number(setup.flag);
    disc(at(flag), 1.55, -0.45, 0.045, 1.1, 0.045, '#e2574c');
    plate(at(flag) + 0.24, 1.94, -0.45, 0.46, 0.32, 0.03, '#e2574c', {
      outline: [
        [-0.5, -0.5],
        [0.5, 0],
        [-0.5, 0.5],
      ],
    });
    sign(b, [at(flag), 2.32, -0.45], [0.66, 0.24], `Flag ${flag}`, {
      letters: 0.13,
    });
    const pos = Number(setup.position);
    plate(at(pos), 1.34, -0.28, 0.42, 0.42, 0.1, '#ffcf4a', {
      outline: STAR,
      glow: 0.4,
    });
    box(at(pos), 1.1, -0.2, 0.36, 0.18, 0.04, '#172b3a', {
      print: { text: String(pos), ink: '#ffffff', letters: 0.13 },
    });
  } else {
    // The place-value board: flats of a hundred, rods of ten and single cubes.
    const hundreds = clamp(Math.round(Number(setup.hundreds)) || 0, 0, 9);
    const tens = clamp(Math.round(Number(setup.tens)) || 0, 0, 19);
    const ones = clamp(Math.round(Number(setup.ones)) || 0, 0, 19);
    const z = -0.62;
    const ten = CUBE * 10;
    const base = 0.42;
    box(-0.1, 1.55, z - 0.08, 4.5, 2.7, 0.1, '#22335f');
    for (const x of [-1.6, 1.4])
      disc(x, 0.16, z - 0.08, 0.14, 0.36, 0.3, '#6b4423');
    for (const x of [0.16, 1.32])
      box(x, 1.55, z - 0.02, 0.025, 2.6, 0.02, '#8fa3d6');
    [
      [-1.08, 2.2, `Hundreds: ${hundreds}`],
      [0.74, 1.05, `Tens: ${tens}`],
      [1.74, 0.76, `Ones: ${ones}`],
    ].forEach(([x, w, text]) =>
      box(Number(x), 2.72, z, Number(w), 0.24, 0.04, '#fff8ec', {
        print: { text: String(text), letters: 0.15 },
      }),
    );
    for (let i = 0; i < hundreds; i++)
      box(
        -1.8 + (i % 3) * (ten + 0.06),
        base + ten / 2 + Math.floor(i / 3) * (ten + 0.06),
        z,
        ten,
        ten,
        CUBE,
        '#4fc4b0',
        { print: { grid: [10, 10], ink: '#0f5c50' } },
      );
    for (let i = 0; i < tens; i++)
      box(
        0.28 + (i % 10) * (CUBE + 0.036),
        base + ten / 2 + Math.floor(i / 10) * (ten + 0.1),
        z,
        CUBE,
        ten,
        CUBE,
        '#f2c14e',
        { print: { grid: [1, 10], ink: '#8a6210' } },
      );
    for (let i = 0; i < ones; i++)
      box(
        1.5 + (i % 5) * 0.12,
        base + CUBE / 2 + Math.floor(i / 5) * 0.12,
        z,
        CUBE,
        CUBE,
        CUBE,
        '#e2574c',
        { glow: 0.4 },
      );
    if (level.mode === 'compare' || level.mode === 'order') {
      const shown: [number, boolean][] =
        level.mode === 'compare'
          ? [
              [Number(g.left), setup.bigger === 'left'],
              [Number(g.right), setup.bigger === 'right'],
            ]
          : String(setup.order)
              .split('-')
              .map((n) => [Number(n), false]);
      shown.forEach(([n, chosen], i) => {
        const x = -0.1 + (i - (shown.length - 1) / 2) * 1.5;
        ring(x, 3.32, z, 0.9, 0.05, 0.9, chosen ? '#ffcf4a' : '#5a6da8', {
          turn: [0, 90],
          glow: chosen ? 0.5 : 0.1,
        });
        sign(b, [x, 3.32, z + 0.06], [0.86, 0.36], String(n), {
          letters: 0.27,
          frame: chosen ? '#ffcf4a' : '#5a6da8',
        });
        if (level.mode === 'order' && i)
          plate(x - 0.75, 3.32, z + 0.06, 0.2, 0.2, 0.04, '#ffcf4a', {
            outline: [
              [-0.5, -0.5],
              [0.5, 0],
              [-0.5, 0.5],
            ],
          });
      });
    } else
      sign(b, [-0.1, 3.16, z], [1.5, 0.34], `Target ${g.target ?? g.total}`, {
        letters: 0.22,
      });
  }
  return {
    solids,
    lighting: 'stage',
    stars: true,
    sky: '#131b3d',
    horizon: '#3d4a86',
    distance: 7,
    focus: [0, 1.4, 0],
    lamps: [
      { at: [-1.4, 3.4, 2.4], color: '#ffe6b8', power: 9, reach: 10 },
      { at: [2.2, 2.6, 2.2], color: '#ffe6b8', power: 6, reach: 9 },
    ],
    shadowSpan: 4,
  };
}

/** A five-pointed star, drawn as shares of its size. */
const STAR = Array.from({ length: 10 }, (_, i) => {
  const angle = (i * Math.PI) / 5;
  const r = i % 2 ? 0.21 : 0.5;
  return [Math.sin(angle) * r, Math.cos(angle) * r] as const;
});
