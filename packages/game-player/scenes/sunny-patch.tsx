import { growth, potA } from '@studytomy/game-engine/sunny-patch';
import type { Setup } from '@studytomy/game-engine/types';
import { Label, ink, list, wasTested, type SceneProps } from '../scene-kit';
import { Outdoor, Room } from './backdrops';

/** A pot with a plant whose height, colour and droop come from the growth model. */
function Pot({
  x,
  setup,
  height,
  title,
}: {
  x: number;
  setup: Setup;
  height: number | null;
  title: string;
}) {
  const tall = height === null ? 16 : 14 + height * 14;
  const pale = setup.light === 'dark' && height !== null;
  const green = height === 0 ? '#a58b4a' : pale ? '#c3cf8a' : '#4b9a4f';
  const water = Number(setup.water);
  return (
    <g>
      <rect
        x={x - 88}
        y="18"
        width="176"
        height="180"
        rx="10"
        fill={setup.light === 'dark' ? '#4b5661' : '#d5ecf8'}
        stroke="#7b5b36"
        strokeWidth="6"
      />
      {setup.light === 'bright' && (
        <circle cx={x + 58} cy="48" r="17" fill="#ffc933" />
      )}
      <g transform={`translate(${x} 158)`}>
        {[-20, 0, 20].map((dx) => (
          <g
            key={dx}
            transform={`translate(${dx} 0) rotate(${height !== null && height < 3 ? dx * 1.4 + 18 : dx / 4})`}
          >
            <path d={`M0 0V${-tall}`} stroke={green} strokeWidth="4" />
            <path
              d={`M0 ${-tall}q-14-8-16 4 10 6 16-4zq14-8 16 4-10 6-16-4z`}
              fill={green}
            />
          </g>
        ))}
        <path
          d="M-38 0H38L30 36H-30z"
          fill="#b95a2c"
          stroke="#6b2f12"
          strokeWidth="3"
        />
      </g>
      <Label
        x={x - 78}
        y={42}
        size={15}
        anchor="start"
        fill={setup.light === 'dark' ? '#fff' : ink}
      >{`${setup.warmth} °C`}</Label>
      <Label x={x} y={220} size={16}>
        {title}
      </Label>
      {list(6).map((i) => (
        <path
          key={i}
          d={`M${x - 45 + i * 18} 228q8 11 0 16-8-5 0-16z`}
          fill={i < water / 10 ? '#2f86bd' : '#d4dde3'}
        />
      ))}
    </g>
  );
}

