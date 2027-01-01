import {
  bankCapacityTriple,
  bankIncomingTriple,
  basinTriple,
  hollowData,
  piVolume,
  siphonTriple,
  type HollowData,
} from '@studytomy/game-engine/hollow-sea';
import type { Model3D, Solid } from '../three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Tab, ball3, bar, box3, disc3, useSvgId } from './grade7-kit';

const rock = '#17394a';
const rockLight = '#27536a';
const glass = '#bfe9f2';
const water = '#2ec4e6';
const waterDeep = '#0e7fb8';
const glow = '#8ff3ff';
const brass = '#d9a441';
const coral = '#ff8a66';
const ink = '#eaf7fa';
const miss = '#ffb020';

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

function cannotFit(data: HollowData, setup: SceneProps['setup']) {
  if (data.mode === 'basin')
    return (
      (data.maxSide !== undefined && Number(setup.side) > data.maxSide) ||
      (data.fixedSide !== undefined && Number(setup.side) !== data.fixedSide)
    );
  if (data.mode === 'siphon')
    return (
      (data.diameter !== undefined &&
        2 * Number(setup.radius) !== data.diameter) ||
      (data.maxTips !== undefined && Number(setup.tips) > data.maxTips)
    );
  return false;
}

/** For q = water depth / diameter, the spherical cap occupies q²(3 − 2q)
 * of the sphere. Its inverse is monotone, including near the poles. */
export function sphereDepth(fraction: number) {
  if (fraction <= 0 || fraction >= 1 || fraction === 0.5)
    return clamp(fraction, 0, 1);
  let low = 0,
    high = 1;
  for (let i = 0; i < 36; i++) {
    const q = (low + high) / 2;
    if (q * q * (3 - 2 * q) < fraction) low = q;
    else high = q;
  }
  return (low + high) / 2;
}
const section = (q: number) => 2 * Math.sqrt(q * (1 - q));

/** Flat liquid surface and a curved underside, using tapered horizontal slices. */
function addWater(
  solids: Solid[],
  at: [number, number, number],
  diameter: number,
  fraction: number,
  solved: boolean,
) {
  const glow = solved ? 0.55 : 0.25;
  if (fraction >= 1) {
    solids.push(ball3(at, diameter, water, { glow }));
    return;
  }
  const depth = sphereDepth(fraction);
  const steps = 16;
  for (let i = 0; i < steps; i++) {
    const a = (depth * i) / steps,
      b = (depth * (i + 1)) / steps;
    const lo = section(a),
      hi = section(b);
    const width = diameter * Math.max(lo, hi);
    solids.push({
      shape: 'cylinder',
      at: [at[0], at[1] + (diameter * (a + b - 1)) / 2, at[2]],
      size: [width, (b - a) * diameter, width],
      turn: [0, hi > lo ? 180 : 0],
      taper: Math.min(lo, hi) / Math.max(lo, hi),
      color: water,
      glow,
    });
  }
}

function Style() {
  return (
    <style>{`
      .hs-move{transition:transform .55s cubic-bezier(.34,1.3,.5,1),opacity .4s}
      .hs-fade{transition:opacity .45s}
      .hs-tap{cursor:pointer}
      .hs-tap:hover{opacity:.85}
      @keyframes hs-flow{to{stroke-dashoffset:-28}}
      @keyframes hs-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
      @keyframes hs-pulse{0%,100%{opacity:.45}50%{opacity:1}}
      @keyframes hs-drip{0%{transform:translateY(0);opacity:0}25%{opacity:1}100%{transform:translateY(16px);opacity:0}}
      .hs-flow{animation:hs-flow 1.1s linear infinite}
      .hs-bob{animation:hs-bob 3.2s ease-in-out infinite}
      .hs-pulse{animation:hs-pulse 2.4s ease-in-out infinite}
      .hs-drip{animation:hs-drip 1.8s ease-in infinite}
      @media (prefers-reduced-motion:reduce){
        .hs-move,.hs-fade{transition:none}
        .hs-flow,.hs-bob,.hs-pulse,.hs-drip{animation:none}
      }
    `}</style>
  );
}

/** The cutaway cliff: strata, stalactites, eight glowing cracks, return pipe. */
function Cavern({ id, solved }: { id: string; solved: boolean }) {
  const cracks = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a3242" />
          <stop offset="0.55" stopColor="#06222e" />
          <stop offset="1" stopColor="#04161f" />
        </linearGradient>
        <linearGradient id={`${id}-rock`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={rockLight} />
          <stop offset="1" stopColor={rock} />
        </linearGradient>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={glow} />
          <stop offset="0.35" stopColor={water} />
          <stop offset="1" stopColor={waterDeep} />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.34" />
          <stop offset="0.5" stopColor={glass} stopOpacity="0.1" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.22" />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor={glow} stopOpacity="0.55" />
          <stop offset="1" stopColor={glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-bg)`} />
      {/* Strata sweeping through the cliff face. */}
      {[
        'M0 34 C90 22 170 44 260 34 S420 20 480 36 V0 H0z',
        'M0 196 C80 184 160 204 250 194 S410 182 480 198 V260 H0z',
      ].map((d, i) => (
        <path
          key={i}
          d={d}
          fill={`url(#${id}-rock)`}
          opacity={0.85 - i * 0.15}
        />
      ))}
      {[52, 66, 178, 190].map((y, i) => (
        <path
          key={y}
          d={`M0 ${y} C90 ${y - 8} 180 ${y + 8} 270 ${y - 4} S420 ${y - 10} 480 ${y + 2}`}
          fill="none"
          stroke={i % 2 ? '#1d465c' : '#2c5d76'}
          strokeWidth="3"
          opacity="0.55"
        />
      ))}
      {/* Stalactites along the cavern roof. */}
      {[24, 66, 118, 392, 434, 466].map((x, i) => (
        <path
          key={x}
          d={`M${x - 9} 0 L${x} ${26 + (i % 3) * 12} L${x + 9} 0z`}
          fill={rock}
          stroke="#2c5d76"
          strokeWidth="1"
        />
      ))}
      {/* Eight cracks leaking blue specks. */}
      {cracks.map((i) => {
        const x = 398 + (i % 4) * 20;
        const y = 44 + Math.floor(i / 4) * 128 + (i % 2) * 14;
        return (
          <g key={i} className={solved ? 'hs-pulse' : undefined}>
            <path
              d={`M${x} ${y} l5 12 l-6 10 l6 12`}
              fill="none"
              stroke={water}
              strokeWidth="2"
              strokeLinecap="round"
              opacity={solved ? 0.95 : 0.5}
            />
            <circle cx={x + 2} cy={y + 40} r="2" fill={glow} opacity="0.8" />
          </g>
        );
      })}
      {/* Mineral speckles. */}
      {[
        [36, 150],
        [70, 96],
        [128, 196],
        [356, 60],
        [372, 168],
        [440, 120],
        [96, 44],
        [330, 206],
        [150, 40],
        [420, 214],
      ].map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i % 3 === 0 ? 2.2 : 1.3}
          fill="#9fd8e8"
          opacity="0.5"
        />
      ))}
      {/* Transparent return pipe along the bottom. */}
      <rect
        x="118"
        y="232"
        width="330"
        height="13"
        rx="6.5"
        fill="#0d3a4d"
        stroke={glass}
        strokeOpacity="0.45"
      />
      <text
        x="452"
        y="228"
        textAnchor="end"
        fontSize="9"
        fontWeight="700"
        fill="#9fd8e8"
      >
        return pipe
      </text>
    </g>
  );
}

