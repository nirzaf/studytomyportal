import type { ReactNode } from 'react';
import {
  corners,
  designMoves,
  displacement,
  distance,
  glowData,
  routesFor,
  type Compass,
  type GlowData,
  type Move,
} from '@studytomy/game-engine/glowstep-crew';
import type { Model3D, Solid } from '../three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Tab, ball3, bar, box3, disc3, useSvgId } from './grade7-kit';
import { place, stick, type V3 } from './grade7-props';

const neon = ['#5ef2d6', '#ff7ac6'];
const lampGold = '#ffd166';
const miss = '#ff8a5b';
const floorLine = '#3b3f6b';
const STEP: Readonly<Record<Compass, readonly [number, number]>> = {
  north: [0, -1],
  east: [1, 0],
  south: [0, 1],
  west: [-1, 0],
};

/** The fixed extent of a level's stage, in metres, so editing never rescales it. */
function extent(data: GlowData): {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
} {
  const points: [number, number][] = [[0, 0]];
  if (data.mode === 'cut')
    data.routes.forEach((r) => points.push(...corners(r.moves)));
  else if (data.mode === 'beam' || data.mode === 'circuit')
    points.push(...corners(data.moves));
  else if (data.mode === 'mirror') points.push([0, -8], [8, 8]);
  else points.push([-8, 0], [8, 0], [0, -2], [0, 2]);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return {
    minX: Math.min(...xs) - 1,
    maxX: Math.max(...xs) + 1,
    minY: Math.min(...ys) - 1,
    maxY: Math.max(...ys) + 1,
  };
}

interface View {
  readonly cell: number;
  readonly ox: number;
  readonly oy: number;
  readonly box: ReturnType<typeof extent>;
}
function viewFor(data: GlowData): View {
  const box = extent(data);
  const w = box.maxX - box.minX;
  const h = box.maxY - box.minY;
  const cell = Math.min(330 / w, 200 / h, 34);
  const ox = 30 + (340 - w * cell) / 2;
  const oy = 26 + (204 - h * cell) / 2;
  return { cell, ox, oy, box };
}
const scr = (v: View, [x, y]: readonly [number, number]) =>
  [v.ox + (x - v.box.minX) * v.cell, v.oy + (y - v.box.minY) * v.cell] as const;

function Stage({
  id,
  view,
  children,
}: {
  id: string;
  view: View;
  children: ReactNode;
}) {
  const { box } = view;
  const cols = box.maxX - box.minX;
  const rows = box.maxY - box.minY;
  return (
    <>
      <defs>
        <radialGradient id={`${id}-stage`} cx="0.45" cy="0.55" r="0.75">
          <stop offset="0" stopColor="#2a2d5c" />
          <stop offset="1" stopColor="#0d0e22" />
        </radialGradient>
        <linearGradient id={`${id}-curtain`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5a0f24" />
          <stop offset="0.5" stopColor="#9b1d3d" />
          <stop offset="1" stopColor="#5a0f24" />
        </linearGradient>
        <radialGradient id={`${id}-pool`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={lampGold} stopOpacity="0.75" />
          <stop offset="1" stopColor={lampGold} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-stage)`} />
      {[0, 1].map((side) => (
        <g
          key={side}
          transform={side ? 'translate(480 0) scale(-1 1)' : undefined}
        >
          <path
            d="M0 0 h22 q-6 60 4 130 q-10 70 -2 130 H0z"
            fill={`url(#${id}-curtain)`}
          />
          <path
            d="M8 0 v260 M15 0 q-4 120 2 260"
            stroke="#3d0a18"
            strokeWidth="1"
            opacity="0.6"
          />
        </g>
      ))}
      <rect x="0" y="0" width="480" height="10" fill="#5a0f24" />
      {/* The floor grid: one square is one metre. */}
      <rect
        x={view.ox}
        y={view.oy}
        width={cols * view.cell}
        height={rows * view.cell}
        rx="6"
        fill="#151735"
        stroke="#2b2f5a"
      />
      {Array.from({ length: cols + 1 }, (_, i) => (
        <line
          key={`c${i}`}
          x1={view.ox + i * view.cell}
          y1={view.oy}
          x2={view.ox + i * view.cell}
          y2={view.oy + rows * view.cell}
          stroke={floorLine}
          strokeWidth="0.8"
        />
      ))}
      {Array.from({ length: rows + 1 }, (_, i) => (
        <line
          key={`r${i}`}
          x1={view.ox}
          y1={view.oy + i * view.cell}
          x2={view.ox + cols * view.cell}
          y2={view.oy + i * view.cell}
          stroke={floorLine}
          strokeWidth="0.8"
        />
      ))}
      <g transform="translate(408 40)">
        <circle r="17" fill="#1b1d40" stroke="#4b5083" />
        <path d="M0 -13 l5 11 h-10z" fill={lampGold} />
        <text
          y="-19"
          textAnchor="middle"
          fontSize="8"
          fontWeight="800"
          fill="#e6e8ff"
        >
          N
        </text>
        <text x="22" y="3" fontSize="9" fill="#9aa0d0">
          E
        </text>
        <text x="-27" y="3" fontSize="9" fill="#9aa0d0">
          W
        </text>
        <text y="28" textAnchor="middle" fontSize="9" fill="#9aa0d0">
          S
        </text>
      </g>
      <text x="408" y="78" textAnchor="middle" fontSize="9" fill="#9aa0d0">
        1 square = 1 m
      </text>
      {children}
    </>
  );
}

