import { PATHS, pitchOf } from '@studytomy/game-engine/sound-studio';
import {
  Arrow,
  Label,
  Lines,
  ink,
  list,
  scatter,
  wasTested,
  type SceneProps,
} from '../scene-kit';
import { Room } from './backdrops';

/** A wave with more peaks for a higher pitch and taller peaks for more volume. */
function wave(
  x: number,
  y: number,
  width: number,
  peaks: number,
  height: number,
) {
  const points = 240;
  return list(points + 1)
    .map((i) => {
      const at = i / points;
      return `${i === 0 ? 'M' : 'L'}${(x + at * width).toFixed(1)} ${(y - Math.sin(at * peaks * 2 * Math.PI) * height).toFixed(1)}`;
    })
    .join('');
}

const spacing: Readonly<Record<string, number>> = {
  steel: 14,
  water: 21,
  air: 38,
};
const tint: Readonly<Record<string, string>> = {
  steel: '#c4ced6',
  water: '#a9d6ee',
  air: '#eef6fb',
  empty: '#1c2733',
};

function Material({
  id,
  x,
  y,
  width,
  height,
}: {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}) {
  const gap = spacing[id];
  const across = Math.floor((width - 8) / (gap ?? width));
  const down = Math.max(
    1,
    Math.floor((height - 6) / Math.min(gap ?? height, 24)),
  );
  const step = height / down;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="6"
        fill={tint[id]}
        stroke={ink}
        strokeWidth="3"
      />
      {gap !== undefined &&
        list(across).flatMap((column) =>
          list(down).map((row) => (
            <circle
              key={`${column}-${row}`}
              cx={x + 11 + column * gap}
              cy={y + step * (row + 0.5)}
              r="4"
              fill="#33566d"
            />
          )),
        )}
    </g>
  );
}

