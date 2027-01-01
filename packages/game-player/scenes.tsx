import type { ComponentType } from 'react';
import type { GameId } from '@studytomy/game-engine/ids';
import type { Value } from '@studytomy/game-engine/types';
import { plankLength } from '@studytomy/game-engine/plank-bridge';
import { travel, type WaterState } from '@studytomy/game-engine/droplet-journey';
import { BLOCK_LENGTH, distance, SURFACES } from '@studytomy/game-engine/sliding-lab';
import { Arrow, Label, ink, list, type SceneProps } from './scene-kit';
import { Outdoor, Room } from './scenes/backdrops';

/* Plank Bridge Builders */

function Board({
  x,
  y,
  width,
  cut,
  take,
  onTake,
}: {
  x: number;
  y: number;
  width: number;
  cut: number;
  take: number;
  onTake?: (count: number) => void;
}) {
  const piece = width / cut;
  return (
    <g>
      {list(cut).map((i) => (
        <rect
          key={i}
          x={x + i * piece}
          y={y}
          width={piece}
          height="30"
          fill={i < take ? '#d98a3d' : '#fff6e8'}
          stroke="#6b3f17"
          strokeWidth="2"
          className={onTake ? 'ls-game-touch' : undefined}
          onClick={() => onTake?.(i + 1 === take ? i : i + 1)}
        />
      ))}
    </g>
  );
}

function BridgeScene({ level, setup, outcome, onSet }: SceneProps) {
  const { goal } = level;
  const take = Number(setup.take);
  const tapped = (count: number) => onSet('take', count);
  if (level.mode === 'order') {
    const steps = Object.keys(level.start);
    const width = 340 / steps.length;
    return (
      <>
        <Outdoor look="river" horizon={222} />
        {steps.map((key, i) => {
          const height = (Number(setup[key]) / Number(goal.parts)) * 175;
          return (
            <g key={key}>
              <rect
                x={70 + i * width}
                y={222 - height}
                width={width - 8}
                height={height}
                fill="#d98a3d"
                stroke="#6b3f17"
                strokeWidth="3"
                className="ls-game-ease"
              />
              <Label x={66 + (i + 0.5) * width} y={212 - height} size={20}>
                {`${setup[key]}/${goal.parts}`}
              </Label>
            </g>
          );
        })}
      </>
    );
  }
  if (level.mode === 'build') {
    const at = (parts: number) => 60 + (300 * parts) / Number(goal.parts);
    const edge = at(Number(goal.above)) + 5;
    const post = at(Number(goal.below));
    const length = (300 * take) / Number(setup.cut);
    const fell = outcome === 'try-again' || outcome === 'unchanged';
    return (
      <>
        <Outdoor look="river" horizon={160} />
        <Label x={60} y={26} anchor="start">
          Board
        </Label>
        <Board
          x={60}
          y={36}
          width={300}
          cut={Number(setup.cut)}
          take={take}
          onTake={tapped}
        />
        <rect y="222" width="480" height="38" fill="#5fb4d8" />
        <path d={`M60 160H${edge}V222H60z`} fill="#c5e4ef" />
        <path
          d={`M60 226q16-7 32 0${'t32 0'.repeat(12)}`}
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          opacity=".6"
        />
        <path d="M0 160H60V260H0z" fill="#86bd6a" />
        <path d={`M${edge} 160H480V260H${edge}z`} fill="#86bd6a" />
        <path
          d={`M48 172h12v88H48zM${edge} 172h12v88h-12z`}
          fill="#8a6a4a"
          opacity=".55"
        />
        <rect x={post} y="112" width="10" height="50" fill="#5b4632" />
        <Label x={edge - 4} y={190} anchor="end">
          {`${goal.above}/${goal.parts}`}
        </Label>
        <Label x={post + 16} y={130} anchor="start">
          {`${goal.below}/${goal.parts}`}
        </Label>
        {take > 0 && (
          <rect
            x="60"
            y="148"
            width={length}
            height="12"
            fill="#d98a3d"
            stroke="#6b3f17"
            strokeWidth="2"
            opacity={outcome === 'none' ? 0.45 : 1}
            className={fell ? 'ls-game-wobble' : undefined}
          />
        )}
        <g
          className="ls-game-ease"
          style={{
            transform: `translateX(${outcome === 'solved' ? length - 6 : 0}px)`,
          }}
        >
          <circle cx="23" cy="126" r="5" fill="#7a4a2b" />
          <circle cx="45" cy="126" r="5" fill="#7a4a2b" />
          <circle cx="34" cy="135" r="16" fill="#8f5a36" />
          <ellipse cx="34" cy="142" rx="9" ry="6" fill="#f3dcc0" />
          <circle cx="29" cy="133" r="2" fill={ink} />
          <circle cx="39" cy="133" r="2" fill={ink} />
          <path d="M18 127a16 13 0 0 1 32 0z" fill="#f2a900" />
        </g>
      </>
    );
  }
  const long = Number(goal.long);
  const scale = 380 / long;
  const parts = Number(goal.parts);
  const marker = Number(goal.gap ?? goal.beat);
  return (
    <>
      <Room look="workshop" floor={260} furnished={false} />
      {(['short', 'long'] as const).map((board, i) => (
        <g key={board}>
          <Board
            x={40}
            y={50 + i * 76}
            width={Number(goal[board]) * scale}
            cut={parts}
            take={setup.board === board ? take : 0}
            onTake={setup.board === board ? tapped : undefined}
          />
        </g>
      ))}
      <rect x="40" y="190" width={marker * scale} height="14" fill="#1f6f94" />
      <Label x={40} y={226} anchor="start">
        {'gap' in goal ? `Gap: ${marker} cm` : `Pip’s plank: ${marker} cm`}
      </Label>
      <Label x={440} y={226} anchor="end">
        {`Yours: ${plankLength(level, setup)} cm`}
      </Label>
      <line
        x1={40 + marker * scale}
        x2={40 + marker * scale}
        y1="46"
        y2="206"
        stroke="#1f6f94"
        strokeWidth="3"
        strokeDasharray="7 6"
      />
      {(['short', 'long'] as const).map((board, i) => (
        <Label key={board} x={40} y={42 + i * 76} anchor="start">
          {`${goal[board]} cm board${setup.board === board ? ' (chosen)' : ''}`}
        </Label>
      ))}
    </>
  );
}

