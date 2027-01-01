import { useId } from 'react';
import { items } from '@studytomy/game-engine/level';
import {
  PLANETS,
  PLANET_COLOURS,
  PLANET_NAMES,
  gatesOf,
  lightAtPin,
  isFullDay,
  isFullNight,
  shadowCm,
} from '@studytomy/game-engine/skykeepers';
import type { Model3D, Solid } from '../three-d/model';
import {
  Arrow,
  Label,
  Lines,
  ink,
  list,
  scatter,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

const sunColour = '#ffb703';

function Stars() {
  const id = useId();
  return (
    <>
      <defs>
        <radialGradient id={id} cx="80%" cy="32%" r="86%">
          <stop stopColor="#234d77" />
          <stop offset=".5" stopColor="#17294c" />
          <stop offset="1" stopColor="#090e27" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id})`} />
      <path
        d="M-20 250Q130 40 520 92M-20 210Q230 210 490 -25"
        fill="none"
        stroke="#9ccded"
        strokeOpacity=".08"
        strokeWidth="16"
      />
      {scatter(90, 0, 0, 480, 260).map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i % 9 ? 0.7 : 1.65}
          fill="#fff"
          opacity="0.7"
        />
      ))}
    </>
  );
}

/** A common scale keeps the artwork legible from a tiny clock to the main globe. */
function World({
  x,
  y,
  r,
  body,
  turn = 0,
}: {
  x: number;
  y: number;
  r: number;
  body: 'earth' | 'moon' | 'sun';
  turn?: number;
}) {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 50})`}>
      <defs>
        <clipPath id={id + '-rim'}>
          <circle r="50" />
        </clipPath>
        <radialGradient id={id + '-shade'} cx="28%" cy="28%" r="78%">
          <stop stopColor="#fff" stopOpacity=".32" />
          <stop offset=".52" stopColor="#132348" stopOpacity="0" />
          <stop offset=".94" stopColor="#001331" stopOpacity=".63" />
          <stop offset="1" stopColor="#8ce8ff" stopOpacity=".5" />
        </radialGradient>
        <radialGradient id={id + '-flare'}>
          <stop stopColor="#fff9bb" />
          <stop offset=".52" stopColor="#ffcc3e" />
          <stop offset=".72" stopColor="#ff7c1b" />
          <stop offset=".75" stopColor="#ffb631" stopOpacity=".45" />
          <stop offset="1" stopColor="#ff8419" stopOpacity="0" />
        </radialGradient>
      </defs>
      {body === 'sun' ? (
        <>
          <circle r="68" fill={`url(#${id}-flare)`} />
          <circle r="50" stroke="#ffe8a4" strokeWidth="2" fill="none" />
          {scatter(23, -32, -32, 64, 64).map(([cx, cy], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={1 + (i % 4)}
              fill={i % 2 ? '#ff7d20' : '#fff9b2'}
              opacity=".38"
            />
          ))}
        </>
      ) : (
        <g clipPath={`url(#${id}-rim)`}>
          {body === 'earth' ? (
            <g transform={`rotate(${turn})`}>
              <circle r="50" fill="#168fe1" />
              <path
                fill="#69c888"
                stroke="#a0e098"
                d="M-55 -13L-33 -34L-26 -26L-5 -28L-10 -14L-22 -11L-25 -3L-9 2L-1 13L-8 19L-10 32L-19 41L-22 18L-36 7L-32 0ZM-7 -42L2 -44L-1 -34L-7 -33ZM5 -20L16 -39L45 -36L60 -4L33 -7L26 1L19 -10L10 -6ZM8 -4L23 -4L36 6L28 12L26 24L15 32L11 11L2 8Z"
              />
              <path
                d="M-44 -14Q-27 -9 -14 -15M5 17Q-9 23 -33 19M12 -15Q29 -10 48 -23M29 29L43 30"
                fill="none"
                stroke="#fff"
                strokeLinecap="round"
                strokeWidth="3"
                opacity=".78"
              />
            </g>
          ) : (
            <>
              <circle r="50" fill="#e8e6d9" />
              {[
                [17, 15, 16],
                [-16, -24, 11],
                [-24, 8, 8],
                [14, -22, 7],
                [-10, 31, 6],
                [33, -14, 4],
              ].map(([cx, cy, r]) => (
                <circle
                  key={cx}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="#afafac"
                  stroke="#d2d1c7"
                  strokeWidth="3"
                />
              ))}
            </>
          )}
          <circle r="50" fill={`url(#${id}-shade)`} />
        </g>
      )}
    </g>
  );
}