const Bell = ({
  x,
  y,
  ringing,
}: {
  x: number;
  y: number;
  ringing: boolean;
}) => (
  <g transform={`translate(${x} ${y})`}>
    <path
      d="M-26 22q8-10 8-30a18 18 0 0 1 36 0q0 20 8 30z"
      fill="#f2b01e"
      stroke={ink}
      strokeWidth="3"
    />
    <circle cy="27" r="6" fill={ink} />
    {ringing && (
      <path
        d="M-36-10q-8 14 0 28M36-10q8 14 0 28M-46-16q-12 20 0 40M46-16q12 20 0 40"
        fill="none"
        stroke="#b54708"
        strokeWidth="3"
      />
    )}
  </g>
);
const Ear = ({ x, y }: { x: number; y: number }) => (
  <g
    transform={`translate(${x} ${y})`}
    fill="#e2b48e"
    stroke={ink}
    strokeWidth="3"
  >
    <path d="M-10 26q-14-20-10-38a20 20 0 0 1 40 2q0 14-12 20-4 4-4 12-6 12-14 4z" />
    <path d="M-8-4a9 9 0 0 1 18 0q0 6-8 8" fill="none" />
  </g>
);

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'string') {
    const length = Number(setup.length) * 7;
    const height =
      { gentle: 6, medium: 14, hard: 26 }[String(setup.pluck)] ?? 10;
    const note = pitchOf(setup);
    const top = level.start.tightness === undefined ? 5 : 10;
    return (
      <>
        <defs>
          <linearGradient id="ss-wall" x2="0" y2="1">
            <stop stopColor="#1d1833" />
            <stop offset="1" stopColor="#3d3263" />
          </linearGradient>
          <linearGradient id="ss-wood" x2="0" y2="1">
            <stop stopColor="#c98d50" />
            <stop offset="1" stopColor="#8f5a2b" />
          </linearGradient>
        </defs>
        <rect width="480" height="260" fill="url(#ss-wall)" />
        <path
          d="M70 0h50l70 260H-40zM360 0h50l110 260H290z"
          fill="#fff"
          opacity=".05"
        />
        <rect
          x="46"
          y="58"
          width="388"
          height="60"
          rx="14"
          fill="url(#ss-wood)"
          stroke="#5f3a1a"
          strokeWidth="2"
        />
        <path
          d="M58 70h364M58 82q180 8 364 0M58 96q180-8 364 0M58 108h364"
          stroke="#fff"
          opacity=".12"
          fill="none"
        />
        <circle
          cx="240"
          cy="88"
          r="19"
          fill="#4b2c12"
          stroke="#f0c48a"
          strokeWidth="3"
        />
        {/* A plucked string swings mainly as one loop. Pitch is how fast it swings, not how many waves fit on it. */}
        <path
          d={
            tested
              ? `M60 88Q${60 + length / 2} ${88 - height * 1.6} ${60 + length} 88Q${60 + length / 2} ${88 + height * 1.6} 60 88z`
              : `M60 88H${60 + length}`
          }
          fill={tested ? '#fff' : 'none'}
          fillOpacity=".25"
          stroke="#fff"
          strokeWidth={setup.tightness === 'loose' ? 4.5 : 3}
        />
        <rect x="60" y="124" width="355" height="36" rx="8" fill="#120e22" />
        {tested ? (
          <path
            d={wave(68, 142, 339, Math.max(1, note) * 2, height * 0.55)}
            fill="none"
            stroke="#8be0b5"
            strokeWidth="2.5"
          />
        ) : (
          <Label x={238} y={147} size={14} fill="#cfc7ea">
            Pluck to see the sound wave
          </Label>
        )}
        <rect x="52" y="66" width="8" height="44" rx="2" fill="#f3ecdf" />
        <rect
          x={60 + length}
          y="66"
          width="8"
          height="44"
          rx="2"
          fill="#f3ecdf"
        />
        <Label
          x={60 + length / 2}
          y={46}
          size={16}
          fill="#fff"
        >{`${setup.length} cm`}</Label>
        {list(top).map((i) => {
          const n = i + 1;
          const width = 360 / top;
          const target = n === Number(level.goal.pitch);
          return (
            <g key={n}>
              <rect
                x={60 + i * width}
                y="166"
                width={width - 5}
                height="34"
                rx="5"
                fill={
                  tested && n === note
                    ? '#ffd65c'
                    : target
                      ? '#3f7f63'
                      : '#4a4166'
                }
                stroke={target ? '#8be0b5' : 'none'}
                strokeWidth="3"
              />
              <Label
                x={60 + i * width + (width - 5) / 2}
                y={189}
                size={16}
                fill={tested && n === note ? ink : '#fff'}
              >
                {String(n)}
              </Label>
            </g>
          );
        })}
        <Label x={60} y={226} size={15} fill="#fff" anchor="start">
          Low
        </Label>
        <Label x={420} y={226} size={15} fill="#fff" anchor="end">
          High
        </Label>
        <Label x={240} y={226} size={15} fill="#bff0d6">
          Green is the target note
        </Label>
      </>
    );
  }
  if (level.mode === 'travel') {
    const ringing = setup.source === 'struck';
    const works = ringing && PATHS[setup.path].speed > 0;
    return (
      <>
        <Room look="studio" floor={260} />
        <Bell x={70} y={124} ringing={ringing && tested} />
        <Material
          id={String(setup.path)}
          x={132}
          y={92}
          width={210}
          height={70}
        />
        {tested && works && (
          <Arrow from={[150, 186]} to={[320, 186]} color="#b54708" />
        )}
        {level.goal.listener === 'whale' ? (
          <g transform="translate(412 128)">
            {/* Her end of the path is under water. */}
            <rect
              x="-66"
              y="-76"
              width="130"
              height="152"
              rx="16"
              fill="#3f93bd"
              stroke="#fff"
              strokeWidth="4"
            />
            <path
              d="M-64-52q16-10 32 0t32 0 32 0 30 0V-60Q62-74 48-74H-50Q-64-74-64-60z"
              fill="#8fd0ec"
            />
            <path
              d="M-64 58q30-14 62-4t64-4V60Q62 74 48 74H-50Q-64 74-64 60z"
              fill="#e2cd97"
            />
            <path
              d="M46 58q-8-14 0-26t0-24M36 60q6-10 0-20"
              stroke="#2f7d5a"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="-44" cy="-34" r="4" fill="#d8f1fb" />
            <circle cx="-36" cy="-44" r="2.5" fill="#d8f1fb" />
            <path
              d="M-54 4q6-36 48-34 44 4 50 40-4 24-50 24-44 0-48-30z"
              fill="#4d7f9e"
              stroke={ink}
              strokeWidth="3"
            />
            <path d="M40 0q8-20 20-18-4 16-14 26z" fill="#4d7f9e" />
            <circle cx="-30" cy="0" r="4" fill="#fff" />
            <path
              d="M-50 14q18 8 34 0"
              fill="none"
              stroke="#fff"
              strokeWidth="3"
            />
          </g>
        ) : (
          <Ear x={400} y={126} />
        )}
        <Label x={237} y={74} size={16}>
          {PATHS[setup.path].name}
        </Label>
        <Label
          x={level.goal.listener === 'whale' ? 411 : 400}
          y={level.goal.listener === 'whale' ? 228 : 204}
          size={16}
        >
          {level.goal.listener === 'whale'
            ? 'Under the sea'
            : 'Ear on a solid rail'}
        </Label>
      </>
    );
  }
  if (level.mode === 'race') {
    const lanes = ['air', 'water', 'steel', 'empty'];
    return (
      <>
        <Room look="studio" floor={260} />
        <Label x={240} y={21} size={15}>
          {tested
            ? 'Sound travel in the same time'
            : 'Which path will carry the sound furthest?'}
        </Label>
        {lanes.map((id, i) => {
          const y = 51 + i * 56;
          const { speed } = PATHS[id];
          const picks = [
            setup.fast === id ? 'first' : '',
            setup.slow === id ? 'last' : '',
            setup.silent === id ? 'silent' : '',
          ]
            .filter(Boolean)
            .join(' / ');
          const end = 34 + (412 * speed) / PATHS.steel.speed;
          return (
            <g key={id}>
              <Label x={24} y={y - 6} size={15} anchor="start">
                {PATHS[id].name.split(' with')[0]}
              </Label>
              {picks && (
                <Label x={456} y={y - 6} size={14} anchor="end" fill="#50337a">
                  {'You chose ' + picks}
                </Label>
              )}
              <Material id={id} x={24} y={y} width={432} height={28} />
              {tested && speed > 0 && (
                <g>
                  <path
                    d={`M34 ${y + 14}H${end}`}
                    stroke="#ffffff"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M34 ${y + 14}H${end}`}
                    stroke="#c8501e"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={end}
                    cy={y + 14}
                    r="6"
                    fill="#fff2ab"
                    stroke="#9c320d"
                    strokeWidth="2"
                  />
                </g>
              )}
              {tested && speed === 0 && (
                <Label x={240} y={y + 19} size={14} fill="#fff">
                  No sound
                </Label>
              )}
            </g>
          );
        })}
      </>
    );
  }
  if (level.mode === 'steps') {
    const spots = { vibrate: 78, pass: 240, ear: 404 };
    return (
      <>
        <Room look="studio" floor={260} />
        <g transform="translate(78 120)">
          <rect
            x="-44"
            y="-20"
            width="88"
            height="56"
            fill="#b5542f"
            stroke={ink}
            strokeWidth="3"
          />
          <ellipse
            cy="-20"
            rx="44"
            ry="13"
            fill="#f3ecdf"
            stroke={ink}
            strokeWidth="3"
          />
          <path
            d="M10-60L-4-24"
            stroke="#7b5b36"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
        {scatter(22, 146, 78, 200, 84).map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4.5" fill="#6d8ba0" />
        ))}
        <Ear x={404} y={118} />
        {[setup.one, setup.two, setup.three].map((step, i, all) => {
          const same = all.slice(0, i).filter((item) => item === step).length;
          return (
            <g
              key={i}
              transform={`translate(${spots[String(step) as keyof typeof spots] + same * 36 - (step === 'ear' ? 18 * (all.filter((item) => item === step).length - 1) : 0)} 196)`}
            >
              <circle
                r="16"
                fill={outcome === 'solved' ? '#1d6b3a' : '#01304c'}
              />
              <text
                y="6"
                textAnchor="middle"
                fontSize="18"
                fontWeight="700"
                fill="#fff"
              >
                {i + 1}
              </text>
            </g>
          );
        })}
        <Label x={78} y={240} size={15}>
          Drum skin
        </Label>
        <Label x={240} y={240} size={15}>
          Air particles
        </Label>
        <Label x={404} y={240} size={15}>
          Eardrum
        </Label>
      </>
    );
  }
  return (
    <>
      <Room look="studio" floor={260} />
      {(['A', 'B'] as const).map((side, i) => {
        const high = setup[`pitch${side}`] === 'high';
        const loud = setup[`volume${side}`] === 'loud';
        const y = 72 + i * 118;
        const name = String(level.goal[side.toLowerCase()]);
        return (
          <g key={side}>
            <Lines x={74} y={y + 5} text={name} size={18} />
            <rect
              x="140"
              y={y - 46}
              width="316"
              height="92"
              rx="8"
              fill="#15263a"
            />
            <path
              d={wave(150, y, 296, high ? 14 : 4, loud ? 36 : 10)}
              fill="none"
              stroke="#8be0b5"
              strokeWidth="3"
            />
          </g>
        );
      })}
      <Label x={298} y={252} size={15}>
        Closer waves: higher. Taller waves: louder.
      </Label>
    </>
  );
}
