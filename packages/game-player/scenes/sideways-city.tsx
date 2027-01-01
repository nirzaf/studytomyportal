import { minus } from '@studytomy/game-engine/words';
import { useTomyVoice } from '../voice';
import { useId, type PointerEvent } from 'react';
import {
  add,
  address,
  cables,
  cardAt,
  route,
  routeStamp,
  stops,
  type Point,
} from '@studytomy/game-engine/sideways-city';
import type { Model3D, Solid } from '../three-d/model';
import { Label, list, type ModelProps, type SceneProps } from '../scene-kit';

const sea = '#075466',
  wine = '#9b3028',
  brass = '#ecad45',
  cream = '#ffedba';
const branch = '#135c50';
const span = (...points: Point[]) =>
  Math.max(8, ...points.flatMap((p) => p.map(Math.abs)));
const scaled = (p: Point, k: number): Point => [k * p[0], k * p[1]];

/** Ambient and celebration motion; still under reduced motion. */
function CityStyle() {
  return (
    <style>{`@media (prefers-reduced-motion: reduce) {.sc-petal, .sc-burst, .sc-ring {display: none}}
      @media (prefers-reduced-motion: no-preference) {
      @keyframes sc-drift { from { transform: translateX(-7px); } to { transform: translateX(11px); } }
      @keyframes sc-float { 0% { transform: translate(0, 0); opacity: 0; } 25% { opacity: .9; } 100% { transform: translate(var(--dx, 9px), -30px); opacity: 0; } }
      @keyframes sc-sway { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
      @keyframes sc-pulse { 0%, 100% { opacity: .3; } 50% { opacity: .85; } }
      @keyframes sc-shimmer { from { opacity: .1; } to { opacity: .38; } }
      @keyframes sc-fall { 0% { transform: translateY(-16px) rotate(0deg); opacity: 0; } 14% { opacity: 1; } 100% { transform: translateY(116px) rotate(260deg); opacity: 0; } }
      @keyframes sc-burst { from { transform: scale(.5) rotate(0deg); opacity: .95; } to { transform: scale(1.3) rotate(22deg); opacity: 0; } }
      @keyframes sc-ring { from { transform: scale(.35); opacity: .95; } to { transform: scale(2.8); opacity: 0; } }
      .sc-cloud { animation: sc-drift 10s ease-in-out infinite alternate; }
      .sc-bird { animation: sc-drift 7s ease-in-out infinite alternate; }
      .sc-mote { animation: sc-float 5.5s linear infinite; }
      .sc-lantern { transform-origin: 0 0; animation: sc-sway 3.4s ease-in-out infinite alternate; }
      .sc-glow { animation: sc-pulse 2.6s ease-in-out infinite; }
      .sc-shimmer { animation: sc-shimmer 3.6s ease-in-out infinite alternate; }
      .sc-petal { animation: sc-fall 2.9s ease-in both; }
      .sc-burst { animation: sc-burst 1.7s ease-out both; }
      .sc-ring { animation: sc-ring 1.9s ease-out both; }
    }`}</style>
  );
}

/** Soft drifting cloud bank, positioned by the caller. */
function Cloud({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + scale + ')'}
      aria-hidden="true"
      style={{ pointerEvents: 'none' }}
    >
      <g className="sc-cloud" fill="#ffe9c4">
        <ellipse rx="34" ry="9" opacity=".32" />
        <ellipse cx="-18" cy="3" rx="22" ry="7" opacity=".26" />
        <ellipse cx="19" cy="2" rx="24" ry="8" opacity=".28" />
        <ellipse cx="2" cy="-5" rx="18" ry="7" opacity=".3" />
      </g>
    </g>
  );
}

/** Distant birds crossing the sunset. */
function Birds({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ')'}
      aria-hidden="true"
      style={{ pointerEvents: 'none' }}
    >
      <g
        className="sc-bird"
        fill="none"
        stroke="#173f4a"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity=".75"
      >
        <path d="M0 0q4-4 8 0q4-4 8 0" />
        <path d="M22 7q3-3 6 0q3-3 6 0" />
        <path d="M-16 9q3-3 6 0q3-3 6 0" />
      </g>
    </g>
  );
}

function plan({ level, setup, outcome, inspection }: SceneProps) {
  const path = route(level, setup),
    { survey, sliding, origin, drift, corner, end, cornerU, cornerV } = path;
  const tested = outcome !== 'none',
    plaza = level.mode === 'plaza';
  const steps = survey
    ? [origin, end]
    : [
        origin,
        ...(sliding && level.goal.t === 2 ? [add(origin, drift)] : []),
        plaza ? cornerU : corner,
        end,
      ];
  const frame = Math.min(
    inspection?.frame ?? steps.length - 1,
    steps.length - 1,
  );
  const extent =
    !tested || inspection?.reset
      ? 8
      : span(...steps.slice(1), ...(plaza ? [cornerV] : []));
  return { ...path, steps, plaza, frame, tested, extent };
}