/** Nila, the cave mapper, with her headlamp and survey tablet. */
function Nila({ solved }: { solved: boolean }) {
  return (
    <g transform="translate(38 168)">
      <ellipse cx="16" cy="76" rx="26" ry="5" fill="#000" opacity="0.35" />
      <path
        d="M16 8 L92 30 L92 52 L20 26z"
        fill="#ffe9a8"
        opacity={solved ? 0.34 : 0.2}
      />
      {/* Legs and boots */}
      <path
        d="M8 52 L6 72 M24 52 L27 72"
        stroke="#22475e"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M0 74 h13 M21 74 h13"
        stroke="#0b2531"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Jacket */}
      <path d="M2 26 Q16 18 30 26 L33 54 Q16 60 -1 54z" fill="#e76f51" />
      <path d="M16 22 V56" stroke="#c24e33" strokeWidth="2.5" />
      <rect x="4" y="40" width="9" height="8" rx="2" fill="#f4a261" />
      {/* Arm holding the tablet up when solved */}
      <g transform={`rotate(${solved ? -38 : 0} 30 30)`}>
        <path
          d="M30 30 L46 42"
          stroke="#e76f51"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <rect
          x="42"
          y="36"
          width="17"
          height="13"
          rx="2"
          fill="#123c4f"
          stroke={brass}
          strokeWidth="1.6"
          transform="rotate(18 50 42)"
        />
        <path
          d="M46 44 q5 -6 10 0"
          fill="none"
          stroke={glow}
          strokeWidth="1.6"
        />
      </g>
      <path
        d="M2 30 L-8 44"
        stroke="#e76f51"
        strokeWidth="7"
        strokeLinecap="round"
      />
      {/* Head, bun and headlamp */}
      <circle cx="16" cy="12" r="11" fill="#a9714b" />
      <path
        d="M5 10 Q6 -1 16 -1 Q27 -1 27 11 Q21 4 16 5 Q10 4 5 10z"
        fill="#241a16"
      />
      <circle cx="6" cy="0" r="5" fill="#241a16" />
      <rect x="8" y="2" width="17" height="6" rx="3" fill="#123c4f" />
      <circle
        cx="24"
        cy="5"
        r="3.4"
        fill="#ffe9a8"
        stroke={brass}
        strokeWidth="1.4"
      />
      <circle cx="20" cy="13" r="1.4" fill="#241a16" />
      <path
        d="M19 19 Q22 21 25 19"
        fill="none"
        stroke="#241a16"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <Tab x={14} y={82} text="Nila" fill="#123c4f" size={10} padding={4} />
    </g>
  );
}

/** The source reservoir at upper left; it drains once a tide is released. */
function Reservoir({
  id,
  drained,
  label,
}: {
  id: string;
  drained: boolean;
  label: string;
}) {
  return (
    <g>
      <path
        d="M96 62 H150"
        stroke={glass}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.6"
      />
      <rect
        x="30"
        y="26"
        width="66"
        height="44"
        rx="9"
        fill={`url(#${id}-glass)`}
        stroke={glass}
        strokeWidth="2"
      />
      <g className="hs-fade" opacity={drained ? 0 : 1}>
        <rect
          x="35"
          y="34"
          width="56"
          height="31"
          rx="6"
          fill={`url(#${id}-water)`}
          opacity="0.92"
        />
        {[44, 60, 76].map((x) => (
          <circle
            key={x}
            cx={x}
            cy={46 + (x % 7)}
            r="2.4"
            fill={glow}
            opacity="0.85"
          />
        ))}
        <path
          d="M35 40 q14 -6 28 0 t28 0"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          opacity="0.7"
        />
      </g>
      <Tab x={63} y={84} text={label} fill="#0d3a4d" size={10.5} padding={4} />
    </g>
  );
}

/** A tappable step pad: big hit area, small drawn button. */
function Pad({
  x,
  y,
  sign,
  onTap,
  label,
}: {
  x: number;
  y: number;
  sign: '+' | '−';
  onTap: () => void;
  label: string;
}) {
  return (
    <g className="hs-tap" onClick={onTap} role="button" aria-label={label}>
      <rect x={x - 17} y={y - 17} width="34" height="34" fill="transparent" />
      <circle
        cx={x}
        cy={y}
        r="12"
        fill="#0d3a4d"
        stroke={brass}
        strokeWidth="2"
      />
      <text
        x={x}
        y={y + 5}
        textAnchor="middle"
        fontSize="15"
        fontWeight="800"
        fill="#ffe9a8"
      >
        {sign}
      </text>
    </g>
  );
}

function MissMark({ x, y }: { x: number; y: number }) {
  return (
    <g className="hs-pulse">
      <circle
        cx={x}
        cy={y}
        r="13"
        fill="none"
        stroke={miss}
        strokeWidth="3"
        strokeDasharray="5 4"
      />
      <text
        x={x}
        y={y + 6}
        textAnchor="middle"
        fontSize="16"
        fontWeight="900"
        fill={miss}
      >
        !
      </text>
    </g>
  );
}