function Earth({
  x,
  y,
  r,
  turn = 0,
  pin = true,
}: {
  x: number;
  y: number;
  r: number;
  turn?: number;
  pin?: boolean;
}) {
  const angle = ((180 + turn) * Math.PI) / 180;
  return (
    <g>
      <World body="earth" x={x} y={y} r={r} turn={turn} />
      {/* The night side faces away from sunlight, which comes from the left. */}
      <path
        d={`M${x} ${y - r}a${r} ${r} 0 0 1 0 ${r * 2}z`}
        fill="#06122a"
        opacity="0.6"
      />
      {pin && (
        <g>
          <line
            x1={x}
            y1={y}
            x2={x + Math.cos(angle) * r * 1.25}
            y2={y + Math.sin(angle) * r * 1.25}
            stroke="#fff"
            strokeWidth="3"
          />
          <circle
            cx={x + Math.cos(angle) * r * 1.25}
            cy={y + Math.sin(angle) * r * 1.25}
            r="7"
            fill="#e8772e"
            stroke="#fff"
            strokeWidth="2"
          />
        </g>
      )}
    </g>
  );
}

function Rays({ x1, y = 130 }: { x1: number; y?: number }) {
  return (
    <>
      {[-60, -20, 20, 60].map((dy) => (
        <Arrow
          key={dy}
          from={[40, y + dy]}
          to={[x1, y + dy]}
          color="#ffd166"
          dashed
        />
      ))}
    </>
  );
}

