import type { ReactNode } from 'react';
import { OBJECTS, circuit, glowReading } from '@studytomy/game-engine/circuit-town';
import { items } from '@studytomy/game-engine/level';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';
import { Room } from './backdrops';

const colours: Readonly<Record<string, string>> = {
  copper: '#c8743a',
  spoon: '#b7c3cc',
  foil: '#d5dde2',
  key: '#a9b5be',
  straw: '#ef7fa0',
  ruler: '#f0c33c',
  stick: '#a97b4b',
  band: '#8a5bb0',
  rod: '#cfeef5',
};

function Piece({ id }: { id: string }) {
  const fill = colours[id];
  const line = { stroke: ink, strokeWidth: 2 } as const;
  if (id === 'spoon')
    return (
      <path
        d="M-34-4H8q6-10 20-10t14 14-14 14T8 4H-34z"
        fill={fill}
        {...line}
      />
    );
  if (id === 'key')
    return (
      <g fill={fill} {...line}>
        <path d="M-6-4H40V12H32V4H24V10H16V4H-6z" />
        <circle cx="-18" r="14" />
        <circle cx="-20" r="5" fill="#fff" />
      </g>
    );
  if (id === 'band')
    return (
      <ellipse rx="36" ry="10" fill="none" stroke={fill} strokeWidth="7" />
    );
  if (id === 'copper')
    return (
      <path
        d="M-40 0q10-12 20 0t20 0 20 0 20 0"
        fill="none"
        stroke={fill}
        strokeWidth="6"
      />
    );
  return (
    <g>
      <rect
        x="-40"
        y={id === 'foil' ? -14 : -7}
        width="80"
        height={id === 'foil' ? 28 : 14}
        rx="3"
        fill={fill}
        {...line}
      />
      {id === 'ruler' &&
        list(8).map((i) => (
          <path
            key={i}
            d={`M${-32 + i * 9}-7v6`}
            stroke={ink}
            strokeWidth="2"
          />
        ))}
      {id === 'foil' && (
        <path
          d="M-30-10l14 20M-6-12l10 22M16-10l12 18"
          stroke="#8c9aa4"
          strokeWidth="2"
        />
      )}
    </g>
  );
}

function Lamp({ x, y, glow }: { x: number; y: number; glow: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {glow > 0 && (
        <circle
          cy="-20"
          r={18 + Math.min(glow, 3) * 7}
          fill="#ffd84d"
          opacity="0.55"
        />
      )}
      <circle
        cy="-20"
        r="17"
        fill={glow > 0 ? '#ffe98a' : '#eef2f5'}
        stroke={ink}
        strokeWidth="3"
      />
      <path
        d="M-7-14q3-14 7 0 4 14 7 0"
        fill="none"
        stroke={ink}
        strokeWidth="2"
        transform="translate(0 -4)"
      />
      <rect
        x="-9"
        y="-6"
        width="18"
        height="12"
        fill="#8fa3b0"
        stroke={ink}
        strokeWidth="2"
      />
    </g>
  );
}

