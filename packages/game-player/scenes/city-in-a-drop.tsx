import { logBase, minus, power } from '@studytomy/game-engine/words';
import { useState } from 'react';
import { formatScale, routeStartExp } from '@studytomy/game-engine/city-in-a-drop';
import type { Model3D, Solid } from '../three-d/model';
import { Powers, type ModelProps, type SceneProps } from '../scene-kit';
import { Shadow, Tab, ball3, bar, box3, disc3, useSvgId } from './grade7-kit';
import { stick, table } from './grade7-props';

const torus3 = (
  at: readonly [number, number, number],
  d: number,
  tube: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ shape: 'torus', at, size: [d, tube, d], color, ...extra });

function MiniatureArt({ levelId, route }: { levelId: string; route: string }) {
  if (levelId.endsWith('-l8')) {
    return route === 'pipe' ? (
      <g stroke="#0e3148" strokeWidth="1.6" fill="none">
        {/* Etched ladder inside the pipe */}
        <line x1="106" y1="68" x2="106" y2="112" />
        <line x1="130" y1="68" x2="130" y2="112" />
        {[76, 86, 96, 106].map((y) => (
          <line key={y} x1="106" y1={y} x2="130" y2={y} />
        ))}
      </g>
    ) : (
      <g>
        {/* Paper boat along outer gutter */}
        <path
          d="M90 100 L146 100 L136 112 L100 112 Z"
          fill="#fffaf0"
          stroke="#153c52"
          strokeWidth="1.5"
        />
        <path
          d="M118 76 L118 100 L138 96 Z"
          fill="#e6f4fa"
          stroke="#153c52"
          strokeWidth="1.3"
        />
      </g>
    );
  }
  if (levelId.endsWith('-l5')) {
    return (
      <g stroke="#0f334a" strokeWidth="1.6" fill="none">
        <circle cx="118" cy="96" r="24" opacity="0.6" />
        <line x1="118" y1="96" x2="118" y2="76" strokeWidth="2.4" />
        <line x1="118" y1="96" x2="132" y2="96" strokeWidth="2" />
      </g>
    );
  }
  if (levelId.endsWith('-l2') || levelId.endsWith('-l3')) {
    return (
      <rect
        x="92"
        y="80"
        width="52"
        height="32"
        rx="4"
        fill="#fffaf0"
        stroke="#12405c"
        strokeWidth="1.5"
        opacity="0.82"
      />
    );
  }
  // Tiny skyline silhouette
  return (
    <g fill="#0e3852" opacity="0.16">
      <rect x="78" y="100" width="12" height="24" />
      <rect x="94" y="88" width="16" height="36" />
      <rect x="114" y="76" width="12" height="48" />
      <rect x="130" y="92" width="14" height="32" />
      <rect x="148" y="104" width="10" height="20" />
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet, supported }: SceneProps) {
  const id = useSvgId('cd');
  const [stepIdx, setStepIdx] = useState<number | null>(null);
  const solved = outcome === 'solved';
  const failed = outcome === 'try-again';
  const base =
    level.mode === 'focus' ? Number(setup.wheel) : Number(level.goal.base);
  const startExp = level.mode === 'focus' ? 0 : routeStartExp(level, setup);
  const pin = Number(setup.pin);
  const targetBase = Number(level.goal.base);
  const targetExp = Number(level.goal.targetExp);
  const targetStr = formatScale(targetBase, targetExp);
  const d = level.mode === 'focus' ? 0 : Number(setup.lens);
  const endExp =
    level.mode === 'focus'
      ? pin
      : level.mode === 'splice'
        ? startExp + d
        : startExp - d;
  const shownExp = stepIdx === 0 ? startExp : endExp;
  const observedStr = formatScale(base, shownExp);
  const rx = (e: number) => 44 + ((e + 4) / 12) * 392;
  const railY = 203;
  const eqIndex =
    level.mode === 'focus'
      ? `${power(base, pin)} = ${formatScale(base, pin)}`
      : `${power(base, startExp)} ${level.mode === 'splice' ? '×' : '÷'} ${power(base, d)} = ${power(base, endExp)}`;
  const eqLog = `${logBase(base)}(${observedStr}) = ${minus(shownExp)}`;

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f1f33" />
          <stop offset="60%" stopColor="#1e3f5c" />
          <stop offset="100%" stopColor="#2c5370" />
        </linearGradient>
        <radialGradient id={`${id}-drop`} cx="34%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#f0fbff" />
          <stop offset="50%" stopColor="#7bc9de" />
          <stop offset="100%" stopColor="#1c5674" />
        </radialGradient>
        <clipPath id={`${id}-lens`}>
          <circle cx="118" cy="96" r="59" />
        </clipPath>
      </defs>

      <rect x="0" y="0" width="480" height="260" fill={`url(#${id}-sky)`} />
      {/* Rain streaks across twilight pane */}
      <g stroke="#b6e3f5" strokeWidth="1.2" opacity="0.18">
        {[24, 62, 194, 240, 310, 386, 444].map((x, i) => (
          <line
            key={x}
            x1={x}
            y1={(i * 23) % 70}
            x2={x - 10}
            y2={((i * 23) % 70) + 46}
          />
        ))}
      </g>
      {/* Warm window bokeh */}
      {[
        [46, 32, 10, '#f9d876'],
        [442, 42, 12, '#79d6e8'],
        [392, 24, 6, '#f7b267'],
        [198, 28, 7, '#b6eef7'],
      ].map(([cx, cy, r, fill]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={Number(cx)}
          cy={Number(cy)}
          r={Number(r)}
          fill={String(fill)}
          opacity="0.2"
        />
      ))}

      {/* Brass-bezelled crystal droplet lens */}
      <Shadow dy={5} opacity={0.3}>
        <circle cx="118" cy="96" r="68" />
      </Shadow>
      <circle
        cx="118"
        cy="96"
        r="68"
        fill="#0b1826"
        stroke="#d4a353"
        strokeWidth="4.5"
      />
      <circle cx="118" cy="96" r="61" fill={`url(#${id}-drop)`} />
      <g clipPath={`url(#${id}-lens)`}>
        <MiniatureArt
          levelId={level.id}
          route={String(setup.route ?? 'pipe')}
        />
        {[46, 31, 17].map((r, i) => (
          <circle
            key={r}
            cx="118"
            cy="96"
            r={r}
            fill="none"
            stroke={i === 0 ? '#0c2d42' : '#ffffff'}
            strokeWidth="1.2"
            strokeDasharray={i === 1 ? '4 3' : undefined}
            opacity="0.4"
          />
        ))}
      </g>
      <circle cx="94" cy="69" r="9.5" fill="#ffffff" opacity="0.52" />
      <circle cx="107" cy="60" r="3.5" fill="#ffffff" opacity="0.52" />
      <rect
        x="74"
        y="76"
        width="88"
        height="44"
        rx="12"
        fill="#f0fbff"
        opacity="0.72"
      />
      <text
        x="118"
        y="96"
        textAnchor="middle"
        fontSize="18"
        fontWeight="800"
        fill="#091b2a"
      >
        {observedStr}
      </text>
      <text
        x="118"
        y="113"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="700"
        fill="#0c2d42"
      >
        {level.mode === 'focus' ? (
          <Powers text={`Base ${base} · ${power(base, pin)}`} />
        ) : level.id === 'city-in-a-drop-l8' ? (
          setup.route === 'pipe' ? (
            'Pipe · ladder'
          ) : (
            'Gutter · boat'
          )
        ) : (
          `Step ${startExp >= 0 ? `+${startExp}` : minus(startExp)} → ${shownExp >= 0 ? `+${shownExp}` : minus(shownExp)}`
        )}
      </text>

      {/* Right destination & lens strip card */}
      <Shadow dy={4} opacity={0.22}>
        <rect x="206" y="20" width="256" height="142" rx="14" />
      </Shadow>
      <rect
        x="206"
        y="20"
        width="256"
        height="142"
        rx="14"
        fill="#f7f2e8"
        stroke="#c99e57"
        strokeWidth="2.2"
      />
      <text x="222" y="44" fontSize="11" fontWeight="800" fill="#1b3447">
        Destination scale
      </text>
      <Tab
        x={414}
        y={40}
        text={targetStr}
        fill={solved ? '#1d6b3a' : '#1b3447'}
        color="#fff"
        size={11}
        padding={5}
      />
      <line x1="222" y1="58" x2="446" y2="58" stroke="#d8cdb6" />

      {level.mode === 'focus' ? (
        <g>
          {/* Clickable toothed wheel chips */}
          <text x="222" y="77" fontSize="10" fontWeight="700" fill="#324c61">
            Toothed wheel (base b)
          </text>
          {[2, 3, 5].map((b, i) => {
            const on = base === b;
            return (
              <g
                key={b}
                className="ls-game-touch"
                onClick={() => onSet('wheel', String(b))}
                transform={`translate(${222 + i * 74} 84)`}
              >
                <rect
                  width="64"
                  height="26"
                  rx="8"
                  fill={on ? '#d4a353' : '#ece3d2'}
                  stroke={on ? '#6b4710' : '#b8a586'}
                  strokeWidth={on ? 2 : 1}
                />
                <text
                  x="32"
                  y="17"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#1d2f3f"
                >
                  Base {b}
                </text>
              </g>
            );
          })}
          <text x="222" y="130" fontSize="11" fontWeight="700" fill="#1b3447">
            <Powers text={`${eqIndex} · ${eqLog}`} />
          </text>
          {Number(level.goal.cal ?? 0) > 0 && (
            <Tab
              x={310}
              y={146}
              text={`Repair mark: +1 gives ${String(level.goal.cal)}`}
              fill="#ffe9bf"
              color="#6b4408"
              size={9.5}
              padding={3.5}
            />
          )}
        </g>
      ) : (
        <g>
          <text x="222" y="78" fontSize="11" fill="#324c61">
            First scale:{' '}
            <tspan fontWeight="800" fill="#0f2536">
              {formatScale(base, startExp)}
            </tspan>{' '}
            <Powers text={`(${power(base, startExp)})`} />
          </text>
          <text x="222" y="98" fontSize="11" fill="#324c61">
            {level.mode === 'splice' ? 'Multiply by lens:' : 'Divide by lens:'}{' '}
            <tspan fontWeight="800" fill="#0f2536">
              {formatScale(base, d)}
            </tspan>{' '}
            <Powers text={`(${power(base, d)})`} />
          </text>
          <rect
            x="222"
            y="108"
            width="224"
            height="24"
            rx="7"
            fill={solved ? '#dff4e6' : failed ? '#feece2' : '#ebe2d0'}
            stroke={solved ? '#1d6b3a' : failed ? '#c2410c' : '#c9b48f'}
          />
          <text
            x="334"
            y="124"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill={solved ? '#1d6b3a' : '#2a2216'}
          >
            {formatScale(base, startExp)} {level.mode === 'splice' ? '×' : '÷'}{' '}
            {formatScale(base, d)} = {formatScale(base, endExp)}
          </text>
          {/* Step inspect buttons */}
          <g className="ls-game-touch" onClick={() => setStepIdx(0)}>
            <rect
              x="222"
              y="137"
              width="84"
              height="19"
              rx="9"
              fill={stepIdx === 0 ? '#1b3447' : '#d8cdb6'}
            />
            <text
              x="264"
              y="150"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill={stepIdx === 0 ? '#fff' : '#1b3447'}
            >
              Step back
            </text>
          </g>
          <g className="ls-game-touch" onClick={() => setStepIdx(1)}>
            <rect
              x="314"
              y="137"
              width="90"
              height="19"
              rx="9"
              fill={stepIdx !== 0 ? '#1b3447' : '#d8cdb6'}
            />
            <text
              x="359"
              y="150"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill={stepIdx !== 0 ? '#fff' : '#1b3447'}
            >
              Step forward
            </text>
          </g>
        </g>
      )}

      {/* Horizontal graduated signed rail -4..8 — clickable ticks */}
      <rect
        x="18"
        y="174"
        width="444"
        height="72"
        rx="14"
        fill="#13283a"
        stroke="#537994"
        strokeWidth="1.8"
      />
      <line
        x1={rx(-4)}
        y1={railY}
        x2={rx(8)}
        y2={railY}
        stroke="#d4a353"
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* Support bracket showing signed step jump */}
      {supported && (
        <path
          d={`M ${rx(startExp)} ${railY - 26} L ${rx(startExp)} ${railY - 34} L ${rx(targetExp)} ${railY - 34} L ${rx(targetExp)} ${railY - 26}`}
          fill="none"
          stroke="#6ee7a8"
          strokeWidth="2"
        />
      )}

      {/* Actual travel arc */}
      {shownExp !== startExp && (
        <path
          d={`M ${rx(startExp)} ${railY} Q ${(rx(startExp) + rx(shownExp)) / 2} ${railY - 28} ${rx(shownExp)} ${railY}`}
          fill="none"
          stroke={solved ? '#6ee7a8' : failed ? '#fb923c' : '#7dd3fc'}
          strokeWidth="2.8"
          strokeDasharray={solved ? undefined : '5 4'}
        />
      )}

      {Array.from({ length: 13 }, (_, i) => i - 4).map((e) => {
        const x = rx(e);
        const clickable = level.mode !== 'focus' || (e >= -4 && e <= 4);
        const showLabel =
          Number(level.goal.hideTicks ?? 0) === 0 ||
          e === 0 ||
          e === pin ||
          e === endExp;
        return (
          <g
            key={e}
            className={clickable ? 'ls-game-touch' : undefined}
            onClick={clickable ? () => onSet('pin', e) : undefined}
          >
            <rect
              x={x - 14}
              y={railY - 12}
              width="28"
              height="36"
              fill="transparent"
            />
            <line
              x1={x}
              y1={railY - 7}
              x2={x}
              y2={railY + 7}
              stroke={e === 0 ? '#ffd166' : '#cfe5f2'}
              strokeWidth={e === 0 ? 3 : 1.5}
            />
            <text
              x={x}
              y={railY + 21}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight={e === 0 || e === pin ? '800' : '600'}
              fill={e === 0 ? '#ffd166' : '#dcebf5'}
            >
              {e > 0 ? `+${e}` : minus(e)}
            </text>
            {showLabel && (e === 0 || e === endExp || e === startExp) && (
              <text
                x={x}
                y={railY + 34}
                textAnchor="middle"
                fontSize="8.5"
                fill="#9ec7de"
              >
                {formatScale(base, e)}
              </text>
            )}
          </g>
        );
      })}

      {/* Observed cabin dot */}
      <circle
        cx={rx(shownExp)}
        cy={railY}
        r="7.5"
        fill={solved ? '#22c55e' : '#38bdf8'}
        stroke="#0b1b28"
        strokeWidth="2"
      />
      {/* Brass predicted pin (hollow when wrong) */}
      <polygon
        points={`${rx(pin)},${railY - 9} ${rx(pin) - 6.5},${railY - 22} ${rx(pin) + 6.5},${railY - 22}`}
        fill={pin === endExp ? '#f5c04e' : 'none'}
        stroke="#f5c04e"
        strokeWidth="2.4"
      />
    </g>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const base =
    level.mode === 'focus' ? Number(setup.wheel) : Number(level.goal.base);
  const pin = Number(setup.pin);
  const startExp = level.mode === 'focus' ? 0 : routeStartExp(level, setup);
  const d = level.mode === 'focus' ? 0 : Number(setup.lens);
  const endExp =
    level.mode === 'focus'
      ? pin
      : level.mode === 'splice'
        ? startExp + d
        : startExp - d;
  const rx = (e: number) => -1.85 + ((e + 4) / 12) * 3.7;
  const solids: Solid[] = [
    ...table({
      width: 5.0,
      depth: 2.7,
      height: 0.85,
      top: '#2b3e50',
      legs: '#182430',
    }),
    // Window frame behind desk
    box3([0, 1.85, -1.2], [4.6, 1.9, 0.12], '#182838', { rough: 0.75 }),
    box3([0, 1.85, -1.14], [4.2, 1.5, 0.05], '#234a6b', {
      clear: 0.35,
      rough: 0.1,
    }),
    // Large crystal water droplet lens
    torus3([-1.05, 0.94, -0.35], 1.18, 0.12, '#d4a353', { metal: true }),
    {
      shape: 'sphere',
      at: [-1.05, 1.48, -0.35],
      size: [1.05, 1.05, 1.05],
      color: '#7dd3fc',
      clear: 0.48,
      rough: 0.08,
    },
    // Miniature city spires inside droplet
    box3([-1.25, 1.24, -0.38], [0.16, 0.38, 0.16], '#0e3852'),
    box3([-1.05, 1.32, -0.3], [0.18, 0.54, 0.18], '#174f70'),
    box3([-0.84, 1.2, -0.36], [0.14, 0.32, 0.14], '#0e3852'),
    // Brass toothed wheel
    disc3([0.85, 0.96, -0.45], 0.62 + base * 0.06, 0.16, '#c89b46', {
      metal: true,
      sides: 8,
    }),
    disc3([0.85, 1.06, -0.45], 0.22, 0.08, '#4a3527'),
    // Velvet lens case
    box3([1.85, 0.94, -0.4], [0.75, 0.16, 0.55], '#5e2f3d', { rough: 0.9 }),
    // Brass signed rail
    bar([-1.9, 0.65], [1.9, 0.65], 0.92, '#d4a353', {
      width: 0.22,
      height: 0.09,
      metal: true,
    }),
    // Cabin and golden pin
    box3(
      [rx(endExp), 1.12, 0.65],
      [0.22, 0.24, 0.22],
      outcome === 'solved' ? '#22c55e' : '#38bdf8',
      { glow: 0.3 },
    ),
    {
      shape: 'cone',
      at: [rx(pin), 1.4, 0.65],
      size: [0.16, 0.28, 0.16],
      color: '#ffd166',
      metal: true,
    },
    // Brass lamp post
    stick([-1.95, 0.85, -0.8], [-1.95, 1.85, -0.8], 0.06, '#c89b46', {
      metal: true,
    }),
    ball3([-1.95, 1.9, -0.8], 0.14, '#ffe9a8', { glow: 0.9 }),
  ];
  for (let e = -4; e <= 8; e += 1) {
    solids.push(
      box3(
        [rx(e), 0.98, 0.65],
        [0.025, 0.03, e === 0 ? 0.32 : 0.18],
        e === 0 ? '#ffd166' : '#cfe5f2',
      ),
    );
  }
  return {
    solids,
    focus: [0, 1.18, 0],
    distance: 4.95,
    lighting: 'stage',
    sky: '#102033',
    horizon: '#264b68',
    lamps: [
      { at: [-1.1, 2.1, 0.5], color: '#7dd3fc', power: 2.5, reach: 7 },
      { at: [1.3, 2.0, 1.1], color: '#ffd166', power: 1.8, reach: 6 },
    ],
  };
}