const jobParts = (trouble: string, setup: Setup) => {
  const chosen = (part: string) => (setup.part === part ? '#b54708' : 'none');
  const gone = (part: string) => trouble === part;
  const droop = trouble === 'roots' || trouble === 'stem';
  return (
    <g transform="translate(200 0)">
      <g transform={trouble === 'stem' ? 'rotate(38 0 150)' : undefined}>
        <path d="M0 176V70" stroke="#3f8a4d" strokeWidth="9" />
        {!gone('leaves') &&
          [
            [1, 130],
            [-1, 112],
            [1, 92],
          ].map(([side, y]) => (
            <path
              key={y}
              d={`M0 ${y}q${side * 30} ${droop ? 14 : -26} ${side * 54} ${droop ? 34 : -6}q${side * -30} ${droop ? 6 : 18} ${side * -54} ${droop ? -34 : 6}z`}
              fill={droop ? '#8fae57' : '#4b9a4f'}
            />
          ))}
        {gone('leaves') &&
          [
            [1, 130],
            [-1, 112],
            [1, 92],
          ].map(([side, y]) => (
            <path
              key={y}
              d={`M0 ${y}l${side * 12}-5`}
              stroke="#3f8a4d"
              strokeWidth="4"
            />
          ))}
        {gone('flower') ? (
          <path d="M0 70l7-9" stroke="#3f8a4d" strokeWidth="6" />
        ) : (
          <g transform="translate(0 60)">
            {list(6).map((i) => (
              <ellipse
                key={i}
                cy="-15"
                rx="9"
                ry="14"
                fill="#e2574c"
                transform={`rotate(${i * 60})`}
              />
            ))}
            <circle r="9" fill="#f2b01e" />
          </g>
        )}
      </g>
      <path
        d={
          gone('roots')
            ? 'M0 176v12M0 180l-9 8'
            : 'M0 176v50M0 186l-34 28M0 186l34 28M0 204l-20 30M0 204l20 30'
        }
        stroke="#e9d3b0"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect
        x="-78"
        y="182"
        width="156"
        height="66"
        rx="8"
        fill="none"
        stroke={chosen('roots')}
        strokeWidth="4"
        strokeDasharray="8 6"
      />
      <rect
        x="-20"
        y="86"
        width="40"
        height="88"
        rx="8"
        fill="none"
        stroke={chosen('stem')}
        strokeWidth="4"
        strokeDasharray="8 6"
      />
      <rect
        x="-70"
        y="80"
        width="140"
        height="80"
        rx="8"
        fill="none"
        stroke={chosen('leaves')}
        strokeWidth="4"
        strokeDasharray="8 6"
      />
      <circle
        cy="56"
        r="36"
        fill="none"
        stroke={chosen('flower')}
        strokeWidth="4"
        strokeDasharray="8 6"
      />
    </g>
  );
};

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'grow' || level.mode === 'fair') {
    const plain = { ...level, goal: {} };
    return (
      <>
        <Room look="greenhouse" floor={260} />
        {level.mode === 'fair' ? (
          <>
            <Pot
              x={125}
              setup={potA}
              height={tested ? growth(plain, potA) : null}
              title="Pot A"
            />
            <Pot
              x={355}
              setup={setup}
              height={tested ? growth(plain, setup) : null}
              title="Pot B"
            />
          </>
        ) : (
          <>
            <Pot
              x={170}
              setup={setup}
              height={tested ? growth(level, setup) : null}
              title={tested ? 'After one week' : 'Day 1'}
            />
            <rect
              x="300"
              y="60"
              width="150"
              height="86"
              rx="8"
              fill="#fff"
              stroke="#b99f77"
              strokeWidth="3"
            />
            <Label x={375} y={90} size={16}>
              Water each day
            </Label>
            <Label
              x={375}
              y={122}
              size={19}
            >{`${level.goal.min} to ${level.goal.max} ml`}</Label>
          </>
        )}
      </>
    );
  }
  const soil = (
    <>
      <Outdoor look="meadow" horizon={172} sun={[430, 42]} />
      <rect y="178" width="480" height="82" fill="#7b5233" />
      <path
        d="M0 178q20 8 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0z"
        fill="#8cc06f"
      />
      <path
        d="M40 214h7M110 240h9M168 206h6M322 246h8M372 208h7M438 230h9M20 250h6M456 200h6"
        stroke="#a5784f"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </>
  );
  if (level.mode === 'job')
    return (
      <>
        {soil}
        {jobParts(String(level.goal.trouble), setup)}
        <Label x={330} y={228} size={16} fill="#fff" anchor="start">
          Wet soil
        </Label>
        {(['flower', 'leaves', 'stem', 'roots'] as const).map((part) => (
          <rect
            key={part}
            className="ls-game-touch"
            x={part === 'stem' ? 186 : 130}
            y={{ flower: 20, leaves: 92, stem: 92, roots: 184 }[part]}
            width={part === 'stem' ? 28 : 140}
            height={{ flower: 70, leaves: 78, stem: 78, roots: 70 }[part]}
            fill="transparent"
            onClick={() => onSet('part', part)}
          />
        ))}
      </>
    );
  const order = ['first', 'second', 'third'].map((key) => String(setup[key]));
  const spot = {
    roots: [240, 214],
    stem: [240, 140],
    leaves: [300, 84],
  } as const;
  const ok = outcome === 'solved';
  return (
    <>
      {soil}
      <path
        d="M240 176V60"
        stroke={ok ? '#2f86bd' : '#4b9a4f'}
        strokeWidth="14"
      />
      <path
        d="M240 104q26-44 78-30-20 40-78 30zM240 124q-26-44-78-30 20 40 78 30z"
        fill={ok ? '#5aa9d6' : '#4b9a4f'}
      />
      <path
        d="M240 176v52M240 188l-40 30M240 188l40 30M240 208l-22 32M240 208l22 32"
        stroke={ok ? '#8fc9ea' : '#e9d3b0'}
        strokeWidth="6"
        strokeLinecap="round"
      />
      {list(5).map((i) => (
        <circle
          key={i}
          cx={60 + i * 28}
          cy={216 + (i % 2) * 18}
          r="5"
          fill="#5aa9d6"
        />
      ))}
      {(['roots', 'stem', 'leaves'] as const).map((part) => {
        const places = order.flatMap((item, i) =>
          item === part ? [i + 1] : [],
        );
        const [x, y] = spot[part];
        return places.map((place, i) => (
          <g
            key={`${part}-${place}`}
            transform={`translate(${x + i * 34} ${y})`}
          >
            <circle r="15" fill="#01304c" stroke="#fff" strokeWidth="3" />
            <text
              y="6"
              textAnchor="middle"
              fontSize="17"
              fontWeight="700"
              fill="#fff"
            >
              {place}
            </text>
          </g>
        ));
      })}
      <Label x={24} y={36} size={16} anchor="start">
        {level.goal.back === 'yes'
          ? 'Drop is in the leaf'
          : 'Drop is in the soil'}
      </Label>
    </>
  );
}