function Loop({ level, setup, outcome, onSet }: SceneProps) {
  const {
    cells,
    lamps,
    switch: position,
    bridge,
    glow,
  } = circuit(level, setup);
  const shown = wasTested(outcome) ? glow : 0;
  const open = position === 'open';
  return (
    <>
      <rect width="480" height="260" fill={shown > 0 ? '#24364a' : '#dfe8ef'} />
      <path
        d="M194 206H70V66H410V206H286"
        fill="none"
        stroke={shown > 0 ? '#f0a35e' : '#a85a26'}
        strokeWidth="6"
      />
      {list(lamps).map((i) => (
        <Lamp
          key={i}
          x={240 + (i - (lamps - 1) / 2) * 90}
          y={66}
          glow={shown}
        />
      ))}
      {cells === 0 && (
        <rect
          x="58"
          y="112"
          width="24"
          height="48"
          fill={shown > 0 ? '#24364a' : '#dfe8ef'}
        />
      )}
      {list(cells).map((i) => (
        <g
          key={i}
          transform={`translate(70 ${136 + (i - (cells - 1) / 2) * 40})`}
        >
          <rect
            x="-13"
            y="-17"
            width="26"
            height="34"
            rx="3"
            fill="#33475a"
            stroke="#fff"
            strokeWidth="2"
          />
          <rect x="-5" y="-22" width="10" height="6" fill="#f2b01e" />
          <rect x="-13" y="-17" width="26" height="10" fill="#f2b01e" />
        </g>
      ))}
      <rect
        x="394"
        y="112"
        width="32"
        height="50"
        fill={shown > 0 ? '#24364a' : '#dfe8ef'}
      />
      <g
        className="ls-game-touch"
        onClick={() => onSet('switch', open ? 'closed' : 'open')}
      >
        <rect x="376" y="104" width="68" height="66" fill="transparent" />
        <path
          d={open ? 'M410 162L440 118' : 'M410 162V112'}
          stroke={shown > 0 ? '#fff' : ink}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle
          cx="410"
          cy="162"
          r="7"
          fill="#f2b01e"
          stroke={ink}
          strokeWidth="2"
        />
        <circle
          cx="410"
          cy="112"
          r="7"
          fill="#f2b01e"
          stroke={ink}
          strokeWidth="2"
        />
      </g>
      <g transform="translate(240 206)">
        <Piece id={bridge} />
      </g>
      <Label x={240} y={242} size={16} fill={shown > 0 ? '#fff' : ink}>
        {OBJECTS[bridge].name}
      </Label>
      <Label x={344} y={140} size={16} fill={shown > 0 ? '#fff' : ink}>
        {open ? 'Open' : 'Closed'}
      </Label>
      <Label
        x={136}
        y={140}
        size={15}
        fill={shown > 0 ? '#fff' : ink}
      >{`${cells} ${cells === 1 ? 'cell' : 'cells'}`}</Label>
      <Label x={240} y={140} size={16} fill={shown > 0 ? '#fff' : ink}>
        {wasTested(outcome)
          ? `Glow meter: ${glowReading(shown)}`
          : `Target glow: ${level.goal.want}`}
      </Label>
    </>
  );
}

const appliance: Readonly<Record<string, ReactNode>> = {
  torch: (
    <g>
      <path d="M52-26L104-54V54L52 26z" fill="#ffe98a" />
      <rect x="-60" y="-16" width="86" height="32" rx="6" fill="#33475a" />
      <path
        d="M26-16L52-28V28L26 16z"
        fill="#8fa3b0"
        stroke={ink}
        strokeWidth="3"
      />
      <rect x="-30" y="-22" width="20" height="8" fill="#c23b32" />
    </g>
  ),
  toaster: (
    <g>
      <rect
        x="-40"
        y="-56"
        width="80"
        height="50"
        rx="10"
        fill="#d9a25e"
        stroke="#8a5a22"
        strokeWidth="4"
      />
      <rect
        x="-62"
        y="-26"
        width="124"
        height="70"
        rx="14"
        fill="#c9d5dd"
        stroke={ink}
        strokeWidth="4"
      />
      <rect x="60" y="-6" width="12" height="18" fill={ink} />
      <path
        d="M-30-66q8-10 0-20M0-66q8-10 0-20M30-66q8-10 0-20"
        fill="none"
        stroke="#c23b32"
        strokeWidth="4"
      />
    </g>
  ),
  radio: (
    <g>
      <path d="M36-36L60-76" stroke={ink} strokeWidth="4" />
      <rect
        x="-68"
        y="-36"
        width="136"
        height="82"
        rx="12"
        fill="#b5542f"
        stroke={ink}
        strokeWidth="4"
      />
      <circle
        cx="-30"
        cy="6"
        r="26"
        fill="#f3ecdf"
        stroke={ink}
        strokeWidth="3"
      />
      <circle cx="-30" cy="6" r="9" fill={ink} />
      <rect x="10" y="-18" width="44" height="18" fill="#f3ecdf" />
      <circle cx="22" cy="24" r="8" fill="#f2b01e" />
      <circle cx="46" cy="24" r="8" fill="#f2b01e" />
    </g>
  ),
  fan: (
    <g>
      <path d="M0 0V60M-30 62H30" stroke={ink} strokeWidth="8" />
      <circle cy="-10" r="50" fill="#eef6fb" stroke={ink} strokeWidth="4" />
      {[0, 120, 240].map((turn) => (
        <path
          key={turn}
          d="M0-10q-22-34 0-42 24 8 0 42z"
          fill="#4aa3d6"
          transform={`rotate(${turn} 0 -10)`}
        />
      ))}
      <circle cy="-10" r="8" fill={ink} />
    </g>
  ),
};

