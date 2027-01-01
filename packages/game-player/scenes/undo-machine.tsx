import type { ReactNode } from 'react';
import {
  reaction,
  mixObservation,
  undoObservation,
  rustObservation,
} from '@studytomy/game-engine/undo-machine';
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

/** Each material before the change, and after it. */
function Stuff({ id, undone }: { id: string; undone: boolean }) {
  switch (id) {
    case 'ice':
      return undone ? (
        <path
          d="M-32-26H20L34-38V14L20 28H-32zM-32-26l14-12H34M20-26V28"
          fill="#cfeef9"
          stroke="#4d8fb0"
          strokeWidth="3"
        />
      ) : (
        <path
          d="M-56 20q6-20 40-16 18-16 40 0 32-4 32 16-54 16-112 0z"
          fill="#6bb7e0"
        />
      );
    case 'salt':
      return (
        <g>
          <path
            d="M-42-36V26H42V-36"
            fill="none"
            stroke="#5d7687"
            strokeWidth="5"
          />
          {undone ? (
            <path
              d="M-34 24q34-34 68 0z"
              fill="#fff"
              stroke="#8fa3b0"
              strokeWidth="2"
            />
          ) : (
            <path d="M-39-18H39V23H-39z" fill="#8cc8ea" />
          )}
        </g>
      );
    case 'butter':
      return undone ? (
        <path
          d="M-46 22q4-26 46-28 40 4 46 28z"
          fill="#ffe48a"
          stroke="#c79a1a"
          strokeWidth="3"
        />
      ) : (
        <path
          d="M-42-14H28L42-26V10L28 24H-42zM-42-14l14-12H42M28-14V24"
          fill="#ffd75c"
          stroke="#a67c00"
          strokeWidth="3"
        />
      );
    default:
      return (
        <g>
          <path
            d="M-38-30q38-20 76 0 12 14-2 22V34H-36V-8q-14-8-2-22z"
            fill="#3a2a20"
            stroke="#1c120c"
            strokeWidth="4"
          />
          <path d="M-22-14h44v34h-44z" fill="#5a4232" />
          <path
            d="M-20-54q8-8 0-18M10-54q8-8 0-18"
            fill="none"
            stroke="#8b949b"
            strokeWidth="4"
          />
        </g>
      );
  }
}

function Panel({
  x,
  title,
  children,
  verdict,
}: {
  x: number;
  title: string;
  children: ReactNode;
  verdict: string;
}) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect
        x="-108"
        y="14"
        width="216"
        height="232"
        rx="12"
        fill="#fff"
        stroke="#b08a4a"
        strokeWidth="5"
      />
      <Label x={0} y={42} size={16}>
        {title}
      </Label>
      <g transform="translate(0 134)">{children}</g>
      <rect x="-92" y="206" width="184" height="30" rx="15" fill="#01304c" />
      <Label x={0} y={227} size={15} fill="#fff">
        {verdict}
      </Label>
    </g>
  );
}

