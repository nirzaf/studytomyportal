import { useId } from 'react';
import {
  convoy,
  dispatchCue,
  dispatchLimit,
  pulseAt,
  signed,
  yardResult,
} from '@studytomy/game-engine/coupling-yard';
import { Label, list, type ModelProps, type SceneProps } from '../scene-kit';
import { bench, clamp, grip, Inspect, useTrial } from './physics-kit';

const ink = '#132b40',
  sea = '#33dfcc',
  amber = '#ffcf62',
  ice = '#e2faff';

/** Ambient and celebration motion; still under reduced motion. */
function YardStyle() {
  return (
    <style>{`@media (prefers-reduced-motion: reduce) {.cy-spark, .cy-burst {display: none}}
      @media (prefers-reduced-motion: no-preference) {
      @keyframes cy-drift { from { transform: translateX(-8px); } to { transform: translateX(12px); } }
      @keyframes cy-steam { 0% { transform: translate(0, 0) scale(.7); opacity: 0; } 30% { opacity: .5; } 100% { transform: translate(14px, -30px) scale(1.35); opacity: 0; } }
      @keyframes cy-sway { from { transform: rotate(-3.5deg); } to { transform: rotate(3.5deg); } }
      @keyframes cy-blink { 0%, 55% { opacity: 1; } 70%, 100% { opacity: .15; } }
      @keyframes cy-pulse { 0%, 100% { opacity: .3; } 50% { opacity: .85; } }
      @keyframes cy-shimmer { from { opacity: .1; } to { opacity: .36; } }
      @keyframes cy-sweep { from { transform: translateX(0); } to { transform: translateX(570px); } }
      @keyframes cy-fall { 0% { transform: translateY(-14px) rotate(0deg); opacity: 0; } 14% { opacity: 1; } 100% { transform: translateY(96px) rotate(300deg); opacity: 0; } }
      @keyframes cy-burst { from { transform: scale(.45) rotate(0deg); opacity: .95; } to { transform: scale(1.35) rotate(20deg); opacity: 0; } }
      .cy-cloud { animation: cy-drift 11s ease-in-out infinite alternate; }
      .cy-bird { animation: cy-drift 8s ease-in-out infinite alternate; }
      .cy-steam { animation: cy-steam 4.6s ease-out infinite; }
      .cy-lamp { transform-origin: 0 0; animation: cy-sway 3.8s ease-in-out infinite alternate; }
      .cy-blink { animation: cy-blink 2.2s steps(1) infinite; }
      .cy-glow { animation: cy-pulse 2.6s ease-in-out infinite; }
      .cy-shimmer { animation: cy-shimmer 3.8s ease-in-out infinite alternate; }
      .cy-sweep { animation: cy-sweep 5s linear infinite; }
      .cy-spark { animation: cy-fall 2.7s ease-in both; }
      .cy-burst { animation: cy-burst 1.7s ease-out both; }
    }`}</style>
  );
}

/** Soft dawn cloud bank, positioned by the caller. */
function YardCloud({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      aria-hidden="true"
      style={{ pointerEvents: 'none' }}
    >
      <g className="cy-cloud" fill="#ffd9a8">
        <ellipse rx="36" ry="8" opacity=".3" />
        <ellipse cx="-19" cy="3" rx="22" ry="6.5" opacity=".24" />
        <ellipse cx="20" cy="2" rx="24" ry="7.5" opacity=".26" />
        <ellipse cx="1" cy="-5" rx="17" ry="6.5" opacity=".28" />
      </g>
    </g>
  );
}

/** Distant birds over the yard. */
function YardBirds({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      aria-hidden="true"
      style={{ pointerEvents: 'none' }}
    >
      <g
        className="cy-bird"
        fill="none"
        stroke="#0d2438"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity=".8"
      >
        <path d="M0 0q4-4 8 0q4-4 8 0" />
        <path d="M24 8q3-3 6 0q3-3 6 0" />
        <path d="M-18 10q3-3 6 0q3-3 6 0" />
      </g>
    </g>
  );
}

function Case({
  x,
  mass,
  blue = false,
  id = '',
}: {
  x: number;
  mass: number;
  blue?: boolean;
  id?: string;
}) {
  return (
    <g transform={`translate(${x} 92)`}>
      <ellipse cy="8" rx="36" ry="4.5" fill="#04101e" opacity=".5" />
      <rect x="-35" width="70" y="-8" height="8" fill="#071c30" rx="3" />
      <path d="M-35-8H35" stroke="#7fb6c9" strokeWidth="1.6" opacity=".7" />
      {/* Carry handle and canister end caps. */}
      <path
        d="M-11-33v-5a11 6 0 0 1 22 0v5"
        fill="none"
        stroke="#d2a363"
        strokeWidth="3.4"
      />
      {[-31, 31].map((a) => (
        <ellipse
          key={a}
          cx={a}
          cy="-18.5"
          rx="4.5"
          ry="14.5"
          fill={blue ? '#0d4c5e' : '#7e3512'}
          stroke={ink}
          strokeWidth="1.6"
        />
      ))}
      <rect
        x="-31"
        width="62"
        y="-33"
        height="29"
        rx="6"
        fill={
          id
            ? `url(#${id}${blue ? 'caseBlue' : 'caseOrange'})`
            : blue
              ? '#167289'
              : '#ba541e'
        }
        stroke={ink}
        strokeWidth="2"
      />
      <rect
        x="-28"
        width="56"
        y="-31"
        height="6"
        rx="3"
        fill={blue ? sea : amber}
      />
      <path d="M-28-28H28" stroke="#ffffff" strokeWidth="1.6" opacity=".65" />
      <path d="M-21 -28V-5M21 -28V-5" stroke="#0a2338" strokeWidth="5" />
      <path
        d="M-21-28V-5M21-28V-5"
        stroke="#d2a363"
        strokeWidth="1.2"
        opacity=".6"
      />
      {/* Hazard chevrons and rivets on the case flanks. */}
      <path
        d="M-29-12l5-4M-29-6l5-4M29-12l-5-4M29-6l-5-4"
        stroke={amber}
        strokeWidth="2"
        opacity=".85"
      />
      {[
        [-27, -29],
        [27, -29],
        [-27, -8],
        [27, -8],
      ].map(([a, b]) => (
        <circle
          key={a + ':' + b}
          cx={a}
          cy={b}
          r="1.5"
          fill="#ffe9a8"
          opacity=".9"
        />
      ))}
      <rect x="-19" y="-26" width="38" height="19" rx="4" fill={ink} />
      <rect
        x="-19"
        y="-26"
        width="38"
        height="19"
        rx="4"
        fill="none"
        stroke="#d2a363"
        strokeWidth="1.2"
        opacity=".8"
      />
      <Label x={0} y={-12} size={14} fill="#ffffff">{`${mass} kg`}</Label>
      {[-22, 22].map((a) => (
        <g key={a}>
          <circle cx={a} cy="0" r="6.5" fill="#07182b" />
          <circle
            cx={a}
            cy="0"
            r="6.5"
            fill="none"
            stroke="#7fb6c9"
            strokeWidth="1.2"
            opacity=".7"
          />
          <path
            d={`M${a - 4.5} 0H${a + 4.5}M${a} -4.5V4.5`}
            stroke="#3d5a6d"
            strokeWidth="1.6"
          />
          <circle cx={a} cy="0" r="3.5" fill="#d2a363" />
          <circle cx={a - 1} cy="-1" r="1.2" fill="#fff3b0" />
        </g>
      ))}
    </g>
  );
}