export function Scene({ level, setup, outcome, onSet, readOnly }: SceneProps) {
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'roles') {
    const host = String(setup.orbits);
    const x = host === 'earth' ? 284 : host === 'mars' ? 407 : 86;
    const rx = host === 'mars' ? 55 : 76;
    const moonX = x + rx * 0.6;
    const moonY = 135 - 83 * 0.8;
    const star = String(setup.star);
    return (
      <>
        <Stars />
        <Label x={88} y={24} size={14} fill="#ffe18d">
          {outcome === 'solved' ? 'Signal restored' : 'Your prediction'}
        </Label>
        <Label x={414} y={24} size={12} fill="#d2edff">
          Not to scale
        </Label>
        <ellipse
          cx={x}
          cy={135}
          rx={rx}
          ry={83}
          fill="none"
          stroke="#bddbff"
          strokeWidth="1.8"
          strokeDasharray="4 5"
        />
        {setup.light === 'reflects' && (
          <Arrow from={[86, 135]} to={[moonX, moonY]} color="#ffd166" dashed />
        )}
        {host === 'mars' && (
          <>
            <circle cx={407} cy={135} r={19} fill="#da6548" />
            <Label x={407} y={172} size={14} fill="#fff">
              Mars
            </Label>
          </>
        )}
        {(['sun', 'earth', 'moon'] as const).map((body, i) => {
          const cx = [86, 284, moonX][i],
            cy = [135, 135, moonY][i],
            r = [43, 34, 15][i];
          return (
            <g
              key={body}
              data-world={body}
              onClick={readOnly ? undefined : () => onSet('star', body)}
              style={{ cursor: readOnly ? 'default' : 'pointer' }}
            >
              {star === body && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={r + 6}
                  fill="none"
                  stroke="#ffe18d"
                  strokeWidth="2"
                  strokeDasharray="3 3"
                />
              )}
              {body === 'moon' && setup.light === 'own' && (
                <circle cx={cx} cy={cy} r={20} fill="#ffe18d" opacity=".6" />
              )}
              <World x={cx} y={cy} r={r} body={body} />
              <Label
                x={cx}
                y={i === 2 ? moonY - 25 : cy + r + 22}
                size={14}
                fill="#fff"
              >
                {['Sun', 'Earth', 'Moon'][i]}
              </Label>
            </g>
          );
        })}
        <rect x={42} y={225} width={396} height={28} rx={14} fill="#06132c" />
        <Label x={240} y={244} size={14} fill="#ffe18d">
          {`Star pick · ${star === 'earth' ? 'Earth' : star === 'sun' ? 'Sun' : 'Moon'}     /     Orbit around · ${host === 'earth' ? 'Earth' : host === 'mars' ? 'Mars' : 'Sun'}`}
        </Label>
      </>
    );
  }

  if (mode === 'gates') {
    const gaps = items(goal.gaps).map(Number);
    const chosen: Record<number, string> = {
      [gaps[0]]: String(setup.g1),
      [gaps[1]]: String(setup.g2),
    };
    const right = tested ? gatesOf(goal) : [];
    return (
      <>
        <Stars />
        <circle cx="-40" cy="130" r="80" fill={sunColour} />
        {PLANETS.map((planet, i) => {
          const x = 62 + i * 52;
          const place = i + 1;
          const shown = gaps.includes(place) ? chosen[place] : planet;
          const wrong =
            tested &&
            gaps.includes(place) &&
            shown !== right[gaps.indexOf(place)];
          return (
            <g key={planet}>
              <circle
                cx={x}
                cy={130}
                r={i < 4 ? 10 : 18}
                fill={PLANET_COLOURS[shown]}
                stroke={
                  gaps.includes(place)
                    ? wrong
                      ? '#ff6b6b'
                      : '#ffd166'
                    : 'none'
                }
                strokeWidth="3"
              />
              {shown === 'saturn' && (
                <ellipse
                  cx={x}
                  cy={130}
                  rx="27"
                  ry="6"
                  fill="none"
                  stroke="#e3c98b"
                  strokeWidth="3"
                />
              )}
              <Label x={x} y={175} size={11} fill="#fff">
                {String(place)}
              </Label>
              <Label x={x} y={192} size={10} fill="#fff">
                {PLANET_NAMES[shown]}
              </Label>
            </g>
          );
        })}
        <line
          x1="242"
          y1="70"
          x2="242"
          y2="200"
          stroke="#8fa3b0"
          strokeDasharray="4 4"
        />
        <Label x={140} y={60} size={13} fill="#fff">
          Inner: small, rocky
        </Label>
        <Label x={350} y={60} size={13} fill="#fff">
          Outer: giants
        </Label>
        <Label x={240} y={240} size={13} fill="#fff">
          Distances and sizes not to scale
        </Label>
      </>
    );
  }

  if (mode === 'clocks') {
    const labels: Record<string, string> = {
      day: '24 hours',
      month: '27–28 days',
      year: '365 days',
    };
    return (
      <>
        <Stars />
        <g transform="translate(90 120)">
          <World x={0} y={0} r={40} body="earth" />
          <path
            d="M-56 -30a64 64 0 0 1 100 -12"
            fill="none"
            stroke="#fff"
            strokeWidth="3"
          />
          <Label x={0} y={80} size={14} fill="#fff">
            Spin
          </Label>
          <Label x={0} y={100} size={14} fill="#ffd166">
            {labels[String(setup.spin)]}
          </Label>
        </g>
        <g transform="translate(250 120)">
          <World x={0} y={0} r={16} body="sun" />
          <ellipse
            rx="64"
            ry="38"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
          <circle cx="64" r="8" fill="#3a7bd5" />
          <Label x={0} y={80} size={14} fill="#fff">
            Earth’s orbit
          </Label>
          <Label x={0} y={100} size={14} fill="#ffd166">
            {labels[String(setup.orbit)]}
          </Label>
        </g>
        <g transform="translate(400 120)">
          <circle r="14" fill="#3a7bd5" />
          <circle
            r="34"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <circle cx="34" r="6" fill="#d9d9d9" />
          <Label x={0} y={80} size={14} fill="#fff">
            Moon’s orbit
          </Label>
          <Label x={0} y={100} size={14} fill="#ffd166">
            {labels[String(setup.moon)]}
          </Label>
        </g>
        <Label x={240} y={30} size={13} fill="#fff">
          Time compressed, not real time
        </Label>
      </>
    );
  }

  if (mode === 'moons') {
    const hostX: Record<string, number> = {
      earth: 80,
      mars: 220,
      jupiter: 380,
    };
    return (
      <>
        <Stars />
        <World x={80} y={130} r={22} body="earth" />
        <circle cx="120" cy="100" r="6" fill="#d9d9d9" />
        <circle cx="220" cy="130" r="16" fill="#c1440e" />
        <circle cx="380" cy="130" r="44" fill="#d8a36b" />
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x="336"
            y={116 + i * 10}
            width="88"
            height="4"
            fill="#b07a43"
            opacity="0.6"
          />
        ))}
        {(
          [
            ['io', 266],
            ['europa', 310],
            ['ganymede', 376],
            ['callisto', 442],
          ] as const
        ).map(([m, x]) => (
          <g key={m}>
            <circle
              cx={x}
              cy={206}
              r={m === 'ganymede' ? 9 : m === 'callisto' ? 8 : 6}
              fill={setup.largest === m ? '#ffd166' : '#bfbfbf'}
            />
            <Label x={x} y={230} size={11} fill="#fff">
              {m[0].toUpperCase() + m.slice(1)}
            </Label>
          </g>
        ))}
        <circle
          cx={hostX[String(setup.phobos)] + 30}
          cy={92}
          r="5"
          fill="#9b8f80"
        />
        <Label
          x={hostX[String(setup.phobos)] + 30}
          y={80}
          size={11}
          fill="#fff"
        >
          Phobos
        </Label>
        <circle
          cx={hostX[String(setup.ganymede)] - 30}
          cy={86}
          r="7"
          fill="#bfbfbf"
        />
        <Label
          x={hostX[String(setup.ganymede)] - 30}
          y={74}
          size={11}
          fill="#fff"
        >
          Ganymede
        </Label>
        {['Earth', 'Mars', 'Jupiter'].map((name, i) => (
          <Label
            key={name}
            x={[80, 220, 380][i]}
            y={i === 2 ? 190 : 172}
            size={13}
            fill="#fff"
          >
            {name}
          </Label>
        ))}
      </>
    );
  }

  if (mode === 'daynight' || mode === 'broadcast') {
    const angle = Number(goal.start ?? 0) + Number(setup.turn);
    return (
      <>
        <Stars />
        <Rays x1={200} />
        <World x={0} y={130} r={40} body="sun" />
        <Earth x={300} y={130} r={70} turn={angle} />
        <Label x={300} y={250} size={16} fill="#fff">
          {!isFullDay(angle) && !isFullNight(angle)
            ? 'Home pin: DAY–NIGHT LINE'
            : 'Home pin: ' + lightAtPin(angle).toUpperCase()}
        </Label>
        {mode === 'broadcast' && (
          <>
            <circle
              cx={setup.moon === 'earth' ? 410 : 120}
              cy={setup.moon === 'earth' ? 60 : 40}
              r="12"
              fill="#d9d9d9"
            />
            <Lines
              x={120}
              y={225}
              text={
                setup.count === 'dated'
                  ? 'Jupiter: 79 moons (old count)'
                  : 'Jupiter always has 79 moons'
              }
              size={12}
              width={22}
              fill="#fff"
            />
          </>
        )}
      </>
    );
  }

  if (mode === 'shadow') {
    const height = Number(setup.height);
    const angle = Number(setup.angle);
    const length = shadowCm(height, angle);
    const scale = 2.8;
    const baseX = 124;
    const groundY = 210;
    const lampD = 88;
    const rad = (angle * Math.PI) / 180;
    const lamp: [number, number] = [
      baseX - Math.cos(rad) * lampD,
      groundY - height * scale - Math.sin(rad) * lampD,
    ];
    const tip = baseX + (height * scale) / Math.tan(rad);
    return (
      <>
        <rect width="480" height="260" fill="#112f47" />
        <path
          d={`M${lamp.join(' ')} L${baseX} ${groundY - height * scale} L${tip} ${groundY} H0 Z`}
          fill="#ffe3a1"
          opacity=".12"
        />
        <rect
          x="216"
          y="16"
          width="248"
          height="86"
          rx="12"
          fill="#fff8e5"
          stroke="#f0bf79"
        />
        <rect y={groundY} width="480" height="50" fill="#d9cbb3" />
        <Label x={baseX - 24} y={groundY + 28} size={14} anchor="end">
          cm
        </Label>
        {list(25).map((i) => (
          <g key={i}>
            <path
              d={`M${baseX + i * scale * 5} ${groundY}v${i % 4 === 0 ? 12 : 6}`}
              stroke={ink}
              strokeWidth="2"
            />
            {i % 4 === 0 && (
              <Label x={baseX + i * scale * 5} y={groundY + 30} size={14}>
                {String(i * 5)}
              </Label>
            )}
          </g>
        ))}
        <path
          d={`M${baseX} ${groundY}H${tip}v-6H${baseX}z`}
          fill="#33475a"
          opacity="0.8"
        />
        <rect
          x={baseX - 4}
          y={groundY - height * scale}
          width="8"
          height={height * scale}
          fill="#e59051"
          stroke="#ffe5bc"
        />
        <line
          data-shadow-ray=""
          x1={lamp[0]}
          y1={lamp[1]}
          x2={tip}
          y2={groundY}
          stroke="#ffd166"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <circle cx={lamp[0]} cy={lamp[1]} r="12" fill="#ffd166" stroke={ink} />
        <Label
          x={340}
          y={40}
          size={15}
        >{`Lamp ${angle}° · post ${height} cm`}</Label>
        <Label x={340} y={64} size={15}>
          {tested ? `Shadow: ${length} cm` : 'Shadow length: ?'}
        </Label>
        <Label
          x={340}
          y={88}
          size={13}
        >{`Goal: about ${goal.target} cm`}</Label>
        <circle cx={tip} cy={groundY} r="4" fill="#ef834e" stroke={ink} />
        <circle
          cx={lamp[0]}
          cy={lamp[1]}
          r="17"
          stroke="#ffd166"
          strokeWidth="2"
          fill="none"
          opacity=".7"
        />
      </>
    );
  }

  if (mode === 'sundial') {
    const dir: Record<string, [number, number]> = {
      west: [-1, 0],
      east: [1, 0],
      north: [0, -1],
      south: [0, 1],
      long: [-2.3, 0],
    };
    const morning = dir[String(setup.morning)];
    const midday = dir[String(setup.midday)];
    return (
      <>
        <rect width="480" height="260" fill="#cfe8f3" />
        <ellipse
          cx="240"
          cy="140"
          rx="110"
          ry="70"
          fill="#fff"
          stroke="#8fa3b0"
          strokeWidth="3"
        />
        {list(24).map((i) => (
          <path
            key={i}
            transform={`translate(240 140) scale(1 .63) rotate(${i * 15})`}
            d="M0 -108v10"
            stroke="#718b98"
            strokeWidth="2"
          />
        ))}
        <circle cx="240" cy="140" r="6" fill="#8a5a2b" />
        <line
          x1="240"
          y1="140"
          x2={240 + morning[0] * 90}
          y2={140 + morning[1] * 52}
          stroke="#33475a"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.7"
        />
        <line
          x1="240"
          y1="140"
          x2={240 + midday[0] * 45}
          y2={140 + midday[1] * 30}
          stroke="#b54708"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.8"
        />
        <Label x={240} y={56} size={13}>
          N
        </Label>
        <Label x={240} y={230} size={13}>
          S
        </Label>
        <Label x={116} y={144} size={13}>
          W
        </Label>
        <Label x={364} y={144} size={13}>
          E
        </Label>
        <circle cx="430" cy="60" r="20" fill={sunColour} />
        <Label x={420} y={100} size={12}>
          Morning Sun: east
        </Label>
        <Label x={16} y={30} size={14} anchor="start">
          Grey: morning · Orange: midday
        </Label>
        <Label x={240} y={252} size={12}>
          Simplified model, not a precise clock
        </Label>
      </>
    );
  }

  // The archive of two models.
  const centre = (body: string) =>
    body === 'sun' ? sunColour : body === 'earth' ? '#3a7bd5' : '#d9d9d9';
  return (
    <>
      <Stars />
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${120 + i * 240} 120)`}>
          <circle r="22" fill={centre(String(i ? setup.modern : setup.old))} />
          {[40, 60, 80].map((r) => (
            <circle
              key={r}
              r={r}
              fill="none"
              stroke="#8fa3b0"
              strokeDasharray="4 5"
            />
          ))}
          <Label x={0} y={120} size={13} fill="#fff">
            {i ? 'Modern model' : 'Ptolemy’s model'}
          </Label>
        </g>
      ))}
      {setup.evidence === 'jupiter' && (
        <g transform="translate(240 30)">
          <circle r="10" fill="#d8a36b" />
          {[-34, -22, 20, 30].map((x) => (
            <circle key={x} cx={x} r="2.5" fill="#fff" />
          ))}
        </g>
      )}
    </>
  );
}

const sphere = (
  at: Solid['at'],
  d: number,
  color: string,
  glow = 0,
): Solid => ({
  shape: 'sphere',
  at,
  size: [d, d, d],
  color,
  glow,
});

function globe(body: string, at: Solid['at'], diameter: number): Solid {
  const surface =
    body === 'earth' || body === 'sun' || body === 'moon' || body === 'jupiter'
      ? body
      : undefined;
  return {
    ...sphere(
      at,
      diameter,
      body === 'sun' ? sunColour : (PLANET_COLOURS[body] ?? '#cbcbd4'),
      body === 'sun' ? 0.9 : 0,
    ),
    surface,
    castShadow: false,
    rough: 0.8,
  };
}

function orbit(
  at: Solid['at'],
  radius: number,
  color = '#72bce5',
  tube = 0.015,
): Solid {
  return {
    shape: 'torus',
    at,
    size: [2 * radius + tube, tube, 2 * radius + tube],
    color,
    glow: 0.42,
    castShadow: false,
  };
}

/** Space models are schematic: sizes and distances are not to scale. */
export function model({ level, setup }: ModelProps): Model3D {
  const { mode, goal } = level;
  const space = { sky: '#070d24', horizon: '#203866', stars: true };
  if (mode === 'gates') {
    const gaps = items(goal.gaps).map(Number);
    return {
      solids: [
        globe('sun', [-2.4, 0, 0], 1.2),
        ...PLANETS.flatMap((planet, i) => {
          const place = i + 1;
          const shown = gaps.includes(place)
            ? String(gaps[0] === place ? setup.g1 : setup.g2)
            : planet;
          const at: Solid['at'] = [-1.4 + i * 0.6, 0, 0];
          const diameter = ['jupiter', 'saturn', 'uranus', 'neptune'].includes(
            shown,
          )
            ? 0.36
            : 0.2;
          return [
            globe(shown, at, diameter),
            ...(shown === 'saturn'
              ? [
                  {
                    ...orbit(at, 0.26, '#ebc16f', 0.052),
                    turn: [0, 0, 24] as const,
                  },
                ]
              : []),
            ...(gaps.includes(place)
              ? [orbit([at[0], -0.25, 0], 0.2, '#ffd166', 0.035)]
              : []),
          ];
        }),
      ],
      focus: [0, 0, 0],
      distance: 5,
      ...space,
    };
  }
  if (mode === 'daynight' || mode === 'broadcast') {
    const angle =
      ((Number(goal.start ?? 0) + Number(setup.turn) + 180) * Math.PI) / 180;
    return {
      solids: [
        globe('sun', [-2, 0, 0], 0.94),
        {
          ...globe('earth', [0.6, 0, 0], 1.6),
          turn: [Number(goal.start ?? 0) + Number(setup.turn), 0],
        },
        sphere(
          [0.6 + Math.cos(angle) * 0.85, 0, -Math.sin(angle) * 0.85],
          0.18,
          '#e8772e',
          0.3,
        ),
        ...(mode === 'broadcast'
          ? [
              sphere(
                setup.moon === 'earth' ? [1.9, 0.5, 0.6] : [-2, 1, 0.8],
                0.35,
                '#d9d9d9',
              ),
            ]
          : []),
      ],
      focus: [0, 0, 0],
      distance: 5,
      sun: [-6, 0, 0],
      lighting: 'studio',
      ...space,
    };
  }
  if (mode === 'shadow') {
    const height = Number(setup.height) / 20;
    const rad = (Number(setup.angle) * Math.PI) / 180;
    const length = height / Math.tan(rad);
    return {
      solids: [
        {
          shape: 'box',
          at: [0.8, -0.05, 0],
          size: [8.4, 0.1, 2],
          color: '#d9cbb3',
        },
        {
          shape: 'cylinder',
          at: [-0.8, height / 2, 0],
          size: [0.1, height, 0.1],
          color: '#8a5a2b',
        },
        {
          shape: 'box',
          at: [-0.8 + length / 2, 0.005, 0],
          size: [length, 0.01, 0.12],
          color: '#33475a',
        },
        {
          ...sphere(
            [-0.8 - Math.cos(rad) * 1.8, height + Math.sin(rad) * 1.8, 0],
            0.25,
            '#ffd166',
            0.8,
          ),
          castShadow: false,
        },
      ],
      focus: [0.8, 0.9, 0],
      distance: 7.2,
      sun: [-6 * Math.cos(rad), 6 * Math.sin(rad), 0],
      sky: '#d9eaf4',
    };
  }
  if (mode === 'sundial') {
    const shadowOf = (d: string, length: number, midday = false): Solid => {
      const turn =
        { west: 0, east: 180, north: 90, south: 270, long: 0 }[d] ?? 0;
      const rad = (turn * Math.PI) / 180;
      return {
        shape: 'box',
        at: [
          (-Math.cos(rad) * length) / 2,
          midday ? 0.075 : 0.06,
          (-Math.sin(rad) * length) / 2,
        ],
        size: [length, 0.01, 0.08],
        color: midday ? '#b54708' : '#33475a',
        turn: [-turn, 0],
      };
    };
    return {
      solids: [
        {
          shape: 'cylinder',
          at: [0, 0, 0],
          size: [2.2, 0.1, 2.2],
          color: '#ffffff',
        },
        {
          shape: 'cylinder',
          at: [0, 0.35, 0],
          size: [0.05, 0.7, 0.05],
          castShadow: false,
          color: '#8a5a2b',
        },
        shadowOf(String(setup.morning), 0.9),
        shadowOf(
          String(setup.midday),
          setup.midday === 'long' ? 1.04 : 0.4,
          true,
        ),
        globe('sun', [1.55, 1, 0], 0.36),
      ],
      focus: [0, 0.2, 0],
      distance: 3.6,
      sky: '#cfe8f3',
    };
  }
  if (mode === 'moons') {
    const hostX: Record<string, number> = {
      earth: -1.8,
      mars: -0.3,
      jupiter: 1.6,
    };
    return {
      solids: [
        globe('earth', [-1.8, 0, 0], 0.45),
        globe('moon', [-1.4, 0.3, 0.3], 0.12),
        sphere([-0.3, 0, 0], 0.3, '#c1440e'),
        globe('jupiter', [1.6, 0, 0], 1),
        sphere([hostX[String(setup.phobos)] + 0.4, 0.3, -0.2], 0.08, '#9b8f80'),
        sphere(
          [hostX[String(setup.ganymede)] - 0.6, 0.4, 0.3],
          0.16,
          '#bfbfbf',
        ),
      ],
      focus: [0, 0, 0],
      distance: 4.5,
      ...space,
    };
  }

  if (mode === 'models') {
    const solids: Solid[] = [];
    for (const [x, body] of [
      [-1.36, setup.old],
      [1.36, setup.modern],
    ] as const) {
      solids.push(globe(String(body), [x, 0, 0], 0.66));
      for (const r of [0.58, 0.84, 1.1]) solids.push(orbit([x, 0, 0], r));
    }
    if (setup.evidence === 'jupiter') {
      solids.push(globe('jupiter', [0, 0.95, 0], 0.38));
      for (const dx of [-0.58, -0.35, 0.36, 0.66])
        solids.push(globe('moon', [dx, 0.95, 0], 0.073));
    }
    return {
      solids,
      focus: [0, 0.18, 0],
      ...space,
      distance: 5,
      lighting: 'studio',
    };
  }
  if (mode === 'clocks') {
    const ring = (x: number) => orbit([x, 0, 0], 0.68);
    return {
      solids: [
        globe('earth', [-1.76, 0, 0], 0.84),
        ring(-1.76),
        globe('sun', [0, 0, 0], 0.65),
        ring(0),
        globe('earth', [0.68, 0, 0], 0.22),
        globe('earth', [1.76, 0, 0], 0.48),
        ring(1.76),
        globe('moon', [2.44, 0, 0], 0.14),
      ],
      focus: [0, 0, 0],
      ...space,
      distance: 5,
      lighting: 'studio',
    };
  }
  const host = String(setup.orbits);
  const x = host === 'sun' ? -1.42 : host === 'mars' ? 1.95 : 0.62;
  const radius = host === 'mars' ? 0.58 : 0.9;
  const moon: Solid['at'] = [x + 0.6 * radius, 0, -0.8 * radius];
  const marker: Solid['at'] =
    setup.star === 'sun'
      ? [-1.42, -0.63, 0]
      : setup.star === 'earth'
        ? [0.62, -0.47, 0]
        : [moon[0], -0.24, moon[2]];
  return {
    solids: [
      globe('sun', [-1.42, 0, 0], 1.1),
      globe('earth', [0.62, 0, 0], 0.8),
      ...(host === 'mars' ? [globe('mars', [1.95, 0, 0], 0.44)] : []),
      orbit([x, 0, 0], radius),
      { ...globe('moon', moon, 0.31), glow: setup.light === 'own' ? 0.76 : 0 },
      orbit(marker, 0.24, '#ffb72e', 0.042),
    ],
    focus: [0, 0, 0],
    distance: 4.65,
    ...space,
    lighting: 'studio',
    sun: [-6, 2, 3],
    lamps: [{ at: [-1.42, 0, 0], color: '#ffba4d', power: 1, reach: 4 }],
  };
}
