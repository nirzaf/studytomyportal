import { minus } from '@studytomy/game-engine/words';
import { useState } from 'react';
import { formatRule, pointWet } from '@studytomy/game-engine/rain-graffiti-club';
import type { Model3D, Solid } from '../three-d/model';
import type { ModelProps, SceneProps } from '../scene-kit';
import { Shadow, Tab, ball3, box3, useSvgId } from './grade7-kit';
import { place, stick, table } from './grade7-props';

const GRID_L = 148;
const GRID_T = 26;
const GRID_S = 200; // -5..5 => 20px per unit
const px = (x: number) => GRID_L + ((x + 5) / 10) * GRID_S;
const py = (y: number) => GRID_T + ((5 - y) / 10) * GRID_S;

/** Exact SVG clip rectangle for an axis-parallel half-plane. */
function axisClipRect(
  axis: 'x' | 'y',
  stop: number,
  side: string,
): { x: number; y: number; width: number; height: number } {
  if (axis === 'x') {
    const sx = px(stop);
    return side === 'low'
      ? {
          x: GRID_L,
          y: GRID_T,
          width: Math.max(0, sx - GRID_L),
          height: GRID_S,
        }
      : {
          x: sx,
          y: GRID_T,
          width: Math.max(0, GRID_L + GRID_S - sx),
          height: GRID_S,
        };
  }
  const sy = py(stop);
  return side === 'low'
    ? {
        x: GRID_L,
        y: sy,
        width: GRID_S,
        height: Math.max(0, GRID_T + GRID_S - sy),
      }
    : { x: GRID_L, y: GRID_T, width: GRID_S, height: Math.max(0, sy - GRID_T) };
}

/** Exact SVG triangle polygon for the half-plane above or below y = x. */
function diagPolygon(side: string): string {
  // (-5, -5) is bottom-left; (5, 5) is top-right
  return side === 'above'
    ? `${px(-5)},${py(-5)} ${px(-5)},${py(5)} ${px(5)},${py(5)}`
    : `${px(-5)},${py(-5)} ${px(5)},${py(-5)} ${px(5)},${py(5)}`;
}

function BalloonMural() {
  const bx = px(0.5);
  const by = py(3.25);
  return (
    <g>
      <path
        d={`M ${bx - 4} ${by + 12} L ${bx - 3} ${py(2.4)} M ${bx + 4} ${by + 12} L ${bx + 3} ${py(2.4)}`}
        stroke="#5a3820"
        strokeWidth="1.2"
      />
      <rect
        x={bx - 5}
        y={py(2.4)}
        width="10"
        height="8"
        rx="1.5"
        fill="#b67d48"
        stroke="#4a2c16"
        strokeWidth="1.2"
      />
      <ellipse
        cx={bx}
        cy={by}
        rx="12"
        ry="15"
        fill="#e76f51"
        stroke="#5a2618"
        strokeWidth="1.5"
      />
      <path
        d={`M ${bx - 5} ${by - 13} Q ${bx - 9} ${by} ${bx - 5} ${by + 13} M ${bx + 5} ${by - 13} Q ${bx + 9} ${by} ${bx + 5} ${by + 13}`}
        fill="none"
        stroke="#ffd166"
        strokeWidth="2"
      />
    </g>
  );
}

