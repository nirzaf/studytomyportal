import { useId } from 'react';
import type { Model3D } from '../three-d/model';
import {
  lanternControls,
  lanternIndex,
  lanternLabel,
} from '@studytomy/game-engine/clue-lanterns';
import {
  Label,
  ink,
  list,
  type ModelProps,
  type SceneProps,
  fitSize,
} from '../scene-kit';
import { Night } from './backdrops';
import { flicker, place } from './cast-3d';
import { bench } from './physics-kit';
import { bush, fir, lawn, sign } from './set-3d';

const GLOWS = ['#f2b01e', '#e86a92', '#5ec8d8', '#9b7ede'];
const LANTERN_X = [92, 212, 332];

/** Flicker the firefly detective, with hat, scarf and magnifying glass. */
function Flicker({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse
        cx="-20"
        cy="-8"
        rx="18"
        ry="9"
        fill="#cfe8f5"
        opacity="0.85"
        transform="rotate(-28 -20 -8)"
      />
      <ellipse
        cx="20"
        cy="-8"
        rx="18"
        ry="9"
        fill="#cfe8f5"
        opacity="0.85"
        transform="rotate(28 20 -8)"
      />
      <ellipse
        cx="0"
        cy="24"
        rx="13"
        ry="17"
        fill="#ffe066"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse
        cx="0"
        cy="4"
        rx="14"
        ry="15"
        fill="#5b4a8a"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="0"
        cy="-16"
        r="13"
        fill="#f7d9a8"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-16 -24h32l-4 -6h-24z"
        fill="#3a3f4a"
        stroke={ink}
        strokeWidth="1.5"
      />
      <rect
        x="-10"
        y="-38"
        width="20"
        height="10"
        rx="3"
        fill="#3a3f4a"
        stroke={ink}
        strokeWidth="1.5"
      />
      <circle cx="-5" cy="-17" r="2.2" fill={ink} />
      <circle cx="5" cy="-17" r="2.2" fill={ink} />
      <path
        d="M-4 -9q4 3 8 0"
        stroke={ink}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-13 -4h26l-3 8h-20z"
        fill="#c0392b"
        stroke={ink}
        strokeWidth="1.5"
      />
      <circle
        cx="24"
        cy="14"
        r="11"
        fill="#dff3fb"
        fillOpacity="0.55"
        stroke="#b8860b"
        strokeWidth="3"
      />
      <line
        x1="17"
        y1="22"
        x2="9"
        y2="32"
        stroke="#b8860b"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Label x={0} y={58} size={14} fill="#fff3d6">
        Flicker
      </Label>
    </g>
  );
}

function wrap(text: string, max: number): string[] {
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > max) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

function Lantern({
  x,
  y,
  colour,
  short,
  lit = true,
}: {
  x: number;
  y: number;
  colour: string;
  short: string;
  lit?: boolean;
}) {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <radialGradient id={`${id}g`}>
          <stop stopColor={colour} stopOpacity=".75" />
          <stop offset="1" stopColor={colour} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}b`} cx=".42" cy=".38">
          <stop stopColor="#fffbe6" />
          <stop offset="1" stopColor={lit ? colour : '#b9b3a6'} />
        </radialGradient>
      </defs>
      <path d="M0-54v24" stroke="#d9c9a3" strokeWidth="2.5" />
      {lit && <circle r="58" fill={`url(#${id}g)`} />}
      <ellipse
        rx="34"
        ry="30"
        fill={`url(#${id}b)`}
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-17-26q-13 26 0 52M17-26q13 26 0 52"
        stroke={ink}
        strokeWidth="1.3"
        fill="none"
        opacity=".35"
      />
      <path
        d="M-13-36h26l3 9h-32zM-16 27h32l-3 9h-26z"
        fill="#7b5233"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Label x={0} y={5} size={13}>
        {short}
      </Label>
    </g>
  );
}