function ArrowBar({
  x,
  y,
  dx,
  color,
}: {
  x: number;
  y: number;
  dx: number;
  color: string;
}) {
  if (Math.abs(dx) < 1)
    return (
      <>
        <circle
          cx={x}
          cy={y}
          r="8"
          fill={color}
          opacity=".22"
          aria-hidden="true"
          style={{ pointerEvents: 'none' }}
        />
        <circle cx={x} cy={y} r="4" fill={color} />
      </>
    );
  return (
    <>
      <path
        transform={`translate(${x} ${y}) scale(${Math.sign(dx)} 1)`}
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinejoin="round"
        opacity=".22"
        d={`M0 -3H${Math.abs(dx) - 7}v-4l8 7-8 7v-4H0Z`}
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <path
        transform={`translate(${x} ${y}) scale(${Math.sign(dx)} 1)`}
        fill={color}
        d={`M0 -3H${Math.abs(dx) - 7}v-4l8 7-8 7v-4H0Z`}
      />
      <path
        transform={`translate(${x} ${y - 1.6}) scale(${Math.sign(dx)} 1)`}
        fill="#ffffff"
        opacity=".45"
        d={`M1 -1H${Math.max(1, Math.abs(dx) - 9)}v1.6H1Z`}
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
    </>
  );
}

function MapStrip({ west, x }: { west: boolean; x: number }) {
  return (
    <g transform={`translate(${x} 2)`}>
      <path
        d="M3 6L36 10L73 5L108 10V44L73 40L36 45L3 41Z"
        fill="#04101e"
        opacity=".35"
      />
      <path
        d="M0 2L33 6L70 1L105 6V40L70 36L33 41L0 37Z"
        fill="#ffe4a0"
        stroke="#d48b45"
        strokeWidth="2"
      />
      <path
        d="M4 5L101 9V14L4 10Z"
        fill="#ffffff"
        opacity=".4"
        className="cy-shimmer"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <path
        d="M5 6L33 10L70 5L100 10V35L70 31L33 36L5 32Z"
        fill="none"
        stroke="#b27032"
        strokeWidth="1"
        strokeDasharray="3 3"
        opacity=".7"
      />
      <path d="M33 6V41M70 1V36" stroke="#cf9856" />
      {west ? (
        <>
          <path d="M2 30L16 9L28 27L42 12L63 35" fill="#c68745" />
          <path
            d="M5 33Q35 38 45 22T100 13"
            stroke="#4a2b30"
            fill="none"
            strokeWidth="3"
            strokeDasharray="3 4"
          />
        </>
      ) : (
        <>
          <path
            d="M4 32Q50 26 43 15T104 23"
            stroke="#127c99"
            fill="none"
            strokeWidth="8"
          />
          {list(9).map((i) => (
            <path
              key={i}
              d={`M${52 + i * 5} 8l-5 12`}
              stroke="#b4eff7"
              strokeWidth="1.5"
            />
          ))}
        </>
      )}
      <path d="M32 20L45 29M35 15L49 24" stroke="#54362a" strokeWidth="2" />
    </g>
  );
}

