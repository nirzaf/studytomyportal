import {
  KEYS,
  LEAF_NAMES,
  SURVEY,
  SURVEY_COLOURS,
  keyResult,
} from '@studytomy/game-engine/garden-of-discovery';
import { Room } from './backdrops';
import { place, stick, type V3 } from './grade7-props';
import type { Model3D, Solid } from '../three-d/model';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

const sky = '#dff3e4';
const soil = '#8a5a2b';
const leafGreen = '#3f9b57';

function Garden() {
  return (
    <>
      <rect width="480" height="260" fill={sky} />
      <path d="M0 138Q87 46 187 160Q289 58 480 135V190H0Z" fill="#b4dfb2" />
      <path d="M0 155Q78 98 215 181Q384 129 480 154V190H0Z" fill="#76be81" />
      {list(13).map((i) => (
        <path
          key={i}
          d={`M${i * 39} 184v-26l8-7 8 7v26`}
          fill="#fff1cf"
          opacity=".75"
        />
      ))}
      <path d="M0 171H480" stroke="#fff4dc" strokeWidth="5" />
      <rect y="190" width="480" height="70" fill={soil} />
      {list(39).map((i) => (
        <ellipse
          key={i}
          cx={7 + i * 12}
          cy={200 + ((i * 17) % 54)}
          rx={2 + (i % 4)}
          ry="2"
          fill={i % 2 ? '#a67345' : '#704828'}
        />
      ))}
      <rect y="186" width="480" height="8" fill="#5a8f3a" />
    </>
  );
}

const leafLooks: Readonly<
  Record<
    string,
    { fill: string; edge: string; spots?: string; holes?: boolean }
  >
> = {
  croton: { fill: '#c9b020', edge: 'smooth', spots: '#3f9b57' },
  holly: { fill: '#1f5f3a', edge: 'prickly' },
  olive: { fill: '#7fa36b', edge: 'smooth' },
  nettle: { fill: '#4f9a4a', edge: 'prickly' },
  coleus: { fill: '#c2185b', edge: 'smooth', spots: '#7ed957' },
  caladium: { fill: '#f48fb1', edge: 'smooth', spots: '#ffffff' },
  monstera: { fill: '#2e7d32', edge: 'smooth', holes: true },
  banana: { fill: '#66bb6a', edge: 'smooth' },
};

function Leaf({
  kind,
  x,
  y,
  scale = 1,
}: {
  kind: string;
  x: number;
  y: number;
  scale?: number;
}) {
  const look = leafLooks[kind];
  const edge =
    look.edge === 'prickly'
      ? 'M0 -60l10 12l12 -4l2 16l14 4l-8 14l10 12l-14 6l2 16l-14 0l-8 14l-6 -14l-14 0l2 -16l-14 -6l10 -12l-8 -14l14 -4l2 -16l12 4z'
      : 'M0 -62C40 -40 40 30 0 62C-40 30 -40 -40 0 -62z';
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={edge} fill={look.fill} stroke={ink} strokeWidth="2" />
      {look.spots && (
        <path
          d="M0 -50C20 -20 20 20 0 50C-20 20 -20 -20 0 -50z"
          fill={look.spots}
          opacity="0.7"
        />
      )}
      {look.holes && (
        <>
          <ellipse cx="-14" cy="-10" rx="6" ry="10" fill={sky} />
          <ellipse cx="14" cy="14" rx="6" ry="10" fill={sky} />
        </>
      )}
      <path
        d="M0 -56V56M0 -20l-16 -12M0 0l16 -12M0 20l-16 -12"
        stroke="#173b22"
        strokeWidth="2"
        fill="none"
      />
    </g>
  );
}