export function Scene(props: SceneProps) {
  const { level, setup, outcome } = props;
  const tested = wasTested(outcome);
  if (level.mode === 'circuit') return <Loop {...props} />;
  if (level.mode === 'home')
    return (
      <>
        <rect width="480" height="260" fill="#f6efe2" />
        <rect y="204" width="480" height="56" fill="#b98a5b" />
        <g transform="translate(150 142)">{appliance[setup.appliance]}</g>
        <path
          d="M296 40h160q10 0 10 10v76q0 10-10 10H330l-20 20v-20h-14q-10 0-10-10V50q0-10 10-10z"
          fill="#fff"
          stroke="#5d7687"
          strokeWidth="3"
        />
        <Label x={376} y={78} size={16}>
          We need
        </Label>
        <Label x={376} y={110} size={24} fill="#8a3503">
          {String(level.goal.need)}
        </Label>
        <Label x={376} y={188} size={15}>
          {setup.action === level.solution.action && tested
            ? 'Safe choice'
            : 'Think: is it safe?'}
        </Label>
      </>
    );
  if (level.mode === 'wire') {
    const core = String(setup.core);
    const sleeve = String(setup.sleeve);
    return (
      <>
        <Room look="workshop" floor={260} furnished={false} />
        <rect
          x="150"
          y="82"
          width="250"
          height="84"
          rx="10"
          fill={colours[sleeve]}
          stroke={ink}
          strokeWidth="4"
        />
        <rect
          x="60"
          y="108"
          width="100"
          height="32"
          fill={colours[core]}
          stroke={ink}
          strokeWidth="3"
        />
        <ellipse
          cx="60"
          cy="124"
          rx="8"
          ry="16"
          fill={colours[core]}
          stroke={ink}
          strokeWidth="3"
        />
        <ellipse
          cx="150"
          cy="124"
          rx="12"
          ry="42"
          fill={colours[sleeve]}
          stroke={ink}
          strokeWidth="4"
        />
        <ellipse cx="150" cy="124" rx="6" ry="16" fill={colours[core]} />
        {tested && OBJECTS[core].conducts && (
          <path
            d="M72 74l-12 20h12l-8 18"
            fill="none"
            stroke="#b54708"
            strokeWidth="5"
          />
        )}
        <Label x={92} y={184} size={16}>
          Inside
        </Label>
        <Lines x={92} y={206} text={OBJECTS[core].name} size={15} width={16} />
        <Label x={290} y={196} size={16}>
          Outside
        </Label>
        <Lines
          x={290}
          y={218}
          text={OBJECTS[sleeve].name}
          size={15}
          width={26}
        />
        <Label x={300} y={58} size={16}>
          It must be safe to touch
        </Label>
      </>
    );
  }
  const objects = items(level.goal.objects);
  const step = 480 / objects.length;
  return (
    <>
      <Room look="lab" floor={174} furnished={false} />
      {objects.map((id, i) => {
        const x = step * (i + 0.5);
        return (
          <g key={id}>
            <Lamp x={x} y={78} glow={tested && OBJECTS[id].conducts ? 1 : 0} />
            <path
              d={`M${x - 9} 78H${x - 46}V140M${x + 9} 78H${x + 46}V140`}
              fill="none"
              stroke="#a85a26"
              strokeWidth="4"
            />
            <g transform={`translate(${x} 148)`}>
              <Piece id={id} />
            </g>
            <Lines x={x} y={196} text={OBJECTS[id].name} size={15} width={12} />
            <Label x={x} y={248} size={15} fill="#5b2500">
              {String(setup[id])}
            </Label>
          </g>
        );
      })}
    </>
  );
}
