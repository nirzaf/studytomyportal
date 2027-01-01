import type { ReactNode } from 'react';
import {
  MODEL_BALLS,
  PLANETS,
  litPart,
  planetName,
} from '@studytomy/game-engine/orbit-station';
import {
  Label,
  Lines,
  list,
  scatter,
  wasTested,
  type SceneProps,
} from '../scene-kit';

// Stars stay away from the captions, where they would look like full stops.
const stars = scatter(34, 0, 44, 480, 152).map(([x, y], i) => (
  <circle
    key={i}
    cx={x}
    cy={y}
    r={i % 5 === 0 ? 2 : 1.2}
    fill="#fff"
    opacity="0.8"
  />
));
const Space = ({ children }: { children: ReactNode }) => (
  <>
    <rect width="480" height="260" fill="#0f1b33" />
    {stars}
    {children}
  </>
);
const SunSide = () => (
  <>
    <circle cx="500" cy="130" r="54" fill="#ffc933" />
    {[70, 130, 190].map((y) => (
      <path
        key={y}
        d={`M432 ${y}H404`}
        stroke="#ffd84d"
        strokeWidth="4"
        strokeDasharray="8 6"
      />
    ))}
  </>
);

/** Earth from above the North Pole. Hour 0 faces away from the Sun, on the left. */
function EarthTop({
  x,
  y,
  r,
  hour,
}: {
  x: number;
  y: number;
  r: number;
  hour: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#3f8fd0" />
      <g
        className="ls-game-ease"
        style={{ transform: `rotate(${-hour * 15}deg)` }}
      >
        <path
          d={`M${-r * 0.8} ${-r * 0.2}q${r * 0.4}-${r * 0.4} ${r * 0.7} 0t-${r * 0.2} ${r * 0.5}-${r * 0.5} ${-r * 0.5}zM${r * 0.2} ${r * 0.3}q${r * 0.4}-${r * 0.2} ${r * 0.4} ${r * 0.2}t-${r * 0.4} ${-r * 0.2}z`}
          fill="#6fae55"
        />
        <circle r={r * 0.14} fill="#fff" />
      </g>
      <path d={`M0 ${-r}A${r} ${r} 0 0 0 0 ${r}z`} fill="#000" opacity="0.5" />
      <g
        className="ls-game-ease"
        style={{ transform: `rotate(${-hour * 15}deg)` }}
      >
        <circle
          cx={-r}
          r={Math.max(6, r * 0.13)}
          fill="#e2342a"
          stroke="#fff"
          strokeWidth="2.5"
        />
      </g>
    </g>
  );
}

/** The Moon as people see it from the northern half of the Earth. */
export function MoonFace({
  x,
  y,
  r,
  day,
}: {
  x: number;
  y: number;
  r: number;
  day: number;
}) {
  const lit = litPart(day);
  const growing = day <= 14;
  const bulge = r * Math.abs(1 - 2 * lit);
  // One edge is the Moon’s rim. The other is the line between light and dark.
  const path = `M0 ${-r}A${r} ${r} 0 0 ${growing ? 1 : 0} 0 ${r}A${bulge.toFixed(2)} ${r} 0 0 ${lit > 0.5 === growing ? 1 : 0} 0 ${-r}z`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#3a4358" stroke="#8b97ad" strokeWidth="2" />
      <path d={path} fill="#f7f3df" />
    </g>
  );
}

function MoonOrbit({
  day,
  x,
  y,
  hour,
  shown,
}: {
  day: number;
  x: number;
  y: number;
  hour: number;
  shown: boolean;
}) {
  // The Moon starts between the Earth and the Sun and moves anticlockwise.
  const angle = (day / 28) * 2 * Math.PI;
  const mx = x + Math.cos(angle) * 88;
  const my = y - Math.sin(angle) * 88;
  return (
    <>
      <circle
        cx={x}
        cy={y}
        r="88"
        fill="none"
        stroke="#8b97ad"
        strokeWidth="2"
        strokeDasharray="5 6"
      />
      <EarthTop x={x} y={y} r={32} hour={hour} />
      <circle cx={mx} cy={my} r="13" fill="#f7f3df" />
      <path
        d={`M${mx} ${my - 13}A13 13 0 0 0 ${mx} ${my + 13}z`}
        fill="#3a4358"
      />
      <Label x={266} y={252} size={14} fill="#cfe6f5">
        Not to scale
      </Label>
      <rect
        x="10"
        y="36"
        width="116"
        height="168"
        rx="12"
        fill="#1c2b4a"
        stroke="#8b97ad"
        strokeWidth="2"
      />
      <Lines
        x={68}
        y={62}
        text="Seen from Earth"
        size={15}
        width={10}
        fill="#fff"
      />
      {shown ? (
        <>
          <MoonFace x={68} y={132} r={38} day={day} />
          <Label x={68} y={192} size={16} fill="#fff">
            {Math.round(litPart(day) * 100) + '% lit'}
          </Label>
        </>
      ) : (
        <>
          <circle
            cx="68"
            cy="138"
            r="38"
            fill="none"
            stroke="#8b97ad"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
          <Label x={68} y={148} size={28} fill="#fff">
            ?
          </Label>
        </>
      )}
    </>
  );
}

