import { Fragment, useState } from 'react';
import {
  arcHalfCm,
  formatCm,
  sugarwingGeometry,
} from '@studytomy/game-engine/sugarwing-studio';
import type { Model3D, Solid } from '../three-d/model';
import { ink, type ModelProps, type SceneProps } from '../scene-kit';
import { Shadow, Tab, ball3, bar, box3, disc3, useSvgId } from './grade7-kit';
import { place, stick, table } from './grade7-props';

const torus3 = (
  at: readonly [number, number, number],
  d: number,
  tube: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ shape: 'torus', at, size: [d, tube, d], color, ...extra });

const PALETTE: Record<
  string,
  { fill: string; shade: string; edge: string; glaze: string; crumb: string }
> = {
  lemon: {
    fill: '#f7de7e',
    shade: '#e2bd4e',
    edge: '#9d6e10',
    glaze: '#fff7cc',
    crumb: '#d49f4c',
  },
  mint: {
    fill: '#8ed6bd',
    shade: '#5db398',
    edge: '#1e634f',
    glaze: '#e0f9ef',
    crumb: '#c9a675',
  },
  cherry: {
    fill: '#ea8696',
    shade: '#cc5b70',
    edge: '#852236',
    glaze: '#ffe4ea',
    crumb: '#cfa074',
  },
  cocoa: {
    fill: '#b88b68',
    shade: '#926745',
    edge: '#4f3018',
    glaze: '#e8d4c1',
    crumb: '#7a5233',
  },
  orange: {
    fill: '#f4ab6a',
    shade: '#da833e',
    edge: '#8c3f10',
    glaze: '#ffe8d1',
    crumb: '#c99055',
  },
  honey: {
    fill: '#e8bd68',
    shade: '#cc983f',
    edge: '#7c5310',
    glaze: '#fcf2d4',
    crumb: '#bd8a42',
  },
  lime: {
    fill: '#bce074',
    shade: '#97bf4e',
    edge: '#466816',
    glaze: '#eef8d8',
    crumb: '#c8a36e',
  },
  plum: {
    fill: '#b592c9',
    shade: '#8f69a8',
    edge: '#4e2c64',
    glaze: '#f1e7f7',
    crumb: '#c09c72',
  },
};

function pt(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function sectorPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  sweepDeg: number,
): string {
  const [x1, y1] = pt(cx, cy, r, startDeg);
  const [x2, y2] = pt(cx, cy, r, startDeg + sweepDeg);
  const large = sweepDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
}

function arcPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  sweepDeg: number,
): string {
  const [x1, y1] = pt(cx, cy, r, startDeg);
  const [x2, y2] = pt(cx, cy, r, startDeg + sweepDeg);
  const large = sweepDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function BeetleArt({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Legs */}
      <g stroke="#4a2e16" strokeWidth="1.6" strokeLinecap="round" fill="none">
        <path d="M-10 -5 l-8 -5 M-12 2 l-9 0 M-10 8 l-7 6" />
        <path d="M10 -5 l8 -5 M12 2 l9 0 M10 8 l7 6" />
      </g>
      {/* Antennae */}
      <path
        d="M-4 -14 q-4 -6 -8 -5 M4 -14 q4 -6 8 -5"
        fill="none"
        stroke="#4a2e16"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Sun beetle shell */}
      <ellipse
        cx="0"
        cy="2"
        rx="14"
        ry="12"
        fill="#e59a28"
        stroke="#5e3610"
        strokeWidth="1.6"
      />
      <path d="M-11 -2 q11 -10 22 0" fill="#ffd978" opacity="0.55" />
      <line x1="0" y1="-9" x2="0" y2="14" stroke="#5e3610" strokeWidth="1.6" />
      <circle cx="-5" cy="1" r="2.2" fill="#5e3610" />
      <circle cx="5" cy="1" r="2.2" fill="#5e3610" />
      <circle cx="-4" cy="7" r="1.6" fill="#5e3610" />
      <circle cx="4" cy="7" r="1.6" fill="#5e3610" />
      {/* Head */}
      <ellipse cx="0" cy="-11" rx="7" ry="4.5" fill="#4a2e16" />
      <circle cx="-2.5" cy="-12" r="1" fill="#fff4d6" />
      <circle cx="2.5" cy="-12" r="1" fill="#fff4d6" />
    </g>
  );
}