/* Dew's Great Journey */

const places: Record<WaterState, readonly [number, number]> = {
  solid: [85, 165],
  liquid: [240, 190],
  gas: [395, 75],
};
const particles: Record<WaterState, readonly (readonly [number, number])[]> = {
  solid: [0, 1, 2].flatMap((r) =>
    [0, 1, 2].map((c) => [c * 11, r * 11] as const),
  ),
  liquid: [
    [0, 9],
    [11, 13],
    [22, 8],
    [5, 21],
    [17, 22],
    [28, 19],
    [34, 10],
  ],
  gas: [
    [0, 0],
    [30, 6],
    [12, 24],
    [44, 26],
  ],
};

function Dew({ state, label }: { state: WaterState; label?: string }) {
  return (
    <g>
      {state === 'solid' ? (
        <rect
          x="-20"
          y="-20"
          width="40"
          height="40"
          rx="7"
          fill="#c9ecfb"
          stroke="#12628f"
          strokeWidth="3"
        />
      ) : state === 'liquid' ? (
        <path
          d="M0-26C12-8 22 0 22 10A22 20 0 0 1-22 10C-22 0-12-8 0-26z"
          fill="#4aa8dc"
          stroke="#12628f"
          strokeWidth="3"
        />
      ) : (
        <circle
          r="22"
          fill="#fff"
          fillOpacity="0.55"
          stroke="#12628f"
          strokeWidth="3"
          strokeDasharray="5 6"
        />
      )}
      {label ? (
        <Label x={0} y={8} size={20}>
          {label}
        </Label>
      ) : (
        <g fill={ink}>
          <circle cx="-7" cy="0" r="3" />
          <circle cx="7" cy="0" r="3" />
          <path d="M-6 8q6 5 12 0" fill="none" stroke={ink} strokeWidth="2" />
        </g>
      )}
    </g>
  );
}

