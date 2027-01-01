import {
  buildLeftWord,
  buildRightWord,
  buildSentence,
} from '@studytomy/game-engine/verb-foundry';
import type { Model3D, Solid } from '../three-d/model';
import type { ModelProps, SceneProps } from '../scene-kit';
import { Shadow, ball3, box3, useSvgId } from './grade7-kit';
import { stick, table } from './grade7-props';

function PeacockArt({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[-60, -35, -10, 15, 40, 65].map((ang) => (
        <g key={ang} transform={`rotate(${ang})`}>
          <ellipse
            cx="0"
            cy="-16"
            rx="4.5"
            ry="12"
            fill="#2a9d8f"
            stroke="#164e49"
            strokeWidth="1"
          />
          <circle cx="0" cy="-21" r="2.2" fill="#f5c04e" />
          <circle cx="0" cy="-21" r="1" fill="#1e3a8a" />
        </g>
      ))}
      <circle
        cx="0"
        cy="-2"
        r="6"
        fill="#1d6fa3"
        stroke="#fff"
        strokeWidth="1"
      />
    </g>
  );
}

function SwiftsArt({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      stroke="#e2f1ff"
      strokeWidth="2.2"
      fill="none"
      strokeLinecap="round"
    >
      <path d="M-24 -2 q8 -10 14 0 q6 -10 14 0" />
      <path d="M-4 -10 q6 -8 10 0 q5 -8 10 0" />
      <path d="M10 4 q5 -7 9 0 q4 -7 8 0" />
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet, supported }: SceneProps) {
  const id = useSvgId('vf');
  const solved = outcome === 'solved';
  const failed = outcome === 'try-again';
  const sentence = buildSentence(level, setup);
  const hasLeft = 'op' in setup;
  const hasRight = 'trade' in setup;
  const leftWord = hasLeft
    ? buildLeftWord(String(setup.op), String(setup.prefix))
    : '';
  const rightWord = hasRight
    ? buildRightWord(String(setup.trade), String(setup.suffix))
    : '';

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-bench`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3c2d23" />
          <stop offset="100%" stopColor="#1b140f" />
        </linearGradient>
        <radialGradient id={`${id}-hearth`} cx="50%" cy="38%" r="55%">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="480" height="260" fill={`url(#${id}-bench)`} />
      <rect x="0" y="0" width="480" height="260" fill={`url(#${id}-hearth)`} />

      {/* Arched furnace brick backing */}
      <path
        d="M150 112 A90 62 0 0 1 330 112"
        fill="none"
        stroke="#664935"
        strokeWidth="10"
        opacity="0.55"
      />

      {/* Parchment live cast sentence banner */}
      <Shadow dy={4} opacity={0.28}>
        <rect x="22" y="16" width="436" height="48" rx="12" />
      </Shadow>
      <rect
        x="22"
        y="16"
        width="436"
        height="48"
        rx="12"
        fill="#fcf5e6"
        stroke={solved ? '#1d6b3a' : failed ? '#c2410c' : '#d4a353'}
        strokeWidth="2.5"
      />
      <text
        x="240"
        y="46"
        textAnchor="middle"
        fontSize="16"
        fontWeight="800"
        fill={solved ? '#1d6b3a' : '#2a1d13'}
      >
        “{sentence}”
      </text>

      {/* Articulated brass spider Nib */}
      <g transform="translate(240 90)">
        <line
          x1="0"
          y1="-26"
          x2="0"
          y2="-6"
          stroke="#d4a353"
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />
        {[-1, 1].map((side) => (
          <g
            key={side}
            fill="none"
            stroke="#d4a353"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <path d={`M ${side * 8} -3 l ${side * 12} -7 l ${side * 8} 6`} />
            <path d={`M ${side * 10} 0 l ${side * 13} 0 l ${side * 7} 7`} />
            <path d={`M ${side * 8} 4 l ${side * 11} 5 l ${side * 6} 7`} />
          </g>
        ))}
        <ellipse
          cx="0"
          cy="0"
          rx="11"
          ry="8"
          fill="#d4a353"
          stroke="#472d12"
          strokeWidth="1.6"
        />
        <circle cx="-3.5" cy="-1.5" r="1.8" fill="#1e1712" />
        <circle cx="3.5" cy="-1.5" r="1.8" fill="#1e1712" />
        <circle cx="-3" cy="-2" r="0.6" fill="#fff" />
        <circle cx="4" cy="-2" r="0.6" fill="#fff" />
      </g>

      {/* Left riveted iron mould */}
      <g transform="translate(26 106)" opacity={hasLeft ? 1 : 0.35}>
        <Shadow dy={4} opacity={0.25}>
          <rect width="194" height="94" rx="12" />
        </Shadow>
        <rect
          width="194"
          height="94"
          rx="12"
          fill="#463429"
          stroke="#c89b46"
          strokeWidth="2.2"
        />
        {[10, 184].map((rx) => (
          <g key={rx} fill="#c89b46">
            <circle cx={rx} cy="10" r="2.5" />
            <circle cx={rx} cy="84" r="2.5" />
          </g>
        ))}
        <text
          x="97"
          y="20"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="800"
          fill="#f3d69b"
        >
          LEFT MOULD · PREFIX + ACTION
        </text>
        {/* Clickable prefix die (Lift to bare) */}
        <g
          className={hasLeft ? 'ls-game-touch' : undefined}
          onClick={
            hasLeft
              ? () => {
                  const order = ['bare', 'un', 're'];
                  const next =
                    order[(order.indexOf(String(setup.prefix)) + 1) % 3];
                  onSet('prefix', next);
                }
              : undefined
          }
        >
          <rect
            x="16"
            y="30"
            width="68"
            height="44"
            rx="8"
            fill={hasLeft && setup.prefix !== 'bare' ? '#f5b041' : '#5e4a3d'}
            stroke="#d4a353"
            strokeWidth="1.8"
          />
          <text
            x="50"
            y="57"
            textAnchor="middle"
            fontSize="14.5"
            fontWeight="800"
            fill={hasLeft && setup.prefix !== 'bare' ? '#23160c' : '#e6d3bd'}
          >
            {hasLeft
              ? setup.prefix === 'bare'
                ? 'bare'
                : `${String(setup.prefix)}-`
              : '—'}
          </text>
        </g>
        {/* Clickable operation die */}
        <g
          className={hasLeft ? 'ls-game-touch' : undefined}
          onClick={
            hasLeft
              ? () => {
                  const order = ['fold', 'wrap', 'pack', 'lock'];
                  const next = order[(order.indexOf(String(setup.op)) + 1) % 4];
                  onSet('op', next);
                }
              : undefined
          }
        >
          <rect
            x="92"
            y="30"
            width="86"
            height="44"
            rx="8"
            fill="#f7ebd2"
            stroke="#b68a3e"
            strokeWidth="1.8"
          />
          <text
            x="135"
            y="57"
            textAnchor="middle"
            fontSize="14.5"
            fontWeight="800"
            fill="#23160c"
          >
            {hasLeft ? String(setup.op) : '—'}
          </text>
        </g>
        {hasLeft && (
          <text
            x="97"
            y="86"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="#ffe1a8"
          >
            Cast: {leftWord}
          </text>
        )}
      </g>

      {/* Right riveted iron mould */}
      <g transform="translate(260 106)" opacity={hasRight ? 1 : 0.35}>
        <Shadow dy={4} opacity={0.25}>
          <rect width="194" height="94" rx="12" />
        </Shadow>
        <rect
          width="194"
          height="94"
          rx="12"
          fill="#463429"
          stroke="#c89b46"
          strokeWidth="2.2"
        />
        {[10, 184].map((rx) => (
          <g key={rx} fill="#c89b46">
            <circle cx={rx} cy="10" r="2.5" />
            <circle cx={rx} cy="84" r="2.5" />
          </g>
        ))}
        <text
          x="97"
          y="20"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="800"
          fill="#f3d69b"
        >
          RIGHT MOULD · TRADE + SUFFIX
        </text>
        <g
          className={hasRight ? 'ls-game-touch' : undefined}
          onClick={
            hasRight
              ? () => {
                  const order = ['paint', 'print', 'clean', 'read'];
                  const next =
                    order[(order.indexOf(String(setup.trade)) + 1) % 4];
                  onSet('trade', next);
                }
              : undefined
          }
        >
          <rect
            x="16"
            y="30"
            width="86"
            height="44"
            rx="8"
            fill="#f7ebd2"
            stroke="#b68a3e"
            strokeWidth="1.8"
          />
          <text
            x="59"
            y="57"
            textAnchor="middle"
            fontSize="14.5"
            fontWeight="800"
            fill="#23160c"
          >
            {hasRight ? String(setup.trade) : '—'}
          </text>
        </g>
        <g
          className={hasRight ? 'ls-game-touch' : undefined}
          onClick={
            hasRight
              ? () => {
                  const order = ['bare', 'er', 'able'];
                  const next =
                    order[(order.indexOf(String(setup.suffix)) + 1) % 3];
                  onSet('suffix', next);
                }
              : undefined
          }
        >
          <rect
            x="110"
            y="30"
            width="68"
            height="44"
            rx="8"
            fill={hasRight && setup.suffix !== 'bare' ? '#6cc2a0' : '#5e4a3d'}
            stroke="#d4a353"
            strokeWidth="1.8"
          />
          <text
            x="144"
            y="57"
            textAnchor="middle"
            fontSize="14.5"
            fontWeight="800"
            fill={hasRight && setup.suffix !== 'bare' ? '#102b21' : '#e6d3bd'}
          >
            {hasRight
              ? setup.suffix === 'bare'
                ? 'bare'
                : `-${String(setup.suffix)}`
              : '—'}
          </text>
        </g>
        {hasRight && (
          <text
            x="97"
            y="86"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="#c9f5e3"
          >
            Cast: {rightWord}
          </text>
        )}
      </g>

      {/* Bottom cooling tray + L8 bird reveal */}
      <rect
        x="26"
        y="210"
        width="428"
        height="38"
        rx="10"
        fill={solved ? '#1c4d30' : failed ? '#542a1a' : '#2d221b'}
        stroke={solved ? '#5fd48b' : failed ? '#f59e0b' : '#7b5e47'}
        strokeWidth="1.8"
      />
      {solved && level.id === 'verb-foundry-l8' ? (
        <g>
          {setup.trade === 'paint' ? (
            <PeacockArt x={64} y={240} />
          ) : (
            <SwiftsArt x={64} y={230} />
          )}
          <text
            x="260"
            y="233"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="800"
            fill="#fdf6e6"
          >
            {setup.trade === 'paint'
              ? 'Painted peacock fans open! Brush crew unwrapped the silk.'
              : 'Printed swifts scatter! Block crew unpacked the case.'}
          </text>
        </g>
      ) : (
        <text
          x="240"
          y="233"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#fdf6e6"
        >
          {solved ? (
            'Mould struck cleanly! Miniature added to the exhibition case.'
          ) : supported ? (
            <>
              <tspan x="240" y="225">
                Tap a die. Here un- reverses and re- repeats.
              </tspan>
              <tspan x="240" y="240">
                -er names a person. -able means it can be done.
              </tspan>
            </>
          ) : level.mode === 'left' ? (
            'Left mould active · match the operation and history prefix'
          ) : level.mode === 'right' ? (
            'Right mould active · match the trade and word-class suffix'
          ) : (
            'Coupled moulds · pair each emblem with its crew and container'
          )}
        </text>
      )}
    </g>
  );
}

