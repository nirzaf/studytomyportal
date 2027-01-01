import type { Setup } from '@studytomy/game-engine/types';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';
import { Outdoor, Room } from './backdrops';
import { CreaturePicture } from './creatures';

const spots: Readonly<Record<string, readonly [number, number]>> = {
  petal: [120, 66],
  sepal: [196, 196],
  anther: [180, 92],
  filament: [190, 134],
  stigma: [240, 62],
  style: [240, 108],
  ovary: [240, 164],
};

/** A flower cut in half, with every part in view. */
function CutFlower({
  marks,
  onPart,
  tube = false,
}: {
  marks: Readonly<Record<string, string>>;
  onPart?: (part: string) => void;
  tube?: boolean;
}) {
  return (
    <g>
      <path d="M240 190V260" stroke="#4b9a4f" strokeWidth="12" />
      <path
        d="M232 186Q112 180 74 44q96 12 158 142zM248 186q120-6 158-142-96 12-158 142z"
        fill="#f2a3b8"
        stroke="#b34d6b"
        strokeWidth="3"
      />
      <path
        d="M236 200q-52 8-66-22 38-6 66 14zM244 200q52 8 66-22-38-6-66 14z"
        fill="#6fae55"
        stroke="#3b7032"
        strokeWidth="3"
      />
      {[-1, 1].map((side) => (
        <g key={side}>
          <path
            d={`M${240 + side * 14} 180Q${240 + side * 52} 150 ${240 + side * 60} 98`}
            fill="none"
            stroke="#e8d9a0"
            strokeWidth="6"
          />
          <ellipse
            cx={240 + side * 60}
            cy="92"
            rx="10"
            ry="15"
            fill="#f2b01e"
            stroke="#8a5b00"
            strokeWidth="2"
          />
        </g>
      ))}
      <path
        d="M234 70h12v70q24 8 22 30-4 24-28 24t-28-24q-2-22 22-30z"
        fill="#a9cf7f"
        stroke="#4c7a2c"
        strokeWidth="3"
      />
      <ellipse
        cx="240"
        cy="64"
        rx="18"
        ry="8"
        fill="#d6e89a"
        stroke="#4c7a2c"
        strokeWidth="3"
      />
      {[-10, 0, 10].map((x) => (
        <circle
          key={x}
          cx={240 + x}
          cy={x === 0 ? 178 : 166}
          r="6"
          fill="#fff"
          stroke="#4c7a2c"
          strokeWidth="2"
        />
      ))}
      {tube && (
        <path
          d="M240 60V172"
          stroke="#b54708"
          strokeWidth="5"
          strokeDasharray="7 4"
        />
      )}
      {Object.entries(spots).map(([part, [x, y]]) => (
        <g
          key={part}
          className={onPart ? 'ls-game-touch' : undefined}
          onClick={() => onPart?.(part)}
        >
          <circle cx={x} cy={y} r="17" fill="transparent" />
          {[...(marks[part] ?? '')].map((mark, i) => (
            <g key={mark} transform={`translate(${x + i * 31} ${y})`}>
              <circle r="15" fill="#01304c" stroke="#fff" strokeWidth="3" />
              <text
                y="6"
                textAnchor="middle"
                fontSize="16"
                fontWeight="700"
                fill="#fff"
              >
                {mark}
              </text>
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}
const marksFor = (pairs: readonly (readonly [unknown, string])[]) => {
  const marks: Record<string, string> = {};
  for (const [part, mark] of pairs)
    marks[String(part)] = (marks[String(part)] ?? '') + mark;
  return marks;
};

const Bee = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path
      d="M-4-10q-14-22 2-22 10 6 4 22zM6-10q2-22 14-16 4 10-10 16z"
      fill="#dcecf5"
      stroke="#7d9aab"
    />
    <ellipse rx="22" ry="13" fill="#e9ad25" />
    <path d="M-8-12V12M4-13V13" stroke={ink} strokeWidth="5" />
    <circle cx="17" cy="-3" r="2.5" fill={ink} />
    {list(5).map((i) => (
      <circle
        key={i}
        cx={-14 + i * 6}
        cy={13 + (i % 2) * 3}
        r="2.6"
        fill="#ffd84d"
        stroke="#8a5b00"
      />
    ))}
  </g>
);

function WholeFlower({ setup }: { setup: Setup }) {
  const bright = setup.petals === 'bright';
  const out = setup.stamens === 'dangling';
  const feathery = setup.stigma === 'feathery';
  return (
    <g transform="translate(190 118)">
      <path d="M0 10V142" stroke="#4b9a4f" strokeWidth="9" />
      <path d="M0 96q40-30 62-6-28 20-62 6z" fill="#4b9a4f" />
      {list(6).map((i) => (
        <ellipse
          key={i}
          cy={bright ? -40 : -20}
          rx={bright ? 21 : 9}
          ry={bright ? 36 : 17}
          fill={bright ? '#d8569b' : '#8fb85f'}
          stroke={bright ? '#8a2459' : '#56792f'}
          strokeWidth="2"
          transform={`rotate(${i * 60})`}
        />
      ))}
      {[-1, 1].map((side) => (
        <g key={side}>
          <path
            d={
              out
                ? `M${side * 6} 4Q${side * 60} 0 ${side * 72} 44`
                : `M${side * 4} 6L${side * 14}-14`
            }
            fill="none"
            stroke="#e8d9a0"
            strokeWidth="4"
          />
          <ellipse
            cx={out ? side * 72 : side * 14}
            cy={out ? 52 : -18}
            rx="7"
            ry="11"
            fill="#f2b01e"
            stroke="#8a5b00"
            strokeWidth="2"
          />
        </g>
      ))}
      {feathery ? (
        <path
          d="M0 4V-66M0-22l-20-14M0-22l20-14M0-38l-20-14M0-38l20-14M0-54l-16-12M0-54l16-12"
          stroke="#9a6fb5"
          strokeWidth="5"
          strokeLinecap="round"
        />
      ) : (
        <circle r="9" cy="-2" fill="#d6e89a" stroke="#4c7a2c" strokeWidth="3" />
      )}
      {setup.nectar === 'yes' && (
        <path
          d="M-34-82q10-9 0-18M0-88q10-9 0-18M34-82q10-9 0-18"
          fill="none"
          stroke="#b5642a"
          strokeWidth="3"
        />
      )}
    </g>
  );
}
const Wind = ({ x, y }: { x: number; y: number }) => (
  <g
    fill="none"
    stroke="#6d8ba0"
    strokeWidth="4"
    strokeLinecap="round"
    transform={`translate(${x} ${y})`}
  >
    <path d="M0 0q30-14 60 0t60 0M10 24q30-14 60 0t60 0M0 48q30-14 60 0t60 0" />
  </g>
);
const pollenDots = (x: number, y: number) =>
  list(9).map((i) => (
    <circle
      key={i}
      cx={x + ((i * 37) % 130)}
      cy={y + ((i * 23) % 60)}
      r="3.6"
      fill="#f2b01e"
      stroke="#8a5b00"
    />
  ));

function Seed({ id }: { id: string }) {
  if (id === 'parachute')
    return (
      <g>
        <path
          d="M0 14V-10M0-10L-20-26M0-10L-8-30M0-10L8-30M0-10L20-26"
          stroke="#6b5a3a"
          strokeWidth="2.5"
        />
        <ellipse cy="20" rx="5" ry="9" fill="#7b5233" />
      </g>
    );
  if (id === 'hooks')
    return (
      <g stroke="#6b4a22" strokeWidth="3" fill="none">
        {list(8).map((i) => (
          <path key={i} d="M0-12v-10q0-5 5-3" transform={`rotate(${i * 45})`} />
        ))}
        <circle r="13" fill="#9b6f3a" />
      </g>
    );
  if (id === 'husk')
    return (
      <ellipse
        rx="24"
        ry="17"
        fill="#8a5a2b"
        stroke="#51310f"
        strokeWidth="4"
      />
    );
  return (
    <g>
      <path
        d="M-34 0Q0-26 34 0 0 26-34 0z"
        fill="#7fae3f"
        stroke="#4c6b1f"
        strokeWidth="3"
      />
      {[-15, 0, 15].map((x) => (
        <circle key={x} cx={x} r="6" fill="#c9de8a" />
      ))}
    </g>
  );
}

function Travel({ level, setup, outcome }: SceneProps) {
  const place = String(level.goal.place);
  const gone = outcome === 'solved';
  return (
    <>
      <Outdoor look="meadow" horizon={230} />
      <path
        d={
          place === 'hill'
            ? 'M0 230Q200 90 480 210V260H0z'
            : 'M0 200H480V260H0z'
        }
        fill="#8fbf6a"
      />
      {place === 'hill' && <Wind x={170} y={44} />}
      {place === 'island' && (
        <>
          <path d="M100 196H480V260H100z" fill="#4aa3d6" />
          <path d="M370 206q46-40 92 0z" fill="#d9c27a" />
          <path d="M416 186v-24" stroke="#7b5b36" strokeWidth="5" />
        </>
      )}
      {place === 'fox' && (
        <g transform="translate(330 172) scale(1.5)">
          <CreaturePicture id="fox" />
        </g>
      )}
      <path d="M56 214V120" stroke="#4b9a4f" strokeWidth="8" />
      <path
        d="M56 186Q28 184 16 162Q46 158 56 186zM56 170Q84 166 94 144Q64 144 56 170z"
        fill="#5fae58"
        stroke="#3b7d40"
        strokeWidth="2"
      />
      <path
        d="M42 106L36 88 46 96 50 82 56 94 62 82 66 96 76 88 70 106z"
        fill="#d8569b"
      />
      <path
        d="M39 108a17 17 0 0 0 34 0q-17-9-34 0z"
        fill="#7fae5f"
        stroke="#3b7d40"
        strokeWidth="2"
      />
      <g
        className="ls-game-slide"
        style={{
          transform: gone
            ? {
                hill: 'translate(400px, 104px)',
                island: 'translate(400px, 188px)',
                fox: 'translate(318px, 158px)',
              }[place]
            : 'translate(112px, 116px)',
        }}
      >
        <g transform={gone ? 'scale(0.7)' : undefined}>
          <Seed id={String(setup.feature)} />
        </g>
      </g>
      <Label x={240} y={28} size={16}>
        {{
          hill: 'A windy hill',
          island: 'A river, in still air',
          fox: 'A fox walks past',
        }[place] ?? ''}
      </Label>
    </>
  );
}

export function Scene(props: SceneProps) {
  const { level, setup, outcome, onSet } = props;
  const tested = wasTested(outcome);
  const sky = <Outdoor look="meadow" horizon={238} />;
  switch (level.mode) {
    case 'pollen':
      return (
        <>
          {sky}
          <CutFlower
            marks={marksFor([
              [setup.from, 'A'],
              [setup.to, 'B'],
            ])}
            onPart={(part) => onSet(setup.from === part ? 'to' : 'from', part)}
          />
          <Bee x={410} y={196} />
          <Lines
            x={62}
            y={196}
            text="A: collect B: drop"
            width={11}
            size={16}
          />
        </>
      );
    case 'tube':
      return (
        <>
          {sky}
          <CutFlower
            marks={marksFor([
              [setup.one, '1'],
              [setup.two, '2'],
              [setup.three, '3'],
            ])}
            tube={outcome === 'solved'}
          />
          <Lines
            x={62}
            y={196}
            text="1 to 3: the tube’s path"
            width={12}
            size={15}
          />
        </>
      );
    case 'jobs': {
      const names: Readonly<Record<string, string>> = {
        protect: 'Protects',
        makes: 'Makes pollen',
        holds: 'Holds ovules',
        attract: 'Attracts',
        catches: 'Catches pollen',
      };
      const entries = Object.entries(setup);
      return (
        <>
          {sky}
          <g transform="translate(-60 0)">
            <CutFlower
              marks={marksFor(
                entries.map(([, part], i) => [part, String(i + 1)]),
              )}
            />
          </g>
          {entries.map(([job], i) => (
            <Label
              key={job}
              x={342}
              y={200 + i * 22}
              size={15}
              anchor="start"
            >{`${i + 1} ${names[job]}`}</Label>
          ))}
        </>
      );
    }
    case 'design':
      return (
        <>
          {sky}
          <WholeFlower setup={setup} />
          {level.goal.by === 'wind' ? (
            <Wind x={330} y={50} />
          ) : (
            <Bee x={390} y={70} />
          )}
          {outcome === 'solved' && pollenDots(270, 90)}
          <Lines
            x={398}
            y={176}
            text={
              level.goal.by === 'wind'
                ? 'Pollinated by wind'
                : 'Pollinated by insects'
            }
            width={13}
            size={16}
          />
        </>
      );
    case 'record': {
      const bee = level.goal.bee !== undefined;
      return (
        <>
          {sky}
          <WholeFlower
            setup={
              bee
                ? {
                    petals: 'bright',
                    nectar: 'yes',
                    stamens: 'inside',
                    stigma: 'sticky',
                  }
                : {
                    petals: 'small',
                    nectar: 'no',
                    stamens: 'dangling',
                    stigma: 'feathery',
                  }
            }
          />
          {bee ? <Bee x={330} y={90} /> : <Wind x={320} y={46} />}
          {pollenDots(bee ? 330 : 290, 112)}
        </>
      );
    }
    case 'spread':
      return <Travel {...props} />;
    default: {
      const grown = outcome === 'solved';
      const dark = setup.light === 'dark';
      return (
        <>
          <Room look="greenhouse" floor={206} />
          {dark && (
            <rect width="480" height="260" fill="#2f3a47" opacity=".82" />
          )}
          {!dark && <circle cx="420" cy="48" r="24" fill="#ffc933" />}
          <path
            d="M100 160H380L356 210H124z"
            fill="#eef6fb"
            stroke="#5d7687"
            strokeWidth="4"
          />
          <path
            d="M112 172q14-18 34-6 18-16 36 0 20-16 38 0 20-14 38 0 18-14 36 0 18-12 34 0l30 6-8 20H122z"
            fill={setup.water === 'damp' ? '#b9dcee' : '#fff'}
            stroke="#c6d3db"
            strokeWidth="2"
          />
          {list(6).map((i) => (
            <g key={i} transform={`translate(${148 + i * 38} 168)`}>
              <ellipse rx="7" ry="5" fill="#9a5a2a" />
              {grown && (
                <path
                  d="M0-4V-46M0-46q-16-10-18 2 10 8 18-2zq16-10 18 2-10 8-18-2z"
                  data-part={dark ? 'pale-seedling' : 'green-seedling'}
                  // Leaves turn green only in light, so these stay pale.
                  stroke={dark ? '#cfc98a' : '#4b9a4f'}
                  strokeWidth={dark ? 3 : 4}
                  fill={dark ? '#e3d977' : '#5fb064'}
                />
              )}
            </g>
          ))}
          {setup.air === 'none' && (
            <path
              d="M88 212V110Q88 88 110 88H370q22 0 22 22V212"
              fill="none"
              stroke={dark ? '#cfe6f5' : '#5d7687'}
              strokeWidth="6"
            />
          )}
          <Label
            x={36}
            y={44}
            size={18}
            anchor="start"
            fill={dark ? '#fff' : ink}
          >{`${setup.warmth} °C`}</Label>
          <Label x={240} y={242} size={16} fill="#fff">
            {tested ? 'After five days' : 'Day 1'}
          </Label>
        </>
      );
    }
  }
}