function MothArt({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Stepped glider wings */}
      <path
        d="M0 -3 C-10 -15 -26 -14 -24 -2 C-22 6 -12 5 -2 2 Z"
        fill="#f2a65a"
        stroke="#663414"
        strokeWidth="1.4"
      />
      <path
        d="M0 -3 C10 -15 26 -14 24 -2 C22 6 12 5 2 2 Z"
        fill="#f2a65a"
        stroke="#663414"
        strokeWidth="1.4"
      />
      <path
        d="M-2 3 C-10 2 -18 8 -14 14 C-9 18 -3 11 0 7 Z"
        fill="#e68a47"
        stroke="#663414"
        strokeWidth="1.3"
      />
      <path
        d="M2 3 C10 2 18 8 14 14 C9 18 3 11 0 7 Z"
        fill="#e68a47"
        stroke="#663414"
        strokeWidth="1.3"
      />
      {/* Eyespots */}
      <circle
        cx="-14"
        cy="-4"
        r="3"
        fill="#fff2cc"
        stroke="#663414"
        strokeWidth="1"
      />
      <circle
        cx="14"
        cy="-4"
        r="3"
        fill="#fff2cc"
        stroke="#663414"
        strokeWidth="1"
      />
      <circle cx="-14" cy="-4" r="1.2" fill="#4f2912" />
      <circle cx="14" cy="-4" r="1.2" fill="#4f2912" />
      {/* Body & feathered antennae */}
      <ellipse cx="0" cy="2" rx="3" ry="10" fill="#5e3618" />
      <path
        d="M-2 -8 q-5 -7 -9 -5 M2 -8 q5 -7 9 -5"
        fill="none"
        stroke="#5e3618"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet, supported }: SceneProps) {
  const id = useSvgId('sw');
  const [lifted, setLifted] = useState(false);
  const colourKey = String(level.goal.colour ?? 'lemon');
  const pal = PALETTE[colourKey] ?? PALETTE.lemon;
  const solved = outcome === 'solved';
  const failed = outcome === 'try-again';
  const geom = sugarwingGeometry(level, setup);

  const cx = 178;
  const cy = 122;
  const pxPerCm = 2.4;

  const isCut = level.mode === 'cut';
  const isTrim = level.mode === 'trim';
  const isDock = level.mode === 'dock';

  const rPx = Math.min(68, geom.radius * pxPerCm);
  const targetHalf = isCut ? Number(level.goal.targetHalf) : geom.arcHalf;
  const diffHalf = geom.arcHalf - targetHalf;
  const [endX, endY] = pt(cx, cy, rPx, geom.sweep);

  // Dock layout
  const r1Px = Math.min(54, Number(level.goal.r1 ?? 14) * pxPerCm);
  const r2Px = Math.min(54, Number(level.goal.r2 ?? 14) * pxPerCm);
  const s1 = Number(level.goal.s1 ?? 90);
  const seamPx = geom.seamCm * pxPerCm;
  const liftGap = lifted ? 19 : 0;
  const isSemiPair = s1 === 180;
  const xTopLeft = isSemiPair ? 120 : 142;
  const xBotLeft = xTopLeft + (isSemiPair ? 2 * r1Px - seamPx : r1Px - seamPx);
  const seamStart = Math.max(xTopLeft, xBotLeft);

  const curvedLoaded = Number(setup.curved ?? 0);
  const straightLoaded = Number(setup.straight ?? 0);
  const curvedMatch = curvedLoaded * 22 === geom.arcHalf;
  const straightMatch = straightLoaded * 14 === geom.straightHalf;

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdf6e6" />
          <stop offset="100%" stopColor="#ecdbc0" />
        </linearGradient>
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e5bf91" />
          <stop offset="50%" stopColor="#d3a36d" />
          <stop offset="100%" stopColor="#ba844f" />
        </linearGradient>
        <linearGradient id={`${id}-marble`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#f8f2e7" />
          <stop offset="100%" stopColor="#ece2d1" />
        </linearGradient>
        <pattern
          id={`${id}-grain`}
          width="36"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 4 Q18 1 36 5"
            fill="none"
            stroke="#9d6d3e"
            strokeWidth="0.7"
            opacity="0.22"
          />
          <path
            d="M0 11 Q18 8 36 12"
            fill="none"
            stroke="#7a4e26"
            strokeWidth="0.6"
            opacity="0.18"
          />
        </pattern>
        <pattern
          id={`${id}-seam`}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="6" fill="#f7e1c0" />
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="6"
            stroke="#8a3d1f"
            strokeWidth="2.2"
          />
        </pattern>
        <radialGradient id={`${id}-glaze`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={pal.glaze} />
          <stop offset="55%" stopColor={pal.fill} />
          <stop offset="100%" stopColor={pal.shade} />
        </radialGradient>
      </defs>

      {/* Café bakery backdrop */}
      <rect x="0" y="0" width="480" height="260" fill={`url(#${id}-bg)`} />
      {/* Sunbeam across back edge */}
      <path d="M290 0 h120 l-55 110 h-120z" fill="#ffffff" opacity="0.32" />

      {/* Warm oak pastry board with shadow & grain */}
      <Shadow dy={5} opacity={0.18}>
        <rect x="14" y="14" width="314" height="232" rx="18" />
      </Shadow>
      <rect
        x="14"
        y="14"
        width="314"
        height="232"
        rx="18"
        fill={`url(#${id}-wood)`}
        stroke="#7a4e26"
        strokeWidth="2.4"
      />
      <rect
        x="14"
        y="14"
        width="314"
        height="232"
        rx="18"
        fill={`url(#${id}-grain)`}
      />

      {/* Marble inset cutting mat */}
      <rect
        x="26"
        y="26"
        width="290"
        height="208"
        rx="13"
        fill={`url(#${id}-marble)`}
        stroke="#ccb18c"
        strokeWidth="1.6"
      />
      {/* Subtle flour dusting */}
      {[
        [44, 212, 14],
        [292, 68, 12],
        [62, 64, 9],
        [278, 200, 10],
      ].map(([fx, fy, fr]) => (
        <circle
          key={`${fx}-${fy}`}
          cx={fx}
          cy={fy}
          r={fr}
          fill="#ffffff"
          opacity="0.45"
        />
      ))}
      {/* Subtle marble veins */}
      <path
        d="M36 184 Q96 150 144 166 T252 140"
        fill="none"
        stroke="#dfd3bf"
        strokeWidth="1"
        opacity="0.65"
      />
      <path
        d="M64 46 Q130 68 188 52"
        fill="none"
        stroke="#dfd3bf"
        strokeWidth="0.9"
        opacity="0.55"
      />

      {/* Circular protractor rings — clickable in Cut mode */}
      {[7, 14, 21, 28].map((rVal) => {
        const rr = Math.min(68, rVal * pxPerCm);
        const active = isCut && geom.radius === rVal;
        return (
          <circle
            key={rVal}
            cx={cx}
            cy={cy}
            r={rr}
            fill="none"
            stroke={active ? '#9a5b1e' : '#dfd2bd'}
            strokeWidth={active ? 1.8 : 0.9}
            strokeDasharray={active ? '4 3' : '2 5'}
            className={isCut ? 'ls-game-touch' : undefined}
            onClick={isCut ? () => onSet('radius', String(rVal)) : undefined}
          />
        );
      })}
      {/* Angle tick marks around outer brass ring */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const [x0, y0] = pt(cx, cy, 70, deg);
        const [x1, y1] = pt(cx, cy, 76, deg);
        return (
          <g key={deg}>
            <line
              x1={x0}
              y1={y0}
              x2={x1}
              y2={y1}
              stroke={deg % 90 === 0 ? '#a67b46' : '#d2bea0'}
              strokeWidth={deg % 90 === 0 ? 1.8 : 1.1}
            />
          </g>
        );
      })}

      {/* Workshop π badge */}
      <Tab
        x={68}
        y={40}
        text="π ≈ 22/7"
        fill="#5e3b21"
        color="#fdf6e6"
        size={9.5}
        padding={4.5}
      />

      {isCut && (
        <g>
          <Shadow dy={3} opacity={0.16}>
            <path d={sectorPath(cx, cy, rPx, 0, geom.sweep)} />
          </Shadow>
          <path
            d={sectorPath(cx, cy, rPx, 0, geom.sweep)}
            fill={`url(#${id}-glaze)`}
            stroke={pal.edge}
            strokeWidth="2.2"
          />
          {/* Subtle icing shine */}
          <path
            d={arcPath(
              cx,
              cy,
              Math.max(8, rPx - 8),
              6,
              Math.max(10, geom.sweep - 18),
            )}
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.48"
          />
          {/* Running sugar icing bead */}
          <path
            d={arcPath(cx, cy, rPx, 0, geom.sweep)}
            fill="none"
            stroke={solved ? '#1d6b3a' : failed ? '#c2410c' : '#d65a31'}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          {/* Surplus curl or gap feedback */}
          {diffHalf > 0 && (
            <path
              d={`M ${endX} ${endY} q 14 -14 20 2 q 5 14 -8 18`}
              fill="none"
              stroke="#c2410c"
              strokeWidth="3.5"
              strokeDasharray="4 3"
            />
          )}
          {failed && diffHalf < 0 && (
            <circle
              cx={endX}
              cy={endY}
              r="6.5"
              fill="none"
              stroke="#c2410c"
              strokeWidth="2.5"
              strokeDasharray="3 2"
            />
          )}
          {/* Angle names stay on top of the surplus curl. */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const [lx, ly] = pt(cx, cy, 88, deg);
            const showQ = isCut && Number(level.goal.showQuarters ?? 0) === 1;
            return (
              <Fragment key={deg}>
                {isCut && deg > 0 && deg % (showQ ? 90 : 45) === 0 && (
                  <text
                    x={lx}
                    y={deg === 180 && supported ? cy + 80 : ly + 3}
                    textAnchor={
                      deg === 90 ? 'start' : deg === 270 ? 'end' : 'middle'
                    }
                    fontSize="8.5"
                    stroke="#fffdf6"
                    strokeWidth="3"
                    paintOrder="stroke"
                    fontWeight="700"
                    fill={geom.sweep === deg ? '#9a3b1f' : '#8d7253'}
                    className="ls-game-touch"
                    onClick={() => onSet('sweep', String(deg))}
                  >
                    {deg}°
                  </text>
                )}
              </Fragment>
            );
          })}
          {/* Centre cutter rivet + sweep handle */}
          <circle
            cx={cx}
            cy={cy}
            r="5"
            fill="#d4a353"
            stroke="#5e3b21"
            strokeWidth="1.5"
          />
          <circle
            cx={endX}
            cy={endY}
            r="5.5"
            fill="#fffdf6"
            stroke="#5e3b21"
            strokeWidth="2"
          />
          <Tab
            x={244}
            y={40}
            text={`Strip: ${formatCm(targetHalf)}`}
            fill="#fff8ea"
            color="#5e3b21"
            size={9.5}
            padding={4.5}
          />
          {/* Support comparison bars */}
          {supported && (
            <g transform="translate(38 205)">
              <rect
                width="266"
                height="17"
                rx="6"
                fill="#fef3d6"
                stroke="#c79563"
              />
              <rect
                x="8"
                y="5.5"
                width="120"
                height="6"
                rx="3"
                fill={pal.edge}
                opacity="0.7"
              />
              <rect
                x="8"
                y="5.5"
                width={Math.max(
                  12,
                  Math.min(250, (geom.arcHalf / targetHalf) * 120),
                )}
                height="6"
                rx="3"
                fill="#1d6b3a"
                opacity="0.5"
              />
              <text
                x="198"
                y="11.5"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="700"
                fill="#5e3b21"
              >
                Arc {formatCm(geom.arcHalf)} vs {formatCm(targetHalf)}
              </text>
            </g>
          )}
          <text
            x={171}
            y={supported ? 233 : 223}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill={ink}
          >
            r = {geom.radius} cm · {geom.sweep}° · arc ={' '}
            {formatCm(geom.arcHalf)}
          </text>
        </g>
      )}

      {isTrim && (
        <g>
          {Number(level.goal.showMissing ?? 0) > 0 && (
            <path
              d={sectorPath(
                cx,
                cy,
                rPx,
                geom.sweep,
                Number(level.goal.showMissing),
              )}
              fill="#f3e9d7"
              fillOpacity="0.65"
              stroke="#b59469"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
          )}
          <Shadow dy={3} opacity={0.16}>
            <path d={sectorPath(cx, cy, rPx, 0, geom.sweep)} />
          </Shadow>
          <path
            d={sectorPath(cx, cy, rPx, 0, geom.sweep)}
            fill={`url(#${id}-glaze)`}
            stroke={pal.edge}
            strokeWidth="2.2"
          />
          <path
            d={arcPath(cx, cy, rPx, 0, geom.sweep)}
            fill="none"
            stroke={curvedMatch ? '#1d6b3a' : '#c2410c'}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={solved || curvedMatch ? undefined : '8 5'}
          />
          {/* Straight radii highlight */}
          {(() => {
            const [sx1, sy1] = pt(cx, cy, rPx, 0);
            const [sx2, sy2] = pt(cx, cy, rPx, geom.sweep);
            const col = straightMatch ? '#1d6b3a' : '#6b3f1d';
            return (
              <g
                stroke={col}
                strokeWidth={straightMatch ? 4 : 2.5}
                strokeDasharray={straightMatch ? undefined : '5 3'}
              >
                <line x1={cx} y1={cy} x2={sx1} y2={sy1} />
                <line x1={cx} y1={cy} x2={sx2} y2={sy2} />
              </g>
            );
          })()}
          {Number(level.goal.hideCentre ?? 0) === 0 ? (
            <circle cx={cx} cy={cy} r="4.5" fill="#5e3b21" />
          ) : (
            <Tab
              x={cx}
              y={cy + 16}
              text={`d = ${geom.radius * 2} cm`}
              fill="#5e3b21"
              color="#fff"
              size={9.5}
              padding={3.5}
            />
          )}
          {supported && (
            <Tab
              x={171}
              y={42}
              text={`Curve ${formatCm(geom.arcHalf)} + 2 × ${geom.radius} cm`}
              fill="#fef3d6"
              color="#5e3b21"
              size={9}
              padding={3.5}
            />
          )}
          <text
            x={171}
            y={223}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill={ink}
          >
            r = {geom.radius} cm · {geom.sweep}° · curve{' '}
            {formatCm(geom.arcHalf)} + straight {formatCm(geom.straightHalf)}
          </text>
        </g>
      )}

      {isDock && (
        <g>
          {/* Upper piece */}
          <g transform={`translate(0 ${-liftGap})`}>
            <Shadow dy={2.5} opacity={0.14}>
              {isSemiPair ? (
                <path
                  d={`M ${xTopLeft} ${cy} A ${r1Px} ${r1Px} 0 0 1 ${xTopLeft + 2 * r1Px} ${cy} Z`}
                />
              ) : (
                <path
                  d={`M ${xTopLeft} ${cy} L ${xTopLeft} ${cy - r1Px} A ${r1Px} ${r1Px} 0 0 1 ${xTopLeft + r1Px} ${cy} Z`}
                />
              )}
            </Shadow>
            {isSemiPair ? (
              <path
                d={`M ${xTopLeft} ${cy} A ${r1Px} ${r1Px} 0 0 1 ${xTopLeft + 2 * r1Px} ${cy} Z`}
                fill="#f4ab6a"
                stroke="#8d4616"
                strokeWidth="2.4"
              />
            ) : (
              <path
                d={`M ${xTopLeft} ${cy} L ${xTopLeft} ${cy - r1Px} A ${r1Px} ${r1Px} 0 0 1 ${xTopLeft + r1Px} ${cy} Z`}
                fill="#8ed6bd"
                stroke="#1e634f"
                strokeWidth="2.4"
              />
            )}
            {lifted && (
              <line
                x1={seamStart}
                y1={cy}
                x2={seamStart + seamPx}
                y2={cy}
                stroke="#8a3d1f"
                strokeWidth="6"
                strokeDasharray="4 2"
              />
            )}
          </g>

          {/* Lower piece */}
          <g transform={`translate(0 ${liftGap})`}>
            <Shadow dy={2.5} opacity={0.14}>
              {isSemiPair ? (
                <path
                  d={`M ${xBotLeft} ${cy} A ${r2Px} ${r2Px} 0 0 0 ${xBotLeft + 2 * r2Px} ${cy} Z`}
                />
              ) : (
                <path
                  d={`M ${xBotLeft} ${cy} L ${xBotLeft} ${cy + r2Px} A ${r2Px} ${r2Px} 0 0 0 ${xBotLeft + r2Px} ${cy} Z`}
                />
              )}
            </Shadow>
            {isSemiPair ? (
              <path
                d={`M ${xBotLeft} ${cy} A ${r2Px} ${r2Px} 0 0 0 ${xBotLeft + 2 * r2Px} ${cy} Z`}
                fill="#f7de7e"
                stroke="#9a7215"
                strokeWidth="2.4"
              />
            ) : (
              <path
                d={`M ${xBotLeft} ${cy} L ${xBotLeft} ${cy + r2Px} A ${r2Px} ${r2Px} 0 0 0 ${xBotLeft + r2Px} ${cy} Z`}
                fill="#ea8696"
                stroke="#8a273d"
                strokeWidth="2.4"
              />
            )}
            {lifted && (
              <line
                x1={seamStart}
                y1={cy}
                x2={seamStart + seamPx}
                y2={cy}
                stroke="#8a3d1f"
                strokeWidth="6"
                strokeDasharray="4 2"
              />
            )}
          </g>

          {!lifted && (
            <rect
              x={seamStart}
              y={cy - 3.5}
              width={seamPx}
              height="7"
              fill={`url(#${id}-seam)`}
              stroke="#5e3b21"
              strokeWidth="1.2"
            />
          )}

          {/* Lift apart button */}
          <g className="ls-game-touch" onClick={() => setLifted((v) => !v)}>
            <rect
              x="212"
              y="31"
              width="94"
              height="24"
              rx="12"
              fill={lifted ? '#1d6b3a' : '#5e3b21'}
            />
            <text
              x="259"
              y="47"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#fff"
            >
              {lifted ? 'Rejoin wings' : 'Lift apart'}
            </text>
          </g>

          {supported && (
            <Tab
              x={171}
              y={66}
              text={`Hidden seam × 2 = ${geom.seamCm * 2} cm`}
              fill="#fef3d6"
              color="#8a3d1f"
              size={9}
              padding={3.5}
            />
          )}
          <text
            x={171}
            y={223}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill={ink}
          >
            Shared seam: {geom.seamCm} cm (2 × {geom.seamCm} = {geom.seamCm * 2}{' '}
            cm hidden)
          </text>
        </g>
      )}

      {/* Right-hand feed rack & creature showcase */}
      <Shadow dy={4} opacity={0.14}>
        <rect x="338" y="14" width="128" height="232" rx="16" />
      </Shadow>
      <rect
        x="338"
        y="14"
        width="128"
        height="232"
        rx="16"
        fill="#fffaf0"
        stroke="#b88954"
        strokeWidth="2"
      />
      <text
        x="402"
        y="36"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#5e3b21"
      >
        {isCut ? 'Sugar Reel' : 'Piping Feeds'}
      </text>

      {isCut ? (
        <g>
          <circle
            cx="402"
            cy="96"
            r="36"
            fill="#f2dfc2"
            stroke="#8d6239"
            strokeWidth="2.2"
          />
          <circle
            cx="402"
            cy="96"
            r={Math.max(10, Math.min(31, 33 - geom.arcHalf / 9))}
            fill={`url(#${id}-glaze)`}
            stroke={pal.edge}
            strokeWidth="2"
          />
          <circle cx="402" cy="96" r="8" fill="#5e3b21" />
          <circle cx="402" cy="96" r="3" fill="#e5bf91" />
          <text
            x="402"
            y="149"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill={ink}
          >
            Used: {formatCm(geom.arcHalf)}
          </text>
          <text
            x="402"
            y="166"
            textAnchor="middle"
            fontSize="10"
            fill="#6f4e31"
          >
            Brief: {formatCm(targetHalf)}
          </text>
          <rect
            x="352"
            y="182"
            width="100"
            height="48"
            rx="10"
            fill={solved ? '#dff4e6' : failed ? '#feece2' : '#f4e6d0'}
            stroke={solved ? '#1d6b3a' : failed ? '#c2410c' : '#c79563'}
            strokeWidth="1.6"
          />
          <text
            x="402"
            y="201"
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill="#2e1d10"
          >
            {solved
              ? 'Exact fit!'
              : diffHalf === 0
                ? 'Check limit'
                : diffHalf < 0
                  ? 'Strip short'
                  : 'Surplus curl'}
          </text>
          <text
            x="402"
            y="218"
            textAnchor="middle"
            fontSize="10"
            fontWeight="600"
            fill="#5e3b21"
          >
            {formatCm(Math.abs(diffHalf))}{' '}
            {diffHalf === 0 ? 'on strip' : diffHalf < 0 ? 'short' : 'over'}
          </text>
        </g>
      ) : (
        <g>
          {/* Curved strips rack */}
          <rect
            x="350"
            y="48"
            width="104"
            height="62"
            rx="10"
            fill={curvedMatch ? '#e4f5ea' : '#fef0dc'}
            stroke={curvedMatch ? '#1d6b3a' : '#d7a675'}
            strokeWidth="1.6"
          />
          <text
            x="402"
            y="65"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="#5e3b21"
          >
            Curved (11 cm)
          </text>
          <text
            x="402"
            y="88"
            textAnchor="middle"
            fontSize="20"
            fontWeight="800"
            fill={curvedMatch ? '#1d6b3a' : '#9a4b1d'}
          >
            {curvedLoaded}
          </text>
          <text
            x="402"
            y="103"
            textAnchor="middle"
            fontSize="9.5"
            fill="#6f4e31"
          >
            = {curvedLoaded * 11} cm
          </text>

          {/* Straight batons rack */}
          <rect
            x="350"
            y="118"
            width="104"
            height="62"
            rx="10"
            fill={straightMatch ? '#e4f5ea' : '#f0e4d8'}
            stroke={straightMatch ? '#1d6b3a' : '#8d6239'}
            strokeWidth="1.6"
          />
          <text
            x="402"
            y="135"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="#472d18"
          >
            Batons (7 cm)
          </text>
          <text
            x="402"
            y="158"
            textAnchor="middle"
            fontSize="20"
            fontWeight="800"
            fill={straightMatch ? '#1d6b3a' : '#5e3b21'}
          >
            {straightLoaded}
          </text>
          <text
            x="402"
            y="173"
            textAnchor="middle"
            fontSize="9.5"
            fill="#6f4e31"
          >
            = {straightLoaded * 7} cm
          </text>

          {/* Creature reveal box */}
          <rect
            x="350"
            y="188"
            width="104"
            height="48"
            rx="10"
            fill={solved ? '#dff4e6' : '#f4ece0'}
            stroke={solved ? '#1d6b3a' : '#cbb494'}
            strokeWidth="1.6"
          />
          {solved && level.id === 'sugarwing-studio-l8' ? (
            setup.stop === 'flush' ? (
              <g>
                <BeetleArt x={380} y={213} />
                <text
                  x="426"
                  y="216"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill="#1d6b3a"
                >
                  Beetle!
                </text>
              </g>
            ) : (
              <g>
                <MothArt x={382} y={213} />
                <text
                  x="429"
                  y="216"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill="#1d6b3a"
                >
                  Moth!
                </text>
              </g>
            )
          ) : (
            <text
              x="402"
              y="216"
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill={solved ? '#1d6b3a' : '#6f4e31'}
            >
              {solved ? 'Border closed!' : 'Ready to pipe'}
            </text>
          )}
        </g>
      )}
    </g>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const geom = sugarwingGeometry(level, setup);
  const solved = outcome === 'solved';
  const solids: Solid[] = [
    ...table({
      width: 5.0,
      depth: 2.9,
      height: 0.9,
      top: '#cfa06e',
      legs: '#7a4e26',
    }),
    // Marble slab & bevelled oak board rim
    box3([-0.35, 0.92, 0], [3.15, 0.05, 2.1], '#f6f0e6', { rough: 0.3 }),
    box3([-0.35, 0.905, 0], [3.32, 0.04, 2.26], '#b8824c', { rough: 0.6 }),
    // Back shelf display cloche base
    disc3([1.85, 0.93, -0.75], 0.52, 0.05, '#d4a353', { metal: true }),
    {
      shape: 'sphere',
      at: [1.85, 1.25, -0.75],
      size: [0.85, 0.85, 0.85],
      color: '#eaf6f8',
      clear: 0.62,
      rough: 0.08,
    },
    // Brass hanging café lamp
    stick([-0.2, 2.6, -0.2], [-0.2, 2.0, -0.2], 0.025, '#3b2b1e'),
    {
      shape: 'cylinder',
      at: [-0.2, 1.92, -0.2],
      size: [0.56, 0.2, 0.56],
      color: '#8a4c26',
      taper: 0.42,
      rough: 0.4,
    },
    ball3([-0.2, 1.84, -0.2], 0.12, '#fff0c2', { glow: 1.0 }),
    // Copper piping nozzle
    {
      shape: 'cone',
      at: [-1.7, 1.22, 0.55],
      size: [0.22, 0.56, 0.22],
      color: '#d48d44',
      metal: true,
      rough: 0.25,
    },
    disc3([-1.7, 0.96, 0.55], 0.16, 0.06, '#fff7e6', { rough: 0.6 }),
    // Reference brass protractor arc
    torus3([-0.35, 0.96, 0], 1.55, 0.03, '#c89b46', { metal: true }),
  ];

  // Keep every radius in the same scale, clockwise from the top of the
  // plate. Thin radial slices fill each sector without downloading a mesh.
  const unit = 0.032;
  function pastry(
    x: number,
    radius: number,
    start: number,
    sweep: number,
    mirror: boolean,
    fill: string,
  ) {
    const radius3 = radius * unit;
    const count = Math.ceil(sweep / 5);
    const d = ((sweep / count) * Math.PI) / 180;
    const point = (i: number): [number, number] => {
      const a = (start * Math.PI) / 180 + i * d;
      return [
        x + radius3 * Math.sin(a),
        (mirror ? 1 : -1) * radius3 * Math.cos(a),
      ];
    };
    for (let k = 0; k < count; k++) {
      solids.push(
        bar([x, 0], point(k + 0.5), 1.009 + k * 0.000023, fill, {
          width: radius3 * d * 1.03,
          height: 0.104,
        }),
        bar(point(k), point(k + 1), 1.073, solved ? '#167450' : '#984119', {
          width: 0.032,
          height: 0.03,
        }),
      );
    }
    for (const end of [0, count])
      solids.push(
        bar([x, 0], point(end), 1.073, '#713916', {
          width: 0.026,
          height: 0.026,
        }),
      );
  }
  if (geom.mode === 'dock') {
    const half = geom.sweep === 180;
    const r2 = geom.secondRadius!;
    const w1 = (half ? 2 : 1) * geom.radius,
      w2 = (half ? 2 : 1) * r2;
    const left = -0.35 - ((w1 + w2 - geom.seamCm) * unit) / 2;
    const seam = left + (w1 - geom.seamCm) * unit;
    pastry(
      left + (half ? geom.radius * unit : 0),
      geom.radius,
      half ? -90 : 0,
      geom.sweep,
      false,
      '#f4ab6a',
    );
    pastry(
      seam + (half ? r2 * unit : 0),
      r2,
      half ? -90 : 0,
      geom.secondSweep!,
      true,
      half ? '#f7de7e' : '#ea8696',
    );
    solids.push(
      bar([seam, 0], [seam + geom.seamCm * unit, 0], 1.1, '#6b391f', {
        width: 0.046,
        height: 0.016,
      }),
    );
    for (let cm = 0; cm < geom.seamCm; cm += 2)
      solids.push(
        box3(
          [seam + (cm + 0.5) * unit, 1.111, 0],
          [unit * 0.48, 0.014, 0.047],
          '#ffe2bc',
          { turn: [-24, 0] },
        ),
      );
  } else pastry(-0.35, geom.radius, 0, geom.sweep, false, '#f7de7e');
  // Stacked curved sugar coils
  const curvedCount = Math.min(
    10,
    Number(setup.curved ?? Math.round(arcHalfCm(geom.radius, geom.sweep) / 22)),
  );
  for (let i = 0; i < curvedCount; i += 1) {
    solids.push(
      torus3(
        [1.7, 0.97 + i * 0.055, 0.15],
        0.48,
        0.05,
        i % 2 ? '#ea8696' : '#f4ab6a',
        {
          rough: 0.35,
        },
      ),
    );
  }

  // Chocolate baton rack
  const batonCount = Math.min(8, Number(setup.straight ?? 0));
  solids.push(
    bar([1.35, 0.88], [2.05, 0.88], 0.96, '#8d6239', {
      width: 0.06,
      height: 0.06,
    }),
  );
  for (let i = 0; i < batonCount; i += 1) {
    solids.push(
      box3([1.7, 0.98 + i * 0.048, 0.88], [0.64, 0.042, 0.095], '#5f3b21', {
        rough: 0.42,
      }),
    );
  }

  // Sculpted solved beetle or moth inside the cloche
  if (solved && level.id === 'sugarwing-studio-l8') {
    solids.push(
      ...place(
        setup.stop === 'flush'
          ? [
              ball3([0, 0.12, 0], 0.26, '#e59a28', { rough: 0.25 }),
              ball3([0, 0.12, 0.2], 0.12, '#4a2e16'),
            ]
          : [
              box3([-0.18, 0.14, 0], [0.28, 0.04, 0.2], '#f2a65a', {
                turn: [12, 0, 12],
              }),
              box3([0.18, 0.14, 0], [0.28, 0.04, 0.2], '#f2a65a', {
                turn: [-12, 0, -12],
              }),
              box3([0, 0.12, 0], [0.06, 0.07, 0.28], '#5e3618'),
            ],
        [1.85, 0.95, -0.75],
      ),
    );
  }

  return {
    // Face the initial camera squarely so distances are comparable on both sides.
    solids: place(solids, [0, 0, 0], 25),
    focus: [0, 1.01, 0],
    distance: 5.37,
    lighting: 'studio',
    sky: '#fdf3e2',
    horizon: '#e8d0ad',
    lamps: [
      { at: [-0.2, 1.85, 0.2], color: '#ffefc7', power: 2.3, reach: 7 },
      { at: [1.8, 2.2, 1.2], color: '#ffffff', power: 1.3, reach: 6 },
    ],
  };
}