function Rail({
  props,
  progress,
  id = '',
}: {
  props: SceneProps;
  progress: number;
  id?: string;
}) {
  const { setup: s, level: l, inspection, outcome, comparison } = props;
  const g = l.goal;
  const tested = outcome !== 'none',
    locked = !!dispatchLimit(l, s) && tested;
  const step = tested ? inspection?.step : undefined;
  let x = 210,
    y = 0,
    velocity = 0,
    speed2 = 0,
    latched = false;
  if (l.mode === 'join') {
    const c = convoy(l, s);
    const r = locked ? 0 : step === undefined ? progress * 2 : step;
    const time = r <= 1 ? c.contact * r : c.contact + (r - 1) * 1.2;
    const pos = c.at(time);
    const track = (n: number) => 120 + n * 20;
    const pan = clamp(track(pos.left), 93, 387) - track(pos.left);
    x = track(pos.left) + pan - 35;
    y = track(pos.right) + pan + 35;
    latched = r >= 1;
    velocity = latched ? c.w : c.a;
    speed2 = latched ? c.w : -c.b;
  } else if (l.mode === 'pulse') {
    const t = Number(s.t),
      m = Number(g.m),
      u = Number(g.u),
      F = Number(s.F);
    const time = locked
      ? 0
      : step === undefined
        ? progress * (t + 1)
        : step === 0
          ? 0
          : step === 1
            ? t
            : t + 1;
    const point = pulseAt(m, u, F, t, time);
    const far = pulseAt(m, u, F, t, t + 1).x;
    const turn = F !== 0 ? pulseAt(m, u, F, t, clamp((-m * u) / F, 0, t)).x : 0;
    x = 240 + (point.x * 145) / Math.max(5, Math.abs(far), Math.abs(turn));
    velocity = point.v;
  } else {
    velocity = Number(s.v);
    x = 240 + (locked ? 0 : progress) * velocity * 25;
  }
  const done = outcome === 'solved' && latched && progress >= 0.98;
  const solved = outcome === 'solved';
  return (
    <>
      {/* Dawn sun with halo, fading stars, clouds and birds. */}
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        {list(12).map((i) => (
          <circle
            key={i}
            cx={16 + ((i * 67) % 448)}
            cy={6 + ((i * 19) % 30)}
            r={i % 3 ? 1 : 1.5}
            fill="#e2faff"
            opacity=".5"
            className="cy-glow"
            style={{ animationDelay: i * 340 + 'ms' }}
          />
        ))}
        <circle cx="403" cy="18" r="52" fill="#fcc66c" opacity=".16" />
        <circle
          cx="403"
          cy="18"
          r="34"
          fill="#fcc66c"
          opacity=".25"
          className="cy-shimmer"
        />
      </g>
      <circle
        cx="403"
        cy="18"
        r="20"
        fill={id ? `url(#${id}sun)` : '#ffd889'}
      />
      <YardCloud x={150} y={24} scale={0.9} />
      <YardCloud x={330} y={14} scale={0.62} />
      <YardBirds x={196} y={40} />
      {/* Three mountain layers with snow-lit ridges and valley haze. */}
      <path
        d="M0 66L64 34L104 56L156 30L214 62L282 36L330 58L392 32L440 54L480 40V99H0Z"
        fill="#3d7d99"
        opacity=".65"
      />
      <path
        d="M0 61L50 29L78 50L113 26L160 74L232 40L275 61L342 25L385 53L428 34L480 61V99H0Z"
        fill="#265979"
      />
      <path
        d="M42 37l8-8 7 9M105 34l8-8 7 9M334 33l8-8 7 9"
        fill="none"
        stroke="#dff4fa"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity=".8"
      />
      <path
        d="M0 79L88 55L145 82L202 57L300 83Q370 50 480 73V105H0Z"
        fill="#1c425a"
      />
      <rect
        y="58"
        width="480"
        height="42"
        fill={id ? `url(#${id}haze)` : '#ffe9c4'}
        opacity={id ? undefined : '.12'}
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      {/* Archive warehouses along the horizon, windows still lit. */}
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        {list(7).map((i) => {
          const wx = 6 + i * 68,
            wh = 20 + ((i * 13) % 14);
          return (
            <g key={i}>
              <rect
                x={wx}
                y={100 - wh}
                width="54"
                height={wh}
                fill="#122e42"
                opacity=".92"
              />
              <path
                d={`M${wx - 3} ${100 - wh}L${wx + 27} ${88 - wh}L${wx + 57} ${100 - wh}Z`}
                fill="#0d2438"
              />
              {list(4).map((w) => (
                <rect
                  key={w}
                  x={wx + 7 + (w % 2) * 26}
                  y={100 - wh + 6 + Math.floor(w / 2) * 10}
                  width="8"
                  height="6"
                  fill={(i + w) % 3 ? '#ffcf7a' : '#274b5e'}
                  opacity=".9"
                />
              ))}
            </g>
          );
        })}
      </g>
      {/* Catenary masts, sagging wires, signal lamps and hanging lights. */}
      {list(4).map((i) => (
        <g key={i} transform={`translate(${10 + i * 149} 0)`}>
          <path
            d="M0 100V10H16L0 28"
            stroke={ink}
            strokeWidth="4"
            fill="none"
          />
          <path
            d="M0 11Q76 30 149 11"
            fill="none"
            stroke={ink}
            strokeWidth="1.5"
          />
          <path
            d="M0 22Q76 40 149 22"
            fill="none"
            stroke={ink}
            strokeWidth="1"
            opacity=".55"
          />
          <circle cx="8" cy="16" r="2.6" fill="#d2a363" />
          <circle
            cx="0"
            cy="34"
            r="3.4"
            fill={i % 2 ? sea : '#ff7a59'}
            className="cy-blink"
            style={{ animationDelay: i * 550 + 'ms' }}
            aria-hidden="true"
          />
          {i < 3 && (
            <g
              transform="translate(75 24)"
              aria-hidden="true"
              style={{ pointerEvents: 'none' }}
            >
              <g className="cy-lamp" style={{ animationDelay: i * 800 + 'ms' }}>
                <path d="M0 0V9" stroke={ink} strokeWidth="1.8" />
                <circle
                  cy="15"
                  r="11"
                  fill="#ffcf7a"
                  opacity=".26"
                  className="cy-glow"
                />
                <path d="M-6 9H6L3 5H-3Z" fill={ink} />
                <circle
                  cy="14"
                  r="4.2"
                  fill="#ffe9a8"
                  stroke={ink}
                  strokeWidth="1.2"
                />
              </g>
            </g>
          )}
        </g>
      ))}
      {/* Steam drifting off the cold track. */}
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        {[52, 150, 338, 428].map((sx, i) => (
          <g key={sx} transform={`translate(${sx} 96)`}>
            <g
              className="cy-steam"
              style={{ animationDelay: i * 1150 + 'ms' }}
              fill="#e2faff"
            >
              <ellipse rx="15" ry="6" opacity=".32" />
              <ellipse cx="9" cy="-4" rx="10" ry="5" opacity=".26" />
              <ellipse cx="-9" cy="-3" rx="9" ry="4.4" opacity=".24" />
            </g>
          </g>
        ))}
      </g>
      {/* Ballast bed, sleepers, twin rails and a travelling light sweep. */}
      <rect y="98" width="480" height="17" fill="#0d2438" />
      {list(30).map((i) => (
        <circle
          key={i}
          cx={8 + ((i * 37) % 466)}
          cy={108 + ((i * 11) % 6)}
          r="1.5"
          fill="#3d5a6d"
          opacity=".8"
          aria-hidden="true"
        />
      ))}
      <path d="M0 102H480" stroke="#80b7c9" strokeWidth="8" />
      <path d="M0 99.4H480" stroke="#dff4fa" strokeWidth="1.6" opacity=".85" />
      <path d="M0 105.6H480" stroke="#3d5a6d" strokeWidth="1.8" />
      {list(24).map((i) => (
        <path
          key={i}
          d={`M${i * 20} 104l-5 7`}
          stroke="#50788a"
          strokeWidth="5"
        />
      ))}
      <rect
        x="-90"
        y="100.6"
        width="80"
        height="2.4"
        fill="#ffffff"
        opacity=".4"
        className="cy-sweep"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      {/* Buffer stops at both ends of the yard. */}
      {[8, 472].map((bx) => (
        <g key={bx} aria-hidden="true" style={{ pointerEvents: 'none' }}>
          <path
            d={`M${bx} 102V78M${bx - 6} 84H${bx + 6}`}
            stroke={ink}
            strokeWidth="5"
            fill="none"
          />
          <circle cx={bx} cy="74" r="4" fill="#ff7a59" className="cy-blink" />
          <circle
            cx={bx}
            cy="74"
            r="8"
            fill="#ff7a59"
            opacity=".22"
            className="cy-glow"
          />
        </g>
      ))}
      {solved && (
        <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
          <g transform={`translate(${y !== 0 ? (x + y) / 2 : x} 74)`}>
            <g
              className="cy-burst"
              stroke="#ffe9a8"
              strokeWidth="3.6"
              strokeLinecap="round"
              opacity=".65"
            >
              {list(12).map((i) => (
                <path key={i} d="M0-34V-56" transform={`rotate(${i * 30})`} />
              ))}
            </g>
            <circle r="36" fill="#ffcf7a" opacity=".18" className="cy-glow" />
          </g>
          {list(24).map((i) => (
            <g
              key={i}
              transform={`translate(${18 + ((i * 41) % 444)} ${4 + ((i * 17) % 30)})`}
            >
              <path
                d="M0-4L1.4-1.4L4 0L1.4 1.4L0 4L-1.4 1.4L-4 0L-1.4-1.4Z"
                fill={[amber, sea, ice, '#ff9e57'][i % 4]}
                opacity=".95"
                className="cy-spark"
                style={{ animationDelay: (i % 8) * 170 + 'ms' }}
              />
            </g>
          ))}
        </g>
      )}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${240 + d * 190} 0)`}>
          <rect
            x="-35"
            y="6"
            rx="5"
            width="74"
            height="23"
            fill="#04101e"
            opacity=".45"
          />
          <rect x="-37" y="3" rx="5" width="74" height="23" fill={ink} />
          <rect
            x="-37"
            y="3"
            rx="5"
            width="74"
            height="23"
            fill="none"
            stroke={d === 1 ? sea : amber}
            strokeWidth="1.8"
          />
          <path
            d="M-37 8H37"
            stroke="#ffffff"
            strokeWidth="1.4"
            opacity=".28"
          />
          <circle cx="-31" cy="8.5" r="1.6" fill="#d2a363" />
          <circle cx="31" cy="8.5" r="1.6" fill="#d2a363" />
          <Label x={0} y={20} size={14} fill={ice}>
            {d === 1 ? 'East +' : '− West'}
          </Label>
        </g>
      ))}
      <Case x={x} mass={Number(g.m ?? s.m ?? g.M)} id={id} />
      {l.mode === 'join' && <Case x={y} mass={Number(g.N)} blue id={id} />}
      {(!done || step !== undefined) && (
        <>
          <ArrowBar
            x={x}
            y={48}
            dx={clamp(velocity * 13, -76, 76)}
            color={amber}
          />
          {y !== 0 && <ArrowBar x={y} y={40} dx={speed2 * 13} color={sea} />}
        </>
      )}
      {l.stage === 2 && (
        <g transform="translate(231 4)">
          <path
            d="M0 0v14h22V0M0 14v7h22v-7"
            stroke={ink}
            strokeWidth="3"
            fill="none"
          />
          {[5, 17].map((cx) => (
            <circle
              key={cx}
              cx={cx}
              cy="17"
              r="5"
              fill={amber}
              stroke={ink}
              strokeWidth="2"
            />
          ))}
        </g>
      )}
      {latched && (
        <g>
          <circle
            cx={x + 35}
            cy="78"
            r="17"
            fill="#ffcf7a"
            opacity=".3"
            className="cy-glow"
            aria-hidden="true"
            style={{ pointerEvents: 'none' }}
          />
          <rect
            x={x + 27}
            y={72}
            width="16"
            height="12"
            rx="3"
            fill="#fed05b"
            stroke={ink}
          />
          <path
            d={`M${x + 30} 75h10M${x + 30} 79h10M${x + 30} 83h10`}
            stroke="#8a5a1d"
            strokeWidth="1.3"
            opacity=".8"
          />
          <circle cx={x + 35} cy="78" r="2.4" fill="#8a5a1d" />
          {list(7).map((i) => (
            <circle
              key={i}
              cx={x + 35 + (i - 3) * 6}
              cy={63 - Math.sin(i * 0.5) * 18}
              r="2"
              fill={amber}
              opacity={clamp(1 - (progress - 0.5) * 3, 0, 1)}
            />
          ))}
        </g>
      )}
      {done && l.stage >= 7 && (
        <>
          <MapStrip x={comparison ? 247 : 187} west={s.a < s.b} />
          {comparison && (
            <MapStrip x={126} west={comparison.a < comparison.b} />
          )}
        </>
      )}
      {locked && (
        <g>
          <path d="M305 98V54H218" stroke={ink} fill="none" strokeWidth="8" />
          <path
            d="M305 54H218"
            stroke="#ffaf53"
            strokeWidth="6"
            strokeDasharray="11 7"
          />
          <Label x={238} y={36} fill={ice}>
            {'HOLD'}
          </Label>
        </g>
      )}
    </>
  );
}

function LoadBoard({ props }: { props: SceneProps }) {
  const { setup: s, level: l, supported, outcome, onSet } = props;
  const v = Number(s.v),
    m = Number(s.m);
  const tested = outcome !== 'none' && !dispatchLimit(l, s);
  const order = Number(l.goal.p);
  return (
    <>
      <Label x={91} y={137} fill={ice} size={15}>
        {'Load · kg'}
      </Label>
      {list(5).map((i) => (
        <g
          key={i}
          className="ls-game-touch"
          onClick={
            props.outcome === 'solved' || props.readOnly
              ? undefined
              : () => onSet('m', i + 1)
          }
        >
          <rect
            x={17 + i * 31}
            y="154"
            width="29"
            height="48"
            rx="5"
            fill="#04101e"
            opacity=".45"
          />
          <rect
            x={15 + i * 31}
            y="150"
            width="29"
            height="48"
            rx="5"
            fill={i < m ? amber : '#36566d'}
            stroke={l.goal.odd && i * 2 === m - 1 ? sea : ink}
            strokeWidth="3"
          />
          <path
            d={`M${19 + i * 31} 155H${40 + i * 31}`}
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity={i < m ? '.65' : '.25'}
          />
          <circle cx={20 + i * 31} cy="192" r="1.7" fill={ink} opacity=".55" />
          <circle cx={39 + i * 31} cy="192" r="1.7" fill={ink} opacity=".55" />
          <Label x={29 + i * 31} y={180} fill={i < m ? ink : ice}>
            {String(i + 1)}
          </Label>
        </g>
      ))}
      <Label
        x={326}
        y={137}
        size={15}
        fill={ice}
      >{`Velocity ${signed(v)} m/s`}</Label>
      <rect
        x="200"
        y="160"
        width="252"
        height="17"
        rx="8.5"
        fill="#0a2236"
        opacity=".85"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <path
        d="M206 168.5H446"
        stroke="#3d5a6d"
        strokeWidth="2"
        aria-hidden="true"
      />
      {list(11).map((i) => (
        <line
          key={i}
          x1={206 + i * 24}
          x2={206 + i * 24}
          y1="150"
          y2="187"
          stroke={
            i === 5 || (l.goal.speedLimit && Math.abs(i - 5) === 3)
              ? ice
              : '#45677a'
          }
          strokeWidth="2"
        />
      ))}
      <ArrowBar x={326} y={168} dx={v * 24} color={sea} />
      {[-5, 0, 5].map((i) => (
        <Label key={i} x={326 + i * 24} y={205} size={15} fill={ice}>
          {signed(i)}
        </Label>
      ))}
      <rect
        x="183"
        y="141"
        width="290"
        height="74"
        fill="transparent"
        {...grip(props, (x) =>
          onSet('v', clamp(Math.round((x - 326) / 24), -5, 5)),
        )}
      />
      {supported || props.inspection?.inspect || outcome === 'solved' ? (
        <>
          {list(Math.abs(order)).map((i) => (
            <rect
              key={i}
              x={236 + 8 * (i - Math.abs(order) / 2)}
              y="212"
              width="7"
              height="5"
              fill={i % 2 ? ice : sea}
            />
          ))}
          {list(m).map((i) => (
            <ArrowBar
              key={i}
              x={240 + (i - m / 2) * v * 8}
              y={225}
              dx={v * 8}
              color={i % 2 ? amber : sea}
            />
          ))}
          <Label x={240} y={247} size={14} fill={ice}>
            {tested
              ? `Scanner ${signed(m * v)} kg m/s`
              : `Order ${signed(order)} kg m/s`}
          </Label>
        </>
      ) : (
        <Label x={240} y={239} fill={amber}>
          {tested
            ? `Scanner ${signed(m * v)} kg m/s`
            : `Order ${signed(Number(l.goal.p))} kg m/s`}
        </Label>
      )}
    </>
  );
}

function PulseGrid({
  props,
  x,
  F,
  t,
  suffix = '',
  color,
  baseline = 179,
}: {
  props: SceneProps;
  x: number;
  F: number;
  t: number;
  suffix?: string;
  color: string;
  baseline?: number;
}) {
  const end = x + 37 * t,
    top = baseline - 8 * F;
  return (
    <g>
      {(!props.level.id.endsWith('-l7') ||
        props.supported ||
        props.inspection?.inspect) && (
        <>
          {list(13).map((i) => (
            <path
              key={i}
              d={`M${x} ${baseline - 48 + i * 8}h148`}
              stroke="#32556b"
            />
          ))}
          {list(5).map((i) => (
            <path
              key={i}
              d={`M${x + i * 37} ${baseline - 48}v96`}
              stroke="#32556b"
            />
          ))}
        </>
      )}
      <path
        d={`M${x} ${baseline - 50}v100M${x} ${baseline}h152`}
        stroke={ice}
        fill="none"
        strokeWidth="2"
      />
      <rect
        x={x}
        y={Math.min(top, baseline)}
        width={37 * t}
        height={Math.abs(F) * 8}
        fill={color}
        opacity=".4"
      />
      {/* Unit squares inside the pulse: one column per second. */}
      <g
        stroke={color}
        strokeWidth="1.1"
        opacity=".55"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      >
        {list(t + 1).map((i) => (
          <path
            key={'v' + i}
            d={`M${x + i * 37} ${Math.min(top, baseline)}V${Math.max(top, baseline)}`}
          />
        ))}
        {list(Math.abs(F) + 1).map((i) => (
          <path
            key={'h' + i}
            d={`M${x} ${baseline - Math.sign(F) * i * 8}H${end}`}
          />
        ))}
      </g>
      <path
        d={`M${x} ${baseline}V${top}H${end}V${baseline}`}
        fill="none"
        stroke={color}
        strokeWidth="6.5"
        strokeLinejoin="round"
        opacity=".2"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <path
        d={`M${x} ${baseline}V${top}H${end}V${baseline}`}
        fill="none"
        stroke={color}
        strokeWidth="3"
      />
      <circle
        cx={x + 16}
        cy={top}
        r="10"
        fill={color}
        opacity=".22"
        className="cy-glow"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <circle cx={x + 16} cy={top} r="6" fill={color} />
      <circle
        cx={x + 16}
        cy={top}
        r="6"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.6"
        opacity=".8"
      />
      <circle cx={x + 14} cy={top - 2} r="1.8" fill="#ffffff" opacity=".9" />
      <circle
        cx={end}
        cy={baseline}
        r="10"
        fill={color}
        opacity=".22"
        className="cy-glow"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <circle cx={end} cy={baseline} r="6" fill={color} />
      <circle
        cx={end}
        cy={baseline}
        r="6"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.6"
        opacity=".8"
      />
      <circle
        cx={end - 2}
        cy={baseline - 2}
        r="1.8"
        fill="#ffffff"
        opacity=".9"
      />
      {props.inspection?.inspect && (
        <g>
          <Label x={x - 15} y={baseline - 42} size={13} fill={ice}>
            {'+6'}
          </Label>
          <Label x={x - 15} y={baseline + 48} size={13} fill={ice}>
            {'−6'}
          </Label>
          <Label x={x + 160} y={baseline + 16} size={13} fill={ice}>
            {'4s'}
          </Label>
        </g>
      )}
      <rect
        x={x - 19}
        y={baseline - 53}
        width="54"
        height="108"
        fill="transparent"
        {...grip(props, (_, y) =>
          props.onSet(
            'F' + suffix,
            clamp(Math.round((baseline - y) / 8), -6, 6),
          ),
        )}
      />
      <rect
        x={x + 35}
        y={baseline - 53}
        width="130"
        height="108"
        fill="transparent"
        {...grip(props, (px) =>
          props.onSet('t' + suffix, clamp(Math.round((px - x) / 37), 1, 4)),
        )}
      />
      <Label
        x={x + 75}
        y={baseline + 68}
        size={15}
        fill={color}
      >{`${signed(F)} N × ${t} s`}</Label>
    </g>
  );
}

function Trace({ props, progress }: { props: SceneProps; progress: number }) {
  const { level: l, setup: s, supported, inspection } = props;
  const g = l.goal;
  const twins = l.mode === 'twins',
    x = twins ? 63 : 250,
    y = twins ? 82 : 192;
  const t = Number(s.t),
    m = Number(g.m),
    u = Number(g.u),
    F = Number(s.F);
  const t2 = Number(s.t2 ?? s.t),
    F2 = Number(s.F2 ?? s.F);
  const p0 = m * u;
  const size = twins ? 350 : 192,
    height = twins ? 45 : 36;
  const dx = size / (1 + Math.max(t, t2));
  const dy =
    height /
    Math.max(
      8,
      Math.abs(p0),
      Math.abs(p0 + F * t),
      Math.abs(p0 + F2 * t2),
      Math.abs(m * Number(g.v)),
    );
  const time =
    inspection?.step === undefined
      ? progress * (Math.max(t, t2) + 1)
      : inspection.step === 0
        ? 0
        : inspection.step === 1
          ? Math.max(t, t2)
          : Math.max(t, t2) + 1;
  const shown = props.outcome !== 'none' && !dispatchLimit(l, s);
  const plot = (f: number, seconds: number, color: string) => (
    <>
      <path
        d={`M${x} ${y - p0 * dy}l${Math.min(time, seconds) * dx} ${-f * Math.min(time, seconds) * dy}H${x + time * dx}`}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        opacity=".18"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <path
        d={`M${x} ${y - p0 * dy}l${Math.min(time, seconds) * dx} ${-f * Math.min(time, seconds) * dy}H${x + time * dx}`}
        fill="none"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle
        cx={x + time * dx}
        cy={y - (p0 + f * Math.min(time, seconds)) * dy}
        r="4.4"
        fill={color}
        stroke="#ffffff"
        strokeWidth="1.4"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
    </>
  );
  return (
    <>
      <Label x={x + size / 2} y={twins ? 21 : 135} fill={ice} size={15}>
        {'Momentum · kg m/s'}
      </Label>
      <path
        d={`M${x} ${y - height}v${height * 2}M${x} ${y}h${size}`}
        stroke="#8cabbc"
        fill="none"
        strokeWidth="2"
      />
      <Label x={x - 12} y={y + 5} size={13} fill={ice}>
        {'0'}
      </Label>
      <circle cx={x} cy={y - p0 * dy} r="4" fill={sea} />
      {shown && (
        <>
          {plot(F, t, sea)}
          {twins && plot(F2, t2, amber)}
        </>
      )}
      {(supported || inspection?.inspect) && (
        <>
          <path
            d={`M${x + size - 8} ${y - p0 * dy}V${y - Number(g.v) * m * dy}h-12`}
            fill="none"
            stroke={amber}
            strokeDasharray="4 2"
            strokeWidth="3"
          />
          {[p0, m * Number(g.v)].map((p, i) => (
            <Label
              key={i}
              x={x + size + 7}
              y={y - p * dy + 4}
              anchor="start"
              fill={amber}
              size={13}
            >
              {signed(p)}
            </Label>
          ))}
        </>
      )}
      {!twins && (
        <Label x={x + size / 2} y={247} size={15} fill={amber}>
          {shown ? `Δp ${signed(F * t)} N s` : `Start ${signed(p0)} kg m/s`}
        </Label>
      )}
    </>
  );
}

function JoinBoard({ props }: { props: SceneProps }) {
  const c = convoy(props.level, props.setup);
  const { onSet, inspection, supported, level } = props;
  const test = props.outcome !== 'none' && !dispatchLimit(level, props.setup);
  const factor = inspection?.inspect ? 6 : 29;
  const unit = inspection?.inspect ? 'kg m/s' : 'm/s';
  return (
    <>
      <Label
        x={119}
        y={139}
        fill={amber}
      >{`${signed(inspection?.inspect ? c.east : c.a)} ${unit}`}</Label>
      <Label
        x={361}
        y={139}
        fill={sea}
      >{`${signed(inspection?.inspect ? c.west : -c.b)} ${unit}`}</Label>
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        <rect
          x="24"
          y="155"
          width="198"
          height="18"
          rx="9"
          fill="#0a2236"
          opacity=".85"
        />
        <rect
          x="258"
          y="155"
          width="198"
          height="18"
          rx="9"
          fill="#0a2236"
          opacity=".85"
        />
        <path
          d="M32 164H214M266 164H448"
          stroke="#3d5a6d"
          strokeWidth="2"
          strokeDasharray="4 5"
        />
        <circle
          cx="240"
          cy="164"
          r="13"
          fill="#ffcf7a"
          opacity=".16"
          className="cy-glow"
        />
        <path
          d="M234 158h12v12h-12Z"
          fill="none"
          stroke={amber}
          strokeWidth="2"
          opacity=".85"
        />
      </g>
      <ArrowBar
        x={32}
        y={164}
        dx={c.a * factor * (inspection?.inspect ? c.M : 1)}
        color={amber}
      />
      <ArrowBar
        x={448}
        y={164}
        dx={-c.b * factor * (inspection?.inspect ? c.N : 1)}
        color={sea}
      />
      <rect
        x="18"
        y="119"
        width="204"
        height="76"
        fill="transparent"
        {...grip(props, (x) =>
          onSet(
            'a',
            clamp(
              Math.round((x - 32) / (factor * (inspection?.inspect ? c.M : 1))),
              1,
              5,
            ),
          ),
        )}
      />
      <rect
        x="258"
        y="119"
        width="204"
        height="76"
        fill="transparent"
        {...grip(props, (x) =>
          onSet(
            'b',
            clamp(
              Math.round(
                (448 - x) / (factor * (inspection?.inspect ? c.N : 1)),
              ),
              1,
              5,
            ),
          ),
        )}
      />
      {supported && level.goal.closing === 6 ? (
        <>
          {list(6).map((i) => (
            <rect
              key={i}
              x={138 + 34 * i}
              y="186"
              width="32"
              height="14"
              rx="3"
              fill={i < c.a ? amber : sea}
            />
          ))}
          <ArrowBar x={240} y={213} dx={26 * (c.a - c.b)} color={ice} />
        </>
      ) : supported || inspection?.inspect ? (
        <>
          <ArrowBar
            x={240 - c.east * 6}
            y={190}
            dx={c.east * 12}
            color={amber}
          />
          <ArrowBar x={240 + c.east * 6} y={201} dx={c.west * 12} color={sea} />
          <ArrowBar
            x={240 - c.east * 6}
            y={214}
            dx={c.total * 12}
            color={ice}
          />
        </>
      ) : (
        <Label x={240} y={204} fill={ice}>
          {test
            ? `Total ${signed(c.total)} kg m/s`
            : '12 m between contact faces'}
        </Label>
      )}
      <Label x={240} y={241} fill={ice}>
        {test
          ? `Latch · ${signed(c.w)} m/s after ${Number(c.contact.toFixed(2))} s`
          : `Closing speed ${c.a + c.b} m/s`}
      </Label>
    </>
  );
}

export function Scene(props: SceneProps) {
  const { level: l, setup: s } = props;
  const id = useId();
  const progress = useTrial(props, 1650);
  const twins = l.mode === 'twins';
  return (
    <>
      <YardStyle />
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#1d4e6e" />
          <stop offset=".2" stopColor="#377a98" />
          <stop offset=".34" stopColor="#e8a95e" />
          <stop offset=".39" stopColor="#edbd81" />
          <stop offset=".4" stopColor={ink} />
          <stop offset="1" stopColor="#0a1e30" />
        </linearGradient>
        <radialGradient id={id + 'sun'}>
          <stop stopColor="#fff6cf" />
          <stop offset=".6" stopColor="#ffd889" />
          <stop offset="1" stopColor="#ff9e57" />
        </radialGradient>
        <linearGradient id={id + 'haze'} x2="0" y2="1">
          <stop stopColor="#ffe9c4" stopOpacity="0" />
          <stop offset="1" stopColor="#ffe9c4" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id={id + 'caseOrange'} x2="0" y2="1">
          <stop stopColor="#e07a35" />
          <stop offset=".45" stopColor="#ba541e" />
          <stop offset="1" stopColor="#8a3c14" />
        </linearGradient>
        <linearGradient id={id + 'caseBlue'} x2="0" y2="1">
          <stop stopColor="#1f93a8" />
          <stop offset=".45" stopColor="#167289" />
          <stop offset="1" stopColor="#0d4c5e" />
        </linearGradient>
        <linearGradient id={id + 'panel'} x2="0" y2="1">
          <stop stopColor="#17374e" />
          <stop offset=".5" stopColor="#132b40" />
          <stop offset="1" stopColor="#0a1e30" />
        </linearGradient>
        <pattern
          id={id + 'blueprint'}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M24 0H0V24"
            fill="none"
            stroke="#7fb6c9"
            strokeWidth=".7"
            opacity=".16"
          />
          <circle cx="0" cy="0" r="1" fill="#7fb6c9" opacity=".2" />
        </pattern>
        <radialGradient id={id + 'vignette'} cx=".5" cy=".4" r=".8">
          <stop offset=".66" stopColor="#04101e" stopOpacity="0" />
          <stop offset="1" stopColor="#04101e" stopOpacity=".32" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={twins ? ink : `url(#${id})`} />
      {!twins && <Rail props={props} progress={progress} id={id} />}
      {/* Blueprint dispatch board behind the controls. */}
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        <rect
          x="6"
          y={twins ? 6 : 118}
          width="468"
          height={twins ? 248 : 136}
          rx="10"
          fill={`url(#${id}panel)`}
          stroke="#2c4f66"
          strokeWidth="1.6"
        />
        <rect
          x="6"
          y={twins ? 6 : 118}
          width="468"
          height={twins ? 248 : 136}
          rx="10"
          fill={`url(#${id}blueprint)`}
        />
        <path
          d={twins ? 'M6 16l90-10-40 248H6Z' : 'M6 128l90-10-40 136H6Z'}
          fill="#ffffff"
          opacity=".04"
        />
        {[
          [16, twins ? 16 : 128],
          [464, twins ? 16 : 128],
          [16, 244],
          [464, 244],
        ].map(([cx, cy]) => (
          <g key={cx + ':' + cy}>
            <circle cx={cx} cy={cy} r="3" fill="#d2a363" stroke="#7a4a1d" />
            <path d={`M${cx - 2} ${cy}h4`} stroke="#7a4a1d" strokeWidth="1.2" />
          </g>
        ))}
        {props.outcome === 'solved' && (
          <rect
            x="6"
            y={twins ? 6 : 118}
            width="468"
            height={twins ? 248 : 136}
            rx="10"
            fill="none"
            stroke={amber}
            strokeWidth="3"
            opacity=".55"
            className="cy-glow"
          />
        )}
      </g>
      {l.mode === 'load' ? (
        <LoadBoard props={props} />
      ) : l.mode === 'join' ? (
        <JoinBoard props={props} />
      ) : (
        <>
          <PulseGrid
            props={props}
            x={40}
            color={sea}
            F={Number(s.F)}
            t={Number(s.t)}
          />
          {twins && (
            <PulseGrid
              props={props}
              x={288}
              color={amber}
              F={Number(s.F2)}
              t={Number(s.t2)}
              suffix="2"
            />
          )}
          <Trace props={props} progress={progress} />
        </>
      )}
      <rect
        width="480"
        height="260"
        fill={`url(#${id}vignette)`}
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
    </>
  );
}