function Flower({
  x,
  y,
  petals,
  colour,
  r = 14,
}: {
  x: number;
  y: number;
  petals: number;
  colour: string;
  r?: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {list(petals).map((i) => (
        <g key={i} transform={`rotate(${(360 * i) / petals})`}>
          <path
            d="M0 0C-27-21-17-68 0-53C17-68 27-21 0 0Z"
            transform={`scale(${(r / 32) * Math.min(1, 6 / petals)} ${r / 32})`}
            fill={colour}
            stroke={ink}
            strokeWidth="1.75"
          />
          {r > 15 && (
            <path
              d={`M0 ${-0.2 * r}l0 ${-0.89 * r}`}
              stroke="#bc6c55"
              opacity=".58"
              strokeWidth="1.6"
            />
          )}
        </g>
      ))}
      <circle r={r * 0.45} fill="#ffb431" stroke={ink} strokeWidth="1" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle
          key={i}
          transform={`rotate(${i * 72})`}
          cy={-r * 0.26}
          r={0.068 * r}
          fill="#8d4b22"
        />
      ))}
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'parts') {
    const rootY =
      setup.roots === 'under' ? 210 : setup.roots === 'top' ? 170 : 90;
    return (
      <>
        <Garden />
        <path
          d="M240 189V61"
          stroke="#2d7040"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path d="M237 189V70" stroke="#84c75e" strokeWidth="3" />
        {[-1, 1].map((k) => (
          <g
            key={k}
            transform={`translate(240 ${k < 0 ? 144 : 126}) scale(${k} 1)`}
          >
            <path
              d="M0 0Q12-44 71-38Q60 6 0 0Z"
              fill="#539b48"
              stroke="#145439"
              strokeWidth="2"
            />
            <path
              d="M0 0L60-34M19-10l5-11M33-18l15 3"
              fill="none"
              stroke="#d1eb6b"
              strokeWidth="2"
            />
          </g>
        ))}
        <Flower
          x={240}
          y={58}
          petals={goal.plant === 'rose' ? 5 : 8}
          colour={goal.plant === 'rose' ? '#fa6574' : '#ffbed2'}
          r={25}
        />
        <g
          transform={`translate(240 ${rootY})`}
          stroke="#ffdb81"
          strokeLinecap="round"
          fill="none"
        >
          <path
            d={`M0 ${188 - rootY}V34M0 0Q-12 21-55 26M0 0Q17 18 56 24`}
            strokeWidth="5"
          />
          {[-1, 1].map((k) => (
            <path
              key={k}
              transform={`scale(${k} 1)`}
              d="M0 22l17 14M32 18l10 16M22 14l22-2M0 12l12 16"
              strokeWidth="3"
            />
          ))}
        </g>
        {tested && setup.leaves === 'light' && (
          <path
            d="M60 30L200 100M80 20L230 90"
            stroke="#f2a900"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
        )}
        <circle cx="50" cy="40" r="22" fill="#ffd166" />
        <Label x={380} y={60} size={14}>
          {goal.plant === 'rose' ? 'Rose' : 'Flower'}
        </Label>
        <Label x={380} y={226} size={13} fill="#fff">
          Soil
        </Label>
      </>
    );
  }

  if (mode === 'key') {
    const k = KEYS[String(goal.key)];
    const result = keyResult(
      String(goal.key),
      String(setup.a1),
      String(setup.a2),
    );
    return (
      <>
        <Room look="greenhouse" floor={260} />
        <Leaf kind={String(goal.leaf)} x={80} y={130} />
        <Label x={80} y={220} size={13}>
          Leaf to name
        </Label>
        <rect
          x="170"
          y="20"
          width="290"
          height="40"
          rx="8"
          fill="#fff"
          stroke={ink}
        />
        <Lines x={315} y={44} text={k.first} size={13} width={34} />
        <path d="M250 60L210 100M380 60L420 100" stroke={ink} strokeWidth="2" />
        <Label x={222} y={80} size={12}>
          Yes
        </Label>
        <Label x={410} y={80} size={12}>
          No
        </Label>
        {(['yes', 'no'] as const).map((side, i) => (
          <g key={side} transform={`translate(${170 + i * 150} 100)`}>
            <rect
              width="140"
              height="48"
              rx="8"
              fill={setup.a1 === side ? '#fff0e8' : '#fff'}
              stroke={setup.a1 === side ? '#b54708' : ink}
              strokeWidth={setup.a1 === side ? 3 : 1}
            />
            <Lines x={70} y={20} text={k[side].ask} size={11} width={22} />
            <Label
              x={70}
              y={66}
              size={11}
            >{`Yes: ${LEAF_NAMES[k[side].yes]}`}</Label>
            <Label
              x={70}
              y={84}
              size={11}
            >{`No: ${LEAF_NAMES[k[side].no]}`}</Label>
          </g>
        ))}
        <Label
          x={315}
          y={220}
          size={15}
        >{`Your path leads to: ${LEAF_NAMES[result]}`}</Label>
      </>
    );
  }

  if (mode === 'roots') {
    return (
      <>
        <Garden />
        <path d="M240 186V90" stroke={leafGreen} strokeWidth="8" />
        <ellipse cx="210" cy="110" rx="30" ry="12" fill={leafGreen} />
        <ellipse cx="270" cy="96" rx="30" ry="12" fill={leafGreen} />
        <path
          d="M240 190l-40 40M240 190l40 40M240 190v50M220 210l-30 10M260 210l30 10"
          stroke="#d9a441"
          strokeWidth="4"
        />
        {[60, 100, 140].map((y) => (
          <path
            key={y}
            d={`M20 ${y}q30 -10 60 0t60 0`}
            stroke="#8fa3b0"
            strokeWidth="3"
            fill="none"
          />
        ))}
        {list(8).map((i) => (
          <circle
            key={i}
            cx={180 + i * 16}
            cy={236 + (i % 2) * 8}
            r="3"
            fill="#7ec8e3"
          />
        ))}
        <Label x={90} y={176} size={13}>
          Windy!
        </Label>
        <Label x={380} y={226} size={13} fill="#fff">
          Wet soil
        </Label>
      </>
    );
  }

  if (mode === 'petals') {
    return (
      <>
        <Room look="greenhouse" floor={260} />
        <Flower
          x={110}
          y={110}
          petals={Number(goal.petals)}
          colour="#ffb3c6"
          r={32}
        />
        <Label x={110} y={200} size={15}>{`You counted: ${setup.count}`}</Label>
        {[
          ['daisy', 16, '#ffffff'],
          ['daffodil', 6, '#ffe066'],
          ['five', 5, '#ffd166'],
        ].map(([id, n, c], i) => (
          <g key={String(id)}>
            <Flower
              x={270 + i * 80}
              y={110}
              petals={Number(n)}
              colour={String(c)}
              r={18}
            />
            {setup.similar === id && (
              <circle
                cx={270 + i * 80}
                cy={110}
                r="38"
                fill="none"
                stroke="#b54708"
                strokeWidth="4"
              />
            )}
          </g>
        ))}
        <Label x={350} y={200} size={13}>
          Which looks most alike?
        </Label>
      </>
    );
  }

  if (mode === 'seeds') {
    const planted = String(setup.part);
    const grew = tested && setup.start === 'water' && planted === 'seed';
    return (
      <>
        <Garden />
        <circle
          cx="110"
          cy="120"
          r="56"
          fill="#fff4d6"
          stroke="#c1121f"
          strokeWidth="8"
        />
        {list(5).map((i) => (
          <ellipse
            key={i}
            cx={110 + Math.cos(i * 1.26) * 18}
            cy={120 + Math.sin(i * 1.26) * 18}
            rx="5"
            ry="8"
            fill="#6b3f1d"
          />
        ))}
        <Label x={110} y={40} size={13}>
          Apple cut in half
        </Label>
        <path
          d="M100 69q-5-18 10-26M104 59q7-23 29-11q-12 21-29 11"
          fill={leafGreen}
          stroke="#5c4426"
          strokeWidth="3"
        />
        <path
          d="M300 150h90l-8 42h-74z"
          fill="#cd6b40"
          stroke="#7c4027"
          strokeWidth="2"
        />
        <rect
          x="295"
          y="147"
          width="100"
          height="10"
          rx="4"
          fill="#fb985b"
          stroke="#7c4027"
        />
        {planted === 'seed' ? (
          <ellipse cx="345" cy="170" rx="8" ry="5" fill="#5b3827" />
        ) : (
          <path
            data-part={planted}
            d="M331 176q14 -22 28 0q-14 8 -28 0z"
            fill={planted === 'skin' ? '#c1121f' : '#fff4d6'}
            stroke="#5b3827"
            strokeWidth="2"
          />
        )}
        {grew && (
          <>
            <path
              d="M345 170v30M345 185l-12 10M345 185l12 10"
              stroke="#d9a441"
              strokeWidth="3"
            />
            {setup.first === 'root' && (
              <path d="M345 150v-40" stroke={leafGreen} strokeWidth="5" />
            )}
            {setup.first === 'root' && (
              <ellipse cx="358" cy="112" rx="14" ry="7" fill={leafGreen} />
            )}
          </>
        )}
        <Label x={345} y={67} size={13}>
          {grew
            ? 'Growing!'
            : planted === 'seed'
              ? 'Seed in the pot'
              : tested
                ? 'Nothing grows'
                : `${planted === 'skin' ? 'Skin' : 'Juicy part'} in the pot`}
        </Label>
      </>
    );
  }

  if (mode === 'tree') {
    const width = Number(goal.width);
    return (
      <>
        <Room look="workshop" floor={260} furnished={false} />
        <ellipse
          cx="240"
          cy="120"
          rx={width * 5}
          ry={width * 3}
          fill="#d9a870"
          stroke="#5b3d28"
          strokeWidth="6"
        />
        {[0.93, 0.85, 0.76, 0.66, 0.55, 0.43, 0.3, 0.16].map((f) => (
          <ellipse
            key={f}
            cx="240"
            cy="120"
            rx={width * 5 * f}
            ry={width * 3 * f}
            fill="none"
            stroke="#a8703c"
            strokeWidth={f > 0.8 ? 1.5 : 2.2}
          />
        ))}
        <path
          d={`M240 120l${width * 3} ${width * -0.9}M240 120l${width * -2} ${width * 1.3}`}
          stroke="#8a5a2b"
          strokeWidth="1.6"
        />
        {setup.tool === 'tape' && (
          <g>
            <rect
              x={240 - width * 5}
              y="210"
              width={36 * 10}
              height="22"
              fill="#ffd166"
              stroke={ink}
            />
            {list(37).map((i) => (
              <line
                key={i}
                x1={240 - width * 5 + i * 10}
                y1="210"
                x2={240 - width * 5 + i * 10}
                y2={i % 5 ? 216 : 222}
                stroke={ink}
              />
            ))}
            {[0, 10, 20, 30].map((n) => (
              <Label key={n} x={240 - width * 5 + n * 10} y={248} size={11}>
                {String(n)}
              </Label>
            ))}
            <line
              x1={240 - width * 5 + Number(setup.width) * 10}
              y1="80"
              x2={240 - width * 5 + Number(setup.width) * 10}
              y2="232"
              stroke="#b54708"
              strokeWidth="3"
            />
          </g>
        )}
        {setup.tool !== 'tape' && (
          <Label x={240} y={230} size={14}>
            {setup.tool === 'scales'
              ? 'Scales measure mass'
              : 'A thermometer measures temperature'}
          </Label>
        )}
      </>
    );
  }

  if (mode === 'survey') {
    const colours = Object.keys(SURVEY);
    const ox = 70;
    const oy = 220;
    return (
      <>
        <Room look="greenhouse" floor={260} />
        <rect
          x="30"
          y="10"
          width="440"
          height="242"
          rx="12"
          fill="#fff"
          stroke="#9cc4a4"
          strokeWidth="3"
        />
        {[2, 4, 6, 8, 10].map((n) => (
          <path
            key={n}
            d={`M${ox} ${oy - n * 18}H460`}
            stroke="#dbe6de"
            strokeWidth="1.5"
          />
        ))}
        <path
          d={`M${ox} 20V${oy}H460`}
          fill="none"
          stroke={ink}
          strokeWidth="2"
        />
        {[0, 2, 4, 6, 8, 10].map((n) => (
          <Label key={n} x={ox - 10} y={oy - n * 18 + 5} size={11} anchor="end">
            {String(n)}
          </Label>
        ))}
        {colours.map((c, i) => {
          const value = c === 'pink' ? Number(setup.pink) : SURVEY[c];
          return (
            <g key={c}>
              <rect
                x={ox + 20 + i * 76}
                y={oy - value * 18}
                width="50"
                height={value * 18}
                fill={SURVEY_COLOURS[c]}
                stroke={ink}
              />
              <Label x={ox + 45 + i * 76} y={oy + 18} size={12}>
                {c}
              </Label>
            </g>
          );
        })}
        <Label x={360} y={34} size={14}>{`Altogether: ${setup.total}`}</Label>
      </>
    );
  }

  if (mode === 'fair') {
    const second = setup.same === 'same' ? '#f4f1ea' : '#cfe8f3';
    return (
      <>
        <Room look="lab" floor={180} />
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${130 + i * 220} 160)`}>
            <ellipse
              rx="70"
              ry="18"
              fill={i ? second : '#f4f1ea'}
              stroke={ink}
            />
            {setup.change !== 'nothing' && i === 0 && (
              <ellipse rx="56" ry="12" fill="#7ec8e3" opacity="0.6" />
            )}
            {list(6).map((n) => (
              <ellipse
                key={n}
                cx={-40 + n * 16}
                cy="0"
                rx="4"
                ry="3"
                fill={setup.change === 'both' && i ? '#6b3f1d' : '#d9a441'}
              />
            ))}
            {tested &&
              setup.change === 'water' &&
              i === 0 &&
              list(4).map((n) => (
                <path
                  key={n}
                  d={`M${-40 + n * 16} 0v-18`}
                  stroke={leafGreen}
                  strokeWidth="3"
                />
              ))}
            <Label x={0} y={50} size={13}>
              {i ? 'Dish B' : 'Dish A'}
            </Label>
          </g>
        ))}
        <Label x={240} y={40} size={14}>
          Do seeds need water to grow?
        </Label>
      </>
    );
  }

  if (mode === 'needs') {
    const watered = tested && setup.missing === 'water';
    return (
      <>
        <Room look="home" floor={219} furnished={false} />
        <rect
          x="360"
          y="20"
          width="100"
          height="120"
          fill="#bfe3f7"
          stroke={ink}
          strokeWidth="3"
        />
        <Label x={410} y={156} size={12}>
          Window
        </Label>
        <path d="M410 20v118M360 79h100" stroke="#467895" strokeWidth="5" />
        <circle cx="436" cy="51" r="16" fill="#ffc448" />
        {[100, 280].map((x) => (
          <g key={x} transform={`translate(${x} 170)`}>
            <path
              d="M-39 2h78l-8 47h-62z"
              fill="#b65c3b"
              stroke="#763929"
              strokeWidth="2"
            />
            <rect x="-44" y="-2" width="88" height="12" rx="4" fill="#e99056" />
            <ellipse
              rx="43"
              ry="4"
              fill={x === 100 && !watered ? '#deb780' : '#74432d'}
            />
          </g>
        ))}
        <g
          transform={
            watered ? 'translate(100 80)' : 'translate(130 150) rotate(103)'
          }
        >
          <path
            d="M0 0Q-27 1-26-20Q-6-20 0 0Q29-3 25-24Q6-23 0 0"
            fill={watered ? leafGreen : '#94a438'}
          />
        </g>
        <g
          transform={`translate(${setup.grows === 'light' ? 350 : setup.grows === 'away' ? 210 : 280} ${setup.grows === 'down' ? 240 : 80})`}
        >
          <path
            d="M0 0Q-27 1-26-20Q-6-20 0 0Q17-11 7-29Q-2-24 0 0"
            fill={leafGreen}
          />
        </g>
        <path
          d={watered ? 'M100 170V80' : 'M100 170V130Q110 120 130 150'}
          stroke={leafGreen}
          strokeWidth="6"
          fill="none"
        />

        <path
          d={
            setup.grows === 'light'
              ? 'M280 170Q300 110 350 80'
              : setup.grows === 'away'
                ? 'M280 170Q260 110 210 80'
                : 'M280 170V240'
          }
          stroke={leafGreen}
          strokeWidth="6"
          fill="none"
        />
        <Label x={100} y={240} size={12}>
          {watered ? 'Watered' : 'Dry soil'}
        </Label>
      </>
    );
  }

  return (
    <>
      <rect width="480" height="260" fill="#fff4d6" />
      {list(10).map((i) => (
        <path
          key={i}
          d={`M${i * 48} 0h48v30q-24 24-48 0z`}
          fill={i % 2 ? '#79b758' : '#2d7640'}
        />
      ))}
      <path
        d="M30 160H450v40H30zM48 200v48h17v-48M415 200v48h17v-48"
        fill="#874524"
      />
      {[
        ['Wheat', '#d9a441', String(setup.wheat)],
        ['Olives', '#556b2f', String(setup.olives)],
        ['Carrot', '#f28c28', String(setup.carrot)],
      ].map(([name, colour, made], i) => (
        <g key={name}>
          <g transform={`translate(${100 + i * 140} 118)`}>
            {i === 0 &&
              [-22, 0, 22].map((x) => (
                <g key={x} transform={`translate(${x} 0) rotate(${x * 0.35})`}>
                  <path d="M0 43V-35" stroke="#80501b" strokeWidth="4" />
                  {list(8).map((j) => (
                    <ellipse
                      key={j}
                      transform={`translate(${j % 2 ? 5 : -5} ${9 - 5 * j}) rotate(${j % 2 ? 38 : -38})`}
                      rx="5"
                      ry="11"
                      fill={colour}
                      stroke="#844417"
                    />
                  ))}
                </g>
              ))}
            {i === 1 && (
              <>
                <path
                  d="M-30 32l62-67M-18 15l-21-25M12-10h25"
                  stroke="#824a2e"
                  strokeWidth="4"
                />
                {[
                  [-31, -7],
                  [16, 3],
                  [-7, -4],
                  [1, 25],
                  [33, -14],
                ].map(([x, y]) => (
                  <g key={x} transform={`translate(${x} ${y}) rotate(32)`}>
                    <ellipse rx="12" ry="17" fill={colour} stroke="#303d21" />
                    <ellipse cx="-4" cy="-6" rx="3" ry="5" fill="#d3d990" />
                  </g>
                ))}
              </>
            )}
            {i === 2 && (
              <g transform="rotate(42)">
                <path
                  d="M0-12l-21-28Q0-40 0-12V-45Q13-34 0-12l22-24Q23-15 0-12"
                  fill="#448c41"
                  stroke="#2b632c"
                  strokeWidth="3"
                />
                <path
                  d="M-20-6q19-22 40 0L1 48z"
                  fill={colour}
                  stroke="#8a4015"
                  strokeWidth="2"
                />
                <path
                  d="M-14 2h16M7 15h-9M-6 23h6"
                  stroke="#c95720"
                  strokeWidth="3"
                />
              </g>
            )}
          </g>
          <Label x={100 + i * 140} y={70} size={14}>
            {name}
          </Label>
          <Label x={100 + i * 140} y={186} size={13} fill="#fff">
            {made}
          </Label>
        </g>
      ))}
    </>
  );
}

const box = (
  at: Solid['at'],
  size: Solid['size'],
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({
  shape: 'box',
  at,
  size,
  color,
  ...extra,
});

const oval = (at: V3, size: V3, color: string, turn?: Solid['turn']): Solid =>
  box(at, size, color, { shape: 'sphere', turn });
function blossom(
  x: number,
  y: number,
  n: number,
  colour: string,
  r: number,
): Solid[] {
  const s: Solid[] = [
    oval([x, y, 0.065], [0.85 * r, 0.85 * r, 0.38 * r], '#ffc43e'),
  ];
  for (const i of list(n)) {
    const a = (i * 2 * Math.PI) / n;
    s.push(
      oval(
        [x + 0.808 * r * Math.cos(a), y + 0.808 * r * Math.sin(a), 0.026],
        [1.38 * r, Math.min(0.937, 4.82 / n) * r, 0.366 * r],
        colour,
        [0, 0, (i * 360) / n],
      ),
    );
  }
  for (const i of list(5))
    s.push(
      oval(
        [
          x + 0.215 * r * Math.sin(i * 1.257),
          y + 0.215 * r * Math.cos(i * 1.257),
          0.079 + r * 0.152,
        ],
        [0.1 * r, 0.1 * r, 0.084 * r],
        '#a8661f',
      ),
    );
  return s;
}
const leaf = (x: number, y: number, k: number, r = 0.31) =>
  oval(
    [x + k * r * 0.365, y + 0.17 * r, 0],
    [r, r * 0.378, r * 0.389],
    k === 1 ? '#499951' : '#6aa734',
    [0, 0, k * 24],
  );
const gardenView = (
  solids: Solid[],
  focus = 0.63,
  distance = 3.86,
): Model3D => ({
  solids: place(solids, [0, 0, 0], 25),
  focus: [0, focus, 0],
  distance,
  sky: '#acdcf3',
  horizon: '#eff8bf',
  lighting: 'studio',
  sun: [2.8, 4, 2.8],
});

/** Compare real objects and predictions on the garden's display bench. */

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const tested = wasTested(outcome);
  const { mode, goal } = level;
  const bed = box([0, -0.15, 0], [4, 0.3, 2.4], '#8a5a2b');
  const grass = box([0, 0.01, 0], [4, 0.02, 2.4], '#5a8f3a');
  if (mode === 'survey') {
    const s: Solid[] = [bed, grass];
    Object.keys(SURVEY).forEach((c, i) => {
      const value = c === 'pink' ? Number(setup.pink) : SURVEY[c];
      for (const j of list(value))
        s.push(
          box(
            [-1.51 + 0.755 * i, 0.117 + j * 0.194, 0],
            [0.485, 0.18, 0.452],
            SURVEY_COLOURS[c],
          ),
        );
    });
    return gardenView(s, 0.85, 4.96);
  }
  if (mode === 'tree') {
    const w = Number(goal.width) * 0.08;
    const s: Solid[] = [
      box([0, 0.76, 0], [w, 0.487, w], '#c58946', {
        shape: 'cylinder',
        turn: [0, 90],
      }),
    ];
    for (const f of [0.25, 0.5, 0.75, 0.99])
      s.push(
        box(
          [0, 0.76, 0.249],
          [w * f, 0.038, w * f],
          f > 0.9 ? '#664931' : '#9e602d',
          { shape: 'torus', turn: [0, 90] },
        ),
      );
    if (setup.tool === 'tape') {
      const start = -w / 2;
      s.push(
        box([start + 1.44, -0.447, 0.253], [2.88, 0.216, 0.044], '#ffc841'),
      );
      for (const i of list(37))
        s.push(
          box(
            [start + i * 0.08, -0.413, 0.28],
            [0.013, i % 5 ? 0.076 : 0.139, 0.02],
            ink,
          ),
        );
      for (const x of [start, start + 0.08 * Number(setup.width)])
        s.push(box([x, 0.142, 0.295], [0.027, 1.371, 0.025], '#b03432'));
    }
    return gardenView(s, 0.69, 4.14);
  }
  if (mode === 'needs') {
    const watered = tested && setup.missing === 'water';
    const right = setup.grows === 'light' ? 1 : setup.grows === 'away' ? -1 : 0;
    const pane = box([1.55, 1.24, -0.51], [0.74, 1.31, 0.06], '#bce7fb');
    const solids: Solid[] = [bed, grass, pane];
    for (const x of [1.16, 1.55, 1.94])
      solids.push(box([x, 1.24, -0.45], [0.045, 1.43, 0.058], '#77482e'));
    for (const y of [0.54, 1.24, 1.94])
      solids.push(box([1.55, y, -0.45], [0.83, 0.048, 0.058], '#77482e'));
    solids.push({
      shape: 'sphere',
      at: [1.73, 1.63, -0.47],
      size: [0.234, 0.234, 0.12],
      color: '#ffd166',
      glow: 0.8,
    });
    function plant(x: number, bend: V3, tip: V3, wet: boolean) {
      // Use a cutaway for a downward prediction so the learner can see it.
      solids.push(
        {
          shape: 'cylinder',
          at: [x, 0.35, 0],
          size: [0.587, 0.66, 0.587],
          taper: 1.17,
          color: '#b05c36',
          clear: tip[1] < 0.7 ? 0.69 : 0,
        },
        {
          shape: 'torus',
          at: [x, 0.66, 0],
          size: [0.744, 0.067, 0.744],
          color: '#cc753c',
        },
        {
          shape: 'cylinder',
          at: [x, 0.652, 0],
          size: [0.638, 0.042, 0.638],
          color: wet ? '#593d27' : '#d6ad6b',
        },
        stick([x, 0.67, 0.05], bend, 0.064, '#265b39'),
        stick(bend, tip, 0.064, '#265b39'),
      );
      for (const sign of [-1, 1]) {
        solids.push({
          shape: 'sphere',
          at: [tip[0] + sign * 0.121, tip[1] + (wet ? 0.05 : -0.093), tip[2]],
          size: [0.355, 0.13, 0.142],
          turn: [0, 0, sign * (wet ? 24 : -37)],
          color: wet ? '#3b9848' : '#9da742',
        });
      }
    }
    plant(
      -1.09,
      [-1.09, 1.1, 0.05],
      watered ? [-1.09, 1.63, 0.05] : [-0.785, 0.954, 0.05],
      watered,
    );
    plant(
      0.31,
      [0.31 + right * 0.125, right ? 1.12 : 0.47, 0.05],
      [0.31 + right * 0.53, right ? 1.53 : 0.199, 0.05],
      true,
    );
    return {
      solids,
      focus: [0, 0.91, 0],
      distance: 5.43,
      sun: [3.1, 3.5, -1.6],
      sky,
    };
  }
  const s: Solid[] = [];
  const board = box([0, -0.066, 0], [3.78, 0.135, 1.126], '#9b5c35');
  if (mode === 'petals') {
    s.push(...blossom(-1.204, 0.781, Number(goal.petals), '#fa93b4', 0.477));
    const choices = ['daisy', 'daffodil', 'five'];
    for (const [i, id] of choices.entries()) {
      const x = -0.025 + i * 0.833;
      s.push(
        ...blossom(
          x,
          0.773,
          [16, 6, 5][i],
          ['#fffdf1', '#f5df48', '#ffd166'][i],
          0.238,
        ),
      );
      if (setup.similar === id)
        s.push(
          box([x, 0.775, 0.026], [0.821, 0.033, 0.821], '#aa531c', {
            shape: 'torus',
            turn: [0, 68],
          }),
        );
    }
    return {
      ...gardenView(s, 0.747, 3.58),
      sky: '#3e536b',
      horizon: '#687f91',
    };
  }
  if (mode === 'key') {
    const holes = goal.leaf === 'monstera';
    s.push(stick([0, -0.25, 0], [0, 1.57, 0], 0.055, '#365b31'));
    if (!holes)
      s.push(
        oval([0, 0.87, 0], [1.11, 1.719, 0.099], '#ecc92d'),
        oval([0, 0.845, 0.052], [0.666, 1.548, 0.085], '#509b3b'),
      );
    for (const k of [-1, 1])
      for (const i of list(5)) {
        const y = 0.208 + i * 0.243,
          w = 0.836 - 0.068 * (i - 1) ** 2;
        if (holes)
          s.push(
            oval([k * w * 0.304, y + 0.185, 0], [w, 0.224, 0.132], '#21783b', [
              0,
              0,
              31 * k,
            ]),
            oval(
              [k * w * 0.621, y + 0.27, 0],
              [0.177, 0.428, 0.084],
              '#27753c',
              [0, 0, 14 * k],
            ),
          );
        s.push(
          stick(
            [0, y, 0.079],
            [k * w * 0.469, y + 0.255, 0.091],
            0.026,
            holes ? '#b3d16d' : '#3b6927',
          ),
        );
      }
    s.push(stick([0, 0.06, 0.094], [0, 1.647, 0.094], 0.045, '#c3db77'));
    return gardenView(s, 0.773, 3.36);
  }
  if (mode === 'market') {
    s.push(board);
    for (const x of [-1.25, 0, 1.25]) {
      s.push(box([x, 0.161, 0], [0.97, 0.303, 0.765], '#c67c46'));
      for (const y of [0.078, 0.237])
        s.push(box([x, y, 0.391], [1.02, 0.112, 0.07], '#e8a65b'));
    }
    for (const x of [-1.491, -1.231, -0.971]) {
      s.push(stick([x, 0.295, 0], [x, 1.33, 0], 0.03, '#9f6815'));
      for (const i of list(13)) {
        const k = i % 2 === 0 ? -1 : 1;
        s.push(
          oval(
            [x + k * 0.055, 0.613 + i * 0.056, 0],
            [0.105, 0.213, 0.092],
            '#ffc638',
            [0, 0, -k * 33],
          ),
        );
      }
    }
    for (const k of [-1, 1]) {
      s.push(stick([0, 0.328, 0], [k * 0.306, 1.157, 0], 0.053, '#815123'));
      for (const i of list(3)) {
        const x = k * (0.139 + i * 0.082),
          y = 0.526 + i * 0.225;
        s.push(
          oval([x, y, 0.073], [0.221, 0.29, 0.204], '#6b8022', [0, 0, 22 * k]),
          leaf(x, y + 0.096, k, 0.301),
        );
      }
    }
    for (const x of [1.036, 1.425]) {
      s.push(
        box([x, 0.649, 0], [0.342, 0.78, 0.343], '#fc7419', {
          shape: 'cone',
          turn: [0, 180],
        }),
      );
      for (const k of [-1, 1])
        s.push(
          leaf(x, 1.037, k, 0.332),
          oval([x + k * 0.043, 1.157, 0], [0.084, 0.333, 0.189], leafGreen, [
            0,
            0,
            18 * k,
          ]),
        );
    }
    return gardenView(s, 0.65, 3.58);
  }
  if (mode === 'fair') {
    s.push(board);
    for (const i of [0, 1]) {
      const x = i ? 0.89 : -0.89,
        wet = !i && setup.change !== 'nothing';
      s.push(
        box(
          [x, 0.113, 0],
          [1.5, 0.209, 1.09],
          i && setup.same === 'different' ? '#70bada' : '#f4f1ea',
          { shape: 'cylinder' },
        ),
        box([x, 0.226, 0], [1.41, 0.05, 1.014], wet ? '#6bc1e3' : '#ecdfbf', {
          shape: 'cylinder',
        }),
      );
      for (const j of list(6)) {
        const dx = x + ((j % 3) - 1) * 0.366,
          z = j < 3 ? -0.159 : 0.159;
        s.push(
          oval(
            [dx, 0.267, z],
            [0.131, 0.094, 0.084],
            i && setup.change === 'both' ? '#663e26' : '#db9534',
          ),
        );
        if (tested && wet && setup.change === 'water' && j < 4)
          s.push(
            stick([dx, 0.281, z], [dx, 0.59, z], 0.035, leafGreen),
            ...place(
              [leaf(0, 0, 1, 0.212), leaf(0, 0, -1, 0.21)],
              [dx, 0.59, z],
            ),
          );
      }
    }
    return gardenView(s, 0.399, 3.344);
  }
  if (mode === 'seeds') {
    s.push(
      board,
      oval([-0.826, 0.726, -0.126], [1.471, 1.424, 0.528], '#ce3443'),
      oval([-0.826, 0.726, -0.018], [1.364, 1.323, 0.417], '#ffedba'),
      stick([-0.826, 1.348, 0], [-0.759, 1.648, 0], 0.067, '#6d4327'),
      leaf(-0.774, 1.468, 1, 0.426),
      box([0.897, 0.252, 0], [0.671, 0.513, 0.696], '#c3623b', {
        shape: 'cylinder',
        taper: 1.224,
      }),
      box([0.897, 0.529, 0], [0.877, 0.088, 0.877], '#e48552', {
        shape: 'torus',
      }),
      box([0.897, 0.538, 0], [0.77, 0.054, 0.77], '#613f2a', {
        shape: 'cylinder',
      }),
    );
    for (const i of list(5))
      s.push(
        oval(
          [
            -0.826 + 0.209 * Math.sin(i * 1.257),
            0.726 + 0.209 * Math.cos(i * 1.257),
            0.19,
          ],
          [0.11, 0.173, 0.058],
          '#623720',
          [0, 0, -i * 72],
        ),
      );
    if (tested && setup.start === 'water')
      s.push(
        stick([0.897, 0.55, 0], [0.897, 1.032, 0], 0.055, leafGreen),
        leaf(0.897, 1.032, 1, 0.421),
        leaf(0.897, 1.032, -1, 0.407),
      );
    return gardenView(s, 0.75, 3.79);
  }

  // A cutaway makes the roots visible below the soil surface.
  s.push(
    box([0, -0.191, -0.149], [3.625, 0.611, 0.425], soil),
    box([0, 0.132, -0.139], [3.662, 0.072, 0.451], '#719641'),
    stick([0, 0.098, 0], [0, 1.469, 0], 0.08, '#306738'),
  );
  for (const k of [-1, 1]) {
    const y = k < 0 ? 0.585 : 0.843;
    s.push(
      leaf(0, y, k, 0.612),
      stick([0, y, 0.076], [k * 0.397, y + 0.19, 0.076], 0.018, '#cdf78c'),
    );
  }
  if (mode === 'parts')
    s.push(
      ...blossom(
        0,
        1.476,
        goal.plant === 'rose' ? 5 : 8,
        goal.plant === 'rose' ? '#e94a58' : '#ff9abe',
        0.299,
      ),
    );
  else s.push(leaf(0, 1.445, -1, 0.5), leaf(0, 1.445, 1, 0.432));
  const rootY =
    setup.roots === 'leaves' ? 1.136 : setup.roots === 'top' ? 0.606 : 0.135;
  for (const k of [-1, 0, 1]) {
    s.push(
      stick(
        [0, rootY, 0.13],
        [k * 0.472, rootY - 0.492, 0.135],
        0.045,
        '#ffdc80',
      ),
    );
    for (const i of [1, 2, 3]) {
      const x = k * 0.117 * i,
        y = rootY - 0.123 * i;
      s.push(
        stick(
          [x, y, 0.13],
          [x + (k || 1) * 0.183, y - 0.057, 0.13],
          0.021,
          '#ffd16c',
        ),
      );
    }
  }
  for (const k of [-1, 1])
    for (const i of list(8)) {
      const x = k * (0.779 + 0.125 * i);
      s.push(
        oval(
          [x, 0.209, -0.046],
          [0.106, 0.22 + (i % 3) * 0.05, 0.097],
          i % 2 ? '#487232' : '#839c42',
          [0, 0, i % 2 ? 32 : -28],
        ),
        oval(
          [x, -0.052 - (i % 3) * 0.126, 0.089],
          [0.113, 0.07, 0.036],
          mode === 'roots' ? '#85d4f5' : '#bc8051',
        ),
      );
    }
  if (mode === 'parts') {
    s.push(oval([-1.364, 1.476, 0.013], [0.415, 0.415, 0.415], '#ffb52d'));
    if (tested && setup.leaves === 'light')
      for (const i of [0, 0.091])
        s.push(
          stick(
            [-1.22, 1.314 + i, 0],
            [-0.482, 0.827 + i, 0],
            0.028,
            '#ffc947',
          ),
        );
  }
  return gardenView(s, 0.743, 4.08);
}
