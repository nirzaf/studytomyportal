import { LIMBS, SLOTS, limbPosition } from '@studytomy/game-engine/bone-workshop';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';
import { Room } from './backdrops';

const bone = { fill: '#fbf6e9', stroke: '#8b7a5c', strokeWidth: 3 } as const;

function Bone({ length }: { length: number }) {
  return (
    <path
      d={`M-8 0a9 9 0 0 1 0-14 9 9 0 0 1 16 0 9 9 0 0 1 0 14V${length}a9 9 0 0 1 0 14 9 9 0 0 1-16 0 9 9 0 0 1 0-14z`}
      {...bone}
    />
  );
}

function Limb({ level, setup, outcome }: SceneProps) {
  const limb = String(level.goal.limb);
  const arm = limb === 'elbow';
  // Before a test, the limb rests in the position it needs to leave.
  const rest = level.goal.aim === 'bend' ? 0 : 1;
  const position = wasTested(outcome) ? limbPosition(limb, setup) : rest;
  const bent = position === null ? rest : position;
  const angle = bent === 0 ? 0 : arm ? -115 : 95;
  const muscle = (side: 1 | -1, state: unknown) => {
    const pulls = state === 'contract';
    return (
      <g>
        <path
          d={`M${240 + side * 9} 46Q${240 + side * 34} 88 ${240 + side * 9} 142`}
          fill="none"
          stroke="#c98b84"
          strokeWidth="4"
        />
        <ellipse
          cx={240 + side * 24}
          cy="90"
          rx={pulls ? 17 : 9}
          ry={pulls ? 25 : 38}
          fill={pulls ? '#c23b32' : '#e6a59e'}
          stroke="#7c211b"
          strokeWidth="2"
        />
      </g>
    );
  };
  return (
    <>
      <Room look="clinic" floor={260} />
      <rect x="196" y="6" width="88" height="22" rx="8" fill="#8fa3b0" />
      <g transform="translate(240 36)">
        <Bone length={92} />
      </g>
      {muscle(1, setup.front)}
      {muscle(-1, setup.back)}
      <g transform="translate(240 150)">
        <g
          className="ls-game-ease"
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <Bone length={70} />
          {arm ? (
            <circle cy="92" r="13" fill="#8fa3b0" />
          ) : (
            <path d="M-12 82h44q6 12-4 16h-40z" fill="#8fa3b0" />
          )}
        </g>
        {setup.joint === 'hinge' && (
          <circle r="12" cy="-3" fill="#f2b01e" stroke={ink} strokeWidth="3" />
        )}
        {setup.joint === 'ball' && (
          <>
            <circle
              r="13"
              cy="-3"
              fill="#6bb3d8"
              stroke={ink}
              strokeWidth="3"
            />
            <path
              d="M-18-12a20 20 0 0 1 36 0"
              fill="none"
              stroke={ink}
              strokeWidth="4"
            />
          </>
        )}
        {setup.joint === 'fixed' && (
          <rect
            x="-15"
            y="-13"
            width="30"
            height="20"
            rx="3"
            fill="#65717b"
            stroke={ink}
            strokeWidth="3"
          />
        )}
      </g>
      <Lines x={384} y={70} text={LIMBS[limb].front} width={17} />
      <Label x={384} y={114} size={16} fill="#8f1d16">
        {setup.front === 'contract' ? 'contracts' : 'relaxes'}
      </Label>
      <Lines x={92} y={70} text={LIMBS[limb].back} width={17} />
      <Label x={92} y={114} size={16} fill="#8f1d16">
        {setup.back === 'contract' ? 'contracts' : 'relaxes'}
      </Label>
      <Label
        x={12}
        y={246}
        size={15}
        anchor="start"
      >{`Goal: ${level.goal.aim} the ${limb}`}</Label>
    </>
  );
}

const partSpot: Readonly<Record<string, readonly [number, number]>> = {
  skull: [120, 48],
  ribs: [120, 122],
  spine: [120, 186],
  marrow: [97, 221],
  joints: [134, 198],
};