const flame = (
  <path
    d="M0 14q-18-14-6-34 6 6 6-14 22 22 8 44-2 6-8 4z"
    fill="#f28a1c"
    stroke="#c2410c"
    strokeWidth="2"
  />
);
function PairPicture({ scene, side }: { scene: string; side: 'a' | 'b' }) {
  if (scene === 'candle')
    return (
      <g>
        <rect
          x="-24"
          y="-14"
          width="48"
          height="72"
          fill="#f7efd7"
          stroke="#b9a66a"
          strokeWidth="3"
        />
        {side === 'a' ? (
          <path
            d="M-24-14q10 40 14 0 6 26 14 0 6 50 20 0"
            fill="#fffaf0"
            stroke="#b9a66a"
            strokeWidth="3"
          />
        ) : (
          <>
            <path d="M0-14V-24" stroke={ink} strokeWidth="3" />
            <g transform="translate(0 -36)">{flame}</g>
            <path
              d="M22-56q10-10 0-20"
              fill="none"
              stroke="#6b747b"
              strokeWidth="4"
            />
          </>
        )}
      </g>
    );
  if (scene === 'cake')
    return side === 'a' ? (
      <path
        d="M-66 30q0-26 30-24 8-30 34-24 28-6 32 22 36-2 36 26-66 20-132 0z"
        fill="#6b3d22"
        stroke="#3b1f0e"
        strokeWidth="3"
      />
    ) : (
      <g>
        <rect
          x="-60"
          y="-16"
          width="120"
          height="54"
          rx="8"
          fill="#e0ac5c"
          stroke="#8a5a22"
          strokeWidth="4"
        />
        {list(10).map((i) => (
          <circle
            key={i}
            cx={-48 + ((i * 23) % 96)}
            cy={-6 + ((i * 17) % 34)}
            r="4"
            fill="#f7dfae"
          />
        ))}
      </g>
    );
  return side === 'a' ? (
    <g>
      <path
        d="M-40 38V2q0-26 36-26T32 2l22-18 8 8L32 26V38z"
        fill="#7b8894"
        stroke={ink}
        strokeWidth="4"
      />
      <path d="M-22-22q18-26 36 0" fill="none" stroke={ink} strokeWidth="6" />
      <path
        d="M56-22q10-10 0-20M70-26q10-10 0-20"
        fill="none"
        stroke="#8fb6cc"
        strokeWidth="4"
      />
    </g>
  ) : (
    <g>
      <rect x="-62" y="20" width="124" height="22" rx="11" fill="#5a3b22" />
      {[-34, 0, 34].map((x) => (
        <g key={x} transform={`translate(${x} 4)`}>
          {flame}
        </g>
      ))}
      <path
        d="M-20-50q12-10 0-24M20-50q12-10 0-24"
        fill="none"
        stroke="#6b747b"
        strokeWidth="4"
      />
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'undo') {
    const change = String(level.goal.change);
    const observation = undoObservation(level, setup);
    const undone = tested && observation.undone;
    return (
      <>
        <Room look="kitchen" floor={260} />
        <rect
          x="70"
          y="40"
          width="250"
          height="190"
          rx="20"
          fill="#c99a45"
          stroke="#7a5716"
          strokeWidth="6"
        />
        <rect
          x="98"
          y="64"
          width="194"
          height="130"
          rx="12"
          fill="#fdfaf2"
          stroke="#7a5716"
          strokeWidth="5"
        />
        <g transform="translate(195 140)">
          <Stuff id={change} undone={undone} />
        </g>
        {[96, 130, 164].map((x) => (
          <circle key={x} cx={x + 60} cy="212" r="6" fill="#7a5716" />
        ))}
        <g transform="translate(368 200)">
          <path
            className="ls-game-ease"
            d="M0 0V-92"
            stroke="#33475a"
            strokeWidth="9"
            strokeLinecap="round"
            style={{ transform: `rotate(${tested ? 40 : 0}deg)` }}
          />
          <circle r="15" fill="#7a5716" />
        </g>
        <g data-observation={tested ? observation.label : undefined}>
          <Label x={400} y={48} size={17}>
            {tested ? observation.label : ''}
          </Label>
        </g>
        <Lines
          x={400}
          y={76}
          text={
            {
              cool: 'Cool',
              warm: 'Warm',
              evaporate: 'Evaporate',
              none: 'Stop',
            }[String(setup.action)] ?? ''
          }
          size={18}
          fill="#8a3503"
        />
      </>
    );
  }
  if (level.mode === 'mix') {
    const result = reaction(setup);
    const gas = tested && result === 'gas';
    return (
      <>
        <Room look="kitchen" floor={224} />
        <path
          d="M218 74h44v40q42 20 42 62v32q0 16-16 16h-96q-16 0-16-16v-32q0-42 42-62z"
          fill="#f8fcff"
          stroke="#5d7687"
          strokeWidth="5"
        />
        <path
          d="M180 170h120v36q0 14-14 14h-92q-14 0-14-14z"
          fill={
            { water: '#8cc8ea', vinegar: '#ecd9a4', oil: '#e8bd3a' }[
              String(setup.liquid)
            ]
          }
        />
        {!(tested && result === 'dissolves') && !gas && (
          <path
            d="M200 218q40-24 80 0z"
            fill={setup.powder === 'sand' ? '#d9a441' : '#fff'}
            stroke="#8fa3b0"
            strokeWidth="2"
          />
        )}
        {gas &&
          scatter(16, 192, 146, 96, 64).map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={4 + (i % 3)}
              fill="#fff"
              stroke="#8fa3b0"
            />
          ))}
        {gas ? (
          <path
            d="M224 76q-52-20-46-50 8-24 62-24t62 24q6 30-46 50z"
            fill="#d9486b"
            stroke="#8a1f3d"
            strokeWidth="3"
          />
        ) : (
          <path
            d="M222 74q-10-24 4-26 16-4 14 14 26-4 20 12z"
            fill="#d9486b"
            stroke="#8a1f3d"
            strokeWidth="3"
          />
        )}
        <g data-observation={tested ? mixObservation(setup).label : undefined}>
          <Lines
            x={394}
            y={130}
            size={16}
            width={12}
            text={tested ? mixObservation(setup).label : 'Ready to mix'}
          />
        </g>
      </>
    );
  }
  if (level.mode === 'pair') {
    const scene = String(level.goal.scene);
    const words = (value: unknown) =>
      value === 'undo' ? 'Can be undone' : 'Cannot be undone';
    return (
      <>
        <rect width="480" height="260" fill="#e7d6b4" />
        <Panel
          x={122}
          title={String(level.goal.first)}
          verdict={words(setup.a)}
        >
          <PairPicture scene={scene} side="a" />
        </Panel>
        <Panel
          x={358}
          title={String(level.goal.second)}
          verdict={words(setup.b)}
        >
          <PairPicture scene={scene} side="b" />
        </Panel>
      </>
    );
  }
  if (level.goal.protect) {
    const painted = setup.coat === 'paint';
    const observation = rustObservation(level, setup);
    const rusty = tested && observation.rusty;
    return (
      <>
        <rect width="480" height="260" fill="#c9d8e3" />
        {scatter(26, 10, 4, 464, 196).map(([x, y], i) => (
          <path
            key={i}
            d={`M${x} ${y}l-6 20`}
            stroke="#4aa3d6"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ))}
        <rect y="224" width="480" height="36" fill="#7a6b50" />
        <g transform="translate(240 134)">
          <circle
            r="80"
            fill="none"
            stroke={painted ? '#2d7fb8' : rusty ? '#b5541c' : '#7b8894'}
            strokeWidth="20"
          />
          {list(8).map((i) => (
            <path
              key={i}
              d="M0-10V-72"
              stroke={painted ? '#2d7fb8' : rusty ? '#b5541c' : '#7b8894'}
              strokeWidth="9"
              transform={`rotate(${i * 45})`}
            />
          ))}
          <circle r="17" fill="#33475a" />
          {rusty &&
            list(12).map((i) => (
              <circle
                key={i}
                cx={Math.cos(i * 0.52) * 80}
                cy={Math.sin(i * 0.52) * 80}
                r="6"
                fill="#e07b35"
              />
            ))}
        </g>
        <g data-observation={tested ? observation.label : undefined}>
          <Label x={412} y={42} size={18}>
            {tested ? observation.label : 'Test the coating'}
          </Label>
        </g>
        <Label x={412} y={244} size={16} fill="#fff">
          {painted
            ? 'Painted'
            : setup.coat === 'none'
              ? 'No coating'
              : 'Salty water'}
        </Label>
      </>
    );
  }
  const observation = rustObservation(level, setup);
  const rusty = tested && observation.rusty;
  const wet = setup.water === 'wet';
  return (
    <>
      <Room look="kitchen" floor={224} />
      <path
        d="M150 50V206q0 14 14 14H316q14 0 14-14V50"
        fill="#fff"
        stroke="#5d7687"
        strokeWidth="5"
      />
      {wet && (
        <path d="M153 150H327V204q0 13-13 13H166q-13 0-13-13z" fill="#a9d6ee" />
      )}
      {setup.air === 'sealed' ? (
        <rect x="140" y="30" width="200" height="26" rx="6" fill="#7b5b36" />
      ) : (
        [190, 240, 290].map((x) => (
          <Arrow key={x} from={[x, 12]} to={[x, 52]} color="#6d8ba0" />
        ))
      )}
      <g transform="translate(240 150) rotate(20)">
        {setup.metal === 'iron' ? (
          <>
            <path
              d="M-6-54H6V44L0 60-6 44zM-16-62H16V-52H-16z"
              fill={rusty ? '#b5541c' : '#8c99a4'}
              stroke={ink}
              strokeWidth="3"
            />
            {rusty &&
              list(7).map((i) => (
                <circle
                  key={i}
                  cx={(i % 2) * 8 - 4}
                  cy={-44 + i * 13}
                  r="5"
                  fill="#e07b35"
                />
              ))}
          </>
        ) : setup.metal === 'copper' ? (
          <circle r="36" fill="#c8743a" stroke={ink} strokeWidth="4" />
        ) : (
          <path
            d="M-12-56H12V50H4V-8H-4V50H-12z"
            fill="#e2574c"
            stroke={ink}
            strokeWidth="3"
          />
        )}
      </g>
      <g data-observation={tested ? observation.label : undefined}>
        <Lines
          x={408}
          y={118}
          text={tested ? observation.label : 'Will it rust?'}
          size={17}
          width={12}
        />
      </g>
      <Lines
        x={74}
        y={118}
        text={`${wet ? 'Water' : 'No water'}, ${setup.air === 'open' ? 'air' : 'no air'}`}
        size={16}
        width={9}
      />
    </>
  );
}