/** Volume bars shown as the alternate representation after two misses. */
function SupportBars({
  bars,
  note,
}: {
  bars: readonly { label: string; value: number; colour: string }[];
  note: string;
}) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  return (
    <g transform="translate(112 229)">
      <rect
        width="258"
        height="27"
        rx="8"
        fill="#04161f"
        opacity="0.88"
        stroke={brass}
        strokeOpacity="0.6"
      />
      {bars.map((bar, i) => (
        <g key={i} transform={`translate(${8 + i * 66} 0)`}>
          <rect
            x="0"
            y={15 - (bar.value / max) * 9}
            width="42"
            height={(bar.value / max) * 9}
            rx="2"
            fill={bar.colour}
            opacity="0.92"
          />
          <text
            x="21"
            y="25"
            textAnchor="middle"
            fontSize="8"
            fontWeight="700"
            fill={ink}
          >
            {bar.label}
          </text>
        </g>
      ))}
      <text x="252" y="16" textAnchor="end" fontSize="8.5" fill="#9fd8e8">
        {note}
      </text>
    </g>
  );
}

interface Frame {
  tested: boolean;
  solved: boolean;
  supported: boolean;
  id: string;
  onSet: SceneProps['onSet'];
  misconception: string | null;
}

function BasinScene({
  data,
  setup,
  frame,
  levelId,
}: {
  data: Extract<HollowData, { mode: 'basin' }>;
  setup: SceneProps['setup'];
  frame: Frame;
  levelId: string;
}) {
  const side = Number(setup.side);
  const depth = Number(setup.depth);
  const cx = 252;
  const mouthY = 74;
  // One scale for both dimensions of this vertical section.
  const scale = Math.min(24, 112 / depth);
  const halfW = (side * scale) / 2;
  const depthPx = depth * scale;
  const apexY = mouthY + depthPx;
  const capacity = basinTriple(setup) / 3;
  const blocked = cannotFit(data, setup);
  const fill =
    frame.tested && !blocked ? clamp(data.pulse / capacity, 0, 1) : 0;
  const fillDepth = depthPx * Math.cbrt(fill);
  const fillHalf = halfW * Math.cbrt(fill);
  const narrow = levelId.endsWith('-l6') && side === 2;
  return (
    <g>
      <Reservoir
        id={frame.id}
        drained={frame.tested && !blocked}
        label={`${data.pulse} dm³`}
      />
      {/* Shelf of rock over L3, with a four-unit gap. */}
      {data.maxSide !== undefined && (
        <g>
          <path
            d={`M118 58 H${cx - 2 * scale} L${cx - 2 * scale} 74 H118z M${cx + 2 * scale} 58 H392 L${cx + 2 * scale} 74 H${cx + 2 * scale}z`}
            fill={rock}
            stroke="#2c5d76"
            strokeWidth="1.5"
          />
          <Tab
            x={cx}
            y={30}
            text="shelf: side ≤ 4 dm"
            fill="#123c4f"
            size={10}
            padding={4}
          />
          {frame.tested && side > data.maxSide && (
            <g stroke={miss} strokeWidth="3" strokeLinecap="round">
              <path
                d={`M${cx - halfW - 6} ${mouthY - 12} l12 12 M${cx - halfW + 6} ${mouthY - 12} l-12 12`}
              />
              <path
                d={`M${cx + halfW - 6} ${mouthY - 12} l12 12 M${cx + halfW + 6} ${mouthY - 12} l-12 12`}
              />
            </g>
          )}
        </g>
      )}
      {/* Fixed stone rim on L1. */}
      {data.fixedSide !== undefined &&
        [-1, 1].map((s) => (
          <g
            key={s}
            transform={`translate(${cx + s * (2 * scale + 8)} ${mouthY})`}
          >
            <path
              d="M-10 0 L-6 -18 H8 L11 0z"
              fill="#5b7d8f"
              stroke="#33586c"
              strokeWidth="1.5"
            />
            <path d="M-6 -12 H8" stroke="#33586c" strokeWidth="1.5" />
          </g>
        ))}
      {/* Comparison prism: the box the pyramid is a third of. */}
      {(data.prism || frame.supported) && (
        <g opacity="0.75">
          <rect
            x={cx - halfW}
            y={mouthY}
            width={halfW * 2}
            height={depthPx}
            fill="none"
            stroke="#f4a261"
            strokeWidth="2"
            strokeDasharray="7 5"
            className="hs-move"
            style={{ transition: 'all .5s' }}
          />
          <Tab
            x={cx + halfW + 20}
            y={mouthY + Math.max(34, depthPx / 2)}
            text="box"
            fill="#8a4b1d"
            size={9.5}
            padding={3}
          />
        </g>
      )}
      {/* Water inside the glass, surface scaled by cube root of the fill. */}
      {fill > 0 && (
        <path
          d={`M${cx - fillHalf} ${apexY - fillDepth} H${cx + fillHalf} L${cx} ${apexY}z`}
          fill={`url(#${frame.id}-water)`}
          opacity="0.92"
          className="hs-fade"
        />
      )}
      {/* The glass pyramid itself; the outline never moves with the gauge. */}
      <path
        d={`M${cx - halfW} ${mouthY} H${cx + halfW} L${cx} ${apexY}z`}
        fill={`url(#${frame.id}-glass)`}
        stroke={frame.solved ? glow : glass}
        strokeWidth={frame.solved ? 3.4 : 2.4}
        strokeLinejoin="round"
        style={{ transition: 'all .5s cubic-bezier(.34,1.3,.5,1)' }}
      />
      <path
        d={`M${cx - halfW} ${mouthY} L${cx} ${apexY} L${cx + halfW} ${mouthY}`}
        fill="none"
        stroke="#ffffff"
        strokeWidth="1"
        opacity="0.35"
      />
      {/* Keep the units visible when the cutaway scales to fit the depth. */}
      <g transform="translate(134 115)">
        <path
          d={'M0 0h' + scale + 'M0 -4v8M' + scale + ' -4v8'}
          stroke={brass}
          strokeWidth="2"
        />
        <Tab
          x={scale / 2}
          y={16}
          text="1 dm"
          fill="#123c4f"
          size={10}
          padding={3}
        />
      </g>
      {/* Perpendicular depth line through the centre. */}
      <line
        x1={cx}
        y1={mouthY}
        x2={cx}
        y2={apexY}
        stroke={brass}
        strokeWidth="2"
        strokeDasharray="5 4"
      />
      <circle cx={cx} cy={mouthY} r="3.5" fill={brass} />
      <Tab
        x={cx}
        y={mouthY - 16}
        text={`side ${side} dm`}
        fill="#0d3a4d"
        size={11}
        padding={4}
      />
      <Tab
        x={428}
        y={118}
        text={`depth ${depth} dm`}
        fill="#0d3a4d"
        size={11}
        padding={4}
      />
      {/* Dry band or excess, once tested. */}
      {frame.tested && !frame.solved && !blocked && (
        <g>
          {capacity > data.pulse ? (
            <path
              d={`M${cx - halfW} ${mouthY} H${cx + halfW} L${cx + fillHalf} ${apexY - fillDepth} H${cx - fillHalf}z`}
              fill="#ffffff"
              opacity="0.13"
            />
          ) : (
            <path
              d={`M${cx - 30} 238 H${cx + 130}`}
              stroke={water}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="12 7"
              className="hs-flow"
              opacity="0.9"
            />
          )}
          <MissMark x={cx - halfW - 25} y={mouthY + 22} />
        </g>
      )}
      {frame.solved && (
        <g>
          <circle
            cx={cx}
            cy={mouthY + depthPx / 2}
            r={halfW + 26}
            fill={`url(#${frame.id}-halo)`}
            className="hs-pulse"
          />
          {narrow ? (
            <path
              d={`M${cx} ${apexY} l-6 18 l8 14 l-5 16`}
              fill="none"
              stroke={glow}
              strokeWidth="3"
              strokeLinecap="round"
              className="hs-flow"
              strokeDasharray="8 6"
            />
          ) : levelId.endsWith('-l6') ? (
            <path
              d={`M${cx - 70} ${apexY + 14} Q${cx} ${apexY + 30} ${cx + 70} ${apexY + 14}`}
              fill="none"
              stroke={glow}
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.85"
            />
          ) : null}
          <Tab
            x={cx}
            y={213}
            text="section logged"
            fill="#0e7fb8"
            size={10.5}
            padding={4}
          />
        </g>
      )}
      {!frame.solved && (
        <g>
          <Pad
            x={cx - halfW - 37}
            y={mouthY}
            sign="−"
            label="Narrower mouth"
            onTap={() => frame.onSet('side', clamp(side - 1, 2, 6))}
          />
          <Pad
            x={cx + halfW + 37}
            y={mouthY}
            sign="+"
            label="Wider mouth"
            onTap={() => frame.onSet('side', clamp(side + 1, 2, 6))}
          />
          <Pad
            x={cx - 44}
            y={206}
            sign="−"
            label="Shallower basin"
            onTap={() => frame.onSet('depth', clamp(depth - 3, 3, 18))}
          />
          <Pad
            x={cx + 44}
            y={206}
            sign="+"
            label="Deeper basin"
            onTap={() => frame.onSet('depth', clamp(depth + 3, 3, 18))}
          />
          <text
            x={cx}
            y={210}
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="#9fd8e8"
          >
            depth
          </text>
        </g>
      )}
      {frame.supported && (
        <SupportBars
          note="1 dm³ = 1 litre"
          bars={[
            { label: 'pulse', value: data.pulse, colour: water },
            { label: 'basin', value: capacity, colour: glow },
            { label: 'box', value: capacity * 3, colour: '#f4a261' },
          ]}
        />
      )}
    </g>
  );
}

