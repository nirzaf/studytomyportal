import type { ReactNode } from 'react';
import {
  inspectLog,
  liftedStuds,
  oppositePole,
  poleInteraction,
  type Pole,
} from '@studytomy/game-engine/firefly-freight';
import type { Model3D, Solid } from '../three-d/model';
import {
  Arrow,
  Label,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { ball3, disc3 } from './grade7-kit';
import { stick, triangle } from './grade7-props';

/**
 * Firefly Freight Yard — dusk botanical miniature railway freight yard.
 * All <defs> IDs are prefixed with `ff-`. Colourblind-safe pole marks:
 * N uses a triangle, S uses a double line.
 */

function YardDefs() {
  return (
    <defs>
      <linearGradient id="ff-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#12213b" />
        <stop offset="60%" stopColor="#1e3656" />
        <stop offset="100%" stopColor="#2a4a68" />
      </linearGradient>
      <radialGradient id="ff-firefly" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fff7b2" stopOpacity="0.95" />
        <stop offset="45%" stopColor="#ffd166" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
      </radialGradient>
      <pattern
        id="ff-guard"
        width="10"
        height="10"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width="10" height="10" fill="#f0b429" />
        <rect width="5" height="10" fill="#1e293b" />
      </pattern>
      <linearGradient id="ff-steel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <filter id="ff-shadow" x="-10%" y="-10%" width="125%" height="130%">
        <feDropShadow
          dx="0"
          dy="2.5"
          stdDeviation="2"
          floodColor="#091321"
          floodOpacity="0.45"
        />
      </filter>
    </defs>
  );
}

function YardBackdrop({
  flower,
  solved,
  children,
}: {
  flower?: string;
  solved?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      <YardDefs />
      <rect width="480" height="260" fill="url(#ff-sky)" />
      {/* Distant pine/botanical silhouette + subtle firefly bokeh */}
      <path
        d="M0 198Q55 170 110 194T230 186T360 192T480 180V260H0Z"
        fill="#16283c"
      />
      {/* Delicate botanical reeds & fern accents along dusk banks */}
      <g stroke="#24425c" strokeWidth="2.2" strokeLinecap="round" fill="none">
        <path d="M22 198Q18 176 10 164M22 198Q28 178 36 168M30 198Q32 182 44 176" />
        <path d="M446 198Q442 174 432 162M452 198Q458 176 468 166" />
      </g>
      {[
        [36, 44],
        [436, 38],
        [102, 28],
        [362, 52],
        [452, 134],
      ].map(([fx, fy]) => (
        <g key={`${fx}-${fy}`}>
          <circle cx={fx} cy={fy} r="14" fill="url(#ff-firefly)" />
          <circle cx={fx} cy={fy} r="2.2" fill="#fff9d6" />
        </g>
      ))}
      {/* Ground bed and steel rails */}
      <rect y="198" width="480" height="62" fill="#273647" />
      <rect
        x="24"
        y="194"
        width="432"
        height="5"
        rx="2"
        fill="url(#ff-steel)"
      />
      {list(16).map((i) => (
        <rect
          key={i}
          x={32 + i * 27}
          y="199"
          width="12"
          height="6"
          rx="1"
          fill="#5c422f"
        />
      ))}
      {/* Flower lantern medallion (petals light up warm gold when solved) */}
      {flower && (
        <g transform="translate(442, 34)">
          <circle
            r="22"
            fill={solved ? '#ffd166' : '#334a66'}
            opacity={solved ? 0.36 : 0.4}
          />
          <circle
            r="16"
            fill={solved ? '#2f291c' : '#1b2b40'}
            stroke={solved ? '#f0b429' : '#6f87a3'}
            strokeWidth="1.8"
          />
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-7.5"
              rx="3.4"
              ry="5.2"
              transform={`rotate(${deg})`}
              fill={solved ? '#ffe899' : '#4a6482'}
              stroke={solved ? '#d98a1c' : '#7b94b0'}
              strokeWidth="0.9"
            />
          ))}
          <circle r="3.8" fill={solved ? '#e8772e' : '#6f87a3'} />
        </g>
      )}
      {children}
    </>
  );
}

/** Colourblind-safe pole cap: N has a triangle, S has a double line. */
function PoleFace({
  pole,
  x,
  y,
  w = 34,
  h = 26,
}: {
  pole: Pole | '?';
  x: number;
  y: number;
  w?: number;
  h?: number;
}) {
  const fill = pole === 'N' ? '#c93a2b' : pole === 'S' ? '#2563a6' : '#64748b';
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx="4"
        fill={fill}
        stroke="#0f172a"
        strokeWidth="1.8"
      />
      <Label x={0} y={4} size={12} fill="#ffffff">
        {pole}
      </Label>
      {pole === 'N' && (
        <polygon
          points={`0,${-h / 2 + 2} -4,${-h / 2 + 7} 4,${-h / 2 + 7}`}
          fill="#fff"
        />
      )}
      {pole === 'S' && (
        <g stroke="#fff" strokeWidth="1.3">
          <line x1="-6" y1={h / 2 - 5} x2="6" y2={h / 2 - 5} />
          <line x1="-6" y1={h / 2 - 2.5} x2="6" y2={h / 2 - 2.5} />
        </g>
      )}
    </g>
  );
}