export function Tools(props: SceneProps) {
  const {
    level: l,
    setup: s,
    outcome,
    inspection,
    onInspect,
    readOnly,
  } = props;
  const tested = outcome !== 'none',
    pulse = l.mode === 'pulse' || l.mode === 'twins';
  const labels = pulse
    ? ['Start', 'Switch off', 'Coast']
    : ['Before', 'Contact', 'After'];
  return (
    <>
      {!readOnly && (
        <Inspect
          props={props}
          label={inspection?.inspect ? 'Track' : 'Graphs'}
        />
      )}
      {!readOnly &&
        tested &&
        l.mode !== 'load' &&
        !dispatchLimit(l, s) &&
        labels.map((label, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={(inspection?.step ?? 2) === i}
            onClick={() => onInspect?.('step', i)}
          >
            {label}
          </button>
        ))}
      {inspection?.inspect && (
        <p>
          {pulse
            ? 'Signed area = force × time = change in momentum. Drag the left grip for force and the right edge for time.'
            : l.mode === 'load'
              ? 'Momentum = mass × signed velocity. Each block adds one more equal arrow.'
              : 'Momentum bars use the same scale. The catches stay locked. No horizontal impulse enters the pair.'}
        </p>
      )}
      {tested && <p>{yardResult(l, s)}</p>}
      {outcome === 'solved' && <p>{dispatchCue(l, s)[0]}</p>}
    </>
  );
}