function SubmarineMural() {
  const sx = px(2.5);
  const sy = py(-1.5);
  return (
    <g>
      {/* Periscope & bubbles */}
      <path
        d={`M ${sx} ${sy - 9} v -11 h 7`}
        fill="none"
        stroke="#4a3908"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle
        cx={sx + 13}
        cy={sy - 18}
        r="2.2"
        fill="#e0f2fe"
        stroke="#1d6fa3"
        strokeWidth="0.8"
      />
      <circle
        cx={sx + 18}
        cy={sy - 24}
        r="3"
        fill="#e0f2fe"
        stroke="#1d6fa3"
        strokeWidth="0.8"
      />
      {/* Tail fin */}
      <polygon
        points={`${sx - 23},${sy} ${sx - 30},${sy - 8} ${sx - 30},${sy + 8}`}
        fill="#d99f18"
        stroke="#4a3908"
        strokeWidth="1.3"
      />
      {/* Hull */}
      <ellipse
        cx={sx}
        cy={sy}
        rx="24"
        ry="11"
        fill="#f4c430"
        stroke="#4a3908"
        strokeWidth="1.6"
      />
      <circle
        cx={sx - 7}
        cy={sy}
        r="3.6"
        fill="#bae6fd"
        stroke="#4a3908"
        strokeWidth="1.2"
      />
      <circle
        cx={sx + 3}
        cy={sy}
        r="3.6"
        fill="#bae6fd"
        stroke="#4a3908"
        strokeWidth="1.2"
      />
      <circle
        cx={sx + 12}
        cy={sy}
        r="2.8"
        fill="#bae6fd"
        stroke="#4a3908"
        strokeWidth="1.2"
      />
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet, supported }: SceneProps) {
  const id = useSvgId('rg');
  const [peel, setPeel] = useState(false);
  const [probe, setProbe] = useState<[number, number]>([0, 2]);
  const solved = outcome === 'solved';
  const failed = outcome === 'try-again';

  const isSign = level.mode === 'sign';
  const isWall = level.mode === 'wall';
  // A two-part rule takes two lines, so it stays on its card.
  const rule = String(level.goal.expr).split(/(?<=,) /);
  const isCorner = level.mode === 'corner';
  const isRiver = level.mode === 'river';
  const fixedAxis = (
    String(level.goal.fixedAxis ?? 'x') === 'y' ? 'y' : 'x'
  ) as 'x' | 'y';
  const sx = (x: number) => 48 + ((x + 5) / 10) * 384;

  const firstRect = isWall
    ? axisClipRect(
        setup.axis === 'y' ? 'y' : 'x',
        Number(setup.stop),
        String(setup.side),
      )
    : isCorner
      ? axisClipRect('x', Number(setup.xStop), String(setup.xSide))
      : axisClipRect(fixedAxis, Number(setup.stop), String(setup.side));

  const secondRect = isCorner
    ? axisClipRect('y', Number(setup.yStop), String(setup.ySide))
    : null;

  const probeWet = pointWet(level, setup, probe[0], probe[1]);

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#efe9dd" />
          <stop offset="100%" stopColor="#dfd7c7" />
        </linearGradient>
        <pattern
          id={`${id}-rain`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(22)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="#155e8a"
            strokeWidth="2.2"
            strokeOpacity="0.45"
          />
        </pattern>
        <pattern
          id={`${id}-shutter2`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-24)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="#c26a19"
            strokeWidth="2"
            strokeOpacity="0.4"
          />
        </pattern>
        <clipPath id={`${id}-box`}>
          <rect x={GRID_L} y={GRID_T} width={GRID_S} height={GRID_S} />
        </clipPath>
        <clipPath id={`${id}-c1`}>
          <rect {...firstRect} />
        </clipPath>
        {secondRect && (
          <clipPath id={`${id}-c2`}>
            <rect {...secondRect} />
          </clipPath>
        )}
        {isRiver && (
          <clipPath id={`${id}-diag`}>
            <polygon points={diagPolygon(String(setup.diagSide))} />
          </clipPath>
        )}
      </defs>

      {/* Authorised school art wall */}
      <rect x="0" y="0" width="480" height="260" fill={`url(#${id}-wall)`} />
      {/* Rain gutter pipe along top */}
      <rect x="0" y="0" width="480" height="14" fill="#2d495e" />
      {[36, 98, 160, 222, 284, 346, 408].map((x) => (
        <circle key={x} cx={x} cy="11" r="2.2" fill="#7dd3fc" opacity="0.65" />
      ))}

      {isSign ? (
        <g>
          <Shadow dy={4} opacity={0.14}>
            <rect x="28" y="34" width="424" height="192" rx="16" />
          </Shadow>
          <rect
            x="28"
            y="34"
            width="424"
            height="192"
            rx="16"
            fill="#fcfaf5"
            stroke="#536e82"
            strokeWidth="2.4"
          />
          <Tab
            x={240}
            y={62}
            text={String(level.goal.expr)}
            fill="#1f3a52"
            color="#fff"
            size={14}
            padding={8}
          />

          {/* Number line with clickable ticks */}
          <line
            x1={sx(-5)}
            y1="142"
            x2={sx(5)}
            y2="142"
            stroke="#9aaaba"
            strokeWidth="3.5"
          />
          <line
            x1={sx(Number(setup.stop))}
            y1="142"
            x2={setup.side === 'high' ? sx(5) : sx(-5)}
            y2="142"
            stroke={solved ? '#1d6b3a' : '#1d6fa3'}
            strokeWidth="9"
            strokeLinecap="round"
          />
          <polygon
            points={
              setup.side === 'high'
                ? `${sx(5) + 7},142 ${sx(5) - 6},133 ${sx(5) - 6},151`
                : `${sx(-5) - 7},142 ${sx(-5) + 6},133 ${sx(-5) + 6},151`
            }
            fill={solved ? '#1d6b3a' : '#1d6fa3'}
          />

          {Array.from({ length: 11 }, (_, i) => i - 5).map((v) => (
            <g
              key={v}
              className={v >= -4 && v <= 4 ? 'ls-game-touch' : undefined}
              onClick={v >= -4 && v <= 4 ? () => onSet('stop', v) : undefined}
            >
              <rect
                x={sx(v) - 16}
                y="120"
                width="32"
                height="58"
                fill="transparent"
              />
              <line
                x1={sx(v)}
                y1="132"
                x2={sx(v)}
                y2="152"
                stroke="#3c5263"
                strokeWidth="1.6"
              />
              <text
                x={sx(v)}
                y="170"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#2c3e4f"
              >
                {minus(v)}
              </text>
              {supported && Math.abs(v - Number(level.goal.stop)) <= 1 && (
                <Tab
                  x={sx(v)}
                  y={110}
                  text={`x=${v}`}
                  fill="#fef3d6"
                  color="#6b4408"
                  size={9}
                  padding={3}
                />
              )}
            </g>
          ))}

          {/* Endpoint bead — clickable to toggle In / Out */}
          <circle
            cx={sx(Number(setup.stop))}
            cy="142"
            r="10"
            fill={
              setup.clip === 'in' ? (solved ? '#1d6b3a' : '#1d6fa3') : '#fcfaf5'
            }
            stroke={solved ? '#1d6b3a' : '#1d6fa3'}
            strokeWidth="3.5"
            className="ls-game-touch"
            onClick={() => onSet('clip', setup.clip === 'in' ? 'out' : 'in')}
          />
          {failed && (
            <circle
              cx={sx(Number(setup.stop))}
              cy="142"
              r="15"
              fill="none"
              stroke="#c2410c"
              strokeWidth="2"
              strokeDasharray="3 3"
            />
          )}
          <text
            x="240"
            y="206"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="#1f3a52"
          >
            {formatRule(
              'x',
              Number(setup.stop),
              String(setup.side),
              String(setup.clip),
            )}{' '}
            ·{' '}
            {setup.clip === 'in'
              ? 'solid endpoint included'
              : 'open endpoint excluded'}
          </text>
        </g>
      ) : (
        <g>
          {/* Left status card */}
          <rect
            x="14"
            y="26"
            width="122"
            height="202"
            rx="12"
            fill="#fcfaf5"
            stroke="#aab8c2"
            strokeWidth="1.6"
          />
          <text
            x="75"
            y="47"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="800"
            fill="#1f3a52"
          >
            SHUTTER RULE
          </text>
          <text
            x="75"
            y={rule.length > 1 ? 60 : 66}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="#2b5570"
          >
            {rule.map((part, i) => (
              <tspan key={part} x="75" dy={i ? 11 : 0}>
                {part}
              </tspan>
            ))}
          </text>
          <line x1="26" y1="76" x2="124" y2="76" stroke="#dce4ea" />
          <text
            x="75"
            y="96"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="800"
            fill="#1d6fa3"
          >
            {isWall
              ? formatRule(
                  String(setup.axis),
                  Number(setup.stop),
                  String(setup.side),
                  String(setup.clip),
                )
              : isCorner
                ? `${formatRule('x', Number(setup.xStop), String(setup.xSide), String(setup.xClip))}`
                : `${formatRule(fixedAxis, Number(setup.stop), String(setup.side), String(setup.clip))}`}
          </text>
          {(isCorner || isRiver) && (
            <text
              x="75"
              y="112"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="800"
              fill="#9a4b1d"
            >
              {isCorner
                ? formatRule(
                    'y',
                    Number(setup.yStop),
                    String(setup.ySide),
                    String(setup.yClip),
                  )
                : `y ${setup.diagSide === 'above' ? (setup.diagClip === 'in' ? '≥' : '>') : setup.diagClip === 'in' ? '≤' : '<'} x`}
            </text>
          )}
          <text
            x="75"
            y="132"
            textAnchor="middle"
            fontSize="8.5"
            fill="#51687a"
          >
            Solid = In · Dashed = Out
          </text>

          {(isCorner || isRiver) && (
            <g className="ls-game-touch" onClick={() => setPeel((v) => !v)}>
              <rect
                x="26"
                y="146"
                width="98"
                height="24"
                rx="12"
                fill={peel ? '#1d6b3a' : '#2a4d69'}
              />
              <text
                x="75"
                y="162"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fill="#fff"
              >
                {peel ? 'Combined view' : 'Peel back'}
              </text>
            </g>
          )}
          {solved && isRiver && level.id === 'rain-graffiti-club-l8' && (
            <Tab
              x={75}
              y={196}
              text={setup.diagSide === 'above' ? 'Balloon!' : 'Submarine!'}
              fill="#dff4e6"
              color="#1d6b3a"
              size={10}
              padding={4}
            />
          )}

          {/* Exact geometric coordinate plane (no staircase sampling!) */}
          <Shadow dy={3} opacity={0.14}>
            <rect x={GRID_L} y={GRID_T} width={GRID_S} height={GRID_S} />
          </Shadow>
          <rect
            x={GRID_L}
            y={GRID_T}
            width={GRID_S}
            height={GRID_S}
            fill="#f9f7f2"
            stroke="#536e82"
            strokeWidth="2.2"
          />

          <g clipPath={`url(#${id}-box)`}>
            {peel && (isCorner || isRiver) ? (
              <>
                <rect {...firstRect} fill="#6cb4dc" opacity="0.34" />
                <rect
                  x={GRID_L}
                  y={GRID_T}
                  width={GRID_S}
                  height={GRID_S}
                  fill="#f4a261"
                  opacity="0.32"
                  clipPath={`url(#${id}-${isCorner ? 'c2' : 'diag'})`}
                />
                <rect
                  x={GRID_L}
                  y={GRID_T}
                  width={GRID_S}
                  height={GRID_S}
                  fill={`url(#${id}-shutter2)`}
                  clipPath={`url(#${id}-${isCorner ? 'c2' : 'diag'})`}
                />
              </>
            ) : (
              <g clipPath={`url(#${id}-c1)`}>
                <g
                  clipPath={
                    isCorner
                      ? `url(#${id}-c2)`
                      : isRiver
                        ? `url(#${id}-diag)`
                        : undefined
                  }
                >
                  <rect
                    x={GRID_L}
                    y={GRID_T}
                    width={GRID_S}
                    height={GRID_S}
                    fill={solved ? '#b6e6c7' : '#a8d8f5'}
                  />
                  <rect
                    x={GRID_L}
                    y={GRID_T}
                    width={GRID_S}
                    height={GRID_S}
                    fill={`url(#${id}-rain)`}
                  />
                </g>
              </g>
            )}

            {/* Fine coordinate grid */}
            {Array.from({ length: 11 }, (_, i) => i - 5).map((v) => (
              <g key={v}>
                <line
                  x1={px(v)}
                  y1={GRID_T}
                  x2={px(v)}
                  y2={GRID_T + GRID_S}
                  stroke="#c1cfd9"
                  strokeWidth={v === 0 ? 1.8 : 0.7}
                />
                <line
                  x1={GRID_L}
                  y1={py(v)}
                  x2={GRID_L + GRID_S}
                  y2={py(v)}
                  stroke="#c1cfd9"
                  strokeWidth={v === 0 ? 1.8 : 0.7}
                />
              </g>
            ))}

            {/* Exact diagonal y = x */}
            {isRiver && (
              <line
                x1={px(-5)}
                y1={py(-5)}
                x2={px(5)}
                y2={py(5)}
                stroke={setup.diagClip === 'in' ? '#0f5680' : '#ffffff'}
                strokeWidth={setup.diagClip === 'in' ? 4 : 5}
                strokeDasharray={setup.diagClip === 'out' ? '7 5' : undefined}
              />
            )}

            {/* Primary shutter edge */}
            {(isWall && setup.axis === 'x') ||
            (isRiver && fixedAxis === 'x') ? (
              <line
                x1={px(Number(setup.stop))}
                y1={GRID_T}
                x2={px(Number(setup.stop))}
                y2={GRID_T + GRID_S}
                stroke={solved ? '#1d6b3a' : '#0f5680'}
                strokeWidth="3.8"
                strokeDasharray={setup.clip === 'out' ? '6 4' : undefined}
              />
            ) : !isCorner ? (
              <line
                x1={GRID_L}
                y1={py(Number(setup.stop))}
                x2={GRID_L + GRID_S}
                y2={py(Number(setup.stop))}
                stroke={solved ? '#1d6b3a' : '#0f5680'}
                strokeWidth="3.8"
                strokeDasharray={setup.clip === 'out' ? '6 4' : undefined}
              />
            ) : (
              <g>
                <line
                  x1={px(Number(setup.xStop))}
                  y1={GRID_T}
                  x2={px(Number(setup.xStop))}
                  y2={GRID_T + GRID_S}
                  stroke="#0f5680"
                  strokeWidth="3.5"
                  strokeDasharray={setup.xClip === 'out' ? '6 4' : undefined}
                />
                <line
                  x1={GRID_L}
                  y1={py(Number(setup.yStop))}
                  x2={GRID_L + GRID_S}
                  y2={py(Number(setup.yStop))}
                  stroke="#9a4b1d"
                  strokeWidth="3.5"
                  strokeDasharray={setup.yClip === 'out' ? '6 4' : undefined}
                />
                <circle
                  cx={px(Number(setup.xStop))}
                  cy={py(Number(setup.yStop))}
                  r="5.5"
                  fill={
                    setup.xClip === 'in' && setup.yClip === 'in'
                      ? '#0f5680'
                      : '#f9f7f2'
                  }
                  stroke="#0f5680"
                  strokeWidth="2.4"
                />
              </g>
            )}

            {/* Detailed Balloon / Submarine reveals inside wet region */}
            {solved &&
              level.id === 'rain-graffiti-club-l8' &&
              (setup.diagSide === 'above' ? (
                <BalloonMural />
              ) : (
                <SubmarineMural />
              ))}

            {/* Interactive half-unit inspection probe */}
            <circle
              cx={px(probe[0])}
              cy={py(probe[1])}
              r="5"
              fill={probeWet ? '#1d6fa3' : '#f9f7f2'}
              stroke="#172b3a"
              strokeWidth="2"
            />
          </g>

          {/* Axis labels */}
          {[-4, -2, 0, 2, 4].map((v) => (
            <g key={v}>
              <text
                x={px(v)}
                y={GRID_T + GRID_S + 14}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fill="#324e63"
              >
                {minus(v)}
              </text>
              <text
                x={GRID_L - 4}
                y={py(v) + 3.5}
                textAnchor="end"
                fontSize="9.5"
                fontWeight="700"
                fill="#324e63"
              >
                {minus(v)}
              </text>
            </g>
          ))}
          <text
            x={GRID_L + GRID_S + 10}
            y={py(0) + 4}
            fontSize="11"
            fontWeight="800"
            fill="#1f3a52"
          >
            x
          </text>
          <text
            x={px(0)}
            y={GRID_T - 2.5}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill="#1f3a52"
          >
            y
          </text>

          {/* Right Inspect probe panel */}
          <rect
            x="370"
            y="26"
            width="98"
            height="202"
            rx="12"
            fill="#fcfaf5"
            stroke="#aab8c2"
            strokeWidth="1.6"
          />
          <text
            x="419"
            y="47"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="800"
            fill="#1f3a52"
          >
            INSPECT DROP
          </text>
          <Tab
            x={419}
            y={70}
            text={`(${probe[0]}, ${probe[1]})`}
            fill={probeWet ? '#d6eef9' : '#f0ece3'}
            color={probeWet ? '#0f5680' : '#4a5c6b'}
            size={11}
            padding={5}
          />
          <text
            x="419"
            y="92"
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill={probeWet ? '#1d6fa3' : '#63707a'}
          >
            {probeWet ? 'Wet' : 'Dry'}
          </text>
          {/* Half-unit arrow buttons */}
          {[
            ['↑', 419, 114, 0, 0.5],
            ['↓', 419, 154, 0, -0.5],
            ['←', 394, 134, -0.5, 0],
            ['→', 444, 134, 0.5, 0],
          ].map(([lbl, bx, by, dx, dy]) => (
            <g
              key={String(lbl)}
              className="ls-game-touch"
              onClick={() =>
                setProbe(([cx, cy]) => [
                  Math.max(-4.5, Math.min(4.5, cx + Number(dx))),
                  Math.max(-4.5, Math.min(4.5, cy + Number(dy))),
                ])
              }
            >
              <circle
                cx={Number(bx)}
                cy={Number(by)}
                r="11"
                fill="#e6edf2"
                stroke="#536e82"
                strokeWidth="1.2"
              />
              <text
                x={Number(bx)}
                y={Number(by) + 4}
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill="#1f3a52"
              >
                {String(lbl)}
              </text>
            </g>
          ))}
          {(isRiver
            ? [
                [0, 3],
                [2, 2],
                [3, 0],
              ]
            : [
                [-2, 2],
                [0, 0],
              ]
          ).map(([tx, ty], i) => (
            <g
              key={`${tx}-${ty}`}
              className="ls-game-touch"
              onClick={() => setProbe([tx, ty])}
            >
              <rect
                x="380"
                y={172 + i * 18}
                width="78"
                height="15"
                rx="7"
                fill="#edf2f5"
                stroke="#b8c4ce"
              />
              <text
                x="419"
                y={183 + i * 18}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="700"
                fill="#1f3a52"
              >
                ({minus(tx)}, {minus(ty)}):{' '}
                {pointWet(level, setup, tx, ty) ? 'wet' : 'dry'}
              </text>
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solved = outcome === 'solved';
  const solids: Solid[] = [
    ...table({
      width: 5.0,
      depth: 2.6,
      height: 0.78,
      top: '#cbd5dc',
      legs: '#4e6373',
    }),
    // Masonry art wall & side pillars
    box3([0, 1.85, -0.78], [3.3, 2.05, 0.18], '#ece6da', { rough: 0.92 }),
    box3([-1.72, 1.85, -0.72], [0.18, 2.15, 0.28], '#6e8190', { rough: 0.7 }),
    box3([1.72, 1.85, -0.72], [0.18, 2.15, 0.28], '#6e8190', { rough: 0.7 }),
    // Rain curtain header gantry
    box3([0, 2.94, -0.58], [3.65, 0.16, 0.3], '#2a4d69', { metal: true }),
  ];

  // A square array of test drops. One step has exactly the same length
  // along either axis, including the diagonal shutter shared by both banks.
  const one = level.mode === 'sign',
    step = one ? 0.295 : 0.174;
  const grid = (x: number, y: number, z: number): [number, number, number] => [
    step * x,
    1.85 + step * y,
    z,
  ];
  const first = one ? -1 : -5,
    last = one ? 1 : 5;
  for (let x = -5; x <= 5; x++)
    for (let y = first; y <= last; y++) {
      if (one && y !== 0) continue;
      const wet = pointWet(level, setup, x, y);
      const pos = grid(x, y, -0.485);
      solids.push(
        ball3(pos, (wet ? 0.58 : 0.25) * step, wet ? '#056483' : '#908473', {
          rough: wet ? 0.27 : 0.7,
        }),
      );
    }
  const steel = '#536472';
  solids.push(stick(grid(-5.2, 0, -0.652), grid(5.2, 0, -0.652), 0.018, steel));
  if (!one)
    solids.push(
      stick(grid(0, -5.2, -0.652), grid(0, 5.2, -0.652), 0.018, steel),
    );
  function shutter(axis: string, stop: number, clip: unknown) {
    const point = (n: number) =>
      axis === 'x'
        ? grid(stop, n, -0.59)
        : axis === 'y'
          ? grid(n, stop, -0.59)
          : grid(n, n, -0.568);
    const color =
      axis === 'x' ? '#205790' : axis === 'y' ? '#af4d1e' : '#684993';
    if (clip === 'in')
      solids.push(stick(point(first), point(last), 0.042, color));
    else
      for (let k = first; k < last; k += 0.5)
        solids.push(stick(point(k), point(k + 0.28), 0.036, color));
  }
  if (level.mode === 'corner') {
    shutter('x', Number(setup.xStop), setup.xClip);
    shutter('y', Number(setup.yStop), setup.yClip);
  } else {
    shutter(
      String(level.goal.fixedAxis ?? setup.axis ?? 'x'),
      Number(setup.stop),
      setup.clip,
    );
    if (level.mode === 'river') shutter('diagonal', 0, setup.diagClip);
  }
  for (const side of [-1, 1]) {
    const x = side * 1.285;
    if (!one)
      for (let k = 0; k < 7; k++)
        solids.push(
          stick(
            [x, 2.78 - k * 0.255, -0.536],
            [x, 2.64 - k * 0.255, -0.536],
            0.035,
            '#5bb5e0',
            { clear: 0.22 },
          ),
        );
    solids.push(
      box3(
        [side * 1.62, 2.93, -0.423],
        [0.163, 0.112, 0.086],
        solved ? '#22d49c' : '#f7c854',
        { glow: 0.57 },
      ),
    );
  }
  if (solved && level.id === 'rain-graffiti-club-l8') {
    if (setup.diagSide === 'above') {
      solids.push(
        ball3([1.23, 2.22, -0.344], 0.419, '#e76f51'),
        stick([1.23, 2.06, -0.34], [1.23, 1.77, -0.34], 0.014, steel),
        box3([1.23, 1.74, -0.34], [0.146, 0.136, 0.126], '#a16541'),
      );
    } else
      solids.push(
        {
          shape: 'capsule',
          at: [1.24, 1.46, -0.32],
          size: [0.273, 0.568, 0.273],
          color: '#f4c430',
          turn: [0, 0, 90],
        },
        ball3([1.23, 1.493, -0.18], 0.121, '#326384'),
      );
  }
  return {
    // Face the initial camera squarely so distances are comparable on both sides.
    solids: place(solids, [0, 0, 0], 25),
    focus: [0, 1.24, 0],
    distance: 5.8,
    lighting: 'day',
    sky: '#d9ecf7',
    horizon: '#eef4f7',
    lamps: [{ at: [0, 3.0, 1.5], color: '#e6f4ff', power: 1.85, reach: 7 }],
  };
}