const asState = (value: unknown): WaterState =>
  value === 'solid' || value === 'gas' ? value : 'liquid';

function WaterScene({ level, setup, outcome }: SceneProps) {
  const tested = outcome !== 'none';
  let dew: { state: WaterState; label?: string; shift: number }[];
  let target: WaterState | undefined;
  if (level.mode === 'identify') {
    dew = ['1', '2', '3'].map((n, i) => ({
      state: asState(setup[`state${n}`]),
      label: n,
      shift: (i - 1) * 46,
    }));
  } else {
    const from = asState(level.goal.from);
    target = asState(level.goal.to);
    let state = from;
    if (tested && level.mode === 'change')
      state = outcome === 'solved' ? target : from;
    if (tested && level.mode === 'route')
      state = travel(level, setup).path.at(-1) ?? from;
    dew = [{ state, shift: 0 }];
  }
  return (
    <>
      <Outdoor look="camp" horizon={250} clouds={false} />
      <path d="M0 260L85 95L175 260z" fill="#8aa0b3" />
      <path d="M85 95L58 148L76 140L88 152L102 138L115 152z" fill="#fff" />
      <path d="M160 260Q240 195 330 260z" fill="#4aa8dc" />
      {/* Open sky: a cloud would be wrong here, as clouds are liquid drops. */}
      <path
        d="M318 48q20-14 40 0t40 0 40 0M330 104q20-14 40 0t40 0 40 0"
        fill="none"
        stroke="#7fb2cf"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Label x={14} y={24} anchor="start" size={15}>
        Circles: particles up close
      </Label>
      {(Object.keys(places) as WaterState[]).map((state) => {
        const [x] = places[state];
        const text = { solid: 'Solid', liquid: 'Liquid', gas: 'Gas' }[state];
        const [lensX, lensY] = {
          solid: [32, 108],
          liquid: [336, 222],
          gas: [438, 146],
        }[state];
        const [width, height] = {
          solid: [22, 22],
          liquid: [34, 22],
          gas: [44, 26],
        }[state];
        return (
          <g key={state}>
            <circle
              cx={lensX}
              cy={lensY}
              r="31"
              fill="#fff"
              stroke="#1f6f94"
              strokeWidth="2"
            />
            <g
              transform={`translate(${lensX - width / 2} ${lensY - height / 2})`}
              fill="#1f6f94"
            >
              {particles[state].map(([cx, cy]) => (
                <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.5" />
              ))}
            </g>
            <Label
              x={x}
              y={state === 'gas' ? 26 : 252}
              fill={state === 'liquid' ? '#06293d' : ink}
            >
              {target === state ? `${text} (finish)` : text}
            </Label>
          </g>
        );
      })}
      {level.mode === 'change' && (
        <g transform="translate(240 50)">
          <circle
            r="28"
            fill={setup.energy === 'warm' ? '#ffc933' : '#c9ecfb'}
            stroke={ink}
            strokeWidth="2"
          />
          <Label x={0} y={6} size={16}>
            {setup.energy === 'warm' ? 'Warm' : 'Cool'}
          </Label>
        </g>
      )}
      {dew.map(({ state, label, shift }, i) => (
        <g
          key={i}
          className="ls-game-ease"
          style={{
            transform: `translate(${places[state][0] + shift}px, ${places[state][1]}px)`,
          }}
        >
          <Dew state={state} label={label} />
        </g>
      ))}
    </>
  );
}

/* Greenhouse Rescue */