export function model({ level: l, setup: s, outcome }: ModelProps) {
  const { solids, box, disc, rod, ring, cone } = bench();
  const joined = l.mode === 'join',
    tested = outcome !== 'none' && !dispatchLimit(l, s);
  const g = l.goal;
  const brass = '#da9552',
    metal = { metal: true };
  box(0, 0.02, 0, 4.8, 0.22, 2.25, ink);
  box(0, 0.145, 0, 4.7, 0.06, 2.17, '#386079');
  for (const z of [-0.34, 0.34])
    box(0, 0.245, z, 4.72, 0.06, 0.075, '#95bdcf', metal);
  for (let i = 0; i < 19; i++)
    box(-2.16 + i * 0.24, 0.195, 0, 0.13, 0.07, 1, '#50343a');
  for (const d of [-1, 1]) {
    for (const z of [-0.53, 0.53]) {
      box(2.11 * d, 0.65, z, 0.095, 0.96, 0.095, brass, metal);
      box(2.11 * d, 0.83, z, 0.11, 0.15, 0.11, '#fff5ca', { glow: 0.4 });
    }
    box(2.11 * d, 1.15, 0, 0.23, 0.15, 1.28, ink);
    box(2.11 * d, 1.24, 0, 0.26, 0.04, 1.34, d > 0 ? sea : amber, {
      glow: 0.4,
    });
  }
  for (let i = 0; i < 7; i++) {
    const h = 0.38 + Math.sin(i * 1.8) * 0.18;
    disc(-2 + i * 0.65, 0.19 + h / 2, -0.89, 0.78, h, 0.38, '#3a6871', {
      sides: 6,
      taper: 0.05,
    });
  }
  function wagon(x: number, m: number, blue = false) {
    box(x, 0.47, 0, 0.8, 0.15, 0.65, ink);
    for (const d of [-1, 1]) {
      for (const z of [-0.34, 0.34]) {
        disc(x + 0.24 * d, 0.376, z, 0.22, 0.07, 0.22, '#152335', {
          turn: [0, 90],
          metal: true,
        });
        disc(x + 0.24 * d, 0.376, z * 1.14, 0.1, 0.04, 0.1, brass, {
          turn: [0, 90],
          metal: true,
        });
      }
      ring(x + d * 0.27, 0.74, 0, 0.44, 0.04, 0.44, '#ffc26b', {
        turn: [0, 0, 90],
        metal: true,
      });
    }
    disc(x, 0.74, 0, 0.405, 0.74, 0.405, blue ? '#008198' : '#d86226', {
      turn: [0, 0, 90],
      metal: true,
    });
    // Drum ribs, brass label plate, rivets and a carry handle.
    for (const dx of [-0.14, 0, 0.14])
      ring(x + dx, 0.74, 0, 0.425, 0.028, 0.425, blue ? sea : amber, {
        turn: [0, 0, 90],
        metal: true,
      });
    box(x, 0.74, 0.215, 0.34, 0.2, 0.025, ink, { metal: true });
    box(x, 0.74, 0.232, 0.28, 0.05, 0.012, blue ? sea : amber, {
      glow: 0.3,
    });
    for (const dx of [-0.27, 0.27])
      for (const dy of [0.56, 0.92])
        disc(x + dx, dy, 0.13, 0.035, 0.03, 0.035, brass, {
          turn: [0, 90],
          metal: true,
        });
    ring(x, 1.0, 0, 0.24, 0.035, 0.24, brass, {
      turn: [0, 0, 90],
      metal: true,
    });
    for (let i = 0; i < m; i++)
      box(
        x + (i - (m - 1) / 2) * 0.115,
        0.967,
        0,
        0.095,
        0.08,
        0.18,
        blue ? sea : amber,
      );
  }
  function velocity(x: number, v: number, color: string) {
    if (v === 0) return;
    const dx = clamp(v * 0.16, -0.95, 0.95);
    rod(x, 1.16, x + dx, 1.16, 0, 0.039, color, 0.25);
    cone(x + dx, 1.16, 0, 0.13, 0.14, 0.13, color, {
      turn: [0, 0, -90 * Math.sign(v)],
      glow: 0.22,
    });
  }
  if (joined) {
    const c = convoy(l, s);
    const centre = clamp((c.point - 6) * 0.15 + c.w * 0.28, -1.04, 1.04);
    wagon(tested ? centre - 0.4 : -1.26, c.M);
    wagon(tested ? centre + 0.4 : 1.26, c.N, true);
    if (!tested) {
      velocity(-1.26, c.a, amber);
      velocity(1.26, -c.b, sea);
    } else velocity(centre, c.w, ice);
    if (tested) {
      box(centre, 0.58, 0, 0.17, 0.1, 0.34, brass, metal);
      box(centre, 0.2, 0.79, 1.45, 0.026, 0.48, '#fbe9b8');
      for (let i = 0; i < 12; i++)
        box(
          centre - 0.65 + i * 0.116,
          0.226,
          0.79 + 0.13 * Math.sin(i * 0.65),
          c.w > 0 ? 0.14 : 0.065,
          0.016,
          c.w > 0 ? 0.075 : 0.05,
          c.w > 0 ? '#188ac0' : '#7b452b',
          { turn: [-32 * Math.cos(i * 0.65), 0] },
        );
    }
  } else {
    const v =
      l.mode === 'load'
        ? Number(s.v)
        : pulseAt(
            Number(g.m),
            Number(g.u),
            Number(s.F),
            Number(s.t),
            Number(s.t) + 1,
          ).v;
    const x0 = tested ? clamp(v * 0.21, -1.49, 1.49) : 0;
    wagon(x0, Number(s.m ?? g.m));
    velocity(x0, tested || l.mode === 'load' ? v : Number(g.u), amber);
    if (l.mode !== 'load') {
      for (const k of l.mode === 'twins' ? ['', '2'] : ['']) {
        const F = Number(s['F' + k]);
        const t = Number(s['t' + k]);
        const x = k ? 0.12 : -1.6;
        rod(x, 0.72, x + 1.35, 0.72, -0.63, 0.02, ice);
        box(x + t * 0.3, 0.72, -0.63, 0.028, 0.13, 0.03, k ? amber : sea);
        if (F)
          box(
            x + t * 0.15,
            0.72 + F * 0.04,
            -0.63,
            t * 0.3,
            Math.abs(F) * 0.08,
            0.04,
            k ? amber : sea,
            { clear: 0.26, glow: 0.16 },
          );
      }
    }
  }
  // Set dressing: warehouse skyline behind the yard, lit windows.
  box(0, 0.06, -1.32, 4.9, 0.14, 0.5, '#0d2438');
  [0.62, 0.9, 0.55, 1.05, 0.7, 0.95, 0.58, 0.8].forEach((h, i) => {
    const bx = -2.1 + i * 0.6;
    box(bx, 0.13 + h / 2, -1.32, 0.52, h, 0.42, i % 2 ? '#1c425a' : '#265979');
    cone(bx, 0.13 + h + 0.09, -1.32, 0.68, 0.2, 0.56, '#0d2438', {
      sides: 4,
      turn: [45, 0],
    });
    for (let w = 0; w < 3; w++)
      box(
        bx + (w % 2 ? 0.13 : -0.13),
        0.32 + w * 0.22,
        -1.1,
        0.1,
        0.12,
        0.02,
        (i + w) % 3 ? '#ffcf7a' : '#274b5e',
        { glow: (i + w) % 3 ? 0.55 : 0 },
      );
  });
  // Catenary masts with sagging wires and hanging yard lamps.
  for (const mx of [-1.7, 0, 1.7]) {
    disc(mx, 0.85, -0.78, 0.055, 1.45, 0.055, ink, { metal: true });
    box(mx, 1.52, -0.6, 0.05, 0.05, 0.42, ink, { metal: true });
    disc(mx, 1.42, -0.42, 0.11, 0.11, 0.11, '#ffe9a8', { glow: 0.7 });
    cone(mx, 1.52, -0.42, 0.2, 0.1, 0.2, ink, { metal: true });
  }
  rod(-1.7, 1.56, 0, 1.44, -0.78, 0.016, ink);
  rod(0, 1.44, 1.7, 1.56, -0.78, 0.016, ink);
  rod(-1.7, 1.38, 0, 1.28, -0.78, 0.012, ink);
  rod(0, 1.28, 1.7, 1.38, -0.78, 0.012, ink);
  // Rail shine, ballast stones and buffer stops with signal lights.
  for (const z of [-0.34, 0.34])
    box(0, 0.282, z, 4.72, 0.018, 0.03, '#dff4fa', { metal: true });
  for (let i = 0; i < 18; i++)
    disc(
      -2.2 + ((i * 53) % 440) / 100,
      0.19,
      i % 2 ? 0.62 : -0.62,
      0.07,
      0.045,
      0.07,
      '#3d5a6d',
      { sides: 6 },
    );
  for (const d of [-1, 1]) {
    box(2.32 * d, 0.42, 0, 0.09, 0.5, 0.09, ink, { metal: true });
    box(2.32 * d, 0.62, 0, 0.12, 0.1, 0.72, brass, { metal: true });
    disc(2.32 * d, 0.78, 0, 0.1, 0.1, 0.1, '#ff7a59', { glow: 0.65 });
    box(2.32 * d, 0.2, 0.45, 0.16, 0.1, 0.3, '#50343a');
    box(2.32 * d, 0.2, -0.45, 0.16, 0.1, 0.3, '#50343a');
  }
  // Brass trim along the front edge of the table.
  box(0, 0.1, 1.14, 4.84, 0.05, 0.05, brass, { metal: true });
  return {
    solids,
    lighting: 'stage' as const,
    sky: '#0d2a4a',
    horizon: '#f0a868',
    distance: 5.24,
    focus: [0, 0.33, 0] as const,
    sun: [-3.5, 2.6, -2] as const,
    lamps: [
      { at: [-1.8, 1.5, 0.65] as const, color: amber, power: 3 },
      { at: [1.8, 1.5, 0.65] as const, color: sea, power: 3 },
      { at: [0, 1.9, 0.4] as const, color: '#ffe9a8', power: 2.2 },
      { at: [0, 1.2, -1.6] as const, color: '#7fb6c9', power: 1.6 },
    ],
  };
}