function Loop({
  x,
  y,
  scale = 1,
  dim,
}: {
  x: number;
  y: number;
  scale?: number;
  dim?: boolean;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      opacity={dim ? 0.5 : 1}
    >
      <ellipse cx="0" cy="11" rx="10" ry="3" fill="#000" opacity="0.35" />
      <circle
        cx="-5"
        cy="8"
        r="3"
        fill="#2b2f5a"
        stroke="#c9ceff"
        strokeWidth="1"
      />
      <circle
        cx="5"
        cy="8"
        r="3"
        fill="#2b2f5a"
        stroke="#c9ceff"
        strokeWidth="1"
      />
      <circle r="9" fill="#e9ecff" stroke="#8a90c8" strokeWidth="1.4" />
      <rect x="-6" y="-4" width="12" height="6" rx="3" fill="#2b2f5a" />
      <circle cx="-2.5" cy="-1" r="1.3" fill={neon[0]} />
      <circle cx="2.5" cy="-1" r="1.3" fill={neon[0]} />
      <path d="M0 -9 v-4" stroke="#8a90c8" strokeWidth="1.2" />
      <circle cx="0" cy="-14" r="1.8" fill={neon[1]} />
    </g>
  );
}

function StartRing({ view }: { view: View }) {
  const [x, y] = scr(view, [0, 0]);
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={Math.max(8, view.cell * 0.36)}
        fill="none"
        stroke="#e6e8ff"
        strokeWidth="2.4"
      />
      <Tab
        x={x}
        y={y + Math.max(8, view.cell * 0.36) + 9}
        text="start"
        fill="#3b3f6b"
        size={8}
        padding={3}
      />
    </g>
  );
}

/** Every one-metre piece of a route, with how many times it was skated before. */
function unitSegments(moves: readonly Move[]) {
  const visits = new Map<string, number>();
  const segments: {
    from: [number, number];
    to: [number, number];
    pass: number;
    dir: Compass;
  }[] = [];
  let at: [number, number] = [0, 0];
  for (const { dir, m } of moves)
    for (let i = 0; i < m; i += 1) {
      const next: [number, number] = [
        at[0] + STEP[dir][0],
        at[1] + STEP[dir][1],
      ];
      const key = [at, next]
        .map((p) => p.join(','))
        .sort()
        .join('|');
      const pass = visits.get(key) ?? 0;
      visits.set(key, pass + 1);
      segments.push({ from: at, to: next, pass, dir });
      at = next;
    }
  return segments;
}