/** Full rigid bar magnet with N and S faces. */
function BarMagnet({
  left,
  x,
  y,
  w = 78,
  h = 28,
}: {
  left: Pole;
  x: number;
  y: number;
  w?: number;
  h?: number;
}) {
  const right = oppositePole(left);
  return (
    <g filter="url(#ff-shadow)">
      <PoleFace pole={left} x={x - w / 4} y={y} w={w / 2} h={h} />
      <PoleFace pole={right} x={x + w / 4} y={y} w={w / 2} h={h} />
    </g>
  );
}

function CraneBar({ guard }: { guard: string }) {
  return (
    <g transform="translate(240, 82)">
      {/* Riveted gantry arm */}
      <rect
        x="-132"
        y="-34"
        width="264"
        height="10"
        rx="3"
        fill="url(#ff-steel)"
        stroke="#0f172a"
        strokeWidth="1.5"
      />
      <line
        x1="-100"
        y1="-24"
        x2="-100"
        y2="-4"
        stroke="#cbd5e1"
        strokeWidth="2.5"
      />
      <line
        x1="100"
        y1="-24"
        x2="100"
        y2="-4"
        stroke="#cbd5e1"
        strokeWidth="2.5"
      />
      {/* Bar magnet N | Middle | S */}
      {guard !== 'N' && <PoleFace pole="N" x={-80} y={10} w={74} h={32} />}
      <rect
        x="-43"
        y="-6"
        width="86"
        height="32"
        fill="#94a3b8"
        stroke="#0f172a"
        strokeWidth="1.8"
      />
      <Label x={0} y={14} size={11} fill="#0f172a">
        Middle
      </Label>
      {guard !== 'S' && <PoleFace pole="S" x={80} y={10} w={74} h={32} />}
      {/* Hazard maintenance guard */}
      {guard === 'N' && (
        <g>
          <rect
            x="-121"
            y="-10"
            width="82"
            height="44"
            rx="5"
            fill="url(#ff-guard)"
            fillOpacity="0.82"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <rect x="-112" y="2" width="64" height="16" rx="4" fill="#0f172a" />
          <Label x={-80} y={14} size={10} fill="#ffd166">
            N · GUARD
          </Label>
        </g>
      )}
      {guard === 'S' && (
        <g>
          <rect
            x="39"
            y="-10"
            width="82"
            height="44"
            rx="5"
            fill="url(#ff-guard)"
            fillOpacity="0.82"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <rect x="48" y="2" width="64" height="16" rx="4" fill="#0f172a" />
          <Label x={80} y={14} size={10} fill="#ffd166">
            S · GUARD
          </Label>
        </g>
      )}
    </g>
  );
}

const MAT_COLORS: Readonly<Record<string, string>> = {
  iron: '#64748b',
  copper: '#b05c26',
  aluminium: '#cbd5e1',
  wood: '#996435',
};

