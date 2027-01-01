import { useId } from 'react';
import type { Model3D } from '../three-d/model';
import {
  sentenceForge,
  sentenceForgeBuilt,
  sentenceForgeChoices,
  sentenceForgePrompt,
} from '@studytomy/game-engine/sentence-forge';
import {
  Label,
  ink,
  list,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { mabel, place } from './cast-3d';
import { bench } from './physics-kit';
import { room, sign } from './set-3d';

function wrap(text: string, max: number): string[] {
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > max) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines.slice(0, 4);
}

function Wrapped({
  x,
  y,
  text,
  size = 14,
  max = 42,
  fill = ink,
}: {
  x: number;
  y: number;
  text: string;
  size?: number;
  max?: number;
  fill?: string;
}) {
  const lines = wrap(text, max);
  return (
    <text
      x={x}
      y={y - ((lines.length - 1) * size * 1.15) / 2}
      textAnchor="middle"
      fontSize={size}
      fontWeight="700"
      fill={fill}
    >
      {lines.map((line, i) => (
        <tspan key={`${i}-${line}`} x={x} dy={i === 0 ? 0 : size * 1.15}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

const BLOCKS = [
  '#c0392b',
  '#2e7d6b',
  '#7b5ea7',
  '#d98a1f',
  '#3a86c8',
  '#b85c38',
];

/** Mabel the mole blacksmith with goggles, apron and hammer. */
function Mabel({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse
        cx="0"
        cy="28"
        rx="21"
        ry="25"
        fill="#4a4a55"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-13 16h26l4 34h-34z"
        fill="#8a5a33"
        stroke={ink}
        strokeWidth="1.5"
      />
      <circle
        cx="0"
        cy="-4"
        r="20"
        fill="#5d5d68"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="-17"
        cy="-18"
        r="6"
        fill="#4a4a55"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="17"
        cy="-18"
        r="6"
        fill="#4a4a55"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="7" rx="10" ry="8" fill="#d9a0a8" />
      <circle cx="-7" cy="-8" r="2.4" fill="#ffffff" />
      <circle cx="7" cy="-8" r="2.4" fill="#ffffff" />
      <circle cx="-6.6" cy="-7.6" r="1.2" fill={ink} />
      <circle cx="7.4" cy="-7.6" r="1.2" fill={ink} />
      <path
        d="M-20 -16q20 -10 40 0"
        stroke="#b8860b"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <circle
        cx="-8"
        cy="-17"
        r="6"
        fill="none"
        stroke="#b8860b"
        strokeWidth="2.5"
      />
      <circle
        cx="8"
        cy="-17"
        r="6"
        fill="none"
        stroke="#b8860b"
        strokeWidth="2.5"
      />
      <ellipse cx="0" cy="4" rx="4" ry="3" fill="#b85c70" />
      <path
        d="M-5 11q5 4 10 0"
        stroke={ink}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <g transform="translate(28 26) rotate(24)">
        <rect
          x="-3"
          y="0"
          width="6"
          height="26"
          fill="#8a5a33"
          stroke={ink}
          strokeWidth="1.5"
        />
        <rect
          x="-12"
          y="-12"
          width="24"
          height="13"
          rx="3"
          fill="#9aa5b1"
          stroke={ink}
          strokeWidth="1.5"
        />
      </g>
      <Label x={0} y={68} size={15} fill="#ffe9c7">
        Mabel
      </Label>
    </g>
  );
}

function Anvil({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-34 -12h44l22 8-22 8h-16v12h14v10h-44v-10h14v-12h-12z"
        fill="#5d6b7a"
        stroke={ink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="-30"
        y="24"
        width="52"
        height="8"
        fill="#7b5233"
        stroke={ink}
        strokeWidth="1.5"
      />
    </g>
  );
}

export function Scene(props: SceneProps) {
  const { level, setup, onSet, readOnly, outcome } = props;
  const id = useId();
  const choices = sentenceForgeChoices(level, setup);
  const editable = !readOnly && outcome !== 'solved';
  const controls = sentenceForge.controls(level, setup);
  const solved = outcome === 'solved';
  const rowGap = choices.length > 3 ? 33 : 38;
  return (
    <>
      <defs>
        <linearGradient id={`${id}-forge`} x2="0" y2="1">
          <stop stopColor="#3a2e3f" />
          <stop offset="1" stopColor="#6b4a2f" />
        </linearGradient>
        <linearGradient id={`${id}-block`} x2="0" y2="1">
          <stop stopColor={solved ? '#c2540c' : '#5d6f82'} />
          <stop offset="1" stopColor={solved ? '#8f3a06' : '#3d4b5a'} />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop stopColor="#ff9a3c" stopOpacity={solved ? 0.75 : 0.4} />
          <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-coals`}>
          <stop stopColor="#ffd94d" />
          <stop offset="0.6" stopColor="#e67e22" />
          <stop offset="1" stopColor="#c0392b" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-forge)`} />
      {/* Stone wall, furnace and hanging tools */}
      <g stroke="#fff" strokeWidth="1.2" opacity=".07" fill="none">
        {list(9).map((i) => (
          <path
            key={i}
            d={`M0 ${i * 26}h480M${20 + (i % 2) * 34} ${i * 26}v26M${132 + (i % 2) * 30} ${i * 26}v26M${250 + (i % 2) * 34} ${i * 26}v26M${372 + (i % 2) * 30} ${i * 26}v26`}
          />
        ))}
      </g>
      <circle cx="424" cy="206" r="92" fill={`url(#${id}-glow)`} />
      <path
        d="M372 230v-34a52 52 0 0 1 104 0v34z"
        fill="#1f1826"
        stroke="#8c7466"
        strokeWidth="6"
      />
      <ellipse cx="424" cy="224" rx="44" ry="15" fill={`url(#${id}-coals)`} />
      <path
        d="M392 222q4-20 14-24q-2 12 8 14q0-20 14-30q-2 16 8 22q4-6 4-12q12 14 8 30z"
        fill="#ffb23e"
        opacity=".85"
      />
      <rect y="228" width="480" height="32" fill="#2e2433" />
      <path d="M0 229h480" stroke="#fff" opacity=".14" />
      <path d="M368 14h104" stroke="#8a5a33" strokeWidth="5" />
      <g stroke="#aab4bf" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M384 16v26m-5 8l5-8 5 8" />
        <path d="M456 16v22a7 7 0 1 0 .1 0" />
      </g>
      <rect
        x="16"
        y="12"
        width="336"
        height="88"
        rx="10"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="3"
      />
      <Wrapped
        x={184}
        y={60}
        text={
          level.mode === 'classes'
            ? sentenceForgePrompt(level)
            : sentenceForgeBuilt(level, setup).replace('Forged: ', '')
        }
        size={14.5}
        max={41}
      />
      <Mabel x={414} y={96} />
      {choices.map((choice, index) => {
        const y = 122 + index * rowGap;
        const control = controls.find((c) => c.key === choice.key);
        return (
          <g key={choice.key}>
            <rect
              x="18"
              y={y - 15}
              width="344"
              height="30"
              rx="7"
              fill={`url(#${id}-block)`}
              stroke={solved ? '#ffc07a' : ink}
              strokeWidth="2"
            />
            <circle
              cx="36"
              cy={y}
              r="6"
              fill="#fff8ec"
              stroke={ink}
              strokeWidth="1.5"
            />
            <Wrapped
              x={202}
              y={y + 5}
              text={choice.chosen}
              size={14}
              max={40}
              fill="#ffffff"
            />
            {editable && control?.kind === 'choice' && (
              <rect
                className="ls-game-touch"
                x="14"
                y={y - 16}
                width="352"
                height="32"
                fill="transparent"
                onClick={() => {
                  const at = control.options.findIndex(
                    (o) => o.value === choice.value,
                  );
                  onSet(
                    choice.key,
                    control.options[(at + 1) % control.options.length].value,
                  );
                }}
              />
            )}
          </g>
        );
      })}
      <Anvil x={414} y={194} />
      <Label x={414} y={248} size={13} fill="#fff8ec">
        {outcome === 'solved' ? 'Forged!' : 'Word blocks'}
      </Label>
    </>
  );
}

export function Tools(props: SceneProps) {
  const { level, setup, readOnly, outcome } = props;
  return (
    <>
      <p>{sentenceForgePrompt(level)}</p>
      <p aria-live={readOnly ? undefined : 'polite'}>
        <strong>{sentenceForgeBuilt(level, setup)}</strong>
      </p>
      {!readOnly && outcome !== 'solved' && (
        <p>Choose each word block below, or tap a block to change it.</p>
      )}
    </>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const { solids, box, ball, disc, cone, rod } = b;
  const solved = outcome === 'solved';
  room(b, 6.2, 3.6, 3.2, {
    wall: '#7d6a72',
    floor: '#8a6b55',
    trim: '#4a3a38',
  });
  // The furnace: a brick hood over a bed of glowing coals.
  box(2.2, 0.75, -1.25, 1.35, 1.5, 0.9, '#9c5a44', {
    print: { grid: [5, 7], ink: '#6e3a2c' },
  });
  cone(2.2, 1.95, -1.3, 1.7, 0.9, 1.3, '#6e4a40', { sides: 4, turn: [45, 0] });
  box(2.2, 0.72, -0.79, 0.86, 0.74, 0.04, '#2a1a1c');
  for (let i = 0; i < 7; i++)
    ball(
      1.88 + (i % 4) * 0.21,
      0.44 + Math.floor(i / 4) * 0.13,
      -0.75,
      0.24,
      0.18,
      0.12,
      i % 2 ? '#ff8a2a' : '#ffd24a',
      {
        glow: 0.55,
        castShadow: false,
      },
    );
  sign(
    b,
    [-0.65, 2.12, -1.5],
    [3.9, 1.35],
    level.mode === 'classes'
      ? sentenceForgePrompt(level)
      : sentenceForgeBuilt(level, setup).replace('Forged: ', ''),
    { letters: 0.26 },
  );
  // Word blocks on the workbench, glowing once the sentence is forged.
  box(-0.65, 0.62, 0.2, 4.6, 0.12, 0.95, '#a8693c');
  for (const x of [-2.75, 1.45])
    for (const z of [-0.14, 0.54]) box(x, 0.28, z, 0.13, 0.56, 0.13, '#7b4a28');
  const choices = sentenceForgeChoices(level, setup);
  const gap = 4.5 / choices.length;
  choices.forEach((choice, index) => {
    const x = -0.65 + (index - (choices.length - 1) / 2) * gap;
    box(x, 0.98, 0.2, gap - 0.14, 0.6, 0.5, solved ? '#c2540c' : '#52677b', {
      rough: 0.5,
      glow: solved ? 0.35 : undefined,
      print: { text: choice.chosen, ink: '#ffffff', letters: 0.24 },
    });
  });
  // The anvil and hammer.
  disc(1.3, 0.2, 1.3, 0.46, 0.4, 0.46, '#7b4a28');
  box(1.3, 0.47, 1.3, 0.26, 0.16, 0.24, '#4d5965', { rough: 0.4 });
  box(1.3, 0.62, 1.3, 0.66, 0.15, 0.3, '#65737f', { rough: 0.4 });
  rod(1.12, 0.76, 1.5, 0.84, 1.3, 0.05, '#a8693c');
  box(1.12, 0.77, 1.3, 0.16, 0.15, 0.26, '#3d4853', { rough: 0.4 });
  solids.push(...place(mabel(), [2.45, 0, 0.85], 0.78, -26));
  return {
    solids,
    focus: [0, 1.15, 0],
    distance: 7.2,
    sky: '#4a3a4a',
    horizon: '#c98a5a',
    lighting: 'day',
    lamps: [{ at: [2.1, 0.8, -0.3], color: '#ff9a3c', power: 1.1, reach: 3 }],
    sun: [1.4, 3.4, 4.6],
    shadowSpan: 3.8,
  };
}

export function Opening() {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={`${id}-night`} x2="0" y2="1">
          <stop stopColor="#2e2433" />
          <stop offset="1" stopColor="#6b4a2f" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop stopColor="#ffd94d" />
          <stop offset="1" stopColor="#c0392b" />
        </radialGradient>
      </defs>
      <rect width="480" height="180" fill={`url(#${id}-night)`} />
      <rect y="150" width="480" height="30" fill="#241b29" />
      <ellipse cx="76" cy="146" rx="58" ry="22" fill={`url(#${id}-glow)`} />
      <rect
        x="128"
        y="16"
        width="252"
        height="62"
        rx="10"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="3"
      />
      <Label x={254} y={44} size={23}>
        The Sentence Forge
      </Label>
      <Label x={254} y={68} size={15}>
        Word classes · tense · joining
      </Label>
      {['noun', 'verb', 'because', 'dug'].map((word, index) => (
        <g key={word}>
          <rect
            x={128 + index * 62}
            y={104 + (index % 2) * 10}
            width="56"
            height="30"
            rx="7"
            fill={BLOCKS[index % BLOCKS.length]}
            stroke={ink}
            strokeWidth="2"
          />
          <Label
            x={156 + index * 62}
            y={124 + (index % 2) * 10}
            size={14}
            fill="#ffffff"
          >
            {word}
          </Label>
        </g>
      ))}
      <Anvil x={76} y={104} />
      <Mabel x={416} y={84} scale={0.92} />
    </>
  );
}