function SiphonScene({
  data,
  setup,
  frame,
}: {
  data: Extract<HollowData, { mode: 'siphon' }>;
  setup: SceneProps['setup'];
  frame: Frame;
}) {
  const radius = Number(setup.radius);
  const tips = Number(setup.tips);
  const cx = 222;
  const mouthY = 66;
  const scale = 10; // pixels per dm for the radius, height and collar diameter
  const collarStroke = 3.5;
  const halfW = radius * scale;
  const coneH = data.height * scale;
  const apexY = mouthY + coneH;
  const delivered = siphonTriple(data, setup) / 3;
  const blocked = cannotFit(data, setup);
  const fill =
    frame.tested && !blocked ? clamp(delivered / data.target, 0, 1) : 0;
  const tankY = (fraction: number) => 114 - 102 * fraction;
  return (
    <g>
      <Reservoir
        id={frame.id}
        drained={frame.tested && !blocked}
        label={`${data.target}π dm³`}
      />
      {/* Collar the cone must fit. */}
      {data.diameter !== undefined && (
        <g>
          <rect
            data-hollow-measure="collar"
            x={cx - (data.diameter * scale + collarStroke) / 2}
            y={mouthY - 7}
            width={data.diameter * scale + collarStroke}
            height="14"
            rx="7"
            fill="none"
            stroke={brass}
            strokeWidth={collarStroke}
          />
          <Tab
            x={cx}
            y={mouthY - 26}
            text={`collar ${data.diameter} dm across`}
            fill="#8a5a12"
            size={10.5}
            padding={4}
          />
          {frame.tested && 2 * radius !== data.diameter && (
            <MissMark x={cx + halfW + 26} y={mouthY} />
          )}
        </g>
      )}
      {/* The tipping cone, mouth up, with its radius line. */}
      <g transform={`rotate(${frame.solved ? -14 : 0} ${cx} ${mouthY + 8})`}>
        <path
          d={`M${cx - halfW} ${mouthY} H${cx + halfW} L${cx} ${apexY}z`}
          fill={`url(#${frame.id}-glass)`}
          stroke={frame.solved ? glow : glass}
          strokeWidth="2.6"
          strokeLinejoin="round"
          style={{ transition: 'all .5s cubic-bezier(.34,1.3,.5,1)' }}
        />
        <ellipse
          data-hollow-measure="mouth"
          cx={cx}
          cy={mouthY}
          rx={halfW}
          ry="7"
          fill={water}
          opacity={frame.tested && !blocked ? 0.25 : 0.75}
        />
        <line
          x1={cx}
          y1={mouthY}
          x2={cx + halfW}
          y2={mouthY}
          stroke={brass}
          strokeWidth="3"
        />
        <circle cx={cx} cy={mouthY} r="3.5" fill={brass} />
        <Tab
          x={cx + halfW / 2}
          y={mouthY + 16}
          text={`r ${radius}`}
          fill="#8a5a12"
          size={10}
          padding={3}
        />
      </g>
      <Tab
        x={138}
        y={mouthY + 22}
        text={`h ${data.height} dm`}
        fill="#0d3a4d"
        size={10.5}
        padding={4}
      />
      {/* Drips falling from the apex while a tide runs. */}
      {frame.tested &&
        !blocked &&
        [0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={cx - 6 + i * 6}
            cy={apexY + 6}
            r="2.6"
            fill={glow}
            className="hs-drip"
            style={{ animationDelay: `${i * 0.5}s` }}
          />
        ))}
      {/* Receiving tank with a target line and checkpoint band. */}
      <g transform="translate(336 78)">
        <rect
          width="76"
          height="118"
          rx="10"
          fill={`url(#${frame.id}-glass)`}
          stroke={glass}
          strokeWidth="2"
        />
        <clipPath id={`${frame.id}-tank`}>
          <rect x="3" y="3" width="70" height="112" rx="8" />
        </clipPath>
        <g clipPath={`url(#${frame.id}-tank)`}>
          <rect
            x="5"
            y={tankY(fill)}
            width="66"
            height={102 * fill}
            fill={`url(#${frame.id}-water)`}
            opacity="0.92"
          />
        </g>
        <line
          x1="-6"
          y1="12"
          x2="82"
          y2="12"
          stroke={brass}
          strokeWidth="3"
          strokeDasharray="6 4"
        />
        <Tab
          x={38}
          y={-8}
          text={`${data.target}π`}
          fill="#8a5a12"
          size={11}
          padding={4}
        />
        {data.checkpoint && (
          <g>
            <line
              x1="-6"
              y1={tankY(data.checkpoint.volume / data.target)}
              x2="82"
              y2={tankY(data.checkpoint.volume / data.target)}
              stroke={coral}
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
            <text
              x="84"
              y={4 + tankY(data.checkpoint.volume / data.target)}
              fontSize="9"
              fontWeight="700"
              fill={coral}
            >
              {data.checkpoint.volume}π
            </text>
          </g>
        )}
        {frame.tested && !blocked && delivered > data.target && (
          <path
            d="M70 20 q26 30 8 66"
            fill="none"
            stroke={water}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="9 6"
            className="hs-flow"
          />
        )}
      </g>
      {/* The numbered drum dial, with the pin that limits it. */}
      <g transform="translate(173 188)">
        <circle r="30" fill="#0d3a4d" stroke={brass} strokeWidth="2.5" />
        {Array.from({ length: 9 }, (_, i) => {
          const angle = ((i + 1) / 9) * Math.PI * 2 - Math.PI / 2;
          const x = Math.cos(angle) * 21;
          const y = Math.sin(angle) * 21;
          const lit = i + 1 <= tips;
          const beyond = data.maxTips !== undefined && i + 1 > data.maxTips;
          return (
            <g
              key={i}
              className={frame.solved ? undefined : 'hs-tap'}
              onClick={
                frame.solved ? undefined : () => frame.onSet('tips', i + 1)
              }
              role="button"
              aria-label={`Programme ${i + 1} tips`}
            >
              <circle cx={x} cy={y} r="10" fill="transparent" />
              <circle
                cx={x}
                cy={y}
                r="6.5"
                fill={lit ? (beyond ? miss : water) : '#16455c'}
                stroke={beyond ? miss : brass}
                strokeWidth="1.2"
              />
              <text
                x={x}
                y={y + 3}
                textAnchor="middle"
                fontSize="8"
                fontWeight="800"
                fill={lit ? '#04161f' : '#d5e6ee'}
              >
                {i + 1}
              </text>
            </g>
          );
        })}
        <circle r="7" fill={brass} />
        {data.maxTips !== undefined && (
          <g transform={`rotate(${(data.maxTips / 9) * 360 + 20})`}>
            <rect x="-3" y="-44" width="6" height="16" rx="3" fill={miss} />
          </g>
        )}
        <Tab
          x={87}
          y={0}
          text={`${tips} full ${tips === 1 ? 'tip' : 'tips'}`}
          fill="#0d3a4d"
          size={10.5}
          padding={4}
        />
      </g>
      {!frame.solved && (
        <g>
          <Pad
            x={cx - halfW - 40}
            y={mouthY + 62}
            sign="−"
            label="Narrower cone"
            onTap={() => frame.onSet('radius', clamp(radius - 1, 1, 5))}
          />
          <Pad
            x={cx + halfW + 40}
            y={mouthY + 62}
            sign="+"
            label="Wider cone"
            onTap={() => frame.onSet('radius', clamp(radius + 1, 1, 5))}
          />
        </g>
      )}
      {frame.tested && !frame.solved && !blocked && (
        <MissMark x={322} y={104} />
      )}
      {frame.solved && (
        <Tab
          x={374}
          y={212}
          text="measure logged"
          fill="#0e7fb8"
          size={10.5}
          padding={4}
        />
      )}
      {frame.supported && (
        <SupportBars
          note="equal measures"
          bars={[
            {
              label: 'one tip',
              value: siphonTriple(data, { radius, tips: 1 }) / 3,
              colour: water,
            },
            {
              label: 'delivered',
              value: blocked ? 0 : delivered,
              colour: glow,
            },
            { label: 'target', value: data.target, colour: brass },
          ]}
        />
      )}
    </g>
  );
}