/** The printed route with arrowheads, and the strip of light laid along it. */
function Route({
  view,
  moves,
  lit,
  colour,
  lane = 0,
  numbered,
  guide = true,
}: {
  view: View;
  moves: readonly Move[];
  lit: number | null;
  colour: string;
  lane?: number;
  numbered?: boolean;
  guide?: boolean;
}) {
  const segments = unitSegments(moves);
  const offset = (pass: number, dir: Compass) => {
    const k = (pass + lane) * Math.min(5, view.cell * 0.16);
    return dir === 'east' || dir === 'west' ? [0, k] : [k, 0];
  };
  const points = corners(moves);
  return (
    <g>
      {guide &&
        moves.map((move, i) => {
          const [ax, ay] = scr(view, points[i]);
          const [bx, by] = scr(view, points[i + 1]);
          const mx = (ax + bx) / 2;
          const my = (ay + by) / 2;
          const angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
          const next = moves[i + 1]?.dir;
          const [endX] = scr(view, points[points.length - 1]);
          const crewOnLabel =
            Math.abs(endX - mx) < 24 &&
            ((move.dir === 'east' && next === 'west') ||
              (move.dir === 'west' && next === 'east'));
          return (
            <g key={`guide-${i}`}>
              <line
                x1={ax}
                y1={ay}
                x2={bx}
                y2={by}
                stroke="#7a80c0"
                strokeWidth="1.4"
                strokeDasharray="2 4"
              />
              <path
                d="M-5 -4 L4 0 L-5 4z"
                fill="#9aa0d0"
                transform={`translate(${mx} ${my}) rotate(${angle})`}
              />
              {/* A very short move has no room; the panel gives its length. */}
              {move.m * view.cell > 24 && (
                <Tab
                  x={
                    mx +
                    (move.dir === 'north' || move.dir === 'south'
                      ? // On a small floor the lamp stands just inside the turn.
                        view.cell < 14
                        ? 14
                        : -14 - lane * 10
                      : // A route that doubles back can end on this label.
                        crewOnLabel
                        ? (bx - ax) * 0.3
                        : 0)
                  }
                  y={
                    my +
                    ((move.dir === 'west' && moves[i - 1]?.dir === 'east') ||
                    (move.dir === 'east' && moves[i - 1]?.dir === 'west')
                      ? 26
                      : move.dir === 'east' || move.dir === 'west'
                        ? -10 - lane * 9
                        : 0)
                  }
                  text={`${move.m} m`}
                  fill="rgba(27,29,64,0.9)"
                  color="#e6e8ff"
                  size={8}
                  padding={2.5}
                />
              )}
            </g>
          );
        })}
      {segments.map((seg, i) => {
        const [dx, dy] = offset(seg.pass, seg.dir);
        const [ax, ay] = scr(view, seg.from);
        const [bx, by] = scr(view, seg.to);
        const on = lit !== null && i < lit;
        return (
          <g key={i}>
            {on && (
              <line
                x1={ax + dx}
                y1={ay + dy}
                x2={bx + dx}
                y2={by + dy}
                stroke={colour}
                strokeWidth="7"
                opacity="0.25"
                strokeLinecap="round"
              />
            )}
            <line
              x1={ax + dx}
              y1={ay + dy}
              x2={bx + dx}
              y2={by + dy}
              stroke={on ? colour : '#4b5083'}
              strokeWidth={on ? 3.2 : 1.6}
              strokeDasharray={on ? undefined : '3 3'}
              strokeLinecap="round"
            />
            {numbered && (
              <text
                x={
                  (ax + bx) / 2 +
                  dx +
                  (seg.dir === 'north' || seg.dir === 'south' ? -10 : 0)
                }
                y={
                  (ay + by) / 2 +
                  dy +
                  (seg.dir === 'east' || seg.dir === 'west' ? 12 : 3)
                }
                textAnchor="middle"
                fontSize="8"
                fontWeight="800"
                fill="#e6e8ff"
              >
                {i + 1}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** The spotlight beam: a directed arrow from the start ring. */
function Beam({
  view,
  length,
  bearing,
  missed,
}: {
  view: View;
  length: number;
  bearing: string;
  missed?: boolean;
}) {
  const [sx, sy] = scr(view, [0, 0]);
  if (length === 0 || bearing === 'none') {
    return (
      <g>
        <circle
          cx={sx}
          cy={sy}
          r={Math.max(12, view.cell * 0.5)}
          fill="none"
          stroke={missed ? miss : lampGold}
          strokeWidth="2"
          strokeDasharray="2 3"
        />
        <Tab
          x={sx}
          y={sy - Math.max(12, view.cell * 0.5) - 8}
          text={
            bearing === 'none'
              ? `${length} m · no direction`
              : `${length} m · ${bearing}`
          }
          fill={missed ? miss : '#6b5310'}
          color="#fff8e1"
          size={8}
          padding={3}
        />
      </g>
    );
  }
  const dir = bearing as Compass;
  const [fx, fy] = scr(view, [STEP[dir][0] * length, STEP[dir][1] * length]);
  // A beam longer than the stage stops at its edge, and its label stays in view.
  const ex = Math.max(24, Math.min(372, fx));
  const ey = Math.max(22, Math.min(238, fy));
  const beyond = ex !== fx || ey !== fy;
  const angle = (Math.atan2(ey - sy, ex - sx) * 180) / Math.PI;
  return (
    <g>
      <line
        x1={sx}
        y1={sy}
        x2={ex}
        y2={ey}
        stroke={lampGold}
        strokeWidth="10"
        opacity="0.18"
        strokeLinecap="round"
      />
      <line
        x1={sx}
        y1={sy}
        x2={ex}
        y2={ey}
        stroke={missed ? miss : lampGold}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M-8 -7 L6 0 L-8 7z"
        fill={missed ? miss : lampGold}
        transform={`translate(${ex} ${ey}) rotate(${angle})`}
      />
      {!beyond && (
        <circle
          cx={ex}
          cy={ey}
          r={view.cell * 0.7}
          fill={lampGold}
          opacity="0.16"
        />
      )}
      {/* The Spotlight card gives the length and direction. */}
      {beyond && (
        <Tab
          x={(sx + ex) / 2 + (sy === ey ? 0 : 72)}
          y={(sy + ey) / 2 + (sy === ey ? 44 : 0)}
          text={`${length} m ${bearing}, off the stage`}
          fill="#6b5310"
          color="#fff8e1"
          size={8}
          padding={3}
        />
      )}
    </g>
  );
}

function Lamp({
  view,
  at,
  label,
}: {
  view: View;
  at: readonly [number, number];
  label: string;
}) {
  const [x, y] = scr(view, at);
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={view.cell * 0.9}
        fill={lampGold}
        opacity="0.18"
      />
      <circle
        cx={x}
        cy={y}
        r={view.cell * 0.45}
        fill="none"
        stroke={lampGold}
        strokeWidth="2"
      />
      <path
        d={`M${x - 5} ${y - view.cell * 0.45 - 10} h10 l-2 6 h-6z`}
        fill={lampGold}
      />
      <Tab
        x={x}
        y={y + view.cell * 0.45 + 9}
        text={label}
        fill="#6b5310"
        color="#fff8e1"
        size={8}
        padding={3}
      />
    </g>
  );
}

function Gate({ view, at }: { view: View; at: readonly [number, number] }) {
  const [x, y] = scr(view, at);
  return (
    <g>
      {[-1, 1].map((side) => (
        <g key={side}>
          <rect
            x={x - 3}
            y={y + side * 10 - (side < 0 ? 16 : 0)}
            width="6"
            height="16"
            fill="#e6e8ff"
          />
          {[0, 1, 2].map((k) => (
            <rect
              key={k}
              x={x - 3}
              y={y + side * 10 - (side < 0 ? 16 : 0) + k * 6}
              width="6"
              height="3"
              fill="#9b1d3d"
            />
          ))}
        </g>
      ))}
      <Tab x={x} y={y - 30} text="gate" fill="#9b1d3d" size={8} padding={3} />
    </g>
  );
}

function Panel({ title, lines }: { title: string; lines: readonly string[] }) {
  return (
    <g transform="translate(384 96)">
      <rect
        width="88"
        height={28 + lines.length * 15}
        rx="10"
        fill="#1b1d40"
        stroke="#3b3f6b"
      />
      <text
        x="44"
        y="17"
        textAnchor="middle"
        fontSize="9"
        fontWeight="800"
        fill={lampGold}
      >
        {title}
      </text>
      {lines.map((text, i) => (
        <text
          key={text}
          x="44"
          y={33 + i * 15}
          textAnchor="middle"
          fontSize="8.5"
          fill="#e6e8ff"
        >
          {text}
        </text>
      ))}
    </g>
  );
}

export function Scene({ level, setup, outcome, supported }: SceneProps) {
  const id = useSvgId('glow');
  const data = glowData(level);
  const view = viewFor(data);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const run = solved || tested;
  const routes = routesFor(data, setup);
  const short = level.id.split('-').at(-1) ?? '';

  if (data.mode === 'cut') {
    const cuts = data.routes.map((r) => Number(setup[r.key]));
    const lengths = data.routes.map((r) => distance(r.moves));
    return (
      <Stage id={id} view={view}>
        {data.routes.map((r, i) => (
          <Route
            key={r.key}
            view={view}
            moves={r.moves}
            lit={cuts[i]}
            colour={neon[i]}
            lane={i}
            numbered={short === 'l1'}
          />
        ))}
        {supported && !data.reel && (
          <g>
            {data.routes.map((r, i) => (
              <g
                key={`straight-${r.key}`}
                transform={`translate(40 ${226 + i * 9})`}
              >
                {Array.from({ length: distance(r.moves) }, (_, k) => (
                  <rect
                    key={k}
                    x={k * 12}
                    y="0"
                    width="10"
                    height="6"
                    rx="2"
                    fill={neon[i]}
                    opacity="0.85"
                  />
                ))}
              </g>
            ))}
          </g>
        )}
        <StartRing view={view} />
        {routes.map((moves, i) => {
          const [x, y] = scr(view, corners(moves).at(-1) ?? [0, 0]);
          return <Loop key={i} x={x + i * 6} y={y - 4} dim={!solved} />;
        })}
        {data.props === 'post-drum' && (
          <g>
            {(() => {
              const [px, py] = scr(view, [3, 0]);
              const [dx, dy] = scr(view, [3, -2]);
              return (
                <>
                  <rect
                    x={px + 8}
                    y={py - 18}
                    width="5"
                    height="18"
                    fill="#e6e8ff"
                  />
                  <rect
                    x={px + 8}
                    y={py - 14}
                    width="5"
                    height="3"
                    fill="#9b1d3d"
                  />
                  <ellipse
                    cx={dx + 26}
                    cy={dy}
                    rx="8"
                    ry="5"
                    fill="#9b1d3d"
                    stroke="#e6e8ff"
                  />
                </>
              );
            })()}
          </g>
        )}
        <Panel
          title={data.reel ? 'Reel 16 m' : 'Strips'}
          lines={[
            ...data.routes.map(
              (r, i) => `${r.label.replace(' strip', '')}: ${cuts[i]} m`,
            ),
            ...(data.reel
              ? [
                  `Reserve: ${Number(setup.reserve)} m`,
                  `Left: ${data.reel - cuts[0]} m`,
                ]
              : []),
            ...cuts.flatMap((cut, i) =>
              cut > lengths[i] && run
                ? [`Tail tray: ${cut - lengths[i]} m`]
                : [],
            ),
          ]}
        />
        {supported && data.reel && (
          <g transform="translate(40 232)">
            {Array.from({ length: 16 }, (_, i) => (
              <rect
                key={i}
                x={i * 14}
                y="0"
                width="12"
                height="8"
                rx="2"
                fill={
                  i < cuts[0]
                    ? neon[0]
                    : i < cuts[0] + Number(setup.reserve)
                      ? lampGold
                      : '#2b2f5a'
                }
              />
            ))}
          </g>
        )}
        {solved && (
          <Tab x={200} y={244} text="Every metre lit" fill="#1d6b5a" size={9} />
        )}
      </Stage>
    );
  }

  if (data.mode === 'beam' || data.mode === 'circuit') {
    const want = displacement(data.moves);
    const end = corners(data.moves).at(-1) ?? [0, 0];
    const [lx, ly] = scr(view, end);
    const trail =
      data.mode === 'circuit' ? Number(setup.trail) : distance(data.moves);
    const beamWrong =
      run && (Number(setup.length) !== want.m || setup.bearing !== want.dir);
    return (
      <Stage id={id} view={view}>
        {data.props === 'moon' &&
          (() => {
            const [mx, my] = scr(view, [1, 2.5]);
            return (
              <circle
                cx={mx}
                cy={my}
                r={view.cell * 1.1}
                fill="#e6e8ff"
                opacity="0.85"
                stroke="#9aa0d0"
              />
            );
          })()}
        {data.props === 'arch' &&
          (() => {
            const [ax, ay] = scr(view, [-2, 1.5]);
            return (
              <path
                d={`M${ax - view.cell} ${ay + view.cell} v-${view.cell} a${view.cell} ${view.cell} 0 0 1 ${view.cell * 2} 0 v${view.cell}`}
                fill="none"
                stroke="#c9a227"
                strokeWidth="5"
              />
            );
          })()}
        <Route view={view} moves={data.moves} lit={trail} colour={neon[0]} />
        {supported && (
          <path
            d={`M${scr(view, [0, 0]).join(' ')} L${lx} ${ly}`}
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeDasharray="1 4"
          />
        )}
        <StartRing view={view} />
        <Beam
          view={view}
          length={Number(setup.length)}
          bearing={String(setup.bearing)}
          missed={tested && beamWrong}
        />
        {data.props === 'flag' &&
          (() => {
            const [fx, fy] = scr(view, [5, 0]);
            return (
              <g>
                <path
                  d={`M${fx} ${fy - 2} v-20 l12 5 l-12 5`}
                  fill="#9b1d3d"
                  stroke="#e6e8ff"
                />
              </g>
            );
          })()}
        <Loop x={lx + 8} y={ly - 10} />
        {tested && beamWrong && (
          <circle
            cx={lx}
            cy={ly}
            r={view.cell * 0.5}
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
            strokeDasharray="3 3"
          />
        )}
        <Panel
          title="Spotlight"
          lines={[
            ...(data.mode === 'circuit' ? [`Trail: ${trail} m`] : []),
            `Beam: ${Number(setup.length)} m`,
            setup.bearing === 'none'
              ? 'No direction'
              : `Pointing ${String(setup.bearing)}`,
          ]}
        />
        {solved && (
          <Tab
            x={200}
            y={244}
            text={
              want.m === 0
                ? 'Home again: zero displacement'
                : `${want.m} m ${want.dir}`
            }
            fill="#6b5310"
            color="#fff8e1"
            size={9}
          />
        )}
      </Stage>
    );
  }

  const moves = designMoves(data, setup);
  const end = corners(moves).at(-1) ?? [0, 0];
  const [ex, ey] = scr(view, end);
  const target = data.mode === 'mirror' ? data.lamp : data.finish;
  const targetPoint: [number, number] = [
    STEP[target.dir][0] * target.m,
    STEP[target.dir][1] * target.m,
  ];
  const used = distance(moves);
  return (
    <Stage id={id} view={view}>
      {data.mode === 'reversal' && data.gate && (
        <Gate
          view={view}
          at={[
            STEP[data.gate.dir][0] * data.gate.m,
            STEP[data.gate.dir][1] * data.gate.m,
          ]}
        />
      )}
      <Lamp view={view} at={targetPoint} label="lamp" />
      {supported && data.mode === 'reversal' && short === 'bonus' && (
        <g opacity="0.5">
          <Route
            view={view}
            moves={[
              { dir: 'east', m: 6 },
              { dir: 'west', m: 4 },
            ]}
            lit={null}
            colour={neon[1]}
            lane={2}
            guide={false}
          />
        </g>
      )}
      <Route
        view={view}
        moves={moves}
        lit={run ? Math.min(used, data.strip) : null}
        colour={neon[0]}
      />
      <StartRing view={view} />
      {run && <Loop x={ex + 6} y={ey - 10} />}
      {tested && (end[0] !== targetPoint[0] || end[1] !== targetPoint[1]) && (
        <circle
          cx={ex}
          cy={ey}
          r={view.cell * 0.5}
          fill="none"
          stroke={miss}
          strokeWidth="2.2"
          strokeDasharray="3 3"
        />
      )}
      <Panel
        title={`Strip ${data.strip} m`}
        lines={[
          `Planned: ${used} m`,
          used > data.strip
            ? `Too long by ${used - data.strip} m`
            : `Spare: ${data.strip - used} m`,
        ]}
      />
      {solved && (
        <Tab
          x={200}
          y={244}
          text={`${used} m skated, finishing under the lamp`}
          fill="#6b5310"
          color="#fff8e1"
          size={9}
        />
      )}
    </Stage>
  );
}

/* ---------- 3D: the stage, the glowing trail and the spotlight ---------- */

const m3 = (
  [x, y]: readonly [number, number],
  scale: number,
): [number, number] => [x * scale, y * scale];

/** Loop, the crew's little stage robot, standing at the origin and facing +z. */
function loop3(at: V3, lit: boolean): Solid[] {
  const parts: Solid[] = [
    {
      shape: 'torus',
      at: [-0.07, 0.04, 0],
      size: [0.08, 0.03, 0.08],
      color: '#2b2f5a',
      turn: [0, 0, 90],
    },
    {
      shape: 'torus',
      at: [0.07, 0.04, 0],
      size: [0.08, 0.03, 0.08],
      color: '#2b2f5a',
      turn: [0, 0, 90],
    },
    {
      shape: 'capsule',
      at: [0, 0.17, 0],
      size: [0.16, 0.2, 0.13],
      color: '#eef0ff',
      rough: 0.3,
    },
    disc3([0, 0.17, 0.064], 0.07, 0.01, lit ? '#7cf3e0' : '#9aa3d6', {
      turn: [0, 90, 0],
      glow: lit ? 0.9 : 0.2,
    }),
    ball3([0, 0.33, 0], 0.15, '#eef0ff', { rough: 0.3 }),
    ball3([0, 0.33, 0.035], 0.12, '#1b1d40', {
      size: [0.12, 0.07, 0.09],
      rough: 0.15,
    }),
    ball3([-0.025, 0.335, 0.08], 0.022, '#7cf3e0', { glow: 1 }),
    ball3([0.025, 0.335, 0.08], 0.022, '#7cf3e0', { glow: 1 }),
    stick([0, 0.4, 0], [0, 0.48, 0], 0.01, '#9aa3d6', { metal: true }),
    ball3([0, 0.49, 0], 0.03, lampGold, { glow: lit ? 1 : 0.4 }),
  ];
  return place(parts, at, 0, 1.4);
}

/** The theatre around the stage: wooden boards, curtains, wings and a lighting truss. */
function theatre3(
  cx: number,
  cz: number,
  width: number,
  depth: number,
): Solid[] {
  const solids: Solid[] = [];
  const back = cz - depth / 2 - 0.25;
  const left = cx - width / 2 - 0.25;
  const right = cx + width / 2 + 0.25;
  // The raised stage and its front lip.
  solids.push(
    box3([cx, -0.22, cz], [width + 0.9, 0.34, depth + 0.9], '#2a1d18', {
      rough: 0.7,
    }),
    box3(
      [cx, -0.05, cz + depth / 2 + 0.43],
      [width + 0.9, 0.04, 0.06],
      lampGold,
      { glow: 0.25, metal: true },
    ),
    box3([cx, -0.6, cz + 2.2], [width + 6, 0.1, 4], '#17141f', { rough: 0.95 }),
  );
  // Back curtain: deep red folds.
  const folds = Math.round((width + 1.2) / 0.22);
  for (let k = 0; k <= folds; k += 1) {
    const x = cx - (width + 1.2) / 2 + k * 0.22;
    solids.push({
      shape: 'cylinder',
      at: [x, 1.1, back - (k % 2) * 0.05],
      size: [0.2, 2.6, 0.12],
      color: k % 2 ? '#7a1430' : '#93203d',
      rough: 0.85,
    });
  }
  // Side wings.
  for (const x of [left - 0.15, right + 0.15])
    for (let k = 0; k < 4; k += 1)
      solids.push({
        shape: 'cylinder',
        at: [x, 1.1, back + 0.4 + k * 0.24],
        size: [0.12, 2.6, 0.2],
        color: k % 2 ? '#7a1430' : '#93203d',
        rough: 0.85,
      });
  // A valance across the top.
  solids.push(
    box3([cx, 2.3, back + 0.3], [width + 1.6, 0.36, 0.1], '#6a1029', {
      rough: 0.85,
    }),
  );
  // Lighting truss with spotlights.
  solids.push(
    stick([left, 2.05, cz], [right, 2.05, cz], 0.06, '#8d8f99', {
      metal: true,
    }),
  );
  solids.push(
    stick([left, 2.15, cz], [right, 2.15, cz], 0.04, '#8d8f99', {
      metal: true,
    }),
  );
  const spots = [
    [-0.35, '#ff5fb5'],
    [0, '#fff1c2'],
    [0.35, '#5fe0ff'],
  ] as const;
  for (const [t, colour] of spots) {
    const x = cx + t * width;
    solids.push(
      stick([x, 2.05, cz], [x, 1.9, cz + 0.05], 0.02, '#3b3742', {
        metal: true,
      }),
      {
        shape: 'cylinder',
        at: [x, 1.85, cz + 0.08],
        size: [0.16, 0.24, 0.16],
        color: '#2d2a32',
        metal: true,
        turn: [0, 40, 0],
        taper: 0.75,
      },
      disc3([x, 1.79, cz + 0.16], 0.13, 0.02, colour, {
        turn: [0, 40, 0],
        glow: 1,
      }),
    );
  }
  return solids;
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = glowData(level);
  const box = extent(data);
  const scale = 3 / Math.max(box.maxX - box.minX, box.maxY - box.minY);
  const cx = ((box.minX + box.maxX) / 2) * scale;
  const cz = ((box.minY + box.maxY) / 2) * scale;
  const width = (box.maxX - box.minX) * scale;
  const depth = (box.maxY - box.minY) * scale;
  const solids: Solid[] = [
    ...theatre3(cx, cz, width, depth),
    box3([cx, -0.03, cz], [width + 0.3, 0.04, depth + 0.3], '#1b1d40', {
      rough: 0.35,
    }),
  ];
  for (let x = box.minX; x <= box.maxX; x += 1)
    solids.push(
      bar(m3([x, box.minY], scale), m3([x, box.maxY], scale), 0.0, floorLine, {
        width: 0.006,
        height: 0.004,
      }),
    );
  for (let y = box.minY; y <= box.maxY; y += 1)
    solids.push(
      bar(m3([box.minX, y], scale), m3([box.maxX, y], scale), 0.0, floorLine, {
        width: 0.006,
        height: 0.004,
      }),
    );
  solids.push({
    shape: 'torus',
    at: [0, 0.015, 0],
    size: [0.3, 0.035, 0.3],
    color: '#e6e8ff',
    glow: 0.5,
  });
  const routes = routesFor(data, setup);
  const lit = (i: number) =>
    data.mode === 'cut'
      ? Number(setup[data.routes[i].key])
      : data.mode === 'circuit'
        ? Number(setup.trail)
        : data.mode === 'beam'
          ? 99
          : wasTested(outcome)
            ? 99
            : 0;
  routes.forEach((moves, i) => {
    unitSegments(moves).forEach((seg, k) => {
      const on = k < lit(i);
      const off = (seg.pass + i) * 0.05;
      const shift: [number, number] =
        seg.dir === 'east' || seg.dir === 'west' ? [0, off] : [off, 0];
      const a = m3(seg.from, scale);
      const b = m3(seg.to, scale);
      solids.push(
        bar(
          [a[0] + shift[0], a[1] + shift[1]],
          [b[0] + shift[0], b[1] + shift[1]],
          0.03,
          on ? neon[i] : '#4b5083',
          {
            width: on ? 0.05 : 0.02,
            height: 0.02,
            glow: on ? 0.9 : 0,
          },
        ),
      );
    });
    const [ex, ez] = m3(corners(moves).at(-1) ?? [0, 0], scale);
    solids.push(...loop3([ex, 0.0, ez], outcome === 'solved'));
  });
  if (data.mode === 'beam' || data.mode === 'circuit') {
    const length = Number(setup.length);
    const dir = setup.bearing as Compass;
    if (length > 0 && dir in STEP)
      solids.push(
        ...beam3(m3([STEP[dir][0] * length, STEP[dir][1] * length], scale)),
      );
  }
  if (data.mode === 'mirror' || data.mode === 'reversal') {
    const target = data.mode === 'mirror' ? data.lamp : data.finish;
    const [tx, tz] = m3(
      [STEP[target.dir][0] * target.m, STEP[target.dir][1] * target.m],
      scale,
    );
    solids.push(
      disc3([tx, 0.01, tz], 0.5, 0.01, lampGold, { glow: 0.6, clear: 0.5 }),
      // The stage lantern hanging over the target.
      stick([tx, 2.05, tz], [tx, 1.3, tz], 0.012, '#3b3742'),
      {
        shape: 'cylinder',
        at: [tx, 1.22, tz],
        size: [0.22, 0.18, 0.22],
        color: '#2d2a32',
        metal: true,
        taper: 1.4,
      },
      ball3([tx, 1.12, tz], 0.12, lampGold, { glow: 1 }),
      {
        shape: 'cone',
        at: [tx, 0.56, tz],
        size: [0.5, 1.1, 0.5],
        color: lampGold,
        clear: 0.88,
        glow: 0.4,
      },
    );
    if (data.mode === 'reversal' && data.gate) {
      const [gx, gz] = m3(
        [
          STEP[data.gate.dir][0] * data.gate.m,
          STEP[data.gate.dir][1] * data.gate.m,
        ],
        scale,
      );
      solids.push(
        disc3([gx, 0.3, gz - 0.25], 0.06, 0.6, '#e6e8ff', { metal: true }),
        disc3([gx, 0.3, gz + 0.25], 0.06, 0.6, '#e6e8ff', { metal: true }),
        box3([gx, 0.62, gz], [0.08, 0.08, 0.6], '#9b1d3d'),
        ...[-0.2, -0.07, 0.07, 0.2].map((dz) =>
          ball3([gx + 0.045, 0.62, gz + dz], 0.035, lampGold, { glow: 1 }),
        ),
      );
    }
  }
  return {
    solids,
    focus: [cx, 0.3, cz],
    distance: 5,
    sky: '#12132b',
    lighting: 'stage',
    shadowSpan: 2.8,
    sun: [1.2, 5, 2.5],
    lamps: [
      {
        at: [cx - 0.35 * width, 1.7, cz + 0.4],
        color: '#ff5fb5',
        power: 1.2,
        reach: 3,
      },
      {
        at: [cx + 0.35 * width, 1.7, cz + 0.4],
        color: '#5fe0ff',
        power: 1.2,
        reach: 3,
      },
      { at: [cx, 1.7, cz + 0.4], color: '#fff1c2', power: 1.5, reach: 3.2 },
    ],
  };
}

/** The spotlight's beam from the start mark, with an arrowhead where it ends. */
function beam3([x, z]: readonly [number, number]): Solid[] {
  const length = Math.hypot(x, z) || 0.001;
  const head: V3 = [x, 0.25, z];
  const back: V3 = [x - (x / length) * 0.16, 0.25, z - (z / length) * 0.16];
  return [
    stick([0, 0.25, 0], back, 0.05, lampGold, { glow: 0.9 }),
    {
      ...stick(back, head, 0.13, lampGold, { glow: 1 }),
      shape: 'cone' as const,
    },
    disc3([0, 0.12, 0], 0.16, 0.24, '#2d2a32', { metal: true }),
    stick([0, 0.24, 0], [x * 0.02, 0.25, z * 0.02], 0.1, '#3b3742', {
      metal: true,
    }),
  ];
}