function Body({ used }: { used: readonly string[] }) {
  const on = (part: string) => (used.includes(part) ? '#ffd97a' : '#fbf6e9');
  return (
    <g>
      <rect x="20" y="10" width="200" height="240" rx="14" fill="#dbe7ee" />
      {/* Arms, collar bones and hips are drawn first, behind the parts to choose. */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {[
          { stroke: '#8b7a5c', width: 13 },
          { stroke: '#fbf6e9', width: 8 },
        ].map(({ stroke, width }) => (
          <g key={stroke} stroke={stroke} strokeWidth={width}>
            <path d="M84 92L64 140M156 92L176 140" />
            <path d="M62 146L54 188M178 146L186 188" strokeWidth={width - 2} />
            <path d="M118 84L88 89M122 84L152 89" strokeWidth={width - 4} />
          </g>
        ))}
        <path
          d="M54 194l-7 12M54 194l-2 15M54 194l4 14M186 194l7 12M186 194l2 15M186 194l-4 14"
          stroke="#8b7a5c"
          strokeWidth="4"
        />
      </g>
      <path
        d="M120 184Q104 172 94 178Q90 192 102 202Q112 206 116 214H124Q128 206 138 202Q150 192 146 178Q136 172 120 184z"
        fill="#fbf6e9"
        stroke="#8b7a5c"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {list(4).map((i) => (
        <path
          key={i}
          d={`M120 ${92 + i * 14}C${88 - (i % 3) * 2} ${84 + i * 14} ${82 + (i === 3 ? 4 : 0)} ${104 + i * 14} 113 ${108 + i * 13}M120 ${92 + i * 14}C${152 + (i % 3) * 2} ${84 + i * 14} ${158 - (i === 3 ? 4 : 0)} ${104 + i * 14} 127 ${108 + i * 13}`}
          fill="none"
          stroke={used.includes('ribs') ? '#d99a16' : '#8b7a5c'}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      ))}
      {list(12).map((i) => (
        <rect
          key={i}
          x="112"
          y={70 + i * 9.8}
          width="16"
          height="8"
          rx="3"
          fill={on('spine')}
          stroke="#8b7a5c"
          strokeWidth="1.6"
        />
      ))}
      <path
        d="M90 36Q90 8 120 8Q150 8 150 36Q150 46 143 51L141 62Q138 70 120 70Q102 70 99 62L97 51Q90 46 90 36z"
        fill={on('skull')}
        stroke="#8b7a5c"
        strokeWidth="3"
      />
      <ellipse cx="108" cy="38" rx="7.5" ry="8.5" fill={ink} />
      <ellipse cx="132" cy="38" rx="7.5" ry="8.5" fill={ink} />
      <path d="M120 44l-4 8h8z" fill={ink} />
      <path
        d="M104 59H136M110 56v7M116 56v7M124 56v7M130 56v7"
        fill="none"
        stroke="#8b7a5c"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M106 199L84 246M134 199L156 246"
        stroke="#8b7a5c"
        strokeWidth="15"
        strokeLinecap="round"
      />
      <path
        d="M106 199L84 246"
        stroke={used.includes('marrow') ? '#c23b32' : '#fbf6e9'}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M134 199L156 246"
        stroke="#fbf6e9"
        strokeWidth="9"
        strokeLinecap="round"
      />
      {[
        [106, 198],
        [134, 198],
        [84, 92],
        [156, 92],
        [63, 143],
        [177, 143],
      ].map(([x, y]) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r="7.5"
          fill={on('joints')}
          stroke="#8b7a5c"
          strokeWidth="3"
        />
      ))}
    </g>
  );
}

