import { LIGHT, WATER, WARMTH, sproutCm } from '@studytomy/game-engine/sprout-station';
import type { Setup } from '@studytomy/game-engine/types';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';
import { Room } from './backdrops';

function Sprout({
  x,
  baseY,
  cm,
  light = 'bright',
  root,
}: {
  x: number;
  baseY: number;
  cm: number;
  /** Leaves are green in bright light and paler the darker it is. */
  light?: string;
  root?: boolean;
}) {
  const h = Math.max(8, cm * 11);
  const green =
    light === 'dark' ? '#c3cf8a' : light === 'shady' ? '#9dbd68' : '#4b9a4f';
  return (
    <g>
      {root && (
        <path
          d={`M${x} ${baseY} v26 M${x} ${baseY + 12} l-18 16 M${x} ${baseY + 12} l18 16`}
          stroke="#e9d3b0"
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
      <path d={`M${x} ${baseY} V${baseY - h}`} stroke={green} strokeWidth="6" />
      <path
        d={`M${x} ${baseY - h} q-24 -16 -30 4 q18 10 30 -4z q24 -16 30 4 q-18 10 -30 -4z`}
        fill={green}
        stroke={ink}
        strokeWidth="2"
      />
    </g>
  );
}

function Tray({
  x,
  title,
  waterLabel,
  cm,
  light = 'bright',
}: {
  x: number;
  title: string;
  waterLabel: string;
  cm: number | null;
  light?: string;
}) {
  return (
    <g>
      <rect
        x={x - 92}
        y="26"
        width="184"
        height="168"
        rx="10"
        data-light={light}
        fill={
          light === 'dark'
            ? '#4b5661'
            : light === 'shady'
              ? '#a9bac4'
              : '#d5ecf8'
        }
        stroke="#7b5b36"
        strokeWidth="5"
      />
      {/* Only a bright window has the Sun in it. */}
      {light === 'bright' && (
        <circle cx={x + 62} cy="56" r="18" fill="#ffc933" />
      )}
      {light === 'shady' && (
        <path
          d={`M${x + 89} 29v162h-34q22-74-12-162z`}
          fill="#5f7480"
          opacity=".45"
        />
      )}
      {cm === null ? (
        <ellipse
          cx={x}
          cy="168"
          rx="20"
          ry="13"
          fill="#c98d4b"
          stroke={ink}
          strokeWidth="3"
        />
      ) : (
        <Sprout x={x} baseY={176} cm={cm} light={light} />
      )}
      <path
        d={`M${x - 64} 176 H${x + 64} L${x + 50} 204 H${x - 50}Z`}
        fill="#b95a2c"
        stroke={ink}
        strokeWidth="3"
      />
      <Label x={x} y={224} size={16}>
        {title}
      </Label>
      <Label x={x} y={248} size={15}>
        {waterLabel}
      </Label>
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const bg = (
    <>
      <Room look="greenhouse" floor={206} />
      <path d="M0 206 H480" stroke="#8a6a45" strokeWidth="5" />
    </>
  );

  if (level.mode === 'germinate') {
    // Seeds need water, warmth and air: a sealed tray stays asleep.
    const airless = setup.third === 'sealed' || setup.third === 'wrapped';
    const scorched = setup.third === 'hot-sill';
    const germinated =
      tested &&
      setup.water === 'damp' &&
      setup.warmth === 'warm' &&
      !airless &&
      !scorched;
    const dark = setup.third === 'dark-cupboard';
    return (
      <>
        {bg}
        <rect
          x="86"
          y="30"
          width="308"
          height="176"
          rx="12"
          fill={dark ? '#4b5661' : '#d5ecf8'}
          stroke="#7b5b36"
          strokeWidth="6"
        />
        {!dark && <circle cx="348" cy="64" r="22" fill="#ffc933" />}
        <rect x="116" y="150" width="248" height="42" rx="8" fill="#7b5233" />
        {germinated ? (
          <Sprout
            x={240}
            baseY={152}
            cm={3}
            light={dark ? 'dark' : 'bright'}
            root
          />
        ) : (
          <ellipse
            cx="240"
            cy="146"
            rx="26"
            ry="17"
            fill="#c98d4b"
            stroke={ink}
            strokeWidth="3"
          />
        )}
        {setup.water === 'flooded' && (
          <rect
            x="116"
            y="128"
            width="248"
            height="26"
            fill="#2f86bd"
            opacity="0.65"
          />
        )}
        {setup.water === 'damp' &&
          list(6).map((i) => (
            <circle key={i} cx={150 + i * 36} cy="162" r="5" fill="#2f86bd" />
          ))}
        {airless && (
          <path
            data-part="cover"
            d="M112 152v-20q0 -8 8 -8h240q8 0 8 8v20"
            fill="#e8f4fb"
            fillOpacity="0.45"
            stroke="#5b7f96"
            strokeWidth="3"
          />
        )}
        <Label x={240} y={24} size={16}>
          {String(level.goal.seed)}
        </Label>
        <Lines
          x={240}
          y={222}
          size={15}
          width={44}
          text={`${WATER[String(setup.water)] ?? ''} · ${scorched ? 'On a hot sill' : (WARMTH[String(setup.warmth)] ?? '')}`}
        />
        {tested && (
          <Label x={240} y={102} size={16} fill={dark ? '#fff' : ink}>
            {germinated
              ? 'Root first — germinated!'
              : airless
                ? 'No air — still asleep…'
                : scorched
                  ? 'Too hot — still asleep…'
                  : 'Still asleep…'}
          </Label>
        )}
      </>
    );
  }

  if (level.mode === 'sequence') {
    const order = [setup.first, setup.second, setup.third].map(String);
    // Where each part is, and where its name stands beside the picture.
    const spots: Record<string, [string, number, number, number]> = {
      flower: ['Flower', 250, 74, 40],
      leaves: ['Leaves', 266, 84, 78],
      shoot: ['Shoot', 243, 118, 116],
      root: ['Root', 256, 182, 196],
    };
    return (
      <>
        {bg}
        <rect width="480" height="150" fill="#d5ecf8" />
        <rect y="150" width="480" height="110" fill="#7b5233" />
        <Label x={70} y={42} size={16}>
          Above soil
        </Label>
        <Label x={70} y={196} size={16} fill="#fff">
          In soil
        </Label>
        <ellipse
          cx="240"
          cy="152"
          rx="28"
          ry="19"
          fill="#c98d4b"
          stroke={ink}
          strokeWidth="3"
        />
        <path
          d="M240 152 v44 M240 168 l-26 24 M240 168 l26 24"
          stroke="#e9d3b0"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <Sprout x={240} baseY={150} cm={6} />
        {[...new Set(order)].map((stage) => {
          const [name, px, py, y] = spots[stage] ?? spots.shoot;
          return (
            <g key={stage}>
              <path
                d={`M${px} ${py}L322 ${y}`}
                stroke={stage === 'root' ? '#fff' : ink}
                strokeWidth="2"
                strokeDasharray={stage === 'flower' ? '4 4' : undefined}
              />
              <Label
                x={350}
                y={y + 6}
                size={16}
                fill={stage === 'root' ? '#fff' : ink}
              >
                {name}
              </Label>
            </g>
          );
        })}
        {order.map((stage, i) => {
          const y = (spots[stage] ?? spots.shoot)[3];
          const before = order
            .slice(0, i)
            .filter((other) => other === stage).length;
          return (
            <g
              key={`${stage}-${i}`}
              transform={`translate(${396 + before * 30} ${y})`}
            >
              <circle r="15" fill="#01304c" stroke="#fff" strokeWidth="3" />
              <text
                y="6"
                textAnchor="middle"
                fontSize="17"
                fontWeight="700"
                fill="#fff"
              >
                {i + 1}
              </text>
            </g>
          );
        })}
      </>
    );
  }

  if (level.mode === 'fair') {
    const a: Setup = {
      water: Number(level.goal.aWater),
      light: String(level.goal.aLight),
      warmth: String(level.goal.aWarmth),
    };
    const heightFor = (s: Setup) =>
      !tested ? null : Number(s.water) === 0 ? 2 : s.light === 'bright' ? 7 : 9;
    return (
      <>
        {bg}
        <Tray
          x={128}
          title="Tray A"
          waterLabel={`${a.water} ml · ${LIGHT[String(a.light)]}`}
          cm={heightFor(a)}
          light={String(a.light)}
        />
        <Tray
          x={352}
          title="Tray B"
          waterLabel={`${setup.water} ml · ${LIGHT[String(setup.light)]}`}
          cm={heightFor(setup)}
          light={String(setup.light)}
        />
      </>
    );
  }

  if (level.mode === 'read') {
    const aCm = Number(level.goal.aHeight);
    const bCm = Number(level.goal.bHeight);
    return (
      <>
        {bg}
        <Tray
          x={118}
          title="Tray A"
          waterLabel={`${aCm} on the ruler`}
          cm={aCm}
        />
        <Tray x={300} title="Tray B" waterLabel="Read the ruler" cm={bCm} />
        <g>
          <rect
            x="414"
            y="52"
            width="38"
            height="154"
            fill="#f6d860"
            stroke={ink}
            strokeWidth="3"
          />
          {list(13).map((i) => (
            <g key={i}>
              <path
                d={`M414 ${206 - i * 11} h${i % 2 === 0 ? 20 : 12}`}
                stroke={ink}
                strokeWidth="2"
              />
              {i % 4 === 0 && (
                <Label x={444} y={211 - i * 11} size={15}>
                  {String(i)}
                </Label>
              )}
            </g>
          ))}
          <Label x={433} y={40} size={15}>
            cm
          </Label>
          <path
            d={`M352 ${206 - bCm * 11} H414`}
            stroke="#b54708"
            strokeWidth="3"
            strokeDasharray="7 5"
          />
        </g>
      </>
    );
  }

  // grow
  const cm = tested ? sproutCm(level, setup) : null;
  return (
    <>
      {bg}
      <Tray
        x={176}
        title={String(level.goal.seedling)}
        waterLabel={`${setup.water} ml a day`}
        cm={cm ?? 2}
        light={String(setup.light)}
      />
      <rect
        x="306"
        y="58"
        width="142"
        height="104"
        rx="10"
        fill="#fff"
        stroke="#b99f77"
        strokeWidth="3"
      />
      <Label x={377} y={88} size={16}>
        Label
      </Label>
      <Lines
        x={377}
        y={116}
        size={16}
        width={16}
        text={`${level.goal.waterMin} to ${level.goal.waterMax} ml a day`}
      />
      {list(5).map((i) => (
        <path
          key={i}
          d={`M${322 + i * 26} 196 q8 12 0 18 q-8 -6 0 -18z`}
          fill={i < Number(setup.water) / 10 ? '#2f86bd' : '#d4dde3'}
        />
      ))}
      {tested && setup.light !== 'bright' && Number(setup.water) > 0 && (
        <Label x={176} y={44} size={16}>
          Pale and leggy
        </Label>
      )}
    </>
  );
}