function Plant({
  stem,
  leaf,
  roots,
}: {
  stem: Value;
  leaf: Value;
  roots?: Value;
}) {
  const top = stem === 'long' ? -118 : -72;
  return (
    <g strokeLinecap="round">
      <g fill="none" stroke="#a5713f" strokeWidth="4">
        {roots === 'mud' ? (
          <path d="M0 0v26M0 8l-14 18M0 8l14 18" />
        ) : roots === 'wide' ? (
          <path d="M0 0C-20 8-60 6-84 10M0 0C20 8 60 6 84 10M0 0l-34 12M0 0l34 12" />
        ) : (
          <path d="M0 0v16M0 4l-14 12M0 4l14 12" />
        )}
      </g>
      {stem === 'thick' ? (
        <g>
          <rect
            x="-22"
            y="-86"
            width="44"
            height="88"
            rx="20"
            fill="#4a9a55"
            stroke="#22592c"
            strokeWidth="3"
          />
          <path
            d="M-15-74q-5 36 0 72M15-74q5 36 0 72M0-85v30"
            fill="none"
            stroke="#2f7a3c"
            strokeWidth="2.5"
          />
          <path
            d="M-17-66q3-12 12-15"
            fill="none"
            stroke="#a9dba6"
            strokeWidth="3"
          />
          {/* A window shows the water kept inside the stem. */}
          <rect
            x="-11"
            y="-54"
            width="22"
            height="46"
            rx="10"
            fill="#e3f5fc"
            stroke="#22592c"
            strokeWidth="2"
          />
          <path d="M-9-42q4.5-4 9 0t9 0v24q0 8-9 8t-9-8z" fill="#5bb4e0" />
        </g>
      ) : (
        <path
          d={stem === 'long' ? 'M0 0C-20-40 20-80 0-118' : 'M0 0V-72'}
          fill="none"
          stroke="#22592c"
          strokeWidth={stem === 'long' ? 6 : 4}
        />
      )}
      {leaf === 'spines' ? (
        <g stroke="#22592c" strokeWidth="2.5" data-part="spines">
          {list(5).map((i) => {
            const y = top + 8 + i * 14;
            // Spines grow from the stem, so they follow its edge.
            const edge = stem === 'thick' ? 21 : 2;
            const t = -y / 118;
            const bend = stem === 'long' ? 60 * t * (1 - t) * (2 * t - 1) : 0;
            return (
              <path
                key={i}
                d={`M${bend - edge} ${y}l-13-6m13 6l-14 2M${bend + edge} ${y}l13-6m-13 6l14 2`}
              />
            );
          })}
        </g>
      ) : (
        <g transform={`translate(0 ${stem === 'thick' ? -88 : top})`}>
          <ellipse
            rx="62"
            ry="11"
            fill="#5cb06a"
            stroke="#22592c"
            strokeWidth="3"
          />
          <path
            d="M-40-2q18-6 38-5M-30 3h22M10 2l26-3"
            fill="none"
            stroke="#b5e3b4"
            strokeWidth="2.5"
          />
          {leaf === 'air' &&
            list(5).map((i) => (
              <circle
                key={i}
                cx={-40 + i * 20}
                cy="13"
                r="7"
                fill="#fff"
                stroke="#22592c"
                strokeWidth="2"
              />
            ))}
        </g>
      )}
    </g>
  );
}