/** A cast bell with an engraved, direction-dependent relief. */
function Belfry({
  gold,
  sail,
  open,
}: {
  gold: string;
  sail: boolean;
  open: boolean;
}) {
  return (
    <g transform="translate(365 76)">
      {/* Warm halo and ground shadow keep the bell the focal point. */}
      <circle
        cy="8"
        r="58"
        fill="#ffdf8e"
        opacity={open ? '.22' : '.12'}
        className={open ? 'sc-glow' : undefined}
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <ellipse cx="4" cy="66" rx="72" ry="9" fill="#3c1d24" opacity=".38" />
      <path
        d="M-86 82V-41H86V82M-92-42H92M-84-4L-51-42M84-4L51-42"
        stroke="#4a2631"
        strokeWidth="11"
        fill="none"
      />
      <path
        d="M-94-47H94M-87-37V84M81-37V84"
        stroke="#d88149"
        strokeWidth="3"
        fill="none"
      />
      <rect x="-72" y="60" width="144" height="9" rx="3" fill="#4a2631" />
      <path d="M-72 60H72" stroke={brass} strokeWidth="2.5" />
      {list(9).map((i) => (
        <circle key={i} cx={-64 + i * 16} cy="64.5" r="1.8" fill={brass} />
      ))}
      {[-80, 80].map((x) => (
        <g key={x} transform={'translate(' + x + ' -42)'}>
          <circle r="4" fill={brass} />
          <path d="M-12-8H12L0-24Z" fill={wine} />
          <path d="M0-22V-34" stroke={cream} strokeWidth="2" />
          <g transform="translate(0 -34)">
            <g
              className="sc-lantern"
              style={{ animationDelay: x < 0 ? '0ms' : '700ms' }}
            >
              <path
                d="M0 0L13 3.5L0 7Z"
                fill={x < 0 ? sea : '#ec704c'}
                stroke={cream}
                strokeWidth=".8"
              />
            </g>
          </g>
        </g>
      ))}
      {/* Swaying parade lanterns hung from the beam. */}
      {[-64, 64].map((x) => (
        <g
          key={x}
          transform={'translate(' + x + ' -40)'}
          aria-hidden="true"
          style={{ pointerEvents: 'none' }}
        >
          <g
            className="sc-lantern"
            style={{ animationDelay: x < 0 ? '400ms' : '1200ms' }}
          >
            <path d="M0 0V16" stroke="#3c1d24" strokeWidth="2" />
            <circle
              cy="28"
              r="17"
              fill="#ffcf7a"
              opacity=".28"
              className="sc-glow"
            />
            <path d="M-8 16H8L5 11H-5Z" fill={wine} />
            <rect
              x="-7.5"
              y="16"
              width="15"
              height="21"
              rx="5"
              fill="#ffb84d"
              stroke="#7a411d"
              strokeWidth="1.6"
            />
            <path
              d="M-7.5 23H7.5M-7.5 30H7.5M0 16V37"
              stroke="#b96a24"
              strokeWidth="1.3"
            />
            <circle cy="26.5" r="3.2" fill="#fff3b0" />
            <path
              d="M0 37v5"
              stroke={wine}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        </g>
      ))}
      <g className={open ? 'city-peal' : undefined}>
        <path
          d="M-10-22V-44H10V-22"
          stroke={brass}
          strokeWidth="6"
          fill="none"
        />
        <circle cy="56" r="10" fill="#6f2c1f" stroke={brass} strokeWidth="3" />
        <path
          d="M-49 47C-24 22-47-24 0-30C47-24 24 22 49 47Q0 58-49 47"
          fill={gold}
          stroke="#74351d"
          strokeWidth="2.5"
        />
        <path
          d="M-26-14Q0-9 26-14M-34 33Q0 39 34 33M-40 41Q0 47 40 41"
          stroke="#7a411d"
          strokeWidth="3"
          fill="none"
        />
        <path
          d="M-16-9Q-24-3-24 28"
          stroke="#fff4a8"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
        {/* Sunset rim light on the sunward edge, cast rivets on the bands. */}
        <path
          d="M26-16Q40 2 44 38"
          stroke="#fff0b3"
          strokeWidth="3.4"
          strokeLinecap="round"
          fill="none"
          opacity=".85"
        />
        {list(9).map((i) => (
          <circle
            key={i}
            cx={-32 + i * 8}
            cy={37 + Math.abs(i - 4) * -0.7}
            r="1.5"
            fill="#74351d"
            opacity=".8"
          />
        ))}
        <path
          d="M-49 47Q0 58 49 47"
          stroke="#ffe9a8"
          strokeWidth="2"
          fill="none"
          opacity=".7"
        />
        {open ? (
          sail ? (
            <path
              d="M-18 22 2-8V22ZM6-4 21 20 6 22ZM-20 25H21L12 31H-13Z"
              fill={sea}
              stroke={cream}
            />
          ) : (
            <path
              d="M-12 29 9-8M-7 22Q-19 11-11 3Q-4 8-7 22M-5 19Q6 4 19 11Q11 23-5 19M2 6Q-10 0 0-8Q7-3 2 6"
              stroke="#523a19"
              strokeWidth="2"
              fill={branch}
            />
          )
        ) : (
          <path
            d="M-14 10 0-5 14 10 0 25ZM-6 10 0 17 6 10 0 3Z"
            fill="#a95a2c"
            fillRule="evenodd"
          />
        )}
      </g>
      {open &&
        list(12).map((i) => (
          <path
            key={i}
            className="city-dust"
            style={{ animationDelay: (i % 4) * 85 + 'ms' }}
            transform={
              'translate(' +
              (i % 2 ? 1 : -1) * (48 + (i % 3) * 8) +
              ' ' +
              (i * 8 - 38) +
              ')'
            }
            d="m0-4 2 4-2 4-2-4Z"
            fill={cream}
          />
        ))}
    </g>
  );
}