export function model({ setup, outcome }: ModelProps): Model3D {
  const solved = outcome === 'solved';
  const solids: Solid[] = [
    ...table({
      width: 5.0,
      depth: 2.6,
      height: 0.85,
      top: '#4a3527',
      legs: '#2b1e16',
    }),
    // Brick forge hearth backing
    box3([0, 1.55, -1.05], [3.6, 1.4, 0.2], '#5e3c2c', { rough: 0.92 }),
    box3([0, 1.38, -0.92], [2.2, 0.55, 0.14], solved ? '#5fd48b' : '#f59e0b', {
      glow: 0.5,
    }),
    // Hanging enamel foundry lamp
    stick([0, 2.55, 0.05], [0, 2.02, 0.05], 0.025, '#2b1e16'),
    {
      shape: 'cylinder',
      at: [0, 1.94, 0.05],
      size: [0.58, 0.2, 0.58],
      color: '#3b4a42',
      taper: 0.4,
      metal: true,
    },
    ball3([0, 1.85, 0.05], 0.11, '#ffd994', { glow: 1.0 }),
    // Left cast-iron mould + brass dies
    box3([-1.12, 1.0, 0.1], [1.55, 0.24, 0.95], '#3b2e26', {
      metal: true,
      rough: 0.48,
    }),
    box3(
      [-1.48, 1.19, 0.1],
      [0.52, 0.19, 0.52],
      setup.prefix && setup.prefix !== 'bare' ? '#f5b041' : '#705849',
      {
        glow: setup.prefix && setup.prefix !== 'bare' ? 0.28 : 0,
        metal: true,
      },
    ),
    box3([-0.78, 1.19, 0.1], [0.7, 0.19, 0.52], '#f7ebd2'),
    // Right cast-iron mould + brass dies
    box3([1.12, 1.0, 0.1], [1.55, 0.24, 0.95], '#3b2e26', {
      metal: true,
      rough: 0.48,
    }),
    box3([0.78, 1.19, 0.1], [0.7, 0.19, 0.52], '#f7ebd2'),
    box3(
      [1.48, 1.19, 0.1],
      [0.52, 0.19, 0.52],
      setup.suffix && setup.suffix !== 'bare' ? '#6cc2a0' : '#705849',
      {
        glow: setup.suffix && setup.suffix !== 'bare' ? 0.28 : 0,
        metal: true,
      },
    ),
    // Articulated brass spider Nib
    ball3([0, 1.24, -0.35], 0.24, '#d4a353', { metal: true }),
    ball3([0, 1.28, -0.18], 0.12, '#e8bc6b', { metal: true }),
    ...[-1, 1].flatMap((s) => [
      stick([s * 0.1, 1.24, -0.35], [s * 0.34, 1.32, -0.45], 0.03, '#d4a353', {
        metal: true,
      }),
      stick([s * 0.1, 1.24, -0.3], [s * 0.36, 1.26, -0.25], 0.03, '#d4a353', {
        metal: true,
      }),
      stick([s * 0.1, 1.22, -0.25], [s * 0.32, 1.16, -0.12], 0.03, '#d4a353', {
        metal: true,
      }),
    ]),
  ];
  return {
    solids,
    focus: [0, 1.18, 0],
    distance: 4.95,
    lighting: 'stage',
    sky: '#201812',
    horizon: '#4a3322',
    lamps: [
      { at: [0, 1.9, 0.2], color: '#ffd28a', power: 2.8, reach: 7 },
      { at: [0, 1.45, -0.7], color: '#f59e0b', power: 2.0, reach: 5 },
    ],
  };
}