function Food({ id, x, label }: { id: string; x: number; label: string }) {
  const colour = {
    yoghurt: '#fff',
    cheese: '#f4c542',
    fortified: '#efe3c8',
    squash: '#f08a3c',
    jelly: '#d9486b',
    water: '#9fd3ec',
    beans: '#b5542f',
    egg: '#fff',
    lentils: '#c9803a',
    cucumber: '#8fc06a',
    melon: '#f29b8a',
    lettuce: '#7dbb58',
  }[id];
  const drink = ['squash', 'water', 'fortified', 'yoghurt'].includes(id);
  return (
    <g transform={`translate(${x} 128)`}>
      <ellipse
        cy="26"
        rx="58"
        ry="20"
        fill="#fff"
        stroke="#8fa3b0"
        strokeWidth="3"
      />
      {drink ? (
        <>
          <path
            d="M-20-34H20L14 26H-14z"
            fill="#f3f8fb"
            stroke="#5d7687"
            strokeWidth="3"
          />
          <path d="M-18-16H18L13 23H-13z" fill={colour} />
        </>
      ) : id === 'cheese' ? (
        <path
          d="M-34 20L30-14V20z"
          fill={colour}
          stroke="#a67c00"
          strokeWidth="3"
        />
      ) : id === 'egg' ? (
        <>
          <ellipse
            cy="14"
            rx="32"
            ry="16"
            fill="#fff"
            stroke="#b8c6d0"
            strokeWidth="2"
          />
          <circle cy="11" r="10" fill="#f4b41a" />
        </>
      ) : (
        list(9).map((i) => (
          <ellipse
            key={i}
            cx={-26 + (i % 5) * 13}
            cy={i < 5 ? 22 : 10}
            rx="9"
            ry="7"
            fill={colour}
            stroke={ink}
            strokeWidth="1"
          />
        ))
      )}
      <Label x={0} y={74} size={15}>
        {label}
      </Label>
    </g>
  );
}

/** One arm or leg, with an outline round it. */
const Bend = ({ d, colour }: { d: string; colour: string }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={ink} strokeWidth="11" />
    <path d={d} stroke={colour} strokeWidth="7" />
  </g>
);

const SKIN = '#c98f62';
const SHIRT = '#2f86bd';
/** Hands and feet reach a different place in each activity. */
const POSES: Readonly<Record<string, { arms: string[]; legs: string[] }>> = {
  skipping: {
    arms: ['M-9-22L-22-14L-32-20', 'M9-22L22-14L32-20'],
    legs: ['M-6 10L-10 24L-4 34', 'M6 10L12 23L8 34'],
  },
  dancing: {
    arms: ['M-9-22L-22-32L-26-48', 'M9-22L22-16L33-24'],
    legs: ['M-6 10L-10 28L-8 44', 'M6 10L20 20L16 34'],
  },
  running: {
    arms: ['M-9-22L-20-12L-28-20', 'M9-22L20-12L30-22'],
    legs: ['M-6 10L-14 26L-30 28', 'M6 10L20 18L18 38'],
  },
};