function PlantScene({ level, setup, outcome, misconception }: SceneProps) {
  const { goal } = level;
  if (level.mode === 'predict') {
    const clue = String(goal.clue);
    const parts =
      clue === 'air-spaces'
        ? { stem: 'thin', leaf: 'air' }
        : clue === 'long-stalk'
          ? { stem: 'long', leaf: 'flat' }
          : clue === 'water-stem'
            ? { stem: 'thick', leaf: 'spines' }
            : undefined;
    const rooms = [
      ['desert', 'Desert', '#f4d9a0'],
      ['pond', 'Pond', '#9fd4ec'],
      ['woodland', 'Woodland', '#b5d3a4'],
    ] as const;
    return (
      <>
        <Room look="greenhouse" floor={260} />
        <g transform="translate(120 190)">
          {parts ? (
            <Plant {...parts} />
          ) : (
            <g stroke="#22592c" strokeWidth="3" fill="#5cb06a">
              {[-60, -25, 10, 45].map((turn) => (
                <g key={turn} transform={`rotate(${turn + 8})`}>
                  <ellipse cy="-40" rx="14" ry="38" />
                  <ellipse
                    cy="-36"
                    rx="6"
                    ry="22"
                    fill="#7cc7e8"
                    stroke="none"
                  />
                </g>
              ))}
            </g>
          )}
          <path
            d="M-44 0H44L34 52H-34z"
            fill="#b8582b"
            stroke="#6b2f12"
            strokeWidth="3"
          />
          <Label x={0} y={36} size={26} fill="#fff">
            ?
          </Label>
        </g>
        {rooms.map(([id, name, fill], i) => (
          <g key={id} transform={`translate(250 ${14 + i * 80})`}>
            <rect
              width="210"
              height="70"
              rx="12"
              fill={fill}
              stroke={setup.habitat === id ? ink : '#8aa0b3'}
              strokeWidth={setup.habitat === id ? 6 : 2}
            />
            <Label x={105} y={42} size={20}>
              {setup.habitat === id ? `My pick: ${name}` : name}
            </Label>
          </g>
        ))}
      </>
    );
  }
  const habitat =
    level.mode === 'build'
      ? goal.habitat
      : goal.feature === 'air'
        ? 'pond'
        : 'desert';
  const parts =
    level.mode === 'build'
      ? { stem: setup.stem, leaf: setup.leaf, roots: setup.roots }
      : habitat === 'pond'
        ? { stem: 'long', leaf: 'air', roots: 'mud' }
        : { stem: 'thick', leaf: 'spines', roots: 'wide' };
  const pond = habitat === 'pond';
  const failed =
    level.mode === 'build' && outcome !== 'none' && outcome !== 'solved';
  const lean = !failed
    ? ''
    : pond
      ? misconception === 'drifts-away'
        ? 'translate(80px, -14px) rotate(14deg)'
        : 'scaleY(0.6)'
      : 'rotate(24deg) scaleY(0.82)';
  return (
    <>
      <Outdoor
        look={pond ? 'river' : 'dry'}
        horizon={pond ? 98 : 200}
        sun={[420, 46]}
      />
      {pond ? (
        <>
          <rect y="98" width="480" height="162" fill="#7fc3e2" />
          <path
            d={`M0 100q15-7 30 0${'t30 0'.repeat(15)}`}
            fill="none"
            stroke="#fff"
            strokeWidth="3"
            opacity=".7"
          />
          <rect y="214" width="480" height="46" fill="#7b5a3c" />
          <Label x={16} y={122} anchor="start">
            Surface
          </Label>
          <Label x={16} y={244} anchor="start" fill="#fff">
            Mud
          </Label>
        </>
      ) : (
        <>
          <rect y="200" width="480" height="60" fill="#dda75b" />
          <rect y="200" width="480" height="18" fill="#b9813c" />
          <Label x={16} y={246} anchor="start">
            Dry soil
          </Label>
        </>
      )}
      <g transform={`translate(240 ${pond ? 214 : 202})`}>
        <g className="ls-game-ease" style={{ transform: lean || 'none' }}>
          <Plant {...parts} />
        </g>
      </g>
      {level.mode === 'explain' && (
        <Label x={16} y={34} anchor="start">
          Write its label below
        </Label>
      )}
    </>
  );
}

/* The Sliding Lab */

const cloth: Readonly<Record<string, string>> = {
  card: '#d9b88a',
  cork: '#b98a56',
  felt: '#7f9d6a',
};
const cm = (value: number) => 110 + value * 7;

