import { useId } from 'react';
import type { Model3D } from '../three-d/model';
import {
  wordGarden,
  wordGardenBuilt,
  wordGardenChoices,
  wordGardenPrompt,
} from '@studytomy/game-engine/word-garden';
import {
  Label,
  ink,
  list,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Outdoor } from './backdrops';
import { hazel, place } from './cast-3d';
import { bench } from './physics-kit';
import { bush, lawn, posts, sign, tree } from './set-3d';

const FLOWERS = [
  '#d94f70',
  '#f2b01e',
  '#7b5ea7',
  '#2e9e6b',
  '#3a86c8',
  '#e67e22',
];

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

/** Hazel the hedgehog gardener with a leaf hat and watering can. */
function Hazel({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* One spiky coat behind the head and body */}
      <path
        d={`M${list(33)
          .map((i) => {
            const angle = ((i * 7.5 - 120) * Math.PI) / 180;
            const reach = i % 2 ? 35 : 25;
            return `${Math.round(Math.sin(angle) * reach)} ${Math.round(2 - Math.cos(angle) * reach)}`;
          })
          .join('L')}L16 44H-16z`}
        fill="#6b4a2f"
        stroke={ink}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <ellipse
        cx="0"
        cy="26"
        rx="22"
        ry="24"
        fill="#8a6844"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="34" rx="13" ry="16" fill="#f3e2c7" />
      <circle
        cx="0"
        cy="-4"
        r="20"
        fill="#f3e2c7"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-14 -20q14 -12 28 0q-14 6 -28 0z"
        fill="#2e9e6b"
        stroke={ink}
        strokeWidth="1.5"
      />
      <circle cx="-7" cy="-7" r="2.4" fill={ink} />
      <circle cx="7" cy="-7" r="2.4" fill={ink} />
      <ellipse cx="0" cy="2" rx="4.5" ry="3.5" fill={ink} />
      <path
        d="M-6 9q6 5 12 0"
        stroke={ink}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <g transform="translate(26 34)">
        <path
          d="M-8 0h18l-3 16h-12z"
          fill="#3a86c8"
          stroke={ink}
          strokeWidth="1.5"
        />
        <path
          d="M10 2l12 -8M-8 4l-10 -4"
          stroke="#3a86c8"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
      <Label x={0} y={66} size={15}>
        Hazel
      </Label>
    </g>
  );
}