function Child({ activity }: { activity: string }) {
  const pose = POSES[activity];
  const outline = {
    stroke: ink,
    strokeWidth: 2.5,
    strokeLinejoin: 'round',
  } as const;
  const head = (
    <g>
      <circle cy="-44" r="15" fill={SKIN} {...outline} />
      <path
        d="M-15-43Q-18-62 0-62Q18-62 15-43Q8-52-3-52Q-12-51-15-43z"
        fill="#3a2418"
        {...outline}
      />
      <circle cx="-4" cy="-43" r="2" fill={ink} />
      <circle cx="7" cy="-43" r="2" fill={ink} />
      <path
        d={pose ? 'M-4-37Q2-32 8-37' : 'M-3-36H6'}
        fill="none"
        stroke={ink}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  );
  if (pose)
    return (
      <g transform="translate(400 128)" data-pose={activity}>
        {activity === 'skipping' && (
          <path
            d="M-32-20Q-66-84 0-86Q66-84 32-20"
            fill="none"
            stroke="#c23b32"
            strokeWidth="3"
          />
        )}
        {pose.legs.map((d) => (
          <Bend key={d} d={d} colour={SKIN} />
        ))}
        {pose.legs.map((d) => {
          const [x, y] = d.slice(d.lastIndexOf('L') + 1).split(' ');
          return (
            <ellipse
              key={d}
              cx={Number(x) + 3}
              cy={Number(y) + 2}
              rx="8"
              ry="5"
              fill="#c4523a"
              {...outline}
            />
          );
        })}
        <path
          d="M-12 2H12L15 18H3L0 12L-3 18H-15z"
          fill="#33475a"
          {...outline}
        />
        {pose.arms.map((d) => (
          <Bend key={d} d={d} colour={SKIN} />
        ))}
        <path
          d="M-9-29H9L15-19L11-14V6H-11V-14L-15-19z"
          fill={SHIRT}
          {...outline}
        />
        {head}
      </g>
    );
  return (
    <g transform="translate(396 124)" data-pose={activity}>
      <path
        d="M-34-14Q-34-24-24-24H-18V22H26V40H-34z"
        fill="#8fb3a0"
        {...outline}
      />
      <Bend d="M-2 16H20V38" colour="#33475a" />
      <ellipse cx="24" cy="42" rx="9" ry="5" fill="#c4523a" {...outline} />
      <path d="M-14-28H4Q10-10 10 22H-14z" fill={SHIRT} {...outline} />
      <g transform="translate(-4 2)">{head}</g>
      <g
        transform={
          activity === 'film' ? 'translate(30 -10)' : 'translate(26 -4)'
        }
      >
        <rect
          x="-13"
          y="-11"
          width="26"
          height="20"
          rx="3"
          fill={activity === 'film' ? '#33475a' : '#fff6df'}
          {...outline}
        />
        {activity === 'film' ? (
          <path d="M-4-6L5-1L-4 4z" fill="#f2c94c" />
        ) : (
          <path
            d={
              activity === 'drawing'
                ? 'M-9 5L-3-4L2 3L5-1L9 5M4-7h.1M10-14L4-4'
                : 'M0-10V8M-9-4h5M-9 1h5M4-4h5M4 1h5'
            }
            fill="none"
            stroke={activity === 'drawing' ? '#c4523a' : ink}
            strokeWidth={activity === 'drawing' ? 2.4 : 1.6}
            strokeLinecap="round"
          />
        )}
      </g>
      <Bend d="M0-18L4-4L18-2" colour={SKIN} />
    </g>
  );
}

export function Scene(props: SceneProps) {
  const { level, setup, outcome } = props;
  if (level.mode === 'move') return <Limb {...props} />;
  if (level.mode === 'plan')
    return (
      <>
        <Room look="kitchen" floor={150} />
        <Food id={String(setup.bone)} x={82} label="For bones" />
        <Food id={String(setup.muscle)} x={230} label="For muscles" />
        <Child activity={String(setup.activity)} />
        <Label x={400} y={202} size={15}>
          Activity
        </Label>
      </>
    );
  const used = Object.values(setup).map(String);
  return (
    <>
      <Room look="clinic" floor={260} />
      <Body used={used} />
      {Object.entries(setup).map(([slot, part], i, all) => {
        const y = 130 + (i - (all.length - 1) / 2) * (all.length > 4 ? 46 : 54);
        const [px, py] = partSpot[part];
        return (
          <g key={slot}>
            <path
              d={`M${px} ${py}L262 ${y}`}
              stroke="#b54708"
              strokeWidth="2.5"
              strokeDasharray="6 5"
            />
            <rect
              x="258"
              y={y - 20}
              width="214"
              height="40"
              rx="8"
              fill="#fff"
              stroke={outcome === 'solved' ? '#1d6b3a' : '#5d7687'}
              strokeWidth="3"
            />
            <Label x={365} y={y + 5} size={14}>
              {SLOTS[slot]}
            </Label>
          </g>
        );
      })}
    </>
  );
}