export function Scene({ level, setup, outcome, supported }: SceneProps) {
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'pickup') {
    const mat = String(setup.material);
    const pos = String(setup.pos);
    const guard = String(goal.guard);
    const posX = pos === 'N' ? 160 : pos === 'S' ? 320 : 240;
    const lifted =
      tested && mat === 'iron' && pos !== guard && pos !== 'middle';
    const by = lifted ? 128 : 172;

    return (
      <YardBackdrop flower={String(goal.flower)} solved={solved}>
        <CraneBar guard={guard} />
        <g transform={`translate(${posX}, ${by})`} className="ls-game-ease">
          <rect
            x="-32"
            y="-16"
            width="64"
            height="32"
            rx="6"
            fill={MAT_COLORS[mat]}
            stroke="#0f172a"
            strokeWidth="2"
          />
          <Label x={0} y={4} size={12} fill="#fff">
            {mat.charAt(0).toUpperCase() + mat.slice(1)}
          </Label>
        </g>
        {tested && !lifted && (
          <Label x={posX} y={148} size={12} fill="#ffd166">
            No lift
          </Label>
        )}
        {supported && (
          <circle
            cx={160}
            cy={92}
            r="44"
            fill="none"
            stroke="#ffd166"
            strokeWidth="3"
            strokeDasharray="6 4"
          />
        )}
        <Label x={240} y={232} size={12} fill="#e2e8f0">
          {`Selected: ${mat} blank under ${pos === 'middle' ? 'Middle' : `${pos} pole`}`}
        </Label>
      </YardBackdrop>
    );
  }

  if (mode === 'buffer') {
    const fixed = String(goal.fixed) as Pole;
    const left = String(setup.left) as Pole;
    const right = String(setup.right) as Pole;
    const actual = poleInteraction(fixed, left);
    const cartX = tested ? (actual === 'push' ? 320 : 206) : 262;
    const predDir = String(setup.move);

    return (
      <YardBackdrop flower={String(goal.flower)} solved={solved}>
        {/* Fixed lamp buffer on left */}
        <rect
          x="64"
          y="138"
          width="24"
          height="56"
          rx="4"
          fill="#475569"
          stroke="#0f172a"
          strokeWidth="2"
        />
        <PoleFace pole={fixed} x={106} y={160} w={36} h={30} />
        <circle cx="80" cy="130" r="8" fill="url(#ff-firefly)" />
        <circle
          cx="80"
          cy="130"
          r="3.5"
          fill="#fff7b2"
          stroke="#d97706"
          strokeWidth="1"
        />
        <Label x={96} y={118} size={11} fill="#ffd166">
          Lamp buffer
        </Label>
        {/* Rail cart */}
        <g transform={`translate(${cartX}, 162)`} className="ls-game-ease">
          <rect
            x="-44"
            y="-18"
            width="88"
            height="30"
            rx="5"
            fill="#d97706"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <PoleFace pole={left} x={-22} y={-2} w={38} h={24} />
          <PoleFace
            pole={tested ? oppositePole(left) : '?'}
            x={22}
            y={-2}
            w={38}
            h={24}
          />
          <circle
            cx="-26"
            cy="20"
            r="8"
            fill="#1e293b"
            stroke="#cbd5e1"
            strokeWidth="2"
          />
          <circle cx="-26" cy="20" r="2.5" fill="#94a3b8" />
          <circle
            cx="26"
            cy="20"
            r="8"
            fill="#1e293b"
            stroke="#cbd5e1"
            strokeWidth="2"
          />
          <circle cx="26" cy="20" r="2.5" fill="#94a3b8" />
        </g>
        {/* Prediction arrow (dashed) */}
        <Arrow
          from={[262, 118]}
          to={[predDir === 'right' ? 334 : 190, 118]}
          color="#93c5fd"
          dashed
        />
        <Label x={262} y={102} size={11} fill="#93c5fd">
          {`Prediction · far face ${right}, move ${predDir}`}
        </Label>
        {/* Observed arrow after test */}
        {tested && (
          <Arrow
            from={[262, 74]}
            to={[actual === 'push' ? 334 : 190, 74]}
            color="#ffd166"
          />
        )}
        {tested && (
          <Label x={262} y={58} size={11} fill="#ffd166">
            {`Observed: ${actual === 'push' ? 'push right' : 'pull left'}`}
          </Label>
        )}
        {supported && (
          <Label x={240} y={232} size={12} fill="#ffd166">
            Like poles push apart · Unlike poles pull together
          </Label>
        )}
      </YardBackdrop>
    );
  }

  if (mode === 'sort') {
    const craneId = String(setup.crane);
    const handId = String(setup.hand);
    const pos = String(setup.pos);
    const mats: Record<string, string> = {
      A: String(goal.matA),
      B: String(goal.matB),
      C: String(goal.matC),
    };
    const posX = pos === 'N' ? 160 : pos === 'S' ? 320 : 240;
    const lifted =
      tested &&
      mats[craneId] === 'iron' &&
      pos !== goal.guard &&
      pos !== 'middle';

    return (
      <YardBackdrop flower={String(goal.flower)} solved={solved}>
        <CraneBar guard={String(goal.guard)} />
        {/* Crane load chip */}
        <g
          transform={`translate(${posX}, ${lifted ? 131 : 163})`}
          className="ls-game-ease"
        >
          <rect
            x="-76"
            y="-15"
            width="152"
            height="30"
            rx="6"
            fill="#1e293b"
            stroke="#ffd166"
            strokeWidth="2"
          />
          <circle
            cx="-63"
            cy="0"
            r="6"
            fill={MAT_COLORS[mats[craneId]]}
            stroke="white"
          />
          <Label x={9} y={4} size={11} fill="#fff">
            {`Crane: ${craneId} (${mats[craneId]})`}
          </Label>
        </g>
        {/* Hand trolley chip */}
        <g transform="translate(106, 224)">
          <rect
            x="-66"
            y="-16"
            width="132"
            height="32"
            rx="6"
            fill="#334155"
            stroke="#94a3b8"
            strokeWidth="1.8"
          />
          <Label x={0} y={4} size={11} fill="#fff">
            {`Trolley: ${handId} (${mats[handId]})`}
          </Label>
        </g>
        {/* Rack summary */}
        <g transform="translate(340, 224)">
          <rect
            x="-98"
            y="-16"
            width="196"
            height="32"
            rx="6"
            fill="#1e293b"
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <Label x={0} y={4} size={10} fill="#e2e8f0">
            {`A:${mats.A} · B:${mats.B} · C:${mats.C}`}
          </Label>
        </g>
      </YardBackdrop>
    );
  }

  if (mode === 'shuttle') {
    const leftBuf = String(goal.leftBuf) as Pole;
    const rightBuf = String(goal.rightBuf) as Pole;
    const left = String(setup.left) as Pole;
    const run1Actual = poleInteraction(leftBuf, left);
    const run2Actual = poleInteraction(oppositePole(left), rightBuf);

    return (
      <YardBackdrop flower={String(goal.flower)} solved={solved}>
        <PoleFace pole={leftBuf} x={68} y={156} w={36} h={34} />
        <Label x={68} y={128} size={11} fill="#ffd166">
          Run 1 buffer
        </Label>
        <BarMagnet left={left} x={240} y={156} w={88} h={30} />
        <Label x={240} y={128} size={11} fill="#e2e8f0">
          Cart
        </Label>
        <PoleFace pole={rightBuf} x={412} y={156} w={36} h={34} />
        <Label x={412} y={128} size={11} fill="#ffd166">
          Run 2 buffer
        </Label>
        {/* Predictions & results */}
        <g transform="translate(52, 56)">
          <rect
            width="174"
            height="44"
            rx="8"
            fill="#16283c"
            stroke="#93c5fd"
            strokeWidth="1.5"
          />
          <Label x={87} y={18} size={11} fill="#93c5fd">
            {`Run 1 predicted: ${setup.run1}`}
          </Label>
          <Label x={87} y={35} size={11} fill={tested ? '#ffd166' : '#94a3b8'}>
            {tested ? `Observed: ${run1Actual}` : 'Test to observe'}
          </Label>
        </g>
        <g transform="translate(254, 56)">
          <rect
            width="174"
            height="44"
            rx="8"
            fill="#16283c"
            stroke="#93c5fd"
            strokeWidth="1.5"
          />
          <Label x={87} y={18} size={11} fill="#93c5fd">
            {`Run 2 predicted: ${setup.run2}`}
          </Label>
          <Label x={87} y={35} size={11} fill={tested ? '#ffd166' : '#94a3b8'}>
            {tested ? `Observed: ${run2Actual}` : 'Test to observe'}
          </Label>
        </g>
        <Label x={240} y={232} size={12} fill="#e2e8f0">
          {`Mission: move ${String(goal.targetDir)} on both runs`}
        </Label>
      </YardBackdrop>
    );
  }

  if (mode === 'inspect') {
    const log = inspectLog(level);
    return (
      <YardBackdrop flower={String(goal.flower)} solved={solved}>
        <Label x={210} y={34} size={14} fill="#fff">
          Inspection bench — paired probe log
        </Label>
        {/* Table headers */}
        <g transform="translate(46, 56)">
          <rect width="388" height="28" rx="6" fill="#0f172a" />
          <Label x={64} y={18} size={12} fill="#ffd166">
            Part
          </Label>
          <Label x={166} y={18} size={12} fill="#f87171">
            N probe
          </Label>
          <Label x={256} y={18} size={12} fill="#60a5fa">
            S probe
          </Label>
          <Label x={340} y={18} size={12} fill="#e2e8f0">
            Your label
          </Label>
        </g>
        {log.map((entry, idx) => {
          const y = 94 + idx * 54;
          const chosen = String(idx === 0 ? setup.p1 : setup.p2);
          return (
            <g key={entry.name} transform={`translate(46, ${y})`}>
              <rect
                width="388"
                height="44"
                rx="8"
                fill="#1e3656"
                stroke="#64748b"
                strokeWidth="1.5"
              />
              <Label x={64} y={27} size={13} fill="#fff">
                {entry.name}
              </Label>
              <rect
                x="128"
                y="8"
                width="76"
                height="28"
                rx="6"
                fill={entry.againstN === 'push' ? '#c93a2b' : '#334155'}
              />
              <Label x={166} y={27} size={12} fill="#fff">
                {entry.againstN.toUpperCase()}
              </Label>
              <rect
                x="218"
                y="8"
                width="76"
                height="28"
                rx="6"
                fill={entry.againstS === 'push' ? '#2563a6' : '#334155'}
              />
              <Label x={256} y={27} size={12} fill="#fff">
                {entry.againstS.toUpperCase()}
              </Label>
              <Label
                x={340}
                y={27}
                size={12}
                fill={solved ? '#86efac' : '#ffd166'}
              >
                {chosen === 'iron' ? 'Iron' : `${chosen} face`}
              </Label>
            </g>
          );
        })}
        <Label x={240} y={228} size={11} fill="#e2e8f0">
          {supported
            ? 'A push from a known probe proves the part has that same pole!'
            : 'Remember: two pulls happen with plain iron.'}
        </Label>
      </YardBackdrop>
    );
  }

  if (mode === 'calibrate') {
    const carried = tested ? liftedStuds(level, setup) : 0;
    const total = Number(goal.totalStuds ?? 8);
    const remaining = total - carried;

    return (
      <YardBackdrop flower={String(goal.flower)} solved={solved}>
        <CraneBar guard={String(goal.guard)} />
        {/* Data chart */}
        <g transform="translate(36, 134)">
          <rect
            width="176"
            height="72"
            rx="8"
            fill="#0f172a"
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <Label x={88} y={18} size={11} fill="#ffd166">
            Iron studs lifted
          </Label>
          <Label x={88} y={36} size={11} fill="#fff">
            {`N: ${goal.endLift} · Middle: ${goal.middleLift} · S: ${goal.endLift}`}
          </Label>
          <Label x={88} y={56} size={11} fill="#86efac">
            {`Hatch station: ${String(goal.hatch)} end`}
          </Label>
        </g>
        {/* Stud tray showing 8 studs */}
        <g transform="translate(234, 134)">
          <rect
            width="208"
            height="72"
            rx="8"
            fill="#1e293b"
            stroke="#94a3b8"
            strokeWidth="1.5"
          />
          <Label x={104} y={18} size={11} fill="#e2e8f0">
            {tested
              ? `Tray (${remaining} left, ${carried} lifted)`
              : `${total} studs before the lift`}
          </Label>
          {list(total).map((i) => {
            const leftInTray = i < remaining;
            return (
              <circle
                key={i}
                cx={24 + i * 22}
                cy={44}
                r="8"
                fill={leftInTray ? '#94a3b8' : 'none'}
                stroke={leftInTray ? '#fff' : '#64748b'}
                strokeWidth="2"
                strokeDasharray={leftInTray ? undefined : '3 2'}
              />
            );
          })}
        </g>
        <Label x={240} y={232} size={12} fill="#ffd166">
          {`Chosen: ${setup.material} at ${setup.station} · Spare counter: ${setup.spare}`}
        </Label>
      </YardBackdrop>
    );
  }

  if (mode === 'relay') {
    const starter = String(goal.starter) as Pole;
    const aLeft = String(setup.aLeft) as Pole;
    const bLeft = String(setup.bLeft) as Pole;
    const platform = String(setup.platform) as Pole;
    const r1 = poleInteraction(starter, aLeft);
    const r2 = poleInteraction(oppositePole(aLeft), bLeft);
    const r3 = poleInteraction(oppositePole(bLeft), platform);

    return (
      <YardBackdrop flower={String(goal.flower)} solved={solved}>
        <PoleFace pole={starter} x={56} y={156} w={34} h={32} />
        <Label x={56} y={128} size={10} fill="#e2e8f0">
          Starter
        </Label>
        <BarMagnet left={aLeft} x={170} y={156} w={74} h={28} />
        <Label x={170} y={128} size={10} fill="#e2e8f0">
          Cart A
        </Label>
        <BarMagnet left={bLeft} x={294} y={156} w={74} h={28} />
        <Label x={294} y={128} size={10} fill="#e2e8f0">
          Cart B
        </Label>
        <PoleFace pole={platform} x={418} y={156} w={34} h={32} />
        <Label x={418} y={128} size={10} fill="#e2e8f0">
          Platform
        </Label>
        {/* Gap goal & live badges */}
        {[
          { x: 102, label: `Goal: ${goal.g1}`, obs: r1 },
          { x: 232, label: `Goal: ${goal.g2}`, obs: r2 },
          { x: 364, label: `Goal: ${goal.g3}`, obs: r3 },
        ].map((gap, i) => (
          <g key={i} transform={`translate(${gap.x}, 76)`}>
            <rect
              x="-42"
              y="-18"
              width="84"
              height="36"
              rx="6"
              fill="#0f172a"
              stroke="#64748b"
              strokeWidth="1.2"
            />
            <Label x={0} y={-2} size={10} fill="#ffd166">
              {gap.label}
            </Label>
            <Label x={0} y={12} size={10} fill={tested ? '#86efac' : '#94a3b8'}>
              {tested ? gap.obs.toUpperCase() : '—'}
            </Label>
          </g>
        ))}
        <Label x={240} y={232} size={12} fill="#e2e8f0">
          {`Sequence: ${goal.g1}, ${goal.g2}, ${goal.g3}`}
        </Label>
      </YardBackdrop>
    );
  }

  // dispatch (L8 The dark arch)
  const log = inspectLog(level);
  return (
    <YardBackdrop flower={String(goal.flower)} solved={solved}>
      <Label x={210} y={32} size={13} fill="#fff">
        Probe log — dispatch both gates
      </Label>
      <g transform="translate(36, 46)">
        <rect
          width="388"
          height="90"
          rx="8"
          fill="#0f172a"
          stroke="#64748b"
          strokeWidth="1.5"
        />
        <Label x={64} y={18} size={11} fill="#ffd166">
          Part
        </Label>
        <Label x={194} y={18} size={11} fill="#f87171">
          N probe
        </Label>
        <Label x={312} y={18} size={11} fill="#60a5fa">
          S probe
        </Label>
        {log.map((entry, idx) => (
          <g key={entry.name} transform={`translate(0, ${28 + idx * 20})`}>
            <Label x={64} y={12} size={11} fill="#fff">
              {entry.name}
            </Label>
            <Label
              x={194}
              y={12}
              size={11}
              fill={entry.againstN === 'push' ? '#fca5a5' : '#cbd5e1'}
            >
              {entry.againstN.toUpperCase()}
            </Label>
            <Label
              x={312}
              y={12}
              size={11}
              fill={entry.againstS === 'push' ? '#93c5fd' : '#cbd5e1'}
            >
              {entry.againstS.toUpperCase()}
            </Label>
          </g>
        ))}
      </g>
      <g transform="translate(36, 148)">
        <rect
          width="122"
          height="40"
          rx="8"
          fill="#1e3656"
          stroke="#f0b429"
          strokeWidth="1.6"
        />
        <Label x={61} y={16} size={10} fill="#ffd166">
          Launch (push)
        </Label>
        <Label x={61} y={32} size={12} fill="#fff">
          {String(setup.launch)}
        </Label>
      </g>
      <g transform="translate(169, 148)">
        <rect
          width="122"
          height="40"
          rx="8"
          fill="#1e3656"
          stroke="#86efac"
          strokeWidth="1.6"
        />
        <Label x={61} y={16} size={10} fill="#86efac">
          Stop (pull)
        </Label>
        <Label x={61} y={32} size={12} fill="#fff">
          {String(setup.stop)}
        </Label>
      </g>
      <g transform="translate(302, 148)">
        <rect
          width="122"
          height="40"
          rx="8"
          fill="#1e3656"
          stroke="#94a3b8"
          strokeWidth="1.6"
        />
        <Label x={61} y={16} size={10} fill="#cbd5e1">
          Spare (iron)
        </Label>
        <Label x={61} y={32} size={12} fill="#fff">
          {String(setup.spare)}
        </Label>
      </g>
      <Label x={240} y={232} size={12} fill="#ffd166">
        {`Cart turns around · ${String(setup.cart)} faces each gate in turn`}
      </Label>
    </YardBackdrop>
  );
}