/** One bed per row: a bud while the words are being chosen, then a bloom. */
function Plant({
  x,
  y,
  colour,
  open,
}: {
  x: number;
  y: number;
  colour: string;
  open: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(.76)`}>
      <path
        d="M-12 6h24l-4 15h-16z"
        fill="#b85c38"
        stroke={ink}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M-14 4h28v5h-28z"
        fill="#d17a52"
        stroke={ink}
        strokeWidth="1.4"
      />
      <path d="M0 4V-8" stroke="#2e7d4f" strokeWidth="3.5" />
      <path
        d="M0 0q-10-1-12-9q10-1 12 9zM0 0q10-1 12-9q-10-1-12 9z"
        fill="#43b581"
        stroke={ink}
        strokeWidth="1"
      />
      {open ? (
        <>
          {list(6).map((i) => (
            <circle
              key={i}
              cx={Math.round(Math.cos((i * Math.PI) / 3) * 70) / 10}
              cy={-12 + Math.round(Math.sin((i * Math.PI) / 3) * 70) / 10}
              r="5.4"
              fill={colour}
              stroke={ink}
              strokeWidth="1"
            />
          ))}
          <circle cy="-12" r="4.6" fill="#fff3b0" stroke={ink} />
        </>
      ) : (
        <path
          d="M0-22q8 7 5 13q-5 4-10 0q-3-6 5-13z"
          fill={colour}
          stroke={ink}
          strokeWidth="1.4"
        />
      )}
    </g>
  );
}

export function Scene(props: SceneProps) {
  const { level, setup, onSet, readOnly, outcome } = props;
  const choices = wordGardenChoices(level, setup);
  const editable = !readOnly && outcome !== 'solved';
  const controls = wordGarden.controls(level, setup);
  const rowGap = choices.length > 3 ? 33 : 38;
  return (
    <>
      <Outdoor look="meadow" horizon={196} sun={[446, 34]} clouds={false} />
      {/* A tilled bed behind the word rows */}
      <path
        d="M8 108h362l8 140q-190 12-378 0z"
        fill="#8a5d38"
        stroke="#6d4727"
        strokeWidth="2"
      />
      <rect
        x="16"
        y="10"
        width="336"
        height="84"
        rx="10"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="3"
      />
      <Wrapped
        x={184}
        y={57}
        text={wordGardenPrompt(level)}
        size={15}
        max={40}
      />
      <Hazel x={412} y={118} />
      {choices.map((choice, index) => {
        const y = (choices.length > 3 ? 130 : 134) + index * rowGap;
        const control = controls.find((c) => c.key === choice.key);
        return (
          <g key={choice.key}>
            <rect
              x="66"
              y={y - 15}
              width="296"
              height="30"
              rx="8"
              fill="#fff8ec"
              stroke="#7b5233"
              strokeWidth="2"
            />
            <Plant
              x={40}
              y={y}
              colour={FLOWERS[index % FLOWERS.length]}
              open={outcome === 'solved'}
            />
            <Wrapped
              x={214}
              y={y + 5}
              text={choice.chosen}
              size={14}
              max={38}
            />
            {editable && control?.kind === 'choice' && (
              <rect
                className="ls-game-touch"
                x="10"
                y={y - 16}
                width="356"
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
      <Label x={412} y={248} size={13}>
        {outcome === 'solved' ? 'In bloom!' : 'In bud'}
      </Label>
    </>
  );
}

export function Tools(props: SceneProps) {
  const { level, setup, readOnly, outcome } = props;
  return (
    <>
      <p>{wordGardenPrompt(level)}</p>
      <p aria-live={readOnly ? undefined : 'polite'}>
        <strong>{wordGardenBuilt(level, setup)}</strong>
      </p>
      {!readOnly && outcome !== 'solved' && (
        <p>
          Plant each seed with the choices below, or tap a bed to change it.
        </p>
      )}
    </>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const { solids, box, ball, disc } = b;
  const open = outcome === 'solved';
  lawn(b, 6.2, 3.8);
  // A picket fence along the back.
  for (const y of [0.32, 0.66]) box(0, y, -1.7, 6, 0.07, 0.05, '#f2e6cf');
  for (let i = 0; i < 16; i++)
    box(-2.9 + i * 0.387, 0.48, -1.66, 0.17, 0.92, 0.05, '#fff8ec');
  tree(b, 2.6, -1.3, 0.95);
  bush(b, -2.7, -1.2);
  sign(b, [-0.45, 2.05, -0.95], [3.7, 1.1], wordGardenPrompt(level), {
    letters: 0.24,
  });
  posts(b, -0.45, -1.03, 3, 1.6);
  // One raised bed for each choice, with its words on the front.
  const choices = wordGardenChoices(level, setup);
  const gap = 4.6 / choices.length;
  const wide = Math.min(gap - 0.12, 1.4);
  choices.forEach((choice, index) => {
    const x = -0.45 + (index - (choices.length - 1) / 2) * gap;
    const petal = FLOWERS[index % FLOWERS.length];
    box(x, 0.24, 0.35, wide, 0.5, 0.7, '#a8693c');
    box(x, 0.48, 0.35, wide - 0.1, 0.06, 0.6, '#5b3a22');
    for (const [dx, high] of [
      [-0.34, 0.42],
      [0, 0.6],
      [0.34, 0.36],
    ]) {
      const at = x + dx * wide;
      const top = 0.5 + high;
      disc(at, 0.5 + high / 2, 0.35, 0.045, high, 0.045, '#3f8a4c');
      ball(at - 0.09, 0.5 + high * 0.45, 0.35, 0.2, 0.06, 0.1, '#56a85f', {
        turn: [0, 0, -24],
      });
      if (open)
        for (let p = 0; p < 5; p++) {
          const angle = (p * 2 * Math.PI) / 5 + 0.3;
          ball(
            at + Math.cos(angle) * 0.1,
            top + Math.sin(angle) * 0.1,
            0.38,
            0.13,
            0.13,
            0.07,
            petal,
          );
        }
      else ball(at, top, 0.35, 0.13, 0.2, 0.13, petal);
      if (open) ball(at, top, 0.42, 0.1, 0.1, 0.06, '#ffd45c');
    }
    sign(b, [x, 0.27, 0.76], [wide - 0.06, 0.48], choice.chosen, {
      letters: 0.2,
    });
  });
  solids.push(...place(hazel(), [2.5, 0, 0.7], 0.78, -26));
  return {
    solids,
    focus: [0, 1.05, 0],
    distance: 7,
    sky: '#a9dbf5',
    horizon: '#fdf6dc',
    lighting: 'day',
    sun: [1.4, 3.4, 4.6],
    shadowSpan: 3.8,
  };
}

export function Opening() {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={`${id}-dawn`} x2="0" y2="1">
          <stop stopColor="#8fd4ee" />
          <stop offset="1" stopColor="#eaf7dc" />
        </linearGradient>
      </defs>
      <rect width="480" height="180" fill={`url(#${id}-dawn)`} />
      <circle
        cx="52"
        cy="38"
        r="24"
        fill="#ffd94d"
        stroke={ink}
        strokeWidth="2"
      />
      <rect y="146" width="480" height="34" fill="#7a5230" />
      <rect y="138" width="480" height="12" fill="#43b581" />
      <rect
        x="118"
        y="18"
        width="244"
        height="62"
        rx="10"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="3"
      />
      <Label x={240} y={46} size={24}>
        The Word Garden
      </Label>
      <Label x={240} y={70} size={15}>
        Clues · synonyms · prefixes
      </Label>
      <Plant x={70} y={112} colour={FLOWERS[0]} open />
      <Plant x={140} y={116} colour={FLOWERS[1]} open />
      <Plant x={210} y={112} colour={FLOWERS[2]} open />
      <Plant x={280} y={116} colour={FLOWERS[3]} open />
      <Hazel x={398} y={82} scale={0.92} />
    </>
  );
}