/** The paper travels into the drum slots. Keep both drawings legible in the still. */
export function Opening() {
  const id = useId();
  return (
    <>
      <style>{`@media (prefers-reduced-motion: no-preference) {
      @keyframes yard-retract {0%,18% {transform:translateX(82px)} 75% {transform:translateX(-4px)} 100% {transform:translateX(0)}}
      @keyframes yard-unwind {0%,18% {transform:rotate(0deg)} 100% {transform:rotate(-320deg)}}
      .yard-map-end{animation:yard-retract 1.6s cubic-bezier(.5,0,.22,1) both}
      .yard-ratchet{animation:yard-unwind 1.5s cubic-bezier(.5,0,.22,1) both}
    }`}</style>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#235576" />
          <stop offset=".57" stopColor="#ffb26d" />
          <stop offset="1" stopColor="#fa7e50" />
        </linearGradient>
        <linearGradient id={id + 'drum'}>
          <stop stopColor="#122536" stopOpacity=".72" />
          <stop offset=".4" stopColor="#ffefbf" stopOpacity=".24" />
          <stop offset=".68" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#122536" stopOpacity=".62" />
        </linearGradient>
        <clipPath id={id + 'slot'}>
          <rect x="90" y="38" width="151" height="108" />
        </clipPath>
      </defs>
      <YardStyle />
      <rect width="480" height="180" fill={`url(#${id})`} />
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        {list(12).map((i) => (
          <circle
            key={i}
            cx={20 + ((i * 73) % 442)}
            cy={7 + ((i * 17) % 28)}
            r={i % 3 ? 1 : 1.5}
            fill="#e2faff"
            opacity=".5"
            className="cy-glow"
            style={{ animationDelay: i * 320 + 'ms' }}
          />
        ))}
        <circle cx="240" cy="50" r="70" fill="#ffbe69" opacity=".14" />
        <circle
          cx="240"
          cy="50"
          r="46"
          fill="#ffbe69"
          opacity=".23"
          className="cy-shimmer"
        />
      </g>
      <circle cx="240" cy="50" r="32" fill="#ffe8a4" />
      <YardCloud x={96} y={26} scale={0.85} />
      <YardCloud x={392} y={20} scale={0.7} />
      <YardBirds x={330} y={44} />
      <path
        d="M0 122L56 74L108 98L168 64L238 112L306 72L356 96L414 62L480 96V152H0Z"
        fill="#4a87a0"
        opacity=".55"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <path
        d="M0 114L40 59L91 82L144 47L222 108L287 62L301 75L345 37L420 94L460 53L480 75V148H0Z"
        fill="#376580"
      />
      <path
        d="M34 68l6-9 6 9M339 46l6-9 6 9M138 56l6-9 6 9"
        fill="none"
        stroke="#dff4fa"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity=".8"
      />
      <path
        d="M0 126L62 107L88 121L172 91L272 128L349 102L424 109L480 81V180H0Z"
        fill="#1d4155"
      />
      <rect
        y="104"
        width="480"
        height="50"
        fill="#ffe9c4"
        opacity=".12"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      {/* Warehouse silhouettes between the hills and the track. */}
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        {[118, 196, 274].map((wx, i) => (
          <g key={wx}>
            <rect
              x={wx}
              y={126 - i * 4}
              width="62"
              height={28 + i * 4}
              fill="#122e42"
              opacity=".9"
            />
            <path
              d={`M${wx - 4} ${126 - i * 4}L${wx + 31} ${112 - i * 4}L${wx + 66} ${126 - i * 4}Z`}
              fill="#0d2438"
            />
            {list(4).map((w) => (
              <rect
                key={w}
                x={wx + 9 + (w % 2) * 30}
                y={134 - i * 4 + Math.floor(w / 2) * 11}
                width="9"
                height="7"
                fill={(i + w) % 3 ? '#ffcf7a' : '#274b5e'}
                opacity=".9"
              />
            ))}
          </g>
        ))}
      </g>
      <path
        d="M0 14Q102 38 168 18Q240 35 312 18Q397 38 480 14"
        stroke={ink}
        fill="none"
        strokeWidth="2"
      />
      <rect y="153" width="480" height="27" fill="#0e293d" />
      {list(23).map((i) => (
        <path
          key={i}
          d={`M${i * 22} 161l-5 13`}
          stroke="#335065"
          strokeWidth="9"
        />
      ))}
      <path d="M0 158H480M0 175H480" stroke="#83bac1" strokeWidth="4" />
      {[false, true].map((east) => (
        <g
          key={String(east)}
          transform={east ? 'translate(480 0) scale(-1 1)' : undefined}
        >
          <path
            d="M166 136V14h-29l29 25"
            fill="none"
            stroke={ink}
            strokeWidth="5"
          />
          <path d="M141 14V25" stroke={ink} strokeWidth="3" />
          <circle
            cx="141"
            cy="27"
            r="6"
            fill={amber}
            stroke={ink}
            strokeWidth="2"
          />
          <g clipPath={`url(#${id}slot)`}>
            <g className="yard-map-end">
              <path
                d="M10 53H155L161 57V128L156 132H10Z"
                fill="#ffe9af"
                stroke="#b27032"
                strokeWidth="2"
              />
              {list(6).map((i) => (
                <path
                  key={i}
                  d={`M10 ${60 + i * 13}H156M${22 + 25 * i} 53V132`}
                  stroke="#c99f5f"
                  opacity=".55"
                />
              ))}
              {east ? (
                <>
                  <path
                    d="M18 75Q45 112 77 78T121 90T157 100"
                    fill="none"
                    stroke="#1581a4"
                    strokeWidth="16"
                  />
                  <path
                    d="M20 75Q45 112 77 78T121 90T157 100"
                    fill="none"
                    stroke="#a1f9ed"
                    strokeWidth="3"
                    strokeDasharray="6 3"
                  />
                </>
              ) : (
                <>
                  <path
                    d="M10 112L38 78L69 100L95 65L114 88L137 60L156 102Z"
                    fill="#be773c"
                  />
                  <path
                    d="M17 88Q74 122 97 91T145 116"
                    stroke="#503436"
                    strokeWidth="5"
                    strokeDasharray="5 4"
                    fill="none"
                  />
                </>
              )}
              <path d="M153 54V131" stroke="#cb8849" strokeWidth="4" />
              <circle
                cx="137"
                cy="94"
                r="8"
                fill="#993735"
                stroke="#fff7e1"
                strokeWidth="2"
              />
              <circle cx="137" cy="94" r="3" fill="#ffd474" />
            </g>
          </g>
          <rect
            x="28"
            y="27"
            width="74"
            height="114"
            rx="18"
            fill={east ? '#00869c' : '#d85217'}
            stroke={ink}
            strokeWidth="4"
          />
          <rect
            x="29"
            y="28"
            width="72"
            height="110"
            rx="18"
            fill={`url(#${id}drum)`}
          />
          <path d="M34 46H97M34 125H97" stroke="#ffbc47" strokeWidth="6" />
          <rect x="92" y="51" width="8" height="82" rx="4" fill={ink} />
          <g transform="translate(63 85)">
            <circle r="24" fill={ink} stroke="#fcb957" strokeWidth="3" />
            <g className="yard-ratchet">
              {list(6).map((i) => (
                <path
                  key={i}
                  d="M0-7V-18"
                  transform={`rotate(${60 * i})`}
                  stroke={east ? sea : amber}
                  strokeWidth="6"
                />
              ))}
            </g>
            <circle r="6" fill="#ffc267" />
          </g>
          <rect x="15" y="133" width="105" height="14" rx="5" fill={ink} />
          {[35, 94].map((x) => (
            <g key={x}>
              <circle cx={x} cy="146" r="11" fill="#0a1927" />
              <path
                d={`M${x - 7} 146H${x + 7}M${x} 139V153`}
                stroke="#3d5a6d"
                strokeWidth="2"
              />
              <circle cx={x} cy="146" r="5" fill="#e7964b" />
              <circle cx={x - 1.5} cy="144.5" r="1.6" fill="#fff3b0" />
            </g>
          ))}
        </g>
      ))}
      {/* Steam, rail shine and foreground framing. */}
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        {[150, 330].map((sx, i) => (
          <g key={sx} transform={`translate(${sx} 152)`}>
            <g
              className="cy-steam"
              style={{ animationDelay: i * 1600 + 'ms' }}
              fill="#e2faff"
            >
              <ellipse rx="18" ry="6.5" opacity=".3" />
              <ellipse cx="11" cy="-5" rx="12" ry="5.5" opacity=".24" />
              <ellipse cx="-11" cy="-4" rx="10" ry="5" opacity=".22" />
            </g>
          </g>
        ))}
        <rect
          x="-90"
          y="156.6"
          width="80"
          height="2.4"
          fill="#ffffff"
          opacity=".4"
          className="cy-sweep"
        />
        <path d="M0 180V118l16 10v52Z" fill="#081c2c" opacity=".9" />
        <path d="M480 180V118l-16 10v52Z" fill="#081c2c" opacity=".9" />
        <circle cx="8" cy="112" r="4" fill="#ff7a59" className="cy-blink" />
        <circle
          cx="472"
          cy="112"
          r="4"
          fill={sea}
          className="cy-blink"
          style={{ animationDelay: '1100ms' }}
        />
      </g>
    </>
  );
}