function BankScene({
  data,
  setup,
  frame,
  levelId,
}: {
  data: Extract<HollowData, { mode: 'bank' }>;
  setup: SceneProps['setup'];
  frame: Frame;
  levelId: string;
}) {
  const radius = Number(setup.radius);
  const receivers = Number(setup.receivers);
  const incoming = bankIncomingTriple(data);
  const capacity = bankCapacityTriple(setup);
  const fill = frame.tested ? clamp(incoming / capacity, 0, 1) : 0;
  const big = radius >= 6;
  const sphereR = radius * 4.6;
  const depthFraction = sphereDepth(fill);
  const positions = Array.from({ length: 8 }, (_, i) => {
    if (big && receivers === 1) return [256, 128] as const;
    const col = i % 4;
    const row = Math.floor(i / 4);
    return [176 + col * 62, 96 + row * 72] as const;
  });
  const ending =
    frame.solved && (levelId.endsWith('-l8') || levelId.endsWith('-bonus'));
  return (
    <g>
      <Reservoir
        id={frame.id}
        drained={frame.tested}
        label={`${piVolume(incoming)} dm³`}
      />
      {/* Source cones along the top, feeding the distributor. */}
      {Array.from({ length: Math.min(data.cones, 8) }, (_, i) => {
        const x = 150 + i * 34;
        const r = data.coneRadius * 2;
        const h = data.coneHeight * 2;
        return (
          <g key={i} transform={`translate(${x} 34)`}>
            <path
              d={`M-${r} 0 H${r} L0 ${h}z`}
              fill={`url(#${frame.id}-glass)`}
              stroke={glass}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <ellipse
              cx="0"
              cy="0"
              rx={r}
              ry={r / 4}
              fill={water}
              opacity={frame.tested ? 0.3 : 0.8}
            />
          </g>
        );
      })}
      <Tab
        x={150 + (Math.min(data.cones, 8) - 1) * 17}
        y={18}
        text={`${data.cones} cones · r ${data.coneRadius} · h ${data.coneHeight}`}
        fill="#0d3a4d"
        size={10}
        padding={4}
      />
      <path
        d="M150 58 H392"
        stroke={glass}
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* Branch pipes to each connected receiver. */}
      {positions.map(([x, y], i) =>
        i < receivers ? (
          <path
            key={i}
            d={`M${x} 58 V${y - sphereR}`}
            stroke={water}
            strokeWidth="3"
            strokeDasharray="7 5"
            className={frame.tested ? 'hs-flow' : undefined}
            opacity="0.8"
          />
        ) : null,
      )}
      {/* The eight possible chambers; connected ones are glass, the rest ghosted. */}
      {positions.map(([x, y], i) => {
        const connected = i < receivers;
        const r = sphereR;
        const liquidR = r - 1;
        if (big && receivers === 1 && i > 0) return null;
        return (
          <g
            key={i}
            className={frame.solved ? 'hs-move' : 'hs-tap hs-move'}
            onClick={
              frame.solved ? undefined : () => frame.onSet('receivers', i + 1)
            }
            role="button"
            aria-label={`Connect ${i + 1} receivers`}
          >
            <circle cx={x} cy={y} r={Math.min(30, r + 13)} fill="transparent" />
            {connected && frame.solved && (
              <circle
                cx={x}
                cy={y}
                r={r + 18}
                fill={`url(#${frame.id}-halo)`}
                className="hs-pulse"
              />
            )}
            <circle
              cx={x}
              cy={y}
              r={r}
              fill={connected ? `url(#${frame.id}-glass)` : '#0d3a4d'}
              fillOpacity={connected ? 1 : 0.35}
              stroke={connected ? (frame.solved ? glow : glass) : '#33586c'}
              strokeWidth={connected ? 2.6 : 1.6}
              strokeDasharray={connected ? undefined : '5 5'}
              style={{ transition: 'all .5s cubic-bezier(.34,1.3,.5,1)' }}
            />
            {connected && fill > 0 && (
              <clipPath id={`${frame.id}-clip-${i}`}>
                <circle cx={x} cy={y} r={liquidR} />
              </clipPath>
            )}
            {connected && fill > 0 && (
              <g clipPath={`url(#${frame.id}-clip-${i})`}>
                <rect
                  x={x - r}
                  y={y + liquidR * (1 - 2 * depthFraction)}
                  width={r * 2}
                  height={depthFraction * 2 * liquidR}
                  fill={`url(#${frame.id}-water)`}
                  opacity="0.92"
                  className="hs-move"
                />
                <ellipse
                  cx={x}
                  cy={y + liquidR * (1 - 2 * depthFraction)}
                  rx={liquidR * section(depthFraction)}
                  ry="1.2"
                  fill={glow}
                  opacity="0.8"
                />
              </g>
            )}
            <ellipse
              cx={x - r * 0.36}
              cy={y - r * 0.42}
              rx={r * 0.24}
              ry={r * 0.13}
              fill="#ffffff"
              opacity={connected ? 0.55 : 0.15}
              transform={`rotate(-32 ${x - r * 0.36} ${y - r * 0.42})`}
            />
            <text
              x={x}
              y={y + r + 15}
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill={connected ? ink : '#5b7d8f'}
            >
              {i + 1}
            </text>
          </g>
        );
      })}
      {!ending && (
        <Tab
          x={256}
          y={216}
          text={`${receivers} × radius ${radius} dm`}
          fill="#0d3a4d"
          size={11}
          padding={4}
        />
      )}
      {!frame.solved && (
        <g>
          <Pad
            x={112}
            y={128}
            sign="−"
            label="Smaller receivers"
            onTap={() =>
              frame.onSet(
                'radius',
                String(
                  [2, 3, 4, 6][Math.max(0, [2, 3, 4, 6].indexOf(radius) - 1)],
                ),
              )
            }
          />
          <Pad
            x={440}
            y={128}
            sign="+"
            label="Larger receivers"
            onTap={() =>
              frame.onSet(
                'radius',
                String(
                  [2, 3, 4, 6][Math.min(3, [2, 3, 4, 6].indexOf(radius) + 1)],
                ),
              )
            }
          />
          <text
            x={112}
            y={152}
            textAnchor="middle"
            fontSize="9"
            fontWeight="700"
            fill="#9fd8e8"
          >
            radius
          </text>
          <text
            x={440}
            y={152}
            textAnchor="middle"
            fontSize="9"
            fontWeight="700"
            fill="#9fd8e8"
          >
            radius
          </text>
        </g>
      )}
      {frame.tested && !frame.solved && (
        <g>
          {capacity < incoming && (
            <path
              d="M180 238 H420"
              stroke={water}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="12 7"
              className="hs-flow"
              opacity="0.9"
            />
          )}
          <MissMark x={424} y={196} />
        </g>
      )}
      {/* The two endings, drawn as the map Nila actually found. */}
      {ending &&
        (receivers === 1 ? (
          <g>
            <ellipse
              cx="256"
              cy="206"
              rx="86"
              ry="14"
              fill={waterDeep}
              opacity="0.85"
            />
            <ellipse
              cx="256"
              cy="203"
              rx="64"
              ry="10"
              fill={water}
              opacity="0.9"
            />
            <path
              d="M196 196 q30 -14 60 0 t60 0"
              fill="none"
              stroke={glow}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <Tab
              x={256}
              y={180}
              text={
                levelId.endsWith('-l8') ? 'one deep sea' : 'one ring of water'
              }
              fill="#0e7fb8"
              size={11}
              padding={4}
            />
          </g>
        ) : (
          <g>
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i}>
                <ellipse
                  cx={150 + i * 34}
                  cy="212"
                  rx="15"
                  ry="5"
                  fill={water}
                  opacity="0.9"
                />
                <path
                  d={`M${150 + i * 34} 208 q0 -12 4 -18`}
                  fill="none"
                  stroke={glow}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  className="hs-pulse"
                />
              </g>
            ))}
            <Tab
              x={256}
              y={180}
              text={levelId.endsWith('-l8') ? 'eight springs' : 'eight pools'}
              fill="#0e7fb8"
              size={11}
              padding={4}
            />
          </g>
        ))}
      {frame.supported && (
        <SupportBars
          note="multiples of π"
          bars={[
            { label: 'incoming', value: incoming / 3, colour: water },
            { label: 'bank', value: capacity / 3, colour: glow },
            {
              label: 'one sphere',
              value: (4 * radius ** 3) / 3,
              colour: brass,
            },
          ]}
        />
      )}
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('hollow');
  const data = hollowData(props.level);
  const solved = props.outcome === 'solved';
  const frame: Frame = {
    tested: wasTested(props.outcome),
    solved,
    supported: props.supported ?? false,
    id,
    onSet: props.onSet,
    misconception: props.outcome === 'try-again' ? props.misconception : null,
  };
  return (
    <g>
      <Style />
      <Cavern id={id} solved={solved} />
      {data.mode === 'basin' && (
        <BasinScene
          data={data}
          setup={props.setup}
          frame={frame}
          levelId={props.level.id}
        />
      )}
      {data.mode === 'siphon' && (
        <SiphonScene data={data} setup={props.setup} frame={frame} />
      )}
      {data.mode === 'bank' && (
        <BankScene
          data={data}
          setup={props.setup}
          frame={frame}
          levelId={props.level.id}
        />
      )}
      <Nila solved={solved} />
      <text
        x="470"
        y="18"
        textAnchor="end"
        fontSize="9.5"
        fontWeight="700"
        fill="#9fd8e8"
      >
        1 dm³ = 1 litre
      </text>
    </g>
  );
}