const box = (
  at: Solid['at'],
  size: Solid['size'],
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ shape: 'box', at, size, color, ...extra });

/** Firefly Freight Yard as a twilight 3D tabletop diorama. */
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solved = outcome === 'solved';
  const solids: Solid[] = [
    // Ballast bed
    box([0, -0.08, 0], [4.0, 0.12, 1.9], '#273647'),
    // Steel rails
    box([0, 0.01, -0.22], [3.8, 0.04, 0.06], '#94a3b8', { metal: true }),
    box([0, 0.01, 0.22], [3.8, 0.04, 0.06], '#94a3b8', { metal: true }),
    // Glowing flower lantern post on far right
    box([1.62, 0.42, -0.58], [0.06, 0.9, 0.06], '#334155', { metal: true }),
    box([1.62, 0.88, -0.58], [0.22, 0.05, 0.22], '#64748b', { metal: true }),
    {
      shape: 'sphere',
      at: [1.62, 0.99, -0.58],
      size: [0.2, 0.2, 0.2],
      color: solved ? '#ffd166' : '#f0b429',
      glow: solved ? 1.0 : 0.45,
    },
    // Soft glowing firefly orbs hovering across dusk sky
    {
      shape: 'sphere',
      at: [-1.45, 1.15, -0.45],
      size: [0.07, 0.07, 0.07],
      color: '#fff7b2',
      glow: 0.9,
    },
    {
      shape: 'sphere',
      at: [-0.45, 1.38, -0.6],
      size: [0.06, 0.06, 0.06],
      color: '#ffe899',
      glow: 0.85,
    },
    {
      shape: 'sphere',
      at: [0.95, 1.25, -0.5],
      size: [0.065, 0.065, 0.065],
      color: '#fff7b2',
      glow: 0.85,
    },
  ];

  // Wooden railway sleepers spaced evenly beneath the rails
  for (let i = 0; i < 11; i++) {
    solids.push(box([-1.6 + i * 0.32, -0.01, 0], [0.1, 0.03, 0.68], '#5c422f'));
  }

  const poleColor = (p: string) => (p === 'N' ? '#c93a2b' : '#2563a6');
  const tested = wasTested(outcome);
  function face(x: number, y: number, z: number, pole: string, width = 0.32) {
    solids.push(box([x, y, z], [width, 0.27, 0.32], poleColor(pole)));
    if (pole === 'N')
      solids.push(triangle([x, y - 0.054, z + 0.163], 0.16, 0.135, '#fff8d6'));
    else
      for (const dy of [-0.036, 0.036])
        solids.push(
          box([x, y + dy, z + 0.165], [0.155, 0.027, 0.014], '#fff8d6'),
        );
  }
  function chassis(x: number, z: number) {
    solids.push(
      box([x, 0.21, z], [0.76, 0.09, 0.48], '#be782a', { metal: true }),
    );
    for (const dx of [-0.23, 0.23])
      for (const dz of [-0.22, 0.22]) {
        solids.push(
          disc3([x + dx, 0.126, z + dz], 0.19, 0.08, '#101927', {
            turn: [0, 90],
          }),
          disc3([x + dx, 0.126, z + dz * 1.23], 0.084, 0.024, '#f6bf5c', {
            metal: true,
            turn: [0, 90],
          }),
        );
      }
  }
  function cart(x: number, left: Pole) {
    chassis(x, 0);
    face(x - 0.17, 0.397, 0, left);
    if (level.mode === 'buffer' && !tested)
      solids.push(box([x + 0.17, 0.397, 0], [0.32, 0.27, 0.32], '#52607c'));
    else face(x + 0.17, 0.397, 0, oppositePole(left));
  }
  function direction(x: number, y: number, z: number, sign: number) {
    solids.push(
      stick([x - 0.16 * sign, y, z], [x + 0.08 * sign, y, z], 0.035, '#fee793'),
      triangle([x + 0.08 * sign, y, z], 0.14, 0.12, '#fee793', -90 * sign, {
        glow: 0.45,
      }),
    );
  }
  // The garden lantern opens as the delivery reaches the flower arch.
  for (const side of [-1, 1]) {
    const x = side * 1.65;
    for (let i = 0; i < 5; i++)
      solids.push(
        ball3([x + (i - 2) * 0.107, 0.19, -0.7], 1, '#256355', {
          size: [0.11, 0.35 + 0.1 * (i % 2), 0.076],
          turn: [0, 0, (2 - i) * 23],
        }),
      );
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    solids.push(
      ball3(
        [1.62 + 0.142 * Math.cos(a), 0.99 + 0.142 * Math.sin(a), -0.58],
        1,
        solved ? '#ffb638' : '#a95937',
        {
          size: [0.15, 0.097, 0.058],
          turn: [0, 0, i * 60],
          glow: solved ? 0.5 : 0.05,
        },
      ),
    );
  }

  if (
    level.mode === 'pickup' ||
    level.mode === 'sort' ||
    level.mode === 'calibrate'
  ) {
    // Supporting gantry columns + cross beam + hanger struts
    solids.push(
      box([-1.2, 0.44, 0], [0.09, 0.96, 0.14], '#475569', { metal: true }),
    );
    solids.push(
      box([1.2, 0.44, 0], [0.09, 0.96, 0.14], '#475569', { metal: true }),
    );
    solids.push(
      box([0, 0.94, 0], [2.52, 0.1, 0.16], '#64748b', { metal: true }),
    );
    solids.push(
      box([-0.68, 0.84, 0], [0.06, 0.16, 0.08], '#94a3b8', { metal: true }),
    );
    solids.push(
      box([0.68, 0.84, 0], [0.06, 0.16, 0.08], '#94a3b8', { metal: true }),
    );
    // Bar magnet (N red, Middle steel, S blue)
    solids.push(box([-0.7, 0.72, 0], [0.7, 0.24, 0.3], '#c93a2b'));
    solids.push(
      box([0, 0.72, 0], [0.7, 0.24, 0.3], '#94a3b8', { metal: true }),
    );
    solids.push(box([0.7, 0.72, 0], [0.7, 0.24, 0.3], '#2563a6'));
    // Yellow/dark hazard guard housing over the guarded pole end
    const guard = String(level.goal.guard ?? '');
    if (guard === 'S' || guard === 'N') {
      const gx = guard === 'S' ? 0.7 : -0.7;
      solids.push(box([gx, 0.72, 0], [0.76, 0.3, 0.36], '#f0b429'));
      solids.push(box([gx - 0.18, 0.72, 0.185], [0.1, 0.26, 0.02], '#1e293b'));
      solids.push(box([gx, 0.72, 0.185], [0.1, 0.26, 0.02], '#1e293b'));
      solids.push(box([gx + 0.18, 0.72, 0.185], [0.1, 0.26, 0.02], '#1e293b'));
    }
    const mat = String(setup.material ?? level.goal['mat' + setup.crane]);
    const pos = String(setup.pos ?? setup.station ?? 'middle');
    const x = pos === 'N' ? -0.7 : pos === 'S' ? 0.7 : 0;
    const lifted =
      tested && mat === 'iron' && pos !== guard && pos !== 'middle';
    if (level.mode === 'calibrate') {
      const carried = tested ? liftedStuds(level, setup) : 0;
      for (const i of list(Number(level.goal.totalStuds))) {
        const up = i < carried;
        const sx = up ? x + ((i % 3) - 1) * 0.16 : (i - 3.5) * 0.21;
        const sy = up ? 0.53 : 0.095;
        const sz = up ? Math.floor(i / 3) * 0.16 - 0.08 : 0.56;
        solids.push(
          disc3([sx, sy, sz], 0.079, 0.14, MAT_COLORS[mat], { metal: true }),
          disc3([sx, sy + 0.032, sz], 0.128, 0.064, MAT_COLORS[mat], {
            metal: true,
            sides: 6,
          }),
        );
      }
    } else {
      solids.push(
        box([x, lifted ? 0.48 : 0.14, 0], [0.46, 0.22, 0.36], MAT_COLORS[mat]),
      );
      if (level.mode === 'sort') {
        chassis(-0.73, 0.59);
        if (setup.hand !== setup.crane)
          solids.push(
            box(
              [-0.73, 0.34, 0.59],
              [0.42, 0.16, 0.32],
              MAT_COLORS[String(level.goal['mat' + setup.hand])],
            ),
          );
      }
    }
  } else if (level.mode === 'buffer' || level.mode === 'shuttle') {
    const left = setup.left as Pole;
    const first = String(level.goal.fixed ?? level.goal.leftBuf);
    const sign = left === first ? 1 : -1;
    const x = tested ? sign * 0.54 : 0;
    face(-1.37, 0.4, 0, first);
    if (level.mode === 'shuttle')
      face(1.37, 0.4, 0, String(level.goal.rightBuf));
    cart(x, left);
    if (tested) direction(x, 0.79, 0, sign);
  } else if (level.mode === 'relay') {
    face(-1.48, 0.4, 0, String(level.goal.starter));
    cart(-0.55, setup.aLeft as Pole);
    cart(0.55, setup.bLeft as Pole);
    face(1.48, 0.4, 0, String(setup.platform));
    if (tested) {
      const a = setup.aLeft as Pole,
        b = setup.bLeft as Pole;
      const result = [
        level.goal.starter === a,
        oppositePole(a) === b,
        oppositePole(b) === setup.platform,
      ];
      result.forEach((push, i) => {
        for (const side of [-1, 1])
          direction(
            (i - 1) * 1.03 + side * 0.24,
            0.83,
            0,
            side * (push ? 1 : -1),
          );
      });
    }
  } else if (level.mode === 'inspect') {
    // Each evidence row pairs a mystery sample with the two known probes.
    for (const [i, record] of inspectLog(level).entries()) {
      const x = i ? 0.86 : -0.86;
      const label = String(i ? setup.p2 : setup.p1);
      solids.push(
        box([x, 0.19, 0], [1.54, 0.28, 0.78], '#334960'),
        box([x, 0.35, 0], [1.5, 0.05, 0.74], '#ce9439', { metal: true }),
      );
      face(x - 0.52, 0.52, 0, 'N');
      face(x + 0.52, 0.52, 0, 'S');
      if (label === 'iron')
        solids.push(
          ball3([x, 0.545, 0], 0.34, MAT_COLORS.iron, {
            metal: true,
            rough: 0.28,
          }),
        );
      else face(x, 0.52, 0, label);
      direction(x - 0.52, 0.9, 0, record.againstN === 'push' ? -1 : 1);
      direction(x + 0.52, 0.9, 0, record.againstS === 'push' ? 1 : -1);
    }
  } else {
    // Independent launch and arrival stations. The cart reverses to present
    // the selected pole to each gate.
    const records = inspectLog(level);
    for (const side of [-1, 1]) {
      const choice = side < 0 ? setup.launch : setup.stop;
      const part = records.find((r) => r.name === choice)!;
      const x = side * 0.57;
      chassis(x, 0);
      face(x + side * 0.17, 0.397, 0, String(setup.cart));
      face(x - side * 0.17, 0.397, 0, oppositePole(setup.cart as Pole));
      solids.push(box([1.43 * side, 0.26, 0], [0.39, 0.46, 0.36], '#475569'));
      if (part.trueLabel === 'iron')
        solids.push(
          ball3([1.43 * side, 0.64, 0], 0.31, MAT_COLORS.iron, { metal: true }),
        );
      else face(1.43 * side, 0.63, 0, part.trueLabel);
      if (tested)
        direction(x, 0.83, 0, part.trueLabel === setup.cart ? -side : side);
    }
  }
  return {
    solids,
    focus: [0, 0.53, 0],
    distance: 4,
    sky: '#182b48',
    horizon: '#715379',
    lighting: 'night',
    lamps: [
      { at: [1.44, 1, 0.28], color: '#ffd478', power: 1.3, reach: 2.44 },
      { at: [-0.95, 1.51, 0.58], color: '#aaceff', power: 1.45, reach: 3.18 },
    ],
  };
}