const looks: Readonly<Record<string, readonly [string, number]>> = {
  mercury: ['#a89f94', 7],
  venus: ['#e8c37a', 11],
  earth: ['#3f8fd0', 12],
  mars: ['#c9562c', 9],
  jupiter: ['#d9a878', 27],
  saturn: ['#e6cf94', 22],
  uranus: ['#9fdbe0', 16],
  neptune: ['#4a6fd0', 16],
};

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const from = Number(level.goal.from ?? 0);
  switch (level.mode) {
    case 'spin':
      return (
        <Space>
          <SunSide />
          <EarthTop x={210} y={130} r={84} hour={Number(setup.turn)} />
          <path
            d="M210 26a104 104 0 0 0-72 30M138 56l2-16M138 56l16-2"
            fill="none"
            stroke="#fff"
            strokeWidth="4"
          />
          <Label x={62} y={34} size={16} fill="#fff">
            Dark side
          </Label>
          <Label x={356} y={34} size={16} fill="#fff">
            Light side
          </Label>
          <Label x={62} y={240} size={15} fill="#fff">
            Red dot: town
          </Label>
        </Space>
      );
    case 'moon':
      return (
        <Space>
          <SunSide />
          <MoonOrbit
            day={Number(setup.day)}
            x={266}
            y={130}
            hour={0}
            shown={tested}
          />
        </Space>
      );
    case 'night':
      return (
        <Space>
          <SunSide />
          <MoonOrbit
            day={Number(setup.day)}
            x={266}
            y={130}
            hour={from + Number(setup.turn)}
            shown={tested}
          />
          <Label x={68} y={234} size={15} fill="#fff">
            Red dot: town
          </Label>
        </Space>
      );
    case 'shadow': {
      const hour = Number(setup.time);
      const angle = ((hour - 5) / 14) * Math.PI;
      const sunX = 240 - Math.cos(angle) * 190;
      const sunY = 206 - Math.sin(angle) * 170;
      // A flat, simple model: the lower the Sun, the longer the shadow.
      const length = Math.min(
        190,
        Math.abs(Math.cos(angle) / Math.sin(angle)) * 60,
      );
      const away = hour < 12 ? 1 : -1;
      return (
        <>
          <rect
            width="480"
            height="260"
            fill={hour < 8 || hour > 16 ? '#fbdcb5' : '#bfe3f7'}
          />
          <rect y="206" width="480" height="54" fill="#8fbf6a" />
          <circle cx={sunX} cy={sunY} r="22" fill="#ffb81c" />
          {tested && (
            <path
              d={`M240 212L${240 + away * length} 212`}
              stroke="#33475a"
              strokeWidth="11"
              strokeLinecap="butt"
            />
          )}
          <path d="M240 212V122" stroke="#7b5b36" strokeWidth="8" />
          <path d="M242 124h42l-12 12 12 12h-42z" fill="#c23b32" />
          <Label x={30} y={244} size={16} anchor="start">
            East
          </Label>
          <Label x={450} y={244} size={16} anchor="end">
            West
          </Label>
          <Label x={240} y={246} size={16}>
            {tested
              ? hour === 12
                ? 'Sun directly overhead'
                : 'Shadow'
              : 'How long is the shadow?'}
          </Label>
        </>
      );
    }
    case 'model': {
      return (
        <Space>
          <Label x={240} y={24} size={16} fill="#cfe6f5">
            Ball widths to scale · enlarged views in rings
          </Label>
          {(
            [
              ['sun', 'Sun', '#ffc933', 80],
              ['earth', 'Earth', '#5abdff', 240],
              ['moon', 'Moon', '#f7f3df', 400],
            ] as const
          ).map(([key, name, colour, x]) => {
            const ball = MODEL_BALLS[setup[key]];
            const radius =
              (68 * ball.diameterMm) / MODEL_BALLS.giant.diameterMm;
            return (
              <g key={key}>
                <rect
                  x={x - 76}
                  y={34}
                  width="152"
                  height="218"
                  rx="12"
                  fill="#14243f"
                  stroke="#31496b"
                />
                <circle
                  cx={x}
                  cy={radius < 1 ? 157 : 108}
                  r={radius}
                  fill={colour}
                />
                {radius < 1 && (
                  <>
                    <circle
                      cx={x}
                      cy="157"
                      r="6"
                      fill="none"
                      stroke="#8b97ad"
                    />
                    <path
                      d={`M${x - 6} 157h-52v-77h20`}
                      fill="none"
                      stroke="#8b97ad"
                      strokeDasharray="4 3"
                    />
                    <circle
                      cx={x}
                      cy="77"
                      r="38"
                      fill="#172e50"
                      stroke="#b0ddff"
                      strokeWidth="2"
                    />
                    <circle cx={x} cy="77" r={radius * 50} fill={colour} />
                    <Label x={x} y={139} size={16} fill="#cfe6f5">
                      ×50
                    </Label>
                  </>
                )}
                <Label x={x} y={201} size={19} fill="#fff">
                  {name}
                </Label>
                <Label x={x} y={222} size={15} fill="#cfe6f5">
                  {ball.name}
                </Label>
                <Label x={x} y={241} size={15} fill="#fff">
                  {ball.width}
                </Label>
              </g>
            );
          })}
        </Space>
      );
    }
    case 'gears': {
      const gear = (x: number, y: number, r: number, colour: string) => (
        <g transform={`translate(${x} ${y})`}>
          {list(12).map((i) => (
            <rect
              key={i}
              x="-7"
              y={-r - 9}
              width="14"
              height="16"
              fill={colour}
              transform={`rotate(${i * 30})`}
            />
          ))}
          <circle r={r} fill={colour} stroke="#fff" strokeWidth="2" />
        </g>
      );
      const words = { day: '24 hours', month: '27.3 days', year: '365 days' };
      const all = [
        ['spins', 'Earth spins', 84, 44, '#3a75a8'],
        ['moonOrbit', 'Moon’s orbit', 236, 50, '#5d6a80'],
        ['earthOrbit', 'Earth’s orbit', 396, 56, '#8a5a14'],
      ] as const;
      return (
        <Space>
          {all.map(([key, name, x, r, colour]) => (
            <g key={key}>
              {gear(x, 116, r, colour)}
              <Label x={x} y={122} size={16} fill="#fff">
                {words[String(setup[key]) as keyof typeof words]}
              </Label>
              <Label x={x} y={222} size={16} fill="#fff">
                {name}
              </Label>
            </g>
          ))}
        </Space>
      );
    }
    default: {
      const slots = level.goal.fixed
        ? ['p1', 'p2', 'p3', 'p4', 'p5', 'p6']
        : ['p1', 'p2', 'p3', 'p4', 'p5'];
      const step = 400 / slots.length;
      return (
        <Space>
          <circle cx="-30" cy="116" r="72" fill="#ffc933" />
          <Label x={240} y={24} size={14} fill="#cfe6f5">
            Sizes and gaps are not to scale
          </Label>
          {slots.map((slot, i) => {
            const id = String(
              setup[slot] ?? (slot === 'p3' ? 'earth' : PLANETS[0]),
            );
            const [colour, r] = looks[id];
            const x = 86 + i * step;
            return (
              <g key={slot}>
                <path
                  d={`M${x} 36V196`}
                  stroke="#5b6b8c"
                  strokeWidth="2"
                  strokeDasharray="4 6"
                />
                {id === 'saturn' && (
                  <ellipse
                    cx={x}
                    cy="116"
                    rx="36"
                    ry="9"
                    fill="none"
                    stroke="#fff3cf"
                    strokeWidth="5"
                  />
                )}
                <circle
                  cx={x}
                  cy="116"
                  r={r}
                  fill={colour}
                  stroke={setup[slot] === undefined ? '#fff' : 'none'}
                  strokeWidth="3"
                />
                <Label
                  x={x}
                  y={i % 2 ? 236 : 214}
                  size={15}
                  fill="#fff"
                >{`${i + 1} ${planetName(id)}`}</Label>
              </g>
            );
          })}
        </Space>
      );
    }
  }
}