/* ---------- 3D ---------- */

function cavern3(drained: boolean): Solid[] {
  const solids: Solid[] = [
    box3([0, -0.62, 0], [7, 0.24, 4.4], '#12394c', { rough: 1 }),
    box3([-2.6, 0.5, -1.5], [1.6, 2.6, 0.8], rock, { rough: 1 }),
    box3([2.7, 0.6, -1.5], [1.4, 2.8, 0.8], '#1d465c', { rough: 1 }),
    box3([0, 1.85, -1.6], [7, 0.7, 0.8], rock, { rough: 1 }),
  ];
  for (let i = 0; i < 8; i += 1) {
    const x = -2.9 + i * 0.83;
    solids.push(
      bar([x, -1.15], [x + 0.12, -1.05], 1.45 - (i % 3) * 0.18, water, {
        width: 0.035,
        height: 0.3,
        glow: 0.7,
      }),
      ball3([x + 0.1, 1.1 - (i % 3) * 0.18, -1.1], 0.07, glow, { glow: 0.9 }),
    );
  }
  // Stalactites and the return pipe.
  for (const x of [-2.2, -1.2, 1.4, 2.3])
    solids.push({
      shape: 'cone',
      at: [x, 1.35, -1.2],
      size: [0.3, 0.7, 0.3],
      color: '#27536a',
      turn: [0, 180, 0],
      rough: 1,
    });
  solids.push({
    shape: 'cylinder',
    at: [0.4, -0.42, 1.15],
    size: [0.16, 4.6, 0.16],
    color: glass,
    clear: 0.45,
    turn: [0, 0, 90],
    rough: 0.2,
  });
  // Source reservoir on a rock ledge.
  solids.push(
    box3([-2.35, -0.25, 0.2], [0.9, 0.5, 0.9], rock, { rough: 1 }),
    disc3([-2.35, 0.28, 0.2], 0.78, 0.55, glass, { clear: 0.5, rough: 0.15 }),
    ...(drained
      ? []
      : [
          disc3([-2.35, 0.24, 0.2], 0.68, 0.42, water, {
            glow: 0.35,
            rough: 0.2,
          }),
        ]),
  );
  return solids;
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = hollowData(level);
  const solved = outcome === 'solved';
  const solids = cavern3(outcome !== 'none' && !cannotFit(data, setup));
  if (data.mode === 'basin') {
    const side = Number(setup.side);
    const depth = Number(setup.depth);
    const scale = Math.min(0.3, 2.1 / depth);
    const w = side * scale;
    const h = depth * scale;
    if (data.prism)
      solids.push(
        box3([0.3, h / 2 - 0.45, 0], [w, h, w], '#f4a261', {
          clear: 0.82,
          rough: 0.4,
        }),
      );
    solids.push({
      shape: 'cone',
      at: [0.3, h / 2 - 0.45, 0],
      size: [w * Math.SQRT2, h, w * Math.SQRT2],
      color: glass,
      clear: 0.45,
      sides: 4,
      turn: [45, 180, 0],
      rough: 0.15,
    });
    if (outcome !== 'none' && !cannotFit(data, setup)) {
      const fill = clamp(data.pulse / (basinTriple(setup) / 3), 0, 1);
      const s = Math.cbrt(fill);
      solids.push({
        shape: 'cone',
        at: [0.3, -0.45 + (h * s) / 2, 0],
        size: [w * Math.SQRT2 * s, h * s, w * Math.SQRT2 * s],
        color: water,
        glow: solved ? 0.55 : 0.25,
        sides: 4,
        turn: [45, 180, 0],
        rough: 0.2,
      });
    }
    if (data.maxSide !== undefined) {
      solids.push(
        box3([0.3 - (0.85 + 2 * scale), h - 0.25, 0], [1.7, 0.4, 1.7], rock, {
          rough: 1,
        }),
        box3([0.3 + 0.85 + 2 * scale, h - 0.25, 0], [1.7, 0.4, 1.7], rock, {
          rough: 1,
        }),
      );
    }
  } else if (data.mode === 'siphon') {
    const radius = Number(setup.radius);
    const tips = Number(setup.tips);
    const scale = 0.17; // model units per dm
    const d = 2 * radius * scale;
    const collarTube = 0.07;
    const h = data.height * scale;
    solids.push({
      shape: 'cone',
      at: [-0.5, 0.75, 0],
      size: [d, h, d],
      color: glass,
      clear: 0.4,
      turn: [0, 180, 0],
      rough: 0.15,
    });
    solids.push(disc3([-0.5, 0.75 + h / 2, 0], d, 0.05, water, { glow: 0.4 }));
    if (data.diameter !== undefined) {
      // A torus is sized by its outer diameter, so include both tube walls.
      const outer = data.diameter * scale + 2 * collarTube;
      solids.push({
        shape: 'torus',
        at: [-0.5, 0.78 + h / 2, 0],
        size: [outer, collarTube, outer],
        color: brass,
        metal: true,
        rough: 0.3,
      });
    }
    // Receiving tank and its fill.
    const fill =
      outcome === 'none' || cannotFit(data, setup)
        ? 0
        : clamp(siphonTriple(data, setup) / (3 * data.target), 0, 1);
    solids.push(
      disc3([1.35, 0.1, 0], 0.95, 1.25, glass, { clear: 0.55, rough: 0.15 }),
      ...(fill > 0
        ? [
            disc3(
              [1.35, -0.5 + (fill * 1.15) / 2, 0],
              0.85,
              fill * 1.15,
              water,
              { glow: solved ? 0.5 : 0.25 },
            ),
          ]
        : []),
      {
        shape: 'torus',
        at: [1.35, 0.68, 0],
        size: [1.0, 0.05, 1.0],
        color: brass,
        metal: true,
      },
    );
    // Drum dial with lit notches.
    solids.push(
      disc3([-0.5, -0.32, 0.75], 0.72, 0.14, '#0d3a4d', { turn: [0, 90, 0] }),
    );
    for (let i = 0; i < 9; i += 1) {
      const a = ((i + 1) / 9) * Math.PI * 2;
      solids.push(
        ball3(
          [-0.5 + Math.cos(a) * 0.27, -0.32 + Math.sin(a) * 0.27, 0.84],
          0.09,
          i < tips ? water : '#16455c',
          {
            glow: i < tips ? 0.6 : 0,
          },
        ),
      );
    }
  } else {
    const radius = Number(setup.radius);
    const receivers = Number(setup.receivers);
    const incoming = bankIncomingTriple(data);
    const fill =
      outcome === 'none'
        ? 0
        : clamp(incoming / bankCapacityTriple(setup), 0, 1);
    for (let i = 0; i < Math.min(data.cones, 8); i += 1)
      solids.push({
        shape: 'cone',
        at: [-1.7 + i * 0.48, 1.25, -0.7],
        size: [
          data.coneRadius * 0.096,
          data.coneHeight * 0.048,
          data.coneRadius * 0.096,
        ],
        color: glass,
        clear: 0.4,
        turn: [0, 180, 0],
      });
    solids.push(
      bar([-1.7, -0.7], [1.66, -0.7], 0.92, water, {
        width: 0.035,
        height: 0.035,
        glow: 0.3,
      }),
    );
    const d = radius * 0.155;
    for (let i = 0; i < 8; i += 1) {
      const connected = i < receivers;
      const x = -1.55 + (i % 4) * 1.02;
      const z = i < 4 ? -0.15 : 0.85;
      const big = radius >= 6 && receivers === 1;
      if (big && i > 0) continue;
      const size = d;
      const at: [number, number, number] = big
        ? [0.3, 0.35, 0.3]
        : [x, 0.05, z];
      solids.push(
        ball3(at, size, connected ? glass : '#27536a', {
          clear: connected ? 0.45 : 0.75,
          rough: 0.15,
        }),
      );
      if (connected && fill > 0)
        addWater(solids, at, size * 0.97, fill, solved);
      if (connected)
        solids.push(
          bar([at[0], at[2]], [at[0], -0.7], 0.92, water, {
            width: 0.035,
            height: 0.035,
            glow: 0.3,
          }),
          disc3(
            [at[0], (0.92 + at[1] + size / 2) / 2, at[2]],
            0.04,
            0.92 - at[1] - size / 2,
            water,
            { glow: 0.3 },
          ),
        );
    }
    if (solved && receivers === 8)
      for (let i = 0; i < 8; i += 1)
        solids.push(
          disc3([-1.9 + i * 0.55, -0.47, 1.45], 0.42, 0.05, water, {
            glow: 0.5,
          }),
        );
    if (solved && receivers === 1)
      solids.push(
        disc3([0.3, -0.47, 1.35], 1.9, 0.05, waterDeep, { glow: 0.4 }),
      );
  }
  return {
    solids,
    focus: [0, 0.25, 0],
    distance: 5.2,
    sky: '#06222e',
    horizon: '#0d3a4d',
    lighting: 'night',
    shadowSpan: 3.6,
    lamps: [
      { at: [-2.2, 1.2, 1.6], color: '#ffe9a8', power: 2.2, reach: 7 },
      { at: [0.3, 0.6, 1.8], color: glow, power: solved ? 3.2 : 1.8, reach: 8 },
      { at: [2.6, 1.4, 0.8], color: water, power: 1.4, reach: 6 },
    ],
  };
}