export function Scene(props: SceneProps) {
  const {
    level,
    setup: s,
    misconception,
    supported,
    comparison,
    onSet,
    outcome,
    readOnly,
    runs,
  } = props;
  const {
    origin,
    end,
    goal,
    corner,
    cornerU,
    cornerV,
    drift,
    steps,
    middle,
    sliding,
    survey,
    tested,
    plaza,
    extent,
    frame,
  } = plan(props);
  const id = useId(),
    unit = 95 / extent,
    pos = ([x, y]: Point) => [126 + x * unit, 130 - y * unit] as const;
  const xy = (p: Point) => pos(p).join(','),
    moved = scaled(drift, +(level.goal.t ?? 1));
  const solved = outcome === 'solved',
    editable = !readOnly && !solved,
    junction = level.mode === 'junction';
  const double = solved && (plaza || !!comparison),
    sail = s.order === 'V';
  const landmark =
    level.stage === 8
      ? sail
        ? 'Fruit stalls'
        : 'Pottery lane'
      : sail
        ? 'Woven sail'
        : 'Cinnamon branch';
  const pin = (e: PointerEvent<SVGRectElement>) => {
    const matrix = e.currentTarget.getScreenCTM();
    if (!matrix || !editable) return;
    const cursor = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    const tile: Point = [
      Math.round((cursor.x - 126) / unit),
      Math.round((130 - cursor.y) / unit),
    ];
    if (survey) {
      const delta = add(tile, origin, -1);
      onSet('x', Math.min(6, Math.max(-6, delta[0])));
      onSet('y', Math.min(6, Math.max(-6, delta[1])));
    } else if (junction) {
      const key = stops.find(
        (k) => address(cardAt(level.goal, k)) === address(tile),
      );
      if (key) onSet('card', key);
    }
  };
  const stroke = (a: Point, b: Point, c: string, dash?: string) => (
    <>
      <path
        d={'M' + xy(a) + 'L' + xy(b)}
        fill="none"
        stroke={c}
        strokeWidth="7.5"
        strokeLinecap="round"
        opacity=".16"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <path
        d={'M' + xy(a) + 'L' + xy(b)}
        fill="none"
        stroke={c}
        strokeWidth="3.3"
        strokeLinecap="round"
        strokeDasharray={dash}
      />
    </>
  );
  // A correction can retrace the drift exactly, and a stop card may be at
  // the very midpoint of a leg. Reserve the pins before placing the badges.
  const occupied: Point[] = [
    ...steps.map(pos),
    pos(goal),
    [116, 139],
    ...(junction ? stops.map((k) => pos(cardAt(level.goal, k))) : []),
    ...(plaza ? [pos(cornerV)] : []),
  ];
  const badges =
    tested && !survey
      ? steps.slice(1).map((b, i) => {
          const a = steps[i];
          const [x, y] = pos(add(a, add(b, a, -1), 0.5));
          const [dx, dy] = add(b, a, -1);
          const angle = Math.atan2(dx, dy);
          for (const r of [13, 20, 27, 34]) {
            for (const turn of [0, 4, 1, -1, 3, -3, 2, -2]) {
              const direction = angle + (turn * Math.PI) / 4;
              const px = x + r * Math.cos(direction),
                py = y + r * Math.sin(direction);
              if (px < 35 || px > 219 || py < 37 || py > 222) continue;
              if (
                occupied.some(([cx, cy]) => Math.hypot(cx - px, cy - py) < 16)
              )
                continue;
              occupied.push([px, py]);
              return { x, y, px, py };
            }
          }
          // Original-grid mode deliberately crops points outside the eight tiles.
          return null;
        })
      : [];
  const g = pos(goal),
    z = pos(origin);
  const gap =
    survey && tested ? Math.sqrt(+s.cable) - Math.hypot(+s.x, +s.y) : 0;
  const showGoal = !plaza && (!middle || tested);
  const motif = solved && level.stage >= 7 && junction;
  return (
    <g>
      <CityStyle />
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor="#0a3d52" />
          <stop offset=".34" stopColor={sea} />
          <stop offset=".62" stopColor="#e8a95e" />
          <stop offset=".82" stopColor="#d96f43" />
          <stop offset="1" stopColor="#833932" />
        </linearGradient>
        <radialGradient id={id + 'sun'}>
          <stop stopColor="#fff6cf" />
          <stop offset=".55" stopColor="#ffdb8c" />
          <stop offset="1" stopColor="#ff9e57" />
        </radialGradient>
        <linearGradient id={id + 'haze'} x2="0" y2="1">
          <stop stopColor="#ffe9c4" stopOpacity="0" />
          <stop offset="1" stopColor="#ffe9c4" stopOpacity=".42" />
        </linearGradient>
        <linearGradient id={id + 'panel'} x2="0" y2="1">
          <stop stopColor="#1d5563" />
          <stop offset=".5" stopColor="#153e47" />
          <stop offset="1" stopColor="#0d2c36" />
        </linearGradient>
        <radialGradient id={id + 'vignette'} cx=".5" cy=".42" r=".78">
          <stop offset=".62" stopColor="#2a0f1c" stopOpacity="0" />
          <stop offset="1" stopColor="#2a0f1c" stopOpacity=".3" />
        </radialGradient>
        <radialGradient id={id + 'mapshade'} cx=".5" cy=".46" r=".72">
          <stop offset=".68" stopColor="#5c3418" stopOpacity="0" />
          <stop offset="1" stopColor="#5c3418" stopOpacity=".2" />
        </radialGradient>
        <linearGradient id={id + 'gold'}>
          <stop stopColor="#ad5e24" />
          <stop offset=".35" stopColor="#ffe29a" />
          <stop offset=".65" stopColor="#eb9b39" />
          <stop offset="1" stopColor="#82381a" />
        </linearGradient>
        <pattern
          id={id + 'p'}
          patternUnits="userSpaceOnUse"
          x={126 - unit / 2}
          y={130 - unit / 2}
          width={unit * 2}
          height={unit * 2}
        >
          <rect width={unit * 2} height={unit * 2} fill="#f8dfa2" />
          <path
            d={
              'M0 0h' +
              unit +
              'v' +
              unit +
              'H0ZM' +
              unit +
              ' ' +
              unit +
              'h' +
              unit +
              'v' +
              unit +
              'H' +
              unit +
              'Z'
            }
            fill="#eac482"
          />
          <path
            d={
              'M0 0H' +
              unit * 2 +
              'V' +
              unit * 2 +
              'H0ZM0 ' +
              unit +
              'h' +
              unit * 2 +
              'M' +
              unit +
              ' 0v' +
              unit * 2
            }
            fill="none"
            stroke="#fff0ca"
            strokeWidth="1"
          />
          {/* Diamond inlay at each tile centre, kept faint under the route. */}
          <path
            d={
              'M' +
              unit / 2 +
              ' ' +
              (unit / 2 - 2.4) +
              'l2.4 2.4-2.4 2.4-2.4-2.4Z' +
              'M' +
              unit * 1.5 +
              ' ' +
              (unit * 1.5 - 2.4) +
              'l2.4 2.4-2.4 2.4-2.4-2.4Z'
            }
            fill="#b96a24"
            opacity=".22"
          />
          <circle
            cx={unit * 1.5}
            cy={unit / 2}
            r="1.1"
            fill="#fff6d8"
            opacity=".5"
          />
          <circle
            cx={unit / 2}
            cy={unit * 1.5}
            r="1.1"
            fill="#fff6d8"
            opacity=".5"
          />
        </pattern>
        <clipPath id={id + 'map'}>
          <rect x="8" y="12" width="236" height="236" rx="6" />
        </clipPath>
      </defs>
      <g className="city-skyline" data-solved={solved || undefined}>
        <rect width="480" height="260" fill={'url(#' + id + 'sky)'} />
        {/* First stars, sun halo and shimmering rays. */}
        <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
          {list(14).map((i) => (
            <circle
              key={i}
              cx={252 + ((i * 53) % 218)}
              cy={8 + ((i * 29) % 44)}
              r={i % 3 ? 1.1 : 1.7}
              fill="#fff6d8"
              opacity=".55"
              className="sc-glow"
              style={{ animationDelay: i * 320 + 'ms' }}
            />
          ))}
          <circle cx="403" cy="74" r="84" fill="#ffcf7a" opacity=".16" />
          <circle
            cx="403"
            cy="74"
            r="66"
            fill="#ffdb8c"
            opacity=".22"
            className="sc-shimmer"
          />
          <g fill="#ffe9a8" className="sc-shimmer">
            <path d="M403 74L300 8L322 2Z" opacity=".5" />
            <path d="M403 74L486 22L490 44Z" opacity=".5" />
            <path d="M403 74L268 92L272 108Z" opacity=".35" />
          </g>
        </g>
        <circle cx="403" cy="74" r="54" fill={'url(#' + id + 'sun)'} />
        <Cloud x={292} y={34} scale={0.85} />
        <Cloud x={452} y={22} scale={0.65} />
        <Birds x={272} y={58} />
        {/* Far skyline silhouette behind the hill, hazed by distance. */}
        <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
          <path
            d="M238 118V86h14V70l7-12 7 12v16h16V78h12v-9l6-10 6 10v9h18v34h14V82h16v-14l7-11 7 11v14h15v36h16V76h13v-8l6-10 6 10v8h17v42Z"
            fill="#2a6b74"
            opacity=".55"
          />
          {list(16).map((i) => (
            <rect
              key={i}
              x={248 + ((i * 37) % 208)}
              y={88 + ((i * 17) % 24)}
              width="3"
              height="4.4"
              fill="#ffe9a8"
              opacity=".65"
            />
          ))}
        </g>
        <path d="M212 107Q263 62 326 111T486 69V260H212Z" fill="#426c68" />
        <path
          d="M212 122Q280 84 348 122T486 92"
          fill="none"
          stroke="#5d8a7d"
          strokeWidth="3"
          opacity=".55"
        />
        {list(11).map((i) => (
          <g
            key={i}
            transform={
              'translate(' +
              (232 + i * 24) +
              ' ' +
              (113 + ((i * i * 13) % 31)) +
              ')'
            }
          >
            <path
              d="M0 0H26V75H0Z"
              fill={['#d28d51', '#ecb669', '#a34c3b'][i % 3]}
            />
            <path d="M19 0H26V75H19Z" fill="#5c2e26" opacity=".28" />
            <path d="M0 0H4V75H0Z" fill="#fff0ca" opacity=".3" />
            <path d="M-4 2Q7-3 13-18Q17-3 30 2Z" fill="#6b3130" />
            <path d="M-4 2H30" stroke={brass} strokeWidth="2" />
            <circle cx="13" cy="-19" r="2" fill={brass} />
            <path d="M6 27V14a6 6 0 0 1 12 0V27Z" fill="#273f44" />
            <path d="M8 25V15a4 4 0 0 1 8 0V25Z" fill="#ffcf7a" opacity=".85" />
            {/* Lit windows and a striped market awning. */}
            {list(4).map((w) => (
              <rect
                key={w}
                x={4 + (w % 2) * 13}
                y={36 + Math.floor(w / 2) * 13}
                width="6"
                height="8"
                rx="2.4"
                fill={(i + w) % 3 ? '#ffe9a8' : '#33474d'}
                opacity=".92"
              />
            ))}
            <path
              d="M-2 66h30l-3 7H1Z"
              fill={i % 2 ? sea : wine}
              opacity=".92"
            />
            <path
              d="M5 66l-1 7M13 66v7M21 66l1 7"
              stroke={cream}
              strokeWidth="2"
              opacity=".8"
            />
          </g>
        ))}
        {/* Atmospheric haze settling over the rooftops. */}
        <rect
          x="244"
          y="92"
          width="236"
          height="66"
          fill={'url(#' + id + 'haze)'}
          aria-hidden="true"
          style={{ pointerEvents: 'none' }}
        />
        {/* Foreground tower silhouettes framing the parade square. */}
        <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
          <path d="M244 158V44l8-14 8 14v114Z" fill="#17333d" opacity=".92" />
          <path d="M464 158V52l8-13 8 13v106Z" fill="#17333d" opacity=".92" />
          <rect x="249" y="66" width="6" height="9" rx="2.6" fill="#ffcf7a" />
          <rect x="469" y="76" width="6" height="9" rx="2.6" fill="#ffcf7a" />
          <rect
            x="249"
            y="98"
            width="6"
            height="9"
            rx="2.6"
            fill="#ffe9a8"
            opacity=".8"
          />
          <rect
            x="469"
            y="108"
            width="6"
            height="9"
            rx="2.6"
            fill="#ffe9a8"
            opacity=".8"
          />
        </g>
        {/* Festival bunting strung across the square. */}
        <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
          <path
            d="M250 10Q365 52 478 8"
            fill="none"
            stroke="#3c1d24"
            strokeWidth="1.8"
            opacity=".8"
          />
          {list(11).map((i) => {
            const t = i / 10,
              x = 256 + t * 216,
              y = 12 + Math.sin(t * Math.PI) * 27 - t * 2;
            return (
              <path
                key={i}
                d="M-6 0H6L0 13Z"
                transform={'translate(' + x + ' ' + y + ')'}
                fill={[cream, '#ec704c', sea, brass][i % 4]}
                stroke="#3c1d24"
                strokeWidth=".6"
                opacity=".95"
              />
            );
          })}
        </g>
        {/* Dust motes drifting in the evening light. */}
        <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
          {list(13).map((i) => (
            <g
              key={i}
              transform={
                'translate(' +
                (264 + ((i * 41) % 198)) +
                ' ' +
                (78 + ((i * 23) % 68)) +
                ')'
              }
            >
              <circle
                r={i % 3 ? 1.5 : 2.3}
                fill="#ffe9a8"
                opacity=".55"
                className="sc-mote"
                style={
                  {
                    animationDelay: i * 430 + 'ms',
                    '--dx': (i % 2 ? -11 : 12) + 'px',
                  } as React.CSSProperties
                }
              />
            </g>
          ))}
        </g>
        {solved && (
          <g
            transform="translate(365 80)"
            aria-hidden="true"
            style={{ pointerEvents: 'none' }}
          >
            <g
              className="sc-burst"
              stroke="#ffe9a8"
              strokeWidth="4"
              strokeLinecap="round"
              opacity=".65"
            >
              {list(12).map((i) => (
                <path
                  key={i}
                  d="M0-58V-92"
                  transform={'rotate(' + i * 30 + ')'}
                />
              ))}
            </g>
            <circle r="62" fill="#ffdf8e" opacity=".16" className="sc-glow" />
          </g>
        )}
        <Belfry gold={'url(#' + id + 'gold)'} open={motif} sail={sail} />
        {solved && (
          <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
            {list(26).map((i) => (
              <g
                key={i}
                transform={
                  'translate(' +
                  (258 + ((i * 37) % 210)) +
                  ' ' +
                  (4 + ((i * 19) % 34)) +
                  ')'
                }
              >
                <ellipse
                  rx={i % 3 ? 3.4 : 4.6}
                  ry="2.1"
                  fill={[cream, '#ec704c', sea, brass, wine][i % 5]}
                  opacity=".95"
                  className="sc-petal"
                  style={{ animationDelay: (i % 9) * 160 + 'ms' }}
                />
              </g>
            ))}
          </g>
        )}
        <rect
          x="244"
          width="236"
          height="158"
          fill={'url(#' + id + 'vignette)'}
          aria-hidden="true"
          style={{ pointerEvents: 'none' }}
        />
        <rect
          x="257"
          y="163"
          width="219"
          height="94"
          rx="10"
          fill="#2a0f1c"
          opacity=".35"
        />
        <rect
          x="253"
          y="158"
          width="219"
          height="94"
          rx="10"
          fill={'url(#' + id + 'panel)'}
          stroke={brass}
          strokeWidth="2"
        />
        <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
          <rect
            x="259"
            y="164"
            width="207"
            height="82"
            rx="7"
            fill="none"
            stroke={cream}
            strokeWidth="1"
            opacity=".22"
          />
          <path d="M253 168l74-10-46 94h-28Z" fill="#ffffff" opacity=".05" />
          {[
            [263, 168],
            [462, 168],
            [263, 242],
            [462, 242],
          ].map(([x, y]) => (
            <g key={x + ':' + y}>
              <circle cx={x} cy={y} r="3" fill={brass} stroke="#7a411d" />
              <path
                d={'M' + (x - 2) + ' ' + y + 'h4'}
                stroke="#7a411d"
                strokeWidth="1.2"
              />
            </g>
          ))}
          {solved && (
            <rect
              x="253"
              y="158"
              width="219"
              height="94"
              rx="10"
              fill="none"
              stroke="#ffe9a8"
              strokeWidth="3.4"
              opacity=".6"
              className="sc-glow"
            />
          )}
        </g>
        <Label x={362} y={181} fill={cream} size={16}>
          {motif
            ? landmark
            : solved
              ? routeStamp(level) + ' · stamped'
              : survey
                ? 'Cable rack'
                : sliding
                  ? 'Drive wheels'
                  : plaza
                    ? 'Fountain plaza'
                    : 'Street order'}
        </Label>
        {survey ? (
          <g>
            <ellipse
              cx="312"
              cy="240"
              rx="30"
              ry="5"
              fill="#081e26"
              opacity=".55"
            />
            {list(5).map((i) => (
              <ellipse
                key={i}
                cx={295 + i * 6}
                cy={215}
                rx="15"
                ry="23"
                fill="none"
                stroke={i % 2 ? brass : cream}
                strokeWidth="3"
              />
            ))}
            <path
              d="M282 198q10-6 20 0M282 232q10 6 20 0"
              stroke="#fff6d8"
              strokeWidth="2"
              fill="none"
              opacity=".65"
            />
            <circle
              cx="366"
              cy="225"
              r="5"
              fill="none"
              stroke={brass}
              strokeWidth="3"
            />
            <path
              d="M311 192Q336 191 342 215T366 225"
              stroke={brass}
              strokeWidth="3"
              fill="none"
            />
            <Label x={404} y={221} fill="white" size={22}>
              {cables[s.cable as keyof typeof cables]}
            </Label>
          </g>
        ) : (
          ['U', 'V'].map((letter, i) => {
            const leg = sail ? 1 - i : i,
              value = +(leg ? s.b : s.a);
            return (
              <g
                key={letter}
                transform={'translate(' + (308 + i * 109) + ' 216)'}
              >
                <ellipse
                  cy="27"
                  rx="24"
                  ry="4.5"
                  fill="#081e26"
                  opacity=".55"
                />
                <circle
                  r="25"
                  fill={leg ? '#914333' : '#17636a'}
                  stroke={cream}
                  strokeWidth="3"
                />
                <path
                  d="M-17-17A24 24 0 0 1 15-19"
                  fill="none"
                  stroke="#fff6d8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity=".55"
                />
                {list(6).map((spoke) => (
                  <path
                    key={spoke}
                    d="M0 0V-20"
                    transform={'rotate(' + (spoke * 60 + value * 22) + ')'}
                    stroke={cream}
                    strokeWidth="2.4"
                    opacity=".5"
                  />
                ))}
                <circle
                  r="19"
                  fill="none"
                  stroke={brass}
                  strokeWidth="5"
                  strokeDasharray="3 7"
                  transform={'rotate(' + value * 22 + ')'}
                />
                <circle
                  r="10.5"
                  fill="#0d2c36"
                  stroke={brass}
                  strokeWidth="1.6"
                />
                <Label x={0} y={6} size={15} fill="#fff">
                  {(leg ? 'V' : 'U') + value}
                </Label>
              </g>
            );
          })
        )}
      </g>
      <g className="city-plan">
        <rect
          x="12"
          y="17"
          width="236"
          height="236"
          rx="7"
          fill="#2a0f1c"
          opacity=".4"
          aria-hidden="true"
          style={{ pointerEvents: 'none' }}
        />
        <rect
          x="4"
          y="8"
          width="244"
          height="244"
          rx="9"
          fill="#7a3b22"
          aria-hidden="true"
          style={{ pointerEvents: 'none' }}
        />
        <rect
          x="4"
          y="8"
          width="244"
          height="244"
          rx="9"
          fill="none"
          stroke={brass}
          strokeWidth="1.6"
          aria-hidden="true"
          style={{ pointerEvents: 'none' }}
        />
        <g clipPath={'url(#' + id + 'map)'}>
          <rect
            key={String(runs) + String(tested)}
            x="-300"
            y="-300"
            width="850"
            height="850"
            fill={'url(#' + id + 'p)'}
            className={tested && (sliding || solved) ? 'city-slide' : undefined}
            style={
              {
                '--street-x':
                  (sliding ? -moved[0] : sail ? 2 : -2) * unit + 'px',
                '--street-y': moved[1] * unit + 'px',
              } as React.CSSProperties
            }
          />
          <rect
            x="8"
            y="12"
            width="236"
            height="236"
            fill={'url(#' + id + 'mapshade)'}
            aria-hidden="true"
            style={{ pointerEvents: 'none' }}
          />
          <path d="M8 130H244M126 12V248" stroke="#614722" strokeWidth="1.4" />
          {tested && (misconception === 'x' || misconception === 'y') && (
            <path
              d={misconception === 'x' ? 'M8 130H244' : 'M126 12V248'}
              stroke={wine}
              strokeWidth="2.8"
              strokeDasharray="6 2"
            />
          )}
          {/* The rulers stay outside the route, even if a stop lies on an axis. */}
          <path d="M8 12H26V232H244V248H8Z" fill="#fff2d2" />
          {list(9).map((i) => {
            const n = (i - 4) * Math.ceil(extent / 4);
            if (Math.abs(n) > extent) return null;
            const x = 126 + n * unit,
              y = 130 - n * unit;
            return (
              <g key={n}>
                <path
                  d={'M' + x + ' 228v6M25 ' + y + 'h5'}
                  stroke="#614722"
                  strokeWidth="1.5"
                />
                <Label x={x} y={243} size={9}>
                  {minus(n)}
                </Label>
                <Label x={18} y={y + 3} size={9}>
                  {minus(n)}
                </Label>
              </g>
            );
          })}
          <path d="M126 14l-4 9h8ZM241 130l-9-4v8Z" fill="#614722" />
          <Label x={138} y={24} size={11}>
            N
          </Label>
          <Label x={235} y={121} size={11}>
            E
          </Label>
          <Label x={116} y={143} size={10}>
            O
          </Label>
          {showGoal && (
            <>
              <circle
                cx={g[0]}
                cy={g[1]}
                r="15"
                fill={brass}
                opacity=".22"
                className="sc-glow"
                aria-hidden="true"
                style={{ pointerEvents: 'none' }}
              />
              {[10, 7].map((r) => (
                <circle
                  key={r}
                  cx={g[0]}
                  cy={g[1]}
                  r={r}
                  stroke={branch}
                  strokeWidth="2.5"
                  fill="none"
                />
              ))}
            </>
          )}
          {solved && (
            <g
              transform={'translate(' + xy(end) + ')'}
              aria-hidden="true"
              style={{ pointerEvents: 'none' }}
            >
              <circle
                r="11"
                fill="none"
                stroke={brass}
                strokeWidth="2.6"
                opacity=".8"
                className="sc-ring"
              />
              <circle r="17" fill={brass} opacity=".18" className="sc-glow" />
            </g>
          )}
          {middle && (
            <g transform={'translate(' + xy(middle) + ')'}>
              <path d="M0-8 8 0 0 8-8 0Z" fill={wine} />
              <Label x={0} y={4} size={10} fill="white">
                M
              </Label>
            </g>
          )}
          {survey && (level.stage === 2 || supported) && (
            <polyline
              points={[origin, [goal[0], origin[1]] as Point, goal]
                .map(xy)
                .join(' ')}
              fill="none"
              stroke={wine}
              strokeWidth="1.8"
              strokeDasharray="3 3"
            />
          )}
          {double && (
            <>
              <polygon
                points={[origin, cornerU, end, cornerV].map(xy).join(' ')}
                fill={branch}
                fillOpacity=".22"
                stroke={sea}
                strokeDasharray="4 3"
                strokeWidth="2"
              />
              {stroke(origin, end, wine)}
            </>
          )}
          {plaza &&
            (['u', 'v'] as const).map((k) => (
              <circle
                key={k}
                cx={pos([+s[k + 'x'], 0])[0]}
                cy={pos([0, +s[k + 'y']])[1]}
                r="6"
                fill={k === 'u' ? sea : wine}
                stroke="white"
                strokeWidth="2"
              />
            ))}
          {plaza && tested && !solved
            ? misconception === 'zero'
              ? null
              : stroke(
                  origin,
                  misconception === 'pinV' ? cornerV : cornerU,
                  sea,
                )
            : (tested || survey) &&
              steps.slice(1).map((b, i) => (
                <g key={i} opacity={i >= frame && tested ? 0.24 : 1}>
                  {stroke(
                    steps[i],
                    b,
                    i % 2 ? wine : sea,
                    tested
                      ? i && address(b) === address(steps[i - 1])
                        ? '5 3'
                        : undefined
                      : '4 4',
                  )}
                </g>
              ))}
          {badges.map(
            (p, i) =>
              p &&
              !(plaza && !solved) && (
                <g key={i} opacity={i >= frame ? 0.24 : 1}>
                  <line
                    x1={p.x}
                    y1={p.y}
                    x2={p.px}
                    y2={p.py}
                    stroke={i % 2 ? wine : sea}
                    strokeWidth="1.4"
                  />
                  <circle
                    cx={p.px}
                    cy={p.py}
                    r="6.5"
                    fill={i % 2 ? wine : sea}
                    stroke={cream}
                  />
                  <Label x={p.px} y={p.py + 3.4} size={10} fill="white">
                    {String(i + 1)}
                  </Label>
                </g>
              ),
          )}
          {survey && gap !== 0 && (
            <path
              d={
                'M' +
                xy(origin) +
                (gap > 0
                  ? 'q-12 31 5 14T' + xy(end)
                  : 'L' +
                    xy(
                      add(
                        origin,
                        scaled(
                          [+s.x, +s.y],
                          Math.sqrt(+s.cable) / Math.hypot(+s.x, +s.y),
                        ),
                      ),
                    ))
              }
              fill="none"
              stroke={wine}
              strokeWidth="2.6"
            />
          )}
          {junction &&
            stops.map((k) => (
              <g
                key={k}
                transform={'translate(' + xy(cardAt(level.goal, k)) + ')'}
              >
                <circle
                  r="6.5"
                  fill={
                    level.goal.closed === k ? wine : k === s.card ? sea : cream
                  }
                  stroke={sea}
                  strokeWidth={k === s.card ? 2 : 1}
                />
                <Label
                  x={0}
                  y={3.3}
                  size={9}
                  fill={level.goal.closed === k || k === s.card ? 'white' : sea}
                >
                  {k}
                </Label>
              </g>
            ))}
          <path
            d="M-6 0H6M0-6V6"
            transform={'translate(' + z.join(',') + ')'}
            stroke={wine}
            strokeWidth="4"
          />
          {tested || survey ? (
            <circle
              cx={pos(steps[frame])[0]}
              cy={pos(steps[frame])[1]}
              r="5.5"
              fill={tested ? brass : 'none'}
              stroke={sea}
              strokeWidth="2.5"
              strokeDasharray={tested ? undefined : '3 2'}
            />
          ) : null}
          {tested && !survey && !plaza && (
            <circle
              cx={pos(corner)[0]}
              cy={pos(corner)[1]}
              r="8"
              stroke={wine}
              strokeWidth="1.6"
              fill="none"
            />
          )}
        </g>
        <rect
          x="8"
          y="12"
          width="236"
          height="236"
          rx="6"
          fill="transparent"
          stroke="#663821"
          strokeWidth="3"
          style={
            editable && (survey || junction)
              ? { touchAction: 'none', cursor: 'crosshair' }
              : undefined
          }
          onPointerDown={(e) => {
            if (survey && editable)
              e.currentTarget.setPointerCapture(e.pointerId);
            pin(e);
          }}
          onPointerMove={(e) => {
            if (
              survey &&
              e.currentTarget.hasPointerCapture(e.pointerId) &&
              e.buttons
            )
              pin(e);
          }}
        />
        {/* Brass corner brackets on the survey map frame. */}
        <g
          fill="none"
          stroke={brass}
          strokeWidth="3.4"
          strokeLinecap="round"
          aria-hidden="true"
          style={{ pointerEvents: 'none' }}
        >
          <path d="M8 30V18q0-6 6-6h12" />
          <path d="M226 12h12q6 0 6 6v12" />
          <path d="M244 230v12q0 6-6 6h-12" />
          <path d="M26 248H14q-6 0-6-6v-12" />
        </g>
      </g>
    </g>
  );
}
export function Tools(props: SceneProps) {
  const { level, setup, comparison, onSet, onInspect, readOnly, outcome } =
    props;
  const {
    tested,
    steps,
    survey,
    sliding,
    middle,
    goal,
    frame,
    plaza,
    cornerV,
    cornerU,
    u,
    v,
    extent,
  } = plan(props);
  const editable = !readOnly && outcome !== 'solved';
  const { say, stop, speaking, loading } = useTomyVoice(false);
  const labels = steps.map((_, i) =>
    !i
      ? 'Start'
      : i === steps.length - 1
        ? 'Endpoint'
        : sliding
          ? 'Drift ' + i
          : 'First stop',
  );
  const path =
    steps.map((p, i) => labels[i] + ' ' + address(p)).join(' → ') +
    '. ' +
    (middle ? 'Target ' + address(goal) + '. ' : '') +
    (outcome === 'solved' ? routeStamp(level) + ' stamp.' : 'Check the route.');
  return (
    <>
      {survey && editable && (
        <p>
          Tap the map or drag the pin from the red cross. East is right. North
          is up.
        </p>
      )}
      {level.mode === 'junction' && editable && (
        <button
          type="button"
          onClick={() => onSet('order', setup.order === 'U' ? 'V' : 'U')}
        >
          Swap legs
        </button>
      )}
      {sliding && (
        <details>
          <summary>Inspect roller arrows</summary>
          <p>
            U adds {address(scaled(u, +setup.a))}. V adds{' '}
            {address(scaled(v, +setup.b))}. They act together after the drift.
          </p>
        </details>
      )}
      {tested && (
        <>
          <p aria-live={readOnly ? undefined : 'polite'}>{path}</p>
          {!readOnly && (
            <button
              type="button"
              onClick={() =>
                speaking || loading
                  ? stop()
                  : say([
                      path
                        .replaceAll(' → ', '. ')
                        .replaceAll(
                          /\((-?[\d.]+), (-?[\d.]+)\)/g,
                          'east $1, north $2',
                        ),
                    ])
              }
            >
              {speaking || loading ? 'Stop path' : 'Hear the path'}
            </button>
          )}
          {outcome === 'solved' && (comparison || plaza) && (
            <p>
              U first stops at {address(cornerU)}. V first stops at{' '}
              {address(cornerV)}. Both finish at{' '}
              {address(steps[steps.length - 1])}.
            </p>
          )}
          {onInspect && (
            <>
              <button
                type="button"
                disabled={!frame}
                onClick={() => onInspect('frame', frame - 1)}
              >
                Back
              </button>
              <span aria-live="polite">
                {labels[frame]} {address(steps[frame])}
              </span>
              <button
                type="button"
                disabled={frame === steps.length - 1}
                onClick={() => onInspect('frame', frame + 1)}
              >
                Step
              </button>
              {(extent > 8 || !!props.inspection?.reset) && (
                <button
                  type="button"
                  onClick={() => onInspect('reset', extent === 8 ? 0 : 1)}
                >
                  {extent === 8 ? 'Fit route' : 'Original grid'}
                </button>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const { origin, corner, goal, end, survey, middle } = route(level, setup);
  const tested = outcome !== 'none';
  const extent = tested ? span(corner, end) : 8,
    unit = 1.8 / extent;
  const solids: Solid[] = [
    {
      shape: 'box',
      at: [0, -0.14, 0],
      size: [4.05, 0.24, 4.05],
      color: '#8c3a24',
    },
  ];
  for (let i = -8; i <= 8; i++) {
    const k = i * 0.225;
    solids.push({
      shape: 'box',
      at: [k, -0.01, 0],
      size: [0.225, 0.04, 3.84],
      color: i % 2 ? '#e2ad66' : '#efc57d',
    });
  }
  for (let i = -extent; i <= extent; i++)
    for (const across of [true, false]) {
      const k = unit * i;
      solids.push({
        shape: 'box',
        at: across ? [k, 0.011, 0] : [0, 0.012, k],
        size: across ? [0.022, 0.003, 3.82] : [3.82, 0.003, 0.022],
        color: i ? '#ffda96' : sea,
      });
    }
  function line([x, y]: Point, [a, b]: Point, color: string) {
    const length = Math.hypot(a - x, b - y);
    if (length)
      solids.push({
        shape: 'box',
        at: [((a + x) * unit) / 2, 0.05, (-(y + b) * unit) / 2],
        size: [length * unit, 0.036, 0.054],
        turn: [(Math.atan2(b - y, a - x) * 180) / Math.PI, 0],
        color,
      });
  }
  if (tested && !survey) {
    line(origin, corner, sea);
    line(corner, end, wine);
  }
  if (survey) line(origin, end, sea);
  if (level.mode !== 'plaza' && (!middle || tested))
    for (const width of [0.27, 0.4])
      solids.push({
        shape: 'torus',
        at: [goal[0] * unit, 0.06, -goal[1] * unit],
        size: [width, 0.034, width],
        color: branch,
      });
  const [x, y] = scaled(tested ? end : origin, unit);
  for (const [h, width, height, taper] of [
    [0.23, 0.5, 0.08, 1],
    [0.4, 0.42, 0.32, 0.72],
    [0.58, 0.31, 0.07, 0.5],
    [0.65, 0.1, 0.1, 1],
  ]) {
    solids.push({
      shape: 'cylinder',
      at: [x, h, -y],
      size: [width, height, width],
      taper,
      color: brass,
      metal: true,
    });
  }
  solids.push(
    {
      shape: 'sphere',
      at: [x, 0.15, -y],
      size: [0.14, 0.14, 0.14],
      color: wine,
    },
    {
      shape: 'torus',
      at: [x, 0.38, -y],
      size: [0.397, 0.036, 0.397],
      color: setup.order === 'V' ? sea : wine,
    },
  );
  for (const i of [-1, 1]) {
    for (const k of [-1, 1])
      solids.push({
        shape: 'cylinder',
        at: [i * 1.62 + k * 0.21, 0.27, -1.91],
        size: [0.07, 0.55, 0.07],
        color: wine,
      });
    solids.push({
      shape: 'cone',
      sides: 4,
      at: [i * 1.62, 0.65, -1.91],
      size: [0.98, 0.35, 0.98],
      turn: [45, 0],
      color: i === 1 ? wine : sea,
    });
  }
  // Tabletop set dressing: brass table trim and corner finials.
  for (const [at, size] of [
    [
      [0, -0.03, 2.04],
      [4.14, 0.07, 0.09],
    ],
    [
      [0, -0.03, -2.04],
      [4.14, 0.07, 0.09],
    ],
    [
      [2.04, -0.03, 0],
      [0.09, 0.07, 4.14],
    ],
    [
      [-2.04, -0.03, 0],
      [0.09, 0.07, 4.14],
    ],
  ] as const)
    solids.push({
      shape: 'box',
      at,
      size,
      color: brass,
      metal: true,
      castShadow: false,
    });
  for (const i of [-1, 1])
    for (const k of [-1, 1]) {
      solids.push({
        shape: 'cylinder',
        at: [i * 1.92, 0.14, k * 1.92],
        size: [0.055, 0.3, 0.055],
        color: '#4a2631',
        metal: true,
      });
      solids.push({
        shape: 'sphere',
        at: [i * 1.92, 0.34, k * 1.92],
        size: [0.13, 0.13, 0.13],
        color: '#ffcf7a',
        glow: 0.55,
        castShadow: false,
      });
      solids.push({
        shape: 'cone',
        at: [i * 1.92, 0.45, k * 1.92],
        size: [0.2, 0.12, 0.2],
        color: wine,
      });
    }
  // Sunset skyline backdrop on its own plinth, north of the plaza.
  solids.push({
    shape: 'box',
    at: [0, -0.1, -2.52],
    size: [4.5, 0.18, 0.62],
    color: '#17333d',
  });
  const skyline = [0.72, 1.05, 0.6, 0.92, 1.22, 0.68, 1.0, 0.58, 0.86];
  skyline.forEach((h, i) => {
    const bx = -1.92 + i * 0.48;
    solids.push({
      shape: 'box',
      at: [bx, h / 2 - 0.01, -2.52],
      size: [0.42, h, 0.44],
      color: ['#d28d51', '#ecb669', '#a34c3b'][i % 3],
    });
    solids.push({
      shape: 'cone',
      sides: 4,
      at: [bx, h + 0.1, -2.52],
      size: [0.56, 0.24, 0.56],
      turn: [45, 0],
      color: '#6b3130',
    });
    for (let w = 0; w < 3; w++)
      solids.push({
        shape: 'box',
        at: [bx + (w % 2 ? 0.1 : -0.1), 0.22 + w * 0.24, -2.29],
        size: [0.09, 0.13, 0.02],
        color: (i + w) % 3 ? '#ffe9a8' : '#33474d',
        glow: (i + w) % 3 ? 0.5 : 0,
        castShadow: false,
      });
  });
  // Bunting pennants strung between the two gate towers.
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    solids.push({
      shape: 'cone',
      sides: 4,
      at: [-1.45 + t * 2.9, 0.86 - Math.sin(t * Math.PI) * 0.17, -1.91],
      size: [0.17, 0.22, 0.03],
      turn: [45, 0, 180],
      color: [cream, '#ec704c', sea, brass][i % 4],
      castShadow: false,
    });
  }
  // Portable gantry carrying the bell, with rope and relief medallion.
  for (const i of [-1, 1])
    solids.push({
      shape: 'cylinder',
      at: [x + i * 0.44, 0.44, -y],
      size: [0.06, 0.9, 0.06],
      color: '#4a2631',
      metal: true,
    });
  solids.push(
    {
      shape: 'box',
      at: [x, 0.92, -y],
      size: [1.02, 0.08, 0.09],
      color: '#4a2631',
      metal: true,
    },
    {
      shape: 'cylinder',
      at: [x, 0.8, -y],
      size: [0.035, 0.2, 0.035],
      color: cream,
    },
    {
      shape: 'torus',
      at: [x, 0.2, -y],
      size: [0.52, 0.045, 0.52],
      color: '#82381a',
      metal: true,
    },
    {
      shape: 'cylinder',
      at: [x, 0.4, -y + 0.22],
      size: [0.2, 0.035, 0.2],
      turn: [0, 90],
      color: setup.order === 'V' ? sea : branch,
      glow: outcome === 'solved' ? 0.35 : 0.08,
      castShadow: false,
    },
  );
  // Origin marker disc and a corner pillar on the tested route.
  solids.push(
    {
      shape: 'cylinder',
      at: [origin[0] * unit, 0.035, -origin[1] * unit],
      size: [0.2, 0.035, 0.2],
      color: wine,
      castShadow: false,
    },
    {
      shape: 'box',
      at: [origin[0] * unit, 0.06, -origin[1] * unit],
      size: [0.16, 0.02, 0.045],
      color: cream,
      castShadow: false,
    },
    {
      shape: 'box',
      at: [origin[0] * unit, 0.06, -origin[1] * unit],
      size: [0.045, 0.02, 0.16],
      color: cream,
      castShadow: false,
    },
  );
  if (tested && !survey)
    solids.push(
      {
        shape: 'cylinder',
        at: [corner[0] * unit, 0.16, -corner[1] * unit],
        size: [0.07, 0.32, 0.07],
        color: sea,
        metal: true,
      },
      {
        shape: 'sphere',
        at: [corner[0] * unit, 0.37, -corner[1] * unit],
        size: [0.12, 0.12, 0.12],
        color: '#ffe9a8',
        glow: 0.4,
        castShadow: false,
      },
    );
  return {
    solids,
    focus: [0, 0.15, 0],
    distance: 6.7,
    sky: '#14485e',
    horizon: '#f2b26b',
    lighting: 'stage',
    sun: [-4, 3.2, -2],
    lamps: [
      { at: [-1.7, 1.15, -1.35], color: '#ffcf7a', power: 3.2, reach: 6 },
      { at: [1.7, 1.15, -1.35], color: '#ffb84d', power: 3.2, reach: 6 },
      { at: [0, 1.5, 2.3], color: '#9fd8e0', power: 1.6, reach: 7 },
    ],
  };
}
export function Opening() {
  const id = useId();
  return (
    <>
      <CityStyle />
      <defs>
        <linearGradient id={id + 'sunrise'} x2="0" y2="1">
          <stop stopColor="#15455b" />
          <stop offset=".55" stopColor="#ee9658" />
          <stop offset="1" stopColor="#f6c67c" />
        </linearGradient>
        <linearGradient id={id + 'bronze'}>
          <stop stopColor="#9e4c27" />
          <stop offset=".33" stopColor="#ffe5a0" />
          <stop offset=".75" stopColor="#cf8537" />
          <stop offset="1" stopColor="#8a3417" />
        </linearGradient>
        <pattern
          id={id + 'stones'}
          width="60"
          height="30"
          patternUnits="userSpaceOnUse"
        >
          <rect width="60" height="30" fill="#d2834a" />
          <path d="M0 0H30V30H0Z" fill="#f0b45c" />
          <path d="M0 0H60M30 0V30M0 0V30" stroke="#fff1b7" />
          <path d="M11 15 15 11 19 15 15 19Z" fill="#713234" />
        </pattern>
      </defs>
      <rect width="480" height="180" fill={'url(#' + id + 'sunrise)'} />
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        <circle cx="106" cy="62" r="66" fill="#ffcf7a" opacity=".18" />
        <circle
          cx="106"
          cy="62"
          r="52"
          fill="#ffdb8c"
          opacity=".24"
          className="sc-shimmer"
        />
        {list(12).map((i) => (
          <circle
            key={i}
            cx={18 + ((i * 71) % 446)}
            cy={8 + ((i * 23) % 34)}
            r={i % 3 ? 1.1 : 1.6}
            fill="#fff6d8"
            opacity=".5"
            className="sc-glow"
            style={{ animationDelay: i * 300 + 'ms' }}
          />
        ))}
      </g>
      <circle cx="106" cy="62" r="39" fill="#feebae" />
      <Cloud x={330} y={30} scale={0.9} />
      <Cloud x={88} y={20} scale={0.65} />
      <Birds x={382} y={52} />
      {/* Far skyline silhouette, hazed behind the hills. */}
      <path
        d="M0 104V72h18V56l8-13 8 13v16h22V64h14v-8l7-11 7 11v8h24v34h18V68h16v-12l8-12 8 12v12h20v36h18V62h15v-9l7-11 7 11v9h23v36h18V70h16v-10l7-11 7 11v10h21v34Z"
        fill="#24555f"
        opacity=".5"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <path
        d="M0 60 43 36 103 84 158 53 231 98 316 48 383 70 431 39 480 65V150H0Z"
        fill="#316a6b"
      />
      {list(17).map((i) => (
        <g
          key={i}
          transform={'translate(' + i * 29 + ' ' + (63 + ((i * 13) % 34)) + ')'}
        >
          <path d="M0 0H30V65H0Z" fill={i % 2 ? '#ffd688' : '#e7a765'} />
          <path d="M-6 3Q10-3 15-18Q19-3 35 3L34 6H-5" fill="#873833" />
          <path d="M7 39V21a8 8 0 0 1 16 0V39Z" fill="#3c3941" />
          <path d="M9 37V22a6 6 0 0 1 12 0V37Z" fill="#ffcf7a" opacity=".85" />
          <path d="M23 0H30V65H23Z" fill="#5c2e26" opacity=".25" />
          {list(2).map((w) => (
            <rect
              key={w}
              x={4 + w * 15}
              y="47"
              width="7"
              height="9"
              rx="3"
              fill={(i + w) % 3 ? '#ffe9a8' : '#33474d'}
            />
          ))}
          <path d="M0 44H30M1 9V45" stroke={cream} strokeWidth="2" />
        </g>
      ))}
      <rect
        y="96"
        width="480"
        height="34"
        fill="#ffe9c4"
        opacity=".14"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <rect y="119" width="480" height="7" fill="#8b3e2c" />
      <rect
        className="city-slide"
        style={
          { '--street-x': '-60px', '--street-y': '0px' } as React.CSSProperties
        }
        x="-75"
        y="126"
        width="650"
        height="55"
        fill={'url(#' + id + 'stones)'}
      />
      <path d="M0 150H480M240 123V180" stroke={sea} strokeWidth="2" />
      {list(17).map((i) => (
        <path
          key={i}
          d={'M' + i * 30 + ' 145v10'}
          stroke={sea}
          strokeWidth="2"
        />
      ))}
      <ellipse cx="240" cy="148" rx="58" ry="7" fill="#542517" opacity=".4" />
      <g transform="translate(-125 6)">
        <Belfry gold={'url(#' + id + 'bronze)'} open={false} sail={false} />
      </g>
      <path
        d="M0 8Q87 61 180 22M300 22Q398 61 480 8"
        fill="none"
        stroke="#f6dfa4"
        strokeWidth="2"
      />
      {list(6).flatMap((i) =>
        [1, -1].map((sign) => (
          <path
            key={i + ':' + sign}
            d="M-7 0H7L0 16Z"
            transform={
              'translate(' +
              (240 + sign * (76 + i * 29)) +
              ' ' +
              (28 + 9 * Math.sin(0.83 * i)) +
              ')'
            }
            fill={i % 2 ? cream : '#ec704c'}
          />
        )),
      )}
      {/* Foreground rooftops framing the sliding street. */}
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        <path d="M0 180V142l34-16 40 14v40Z" fill="#17333d" />
        <path d="M480 180V140l-36-15-38 15v40Z" fill="#17333d" />
        <rect x="14" y="150" width="9" height="12" rx="4" fill="#ffcf7a" />
        <rect
          x="40"
          y="154"
          width="9"
          height="12"
          rx="4"
          fill="#ffe9a8"
          opacity=".85"
        />
        <rect
          x="430"
          y="152"
          width="9"
          height="12"
          rx="4"
          fill="#ffe9a8"
          opacity=".85"
        />
        <rect x="456" y="148" width="9" height="12" rx="4" fill="#ffcf7a" />
        <path
          d="M24 132v-12h9v14M446 130v-12h9v14"
          stroke="#17333d"
          strokeWidth="5"
          fill="none"
        />
        {list(11).map((i) => (
          <g
            key={i}
            transform={
              'translate(' +
              (52 + ((i * 43) % 380)) +
              ' ' +
              (104 + ((i * 17) % 44)) +
              ')'
            }
          >
            <circle
              r={i % 3 ? 1.5 : 2.2}
              fill="#ffe9a8"
              opacity=".55"
              className="sc-mote"
              style={
                {
                  animationDelay: i * 470 + 'ms',
                  '--dx': (i % 2 ? -10 : 11) + 'px',
                } as React.CSSProperties
              }
            />
          </g>
        ))}
      </g>
    </>
  );
}