function NightGarden({ id, height }: { id: string; height: number }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#1d2a52" />
          <stop offset="1" stopColor="#3d5a80" />
        </linearGradient>
      </defs>
      <rect width="480" height={height} fill={`url(#${id})`} />
      {list(26).map((i) => (
        <circle
          key={i}
          cx={(i * 67) % 480}
          cy={(i * 41) % Math.max(60, height - 90)}
          r={1.4 + (i % 3) * 0.7}
          fill="#ffe9a8"
          opacity="0.8"
        />
      ))}
      <circle cx="448" cy="30" r="17" fill="#f7ead0" />
      <circle cx="441" cy="25" r="14" fill="#24355f" />
      <path d={`M0 ${height - 34}q120 -26 240 -8t240 4v38H0z`} fill="#23402f" />
      <path
        d="M-6 34q150 -22 300 -6t192 2"
        stroke="#4a3220"
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
    </>
  );
}

/** A paper card with its words centred, whatever their length. */
function Card({ x, text }: { x: number; text: string }) {
  const lines = wrap(text, 16);
  return (
    <g>
      <path d={`M${x} 122v12`} stroke="#d9c9a3" strokeWidth="2.5" />
      <rect
        x={x - 58}
        y="132"
        width="116"
        height="84"
        rx="9"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="2"
      />
      <text
        x={x}
        textAnchor="middle"
        fontSize={fitSize(lines, lines.length > 4 ? 11.5 : 12.2, 106)}
        fontWeight="700"
        fill={ink}
      >
        {lines.map((line, index) => (
          <tspan
            key={index}
            x={x}
            y={
              178.5 +
              (index - (lines.length - 1) / 2) * (lines.length > 4 ? 14 : 15.5)
            }
          >
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

export function Scene({ level, setup, onSet, readOnly, outcome }: SceneProps) {
  const controls = lanternControls(level);
  return (
    <>
      <Night horizon={228} moon={[446, 34]}>
        <path
          d="M-6 34q150-22 300-6t92 2"
          stroke="#4a3220"
          strokeWidth="9"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M40 28q14-18 30-16q-4 16-30 16zM270 24q14-16 30-12q-6 14-30 12zM150 22q-4-16 8-22q8 12-8 22z"
          fill="#2f5a45"
        />
      </Night>
      {controls.map((control, index) => {
        const x = LANTERN_X[index] ?? 92 + index * 120;
        return (
          <g key={control.key}>
            <Lantern
              x={x}
              y={86}
              colour={GLOWS[index % GLOWS.length]}
              short={control.short}
              lit={outcome === 'solved'}
            />
            <Card
              x={x}
              text={lanternLabel(level, control.key, setup[control.key])}
            />
            {!readOnly && (
              <rect
                className="ls-game-touch"
                x={x - 56}
                y="30"
                width="112"
                height="184"
                fill="transparent"
                onClick={() => {
                  const current = lanternIndex(
                    level,
                    control.key,
                    setup[control.key],
                  );
                  const next =
                    control.options[(current + 1) % control.options.length];
                  if (next) onSet(control.key, next.value);
                }}
              />
            )}
          </g>
        );
      })}
      <Flicker x={432} y={158} scale={0.92} />
      <Label x={212} y={248} size={15} fill="#fff3d6">
        {outcome === 'solved'
          ? 'Every lantern is lit!'
          : 'Infer · Prove · Predict'}
      </Label>
    </>
  );
}

export function Tools({ level, setup, readOnly }: SceneProps) {
  const controls = lanternControls(level);
  return (
    <>
      <p>
        <strong>Your deduction so far:</strong>{' '}
        {controls
          .map(
            (control) =>
              `${control.short.toLowerCase()} — ${lanternLabel(level, control.key, setup[control.key])}`,
          )
          .join('; ')}
        .
      </p>
      {!readOnly && (
        <p>
          Change any lantern below, or tap a lantern in the picture to try its
          next idea.
        </p>
      )}
    </>
  );
}

export function Opening() {
  const id = useId();
  return (
    <>
      <style>{`@media (prefers-reduced-motion: no-preference) {
        @keyframes lantern-sway {0%,100% {transform:rotate(-2deg)} 50% {transform:rotate(2deg)}}
        .lantern-sway {transform-origin:240px 20px;animation:lantern-sway 3.2s ease-in-out infinite}
      }`}</style>
      <NightGarden id={id} height={180} />
      <g className="lantern-sway">
        <Lantern x={110} y={92} colour={GLOWS[0]} short="Feeling" />
        <Lantern x={225} y={92} colour={GLOWS[2]} short="Evidence" />
        <Lantern x={340} y={92} colour={GLOWS[1]} short="Next step" />
      </g>
      <Flicker x={432} y={104} scale={0.85} />
    </>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const { solids, ball, disc, cone, rod } = b;
  const solved = outcome === 'solved';
  lawn(b, 6.2, 3.8, '#3f7a5c');
  fir(b, -2.6, -1.35, 1.15, '#1f5a4a');
  fir(b, -1.7, -1.55, 0.9, '#27695a');
  fir(b, 1.75, -1.5, 1, '#1f5a4a');
  bush(b, 2.6, -1.3, 1, '#2f6f56');
  // The branch that holds the lanterns, on two forked posts.
  for (const x of [-2.6, 1.55])
    disc(x, 1.35, -0.45, 0.14, 2.7, 0.14, '#6b4a30', { taper: 0.75 });
  rod(-2.8, 2.66, 1.75, 2.72, -0.45, 0.12, '#6b4a30');
  for (const [x, y] of [
    [-2.2, 2.78],
    [-0.2, 2.8],
    [1.2, 2.84],
  ])
    ball(x, y, -0.45, 0.42, 0.18, 0.3, '#3f8a5c');
  const controls = lanternControls(level);
  controls.forEach((control, index) => {
    const x = -1.95 + index * 1.42;
    const color = GLOWS[index % GLOWS.length];
    rod(x, 2.66, x, 2.4, -0.45, 0.025, '#d8c08a');
    cone(x, 2.32, -0.45, 0.42, 0.2, 0.42, '#5b4028', { sides: 6 });
    disc(x, 1.99, -0.45, 0.38, 0.46, 0.38, color, {
      sides: 6,
      clear: 0.35,
      glow: solved ? 0.9 : 0.35,
      castShadow: false,
    });
    ball(x, 1.95, -0.45, 0.15, 0.24, 0.15, '#fff3c4', {
      glow: solved ? 1.6 : 0.8,
    });
    disc(x, 1.73, -0.45, 0.42, 0.07, 0.42, '#5b4028', { sides: 6 });
    // The clue chosen for this lantern hangs below it.
    sign(b, [x, 1.44, -0.36], [1.24, 0.26], control.short, {
      board: color,
      letters: 0.17,
    });
    sign(
      b,
      [x, 0.74, -0.3],
      [1.24, 1.02],
      lanternLabel(level, control.key, setup[control.key]),
      { letters: 0.16 },
    );
    for (const side of [-0.5, 0.5])
      rod(x + side, 1.33, x + side, 1.24, -0.34, 0.02, '#d8c08a');
  });
  // Fireflies over the grass and by the firs, clear of the clue cards.
  for (const [x, y, z] of [
    [-2.75, 1.7, 0.4],
    [-2.2, 0.22, 1.2],
    [-1.1, 0.16, 1.5],
    [0.1, 0.2, 1.1],
    [1.1, 0.14, 1.55],
    [2.1, 2.3, -0.9],
    [2.75, 1.9, -0.6],
  ])
    ball(x, y, z, 0.05, 0.05, 0.05, '#ffe57a', { glow: 1.5 });
  solids.push(...place(flicker(), [2.45, 0, 0.6], 0.8, -26));
  return {
    solids,
    focus: [0, 1.35, 0],
    distance: 6.6,
    sky: '#16264a',
    horizon: '#4a5f8c',
    lighting: 'night',
    lamps: [
      ...controls.slice(0, 3).map((_, index) => ({
        at: [-1.95 + index * 1.42, 1.7, 0.7] as const,
        color: '#ffe0a3',
        power: solved ? 2.6 : 1.9,
        reach: 4,
      })),
      { at: [2.3, 1.4, 1.5], color: '#ffe9a8', power: 2, reach: 4 },
    ],
    sun: [1.4, 3.4, 4.6],
    shadowSpan: 3.8,
  };
}