function Track({
  y,
  surface,
  height,
  front,
  title,
  metal = false,
}: {
  y: number;
  surface: string;
  height: number;
  front?: number;
  title: string;
  metal?: boolean;
}) {
  // The two trial tracks share a 75 cm scale. Even a pushed block on card
  // at the highest setting (72 cm) stays visible. The ruler tasks use 50 cm.
  const comparison = title === 'Trial 1' || title === 'Trial 2';
  const scale = comparison ? 350 / 75 : 7;
  const rise = height * scale;
  const at = front ?? null;
  return (
    <g>
      <Label x={472} y={y - 48} anchor="end">
        {comparison
          ? `${title} · ${SURFACES[surface]} · ${height} cm ramp`
          : title}
      </Label>
      <path
        d={`M20 ${y}V${y - rise}L110 ${y}z`}
        fill="#8aa0b3"
        stroke={ink}
        strokeWidth="2"
      />
      <rect
        x="110"
        y={y}
        width="362"
        height="14"
        fill={cloth[surface]}
        stroke={ink}
        strokeWidth="2"
      />
      {comparison && (
        <g>
          {list(16).map((i) => (
            <path
              key={i}
              d={`M${110 + scale * 5 * i} ${y + 14}v${i % 3 === 0 ? 10 : 5}`}
              stroke={ink}
              strokeWidth="1.5"
            />
          ))}
          {list(6).map((i) => (
            <Label key={i} x={110 + scale * 15 * i} y={y + 40} size={15}>
              {String(i * 15)}
            </Label>
          ))}
          <Label x={94} y={y + 40} size={15} anchor="end">
            cm
          </Label>
          {at !== null && (
            <path
              d={`M${110 + at * scale} ${y - 28}v55`}
              stroke="#8e260c"
              strokeWidth="2"
              strokeDasharray="4 2"
            />
          )}
        </g>
      )}
      <g
        className="ls-game-slide"
        data-track-front={front}
        style={{
          transform:
            at === null
              ? `translate(24px, ${y - (rise * 86) / 90}px) rotate(${(Math.atan(rise / 90) * 180) / Math.PI}deg)`
              : `translate(${110 + scale * (at - BLOCK_LENGTH)}px, ${y - 1}px)`,
        }}
      >
        <rect
          y="-24"
          width={BLOCK_LENGTH * scale}
          height="24"
          rx="3"
          fill={metal ? '#aab6c0' : '#c5763a'}
          stroke={ink}
          strokeWidth="2"
        />
      </g>
    </g>
  );
}

function Ruler({ y }: { y: number }) {
  return (
    <g>
      <rect x="110" y={y} width="358" height="34" fill="#fff8d6" stroke={ink} />
      {list(51).map((i) => (
        <line
          key={i}
          x1={cm(i)}
          x2={cm(i)}
          y1={y}
          y2={y + (i % 10 === 0 ? 14 : i % 5 === 0 ? 11 : 6)}
          stroke={ink}
          strokeWidth={i % 5 === 0 ? 2 : 1}
        />
      ))}
      {list(6).map((i) => (
        <Label
          key={i}
          x={i === 5 ? 452 : cm(i * 10) + (i === 0 ? 6 : 0)}
          y={y + 30}
          size={15}
        >
          {String(i * 10)}
        </Label>
      ))}
    </g>
  );
}

