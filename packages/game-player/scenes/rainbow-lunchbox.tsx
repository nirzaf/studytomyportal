import {
  AMOUNT_SHORT,
  FOOD_LABELS,
  GROUP_SHORT,
  HELPER_SHORT,
  MEAL_SHORT,
  NEED_SHORT,
} from '@studytomy/game-engine/rainbow-lunchbox';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';
import { Outdoor } from './backdrops';

/** A drawing of each food, about 50 wide, centred on 0 0. */
function FoodIcon({ food }: { food: string }) {
  const line = {
    stroke: ink,
    strokeWidth: 2,
    strokeLinejoin: 'round',
  } as const;
  if (food === 'apple')
    return (
      <g {...line}>
        <path
          d="M0-9c-7-6-18-2-17 9c1 10 8 17 13 15q4-1 8 0c5 2 12-5 13-15c1-11-10-15-17-9z"
          fill="#e2574c"
        />
        <path d="M0-9q0-7 4-10" fill="none" />
        <path d="M3-13q5-7 12-4q-4 7-12 4z" fill="#5da85f" />
        <path d="M-11-4q2-4 6-4" fill="none" stroke="#fff" />
      </g>
    );
  if (food === 'banana')
    return (
      <path
        d="M-22-8q8 14 26 10q12-3 16-14l4 2q-1 16-16 22q-22 6-32-16z"
        fill="#ffd34d"
        {...line}
      />
    );
  if (food === 'bread')
    return (
      <g {...line}>
        <path d="M-22 10q-5-20 22-22q27 2 22 22q-22 6-44 0z" fill="#d99a52" />
        <path
          d="M-10-7q4 4 2 9M2-9q4 5 2 10M13-5q3 4 1 8"
          fill="none"
          stroke="#fbe6c5"
        />
      </g>
    );
  if (food === 'egg')
    return (
      <g {...line}>
        <path d="M0-17q15 13 15 21a15 13 0 0 1-30 0q0-8 15-21z" fill="#fff" />
        <circle cy="5" r="8" fill="#ffc933" />
      </g>
    );
  if (food === 'cheese')
    return (
      <g {...line}>
        <path d="M-22 2L16-14q8 5 8 16v10h-46z" fill="#ffd34d" />
        <path d="M-22 2h46" fill="none" />
        <circle cx="-8" cy="7" r="3" fill="#f0b429" />
        <circle cx="8" cy="8" r="2.5" fill="#f0b429" />
      </g>
    );
  if (food === 'rice' || food === 'lentils' || food === 'beans')
    return (
      <g {...line}>
        <path
          d="M-20-1q20-22 40 0z"
          fill={
            food === 'rice' ? '#fff' : food === 'beans' ? '#c8663d' : '#d98a3d'
          }
        />
        <path d="M-24-1h48q-3 17-16 18h-16q-13-1-16-18z" fill="#5b9fc4" />
        <path
          d="M-11-6l4-2M-2-8l4 1M7-6l4-1M-6-3l4 1M3-3l4-1"
          stroke={food === 'rice' ? '#b9b2a0' : '#7c3d16'}
          strokeLinecap="round"
        />
      </g>
    );
  if (food === 'carrot')
    return (
      <g fill="#f28c28" {...line}>
        <rect x="-20" y="-10" width="8" height="26" rx="3" />
        <rect x="-9" y="-14" width="8" height="30" rx="3" />
        <rect x="2" y="-11" width="8" height="27" rx="3" />
        <rect x="13" y="-14" width="8" height="30" rx="3" />
      </g>
    );
  if (food === 'yoghurt')
    return (
      <g {...line}>
        <path d="M-15-10h30l-4 26h-22z" fill="#cfe8f5" />
        <path d="M-17-10q4-8 11-4q5-8 11 0q8-4 12 4z" fill="#fff" />
        <circle cy="3" r="5" fill="#e2574c" />
      </g>
    );
  if (food === 'cucumber')
    return (
      <g {...line}>
        {[-14, 14, 0].map((x) => (
          <g key={x} transform={`translate(${x} ${x ? -2 : 5})`}>
            <circle r="11" fill="#dff2c4" stroke="#3f8a45" strokeWidth="3" />
            <path
              d="M0-5v2M-4 3l1-2M4 3l-1-2"
              stroke="#8fbf6a"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>
    );
  if (food === 'spread')
    return (
      <g {...line}>
        <path d="M-22-6h44l-4 20h-36z" fill="#9cc46b" />
        <path d="M-20-6q6-10 16-5q8-8 14-1q8-2 10 6z" fill="#ffe9a0" />
      </g>
    );
  if (food === 'pasta')
    return (
      <g fill="#f6cf6d" {...line}>
        {[
          [-12, -5, -20],
          [12, -4, 24],
          [0, 9, 0],
        ].map(([x, y, r]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) rotate(${r})`}
            d="M-13-7l10 4h6l10-4v14l-10-4h-6l-10 4z"
          />
        ))}
      </g>
    );
  if (food === 'sweet')
    return (
      <g {...line}>
        <path d="M-20 12v-9a8 8 0 0 1 16 0v9z" fill="#e2574c" />
        <path d="M4 12v-9a8 8 0 0 1 16 0v9z" fill="#5da85f" />
        <path d="M-8 4v-11a8 8 0 0 1 16 0v11z" fill="#f2b01e" />
      </g>
    );
  if (food === 'oil')
    return (
      <g {...line}>
        <path d="M-4-19h8v8q7 4 7 11v16h-22v-16q0-7 7-11z" fill="#e4d06a" />
        <rect x="-5" y="-22" width="10" height="5" rx="1.5" fill="#7b5b36" />
        <path d="M-7 2h14v8h-14z" fill="#fffdf4" strokeWidth="1.5" />
      </g>
    );
  if (food === 'fish')
    return (
      <g {...line}>
        <path
          d="M10 0l14-11v22zM-22 0q14-17 34 0q-20 17-34 0z"
          fill="#7fb0c8"
        />
        <circle cx="-13" cy="-2" r="2" fill={ink} stroke="none" />
        <path d="M-6-7q4 7 0 14" fill="none" />
      </g>
    );
  return (
    <g {...line}>
      <ellipse rx="22" ry="14" fill="#c99b62" />
      <path
        d="M-10-3h2M2 5h2M9-4h2M-3-7h2"
        stroke="#8a6234"
        strokeLinecap="round"
      />
    </g>
  );
}

function Bea({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse
        cx="-6"
        cy="-26"
        rx="20"
        ry="12"
        fill="#dff2fb"
        stroke={ink}
        strokeWidth="2"
        transform="rotate(-24)"
      />
      <ellipse
        cx="16"
        cy="-26"
        rx="18"
        ry="11"
        fill="#dff2fb"
        stroke={ink}
        strokeWidth="2"
        transform="rotate(24)"
      />
      <ellipse rx="30" ry="24" fill="#f7c948" stroke={ink} strokeWidth="3" />
      <path d="M-10-22v44M6-24v48" stroke={ink} strokeWidth="8" />
      <circle cx="20" cy="-6" r="4" fill={ink} />
      <path
        d="M18 6q6 5 12 0"
        stroke={ink}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M-30 0l-14 4 14 6z" fill={ink} />
    </g>
  );
}

function Meadow() {
  return (
    <>
      <Outdoor look="meadow" horizon={214} sun={[438, 36]} />
      {list(7).map((i) => (
        <g
          key={i}
          transform={`translate(${34 + i * 66} ${232 + (i % 2) * 12})`}
        >
          <circle r="6" fill={['#e2574c', '#f2b01e', '#9b7ede'][i % 3]} />
          <circle r="2.5" fill="#fff" />
        </g>
      ))}
    </>
  );
}

/** What is on the plate beside the fruit and vegetables. */
function Meal({ kind }: { kind: string }) {
  if (kind === 'sweets')
    return (
      <g stroke={ink} strokeWidth="2" strokeLinejoin="round">
        <path d="M-9-2L-18-9V7zM9-2L18-9V7z" fill="#f28bb0" />
        <circle cy="-1" r="10" fill="#e2574c" />
        <path d="M-6-7Q2-2-3 7M4-9Q9 0 5 7" fill="none" stroke="#fff" />
      </g>
    );
  if (kind === 'single')
    return (
      <g stroke={ink} strokeWidth="2">
        <path
          d="M-14 12V-4Q-19-14-8-15H8Q19-14 14-4V12z"
          fill="#e8b46a"
          strokeLinejoin="round"
        />
        <path d="M-9 7V-4Q-12-10-5-10H5Q12-10 9-4V7z" fill="#fbe7c0" />
      </g>
    );
  if (kind === 'rainbow')
    return (
      <g stroke={ink} strokeWidth="2" strokeLinejoin="round">
        <path d="M0 0V-17A17 17 0 0 1 14.7 8.5z" fill="#f2c94c" />
        <path d="M0 0L14.7 8.5A17 17 0 0 1-14.7 8.5z" fill="#c9764f" />
        <path d="M0 0L-14.7 8.5A17 17 0 0 1 0-17z" fill="#dcecf5" />
      </g>
    );
  return (
    <circle
      r="16"
      fill="none"
      stroke="#8a97a0"
      strokeWidth="2"
      strokeDasharray="4 4"
    />
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'groups') {
    const foods = String(level.goal.foods ?? '').split(',');
    const colours = ['#fde8e8', '#fff3d6', '#e2f2df'];
    return (
      <>
        <Meadow />
        <Bea x={52} y={56} />
        <Label x={268} y={36} size={18}>
          Pack each food in its group
        </Label>
        {['a', 'b', 'c'].map((key, i) => (
          <g key={key}>
            <rect
              x={86 + i * 128}
              y="58"
              width="118"
              height="138"
              rx="14"
              fill={colours[i]}
              stroke="#7b5b36"
              strokeWidth="5"
            />
            <ellipse
              cx={145 + i * 128}
              cy="88"
              rx="36"
              ry="24"
              fill="#fff"
              stroke="#d9c8a3"
              strokeWidth="3"
            />
            <g transform={`translate(${145 + i * 128} 86)`}>
              <FoodIcon food={foods[i]} />
            </g>
            <Lines
              x={145 + i * 128}
              y={128}
              text={FOOD_LABELS[foods[i]] ?? 'Food'}
              size={15}
              width={16}
            />
            <rect
              x={98 + i * 128}
              y="148"
              width="94"
              height="38"
              rx="10"
              fill="#01304c"
            />
            <Lines
              x={145 + i * 128}
              y={171}
              text={GROUP_SHORT[String(setup[key])] ?? 'Group'}
              size={15}
              width={14}
              fill="#fff"
            />
          </g>
        ))}
        <Label x={268} y={228} size={16}>
          {tested && outcome === 'solved'
            ? 'All sorted!'
            : 'Fruit & veg, starchy, protein, dairy, oils'}
        </Label>
      </>
    );
  }
  if (level.mode === 'balance') {
    const veg = Number(setup.veg);
    const water = Number(setup.water);
    const fill = Math.round((water / 500) * 118);
    return (
      <>
        <Meadow />
        <Bea x={56} y={58} />
        <circle
          cx="196"
          cy="122"
          r="80"
          fill="#fff"
          stroke="#7b5b36"
          strokeWidth="5"
        />
        <circle
          cx="196"
          cy="122"
          r="58"
          fill="#fdf6e3"
          stroke="#d9c8a3"
          strokeWidth="3"
        />
        {list(5).map((i) => (
          <g
            key={i}
            transform={`translate(${158 + (i % 3) * 38} ${98 + Math.floor(i / 3) * 44})`}
          >
            <circle
              r="16"
              fill={i < veg ? '#4b9a4f' : '#e3e8ea'}
              stroke={ink}
              strokeWidth="2"
            />
            {i < veg && (
              <path
                d="M0-16q4-10 14-10-2 10-14 10z"
                fill="#7fce6e"
                stroke={ink}
                strokeWidth="2"
              />
            )}
          </g>
        ))}
        <g transform="translate(234 142)" data-part={`meal-${setup.meal}`}>
          <Meal kind={String(setup.meal)} />
        </g>
        <Lines
          x={196}
          y={228}
          text={`${MEAL_SHORT[String(setup.meal)] ?? 'Meal'} · fruit and veg: ${veg}`}
          size={16}
          width={40}
        />
        <g>
          <rect
            x="356"
            y="52"
            width="58"
            height="142"
            rx="16"
            fill="#eaf6fd"
            stroke="#2f86bd"
            strokeWidth="5"
          />
          <rect
            x="361"
            y={189 - fill}
            width="48"
            height={fill}
            rx="10"
            fill="#2f86bd"
          />
          <rect x="372" y="34" width="26" height="20" rx="5" fill="#01304c" />
          <Label x={385} y={228} size={16}>{`${water} ml water`}</Label>
        </g>
        <rect
          className="ls-game-touch"
          x="340"
          y="40"
          width="92"
          height="170"
          fill="transparent"
          onClick={() => onSet('water', water >= 500 ? 0 : water + 100)}
        />
      </>
    );
  }
  const cards = [
    ['Body needs', NEED_SHORT[String(setup.need)] ?? 'Need', '#fde8e8'],
    ['Helped by', HELPER_SHORT[String(setup.helper)] ?? 'Food', '#fff3d6'],
    ['Amount', AMOUNT_SHORT[String(setup.amount)] ?? 'Amount', '#e2f2df'],
  ] as const;
  return (
    <>
      <Meadow />
      <Bea x={240} y={62} />
      {cards.map(([title, value, colour], i) => (
        <g key={title}>
          <rect
            x={42 + i * 142}
            y="116"
            width="128"
            height="88"
            rx="14"
            fill={colour}
            stroke="#7b5b36"
            strokeWidth="4"
          />
          <Label x={106 + i * 142} y={146} size={15}>
            {title}
          </Label>
          <Lines x={106 + i * 142} y={174} text={value} size={16} width={13} />
        </g>
      ))}
      <Label x={240} y={238} size={16}>
        {tested && outcome === 'solved'
          ? 'Bea feels strong and well!'
          : 'Energy, growing, repairing, water'}
      </Label>
    </>
  );
}