function SlidingScene({ level, setup, outcome }: SceneProps) {
  const { goal } = level;
  const ran = outcome !== 'none';
  if (level.mode === 'arrow') {
    const vectors: Record<string, readonly [number, number]> = {
      left: [-1, 0],
      right: [1, 0],
      up: [0, -1],
      down: [0, 1],
    };
    const above = goal.motion === 'up' || goal.motion === 'down';
    const [mx, my] = vectors[String(goal.motion)];
    const [fx, fy] = vectors[String(setup.arrow)];
    const cy = above ? 130 : 150;
    const lift = above
      ? 0
      : ({ above: -40, touching: 40, air: 12 }[String(setup.where)] ?? 0);
    const air = setup.where === 'air';
    const originX = 240 + (above ? 28 : air ? mx * 90 : 0);
    const originY = cy + lift + (above && air ? my * 56 : 0);
    const reach = air ? 56 : 74;
    return (
      <>
        {above ? (
          <rect width="480" height="260" fill="#d9b88a" />
        ) : (
          <Room look="lab" floor={190} furnished={false} />
        )}
        {!above && (
          <rect y="190" width="480" height="70" fill="#d9b88a" stroke={ink} />
        )}
        <rect
          x="185"
          y={cy - 40}
          width="110"
          height="80"
          rx="6"
          fill="#c5763a"
          stroke={ink}
          strokeWidth="3"
        />
        <Arrow
          from={[240 + mx * 70, cy + my * 45 - (above ? 0 : 20)]}
          to={[240 + mx * 150, cy + my * 88 - (above ? 0 : 20)]}
          color="#0b4f7a"
          dashed
        />
        <Arrow
          from={[originX, originY]}
          to={[originX + fx * reach, originY + fy * reach]}
          color="#a3160f"
        />
        <circle
          cx={originX}
          cy={originY}
          r="4.5"
          fill="#a3160f"
          stroke="#fff"
          strokeWidth="1.5"
        />
        <Label x={14} y={26} anchor="start" fill="#0b4f7a">
          Dashed: sliding
        </Label>
        <Label x={466} y={26} anchor="end" fill="#8f120c">
          Solid: friction
        </Label>
        {above && (
          <Label x={14} y={250} anchor="start" size={15}>
            {`Top view · ${setup.where === 'air' ? 'in front' : setup.where === 'above' ? 'on the top face' : 'underneath at the table'}`}
          </Label>
        )}
      </>
    );
  }
  if (level.mode === 'fair') {
    const pushed = setup.release === 'push' ? 6 : 0;
    return (
      <>
        <Room look="lab" floor={260} furnished={false} />
        <Track
          y={88}
          surface={String(goal.surface)}
          height={Number(goal.height)}
          front={distance(goal.surface, goal.height)}
          title="Trial 1"
        />
        <Track
          y={200}
          surface={String(setup.surface)}
          height={Number(setup.height)}
          front={
            ran ? distance(setup.surface, setup.height) + pushed : undefined
          }
          title="Trial 2"
          metal={setup.block === 'metal'}
        />
        {setup.release === 'push' && (
          <Label x={96} y={151} anchor="start" size={15}>
            Push!
          </Label>
        )}
      </>
    );
  }
  if (level.mode === 'bell') {
    const from = cm(Number(goal.min));
    const to = cm(Number(goal.max));
    return (
      <>
        <Room look="lab" floor={260} furnished={false} />
        <rect x={from} y="96" width={to - from} height="88" fill="#ffd65c" />
        <Label x={(from + to) / 2} y={88}>
          Bell
        </Label>
        <Track
          y={184}
          surface="felt"
          height={Number(setup.height)}
          front={ran ? distance('felt', setup.height) : undefined}
          title=""
        />
        <Ruler y={200} />
      </>
    );
  }
  return (
    <>
      <Room look="lab" floor={260} furnished={false} />
      <Track
        y={150}
        surface={String(goal.b)}
        height={10}
        front={Number(goal.front)}
        title="Third trial"
      />
      <line
        x1={cm(Number(goal.front))}
        x2={cm(Number(goal.front))}
        y1="120"
        y2="184"
        stroke="#a3160f"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <Ruler y={184} />
      <Label x={cm(Number(setup.reading))} y={242} fill="#0b4f7a" size={20}>
        ▲
      </Label>
    </>
  );
}

/** Shared early games. The remaining scenes load individually. */
export const scenes = {
  'plank-bridge': BridgeScene,
  'droplet-journey': WaterScene,
  'greenhouse-rescue': PlantScene,
  'sliding-lab': SlidingScene,
} satisfies Partial<Record<GameId, ComponentType<SceneProps>>>;
