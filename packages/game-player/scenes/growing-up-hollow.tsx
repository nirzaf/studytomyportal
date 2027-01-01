import {
  ADULT_LABELS,
  BABY_LABELS,
  CARER_SHORT,
  CHANGE_SHORT,
  FOOD_SHORT,
  SHELTER_SHORT,
  STAGE_SHORT,
} from '@studytomy/game-engine/growing-up-hollow';
import { Label, Lines, ink, list, type SceneProps } from '../scene-kit';
import { Crown, Outdoor, Room } from './backdrops';

function Uma({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="30" ry="36" fill="#8a5a33" stroke={ink} strokeWidth="3" />
      <ellipse cy="12" rx="18" ry="22" fill="#f3ddc2" />
      <circle
        cx="-12"
        cy="-16"
        r="11"
        fill="#fff"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="12"
        cy="-16"
        r="11"
        fill="#fff"
        stroke={ink}
        strokeWidth="2"
      />
      <circle cx="-12" cy="-16" r="4" fill={ink} />
      <circle cx="12" cy="-16" r="4" fill={ink} />
      <path d="M-6-4h12l-6 9z" fill="#f2b01e" stroke={ink} strokeWidth="2" />
      <path
        d="M-30-6q-18 22-6 42M30-6q18 22 6 42"
        stroke="#6b4a2b"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

function Hollow() {
  return (
    <>
      <Outdoor look="woodland" horizon={216} />
      <path d="M196 260V66q44-52 88 0v194z" fill="#8a5a33" />
      <ellipse cx="240" cy="118" rx="34" ry="46" fill="#4a3220" />
      <path
        d="M196 84q-72-44-128-34M284 84q72-44 128-34"
        stroke="#8a5a33"
        strokeWidth="18"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M208 258V108M222 258v-52M262 258v-64M273 258V96M204 176q8-8 6-22M276 190q-8-8-5-24"
        stroke="#6f4627"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        opacity=".55"
      />
      <Crown x={88} y={42} r={32} />
      <Crown x={392} y={42} r={32} />
      <rect y="232" width="480" height="28" fill="#8fce6e" />
    </>
  );
}

const FUR: Readonly<Record<string, string>> = {
  calf: '#c98d5e',
  foal: '#9a6238',
  lamb: '#f3ddc2',
  kitten: '#e8a04c',
  puppy: '#d8b384',
};

/** Each young animal keeps the features that link it to its parent. */
function BabyShape({ baby, x, y }: { baby: string; x: number; y: number }) {
  const line = {
    stroke: ink,
    strokeWidth: 3,
    strokeLinejoin: 'round',
  } as const;
  const fur = FUR[baby] ?? '#c98d5e';
  return (
    <g transform={`translate(${x} ${y})`} {...line}>
      {baby === 'chick' || baby === 'duckling' ? (
        <>
          <path
            d={
              baby === 'chick'
                ? 'M-6 18v11m-5 0h10M6 18v11m-5 0h10'
                : 'M-6 18v9M6 18v9'
            }
            stroke="#d9771b"
            fill="none"
          />
          {baby === 'duckling' && (
            <path
              d="M-12 30l6-6 5 6zM1 30l6-6 5 6z"
              fill="#f28c28"
              strokeWidth="2"
            />
          )}
          <path d="M-20-4l-12-7 3 14z" fill="#f7d154" />
          <ellipse rx="24" ry="19" fill="#f7d154" />
          <path d="M-12-2q8 12 18 2" fill="none" stroke="#c9971f" />
          <circle cx="17" cy="-16" r="13" fill="#f7d154" />
          <path
            d={
              baby === 'chick'
                ? 'M29-18l11 4-11 5z'
                : 'M27-18q8-3 17 1q2 5-3 6q-7 2-14-1z'
            }
            fill="#f28c28"
            strokeWidth="2"
          />
          <circle cx="20" cy="-19" r="2.6" fill={ink} stroke="none" />
        </>
      ) : baby === 'baby' ? (
        <>
          <path d="M-20 26q2-26 20-26t20 26z" fill="#7fc4e8" />
          <circle cy="-14" r="16" fill="#f3c6a5" />
          <path d="M-3-29q8-7 7 3" fill="none" />
          <circle cx="-6" cy="-15" r="2.6" fill={ink} stroke="none" />
          <circle cx="6" cy="-15" r="2.6" fill={ink} stroke="none" />
          <path d="M-5-7q5 5 10 0" fill="none" strokeWidth="2" />
        </>
      ) : (
        <>
          <path
            d={
              baby === 'foal'
                ? 'M-18 10v20M-9 12v18M10 12v18M19 10v20'
                : 'M-17 12v16M-8 14v14M9 14v14M18 12v16'
            }
            stroke={fur}
            strokeWidth="8"
            fill="none"
          />
          <path
            d={
              baby === 'foal'
                ? 'M-25-4q-13 6-9 24'
                : baby === 'lamb'
                  ? 'M-26 0q-8 2-8 9'
                  : 'M-26-4q-10 8-8 18'
            }
            fill="none"
            stroke={baby === 'foal' ? '#4a2c18' : ink}
            strokeWidth={baby === 'foal' ? 6 : 3}
            strokeLinecap="round"
          />
          {baby === 'lamb' ? (
            <path
              d="M-22-12q4-10 13-6q8-8 16 0q12-4 13 6q10 4 5 13q0 12-12 11q-7 7-15 1q-9 6-15-1q-13 0-11-12q-4-8 6-12z"
              fill="#fff"
            />
          ) : (
            <ellipse rx="28" ry="17" fill={fur} />
          )}
          {baby === 'calf' && (
            <path
              d="M-14-14q12 0 10 10t-14 6q-6-8 4-16zM10-2q10 0 8 9t-13 5q-2-10 5-14z"
              fill="#fff"
              stroke="none"
            />
          )}
          {baby === 'foal' ? (
            <>
              <path d="M14-6l10-26 14 3 10 13-5 6-12-5-4 14z" fill={fur} />
              <path d="M12-8l9-26 5 1-7 26z" fill="#4a2c18" strokeWidth="2" />
              <path d="M24-31l1-9 6 8z" fill={fur} strokeWidth="2" />
              <circle cx="33" cy="-24" r="2.4" fill={ink} stroke="none" />
            </>
          ) : (
            <>
              <path
                d={
                  baby === 'kitten'
                    ? 'M18-22l2-12 8 7zM32-26l8-8 2 13z'
                    : 'M18-20q-12-4-11 6q6 5 12 0z'
                }
                fill={fur}
              />
              <ellipse cx="29" cy="-13" rx="15" ry="13" fill={fur} />
              <ellipse
                cx="37"
                cy="-8"
                rx="8"
                ry="6"
                fill={baby === 'calf' ? '#f3c6b8' : '#fbeedd'}
                strokeWidth="2"
              />
              <circle cx="28" cy="-16" r="2.6" fill={ink} stroke="none" />
            </>
          )}
        </>
      )}
    </g>
  );
}

/** One stage of growing up: bodies change in size and in proportion. */
function StageFigure({ stage }: { stage: string }) {
  const line = {
    stroke: ink,
    strokeWidth: 2.5,
    strokeLinejoin: 'round',
  } as const;
  const sheep = { newborn: 0.62, growing: 0.8, young: 1 }[stage];
  if (sheep)
    return (
      <g transform={`scale(${sheep})`}>
        <BabyShape baby="lamb" x={-4} y={-28} />
      </g>
    );
  if (stage === 'egg')
    return (
      <path
        d="M0-34q14 14 14 22a14 12 0 0 1-28 0q0-8 14-22z"
        fill="#fff7e6"
        {...line}
      />
    );
  if (stage === 'baby')
    return (
      <g {...line}>
        <path d="M-24-4q0-12 14-12h12q12 0 12 12z" fill="#7fc4e8" />
        <circle cx="16" cy="-16" r="11" fill="#f3c6a5" />
        <circle cx="19" cy="-17" r="1.8" fill={ink} stroke="none" />
      </g>
    );
  const [height, head, shirt] = {
    toddler: [30, 9.5, '#f2b01e'],
    child: [38, 9, '#e2574c'],
    teenager: [47, 8.5, '#5da85f'],
    adult: [52, 8.5, '#2f6f9f'],
  }[stage] ?? [38, 9, '#e2574c'];
  const h = Number(height);
  const r = Number(head);
  const neck = -(h - r * 2);
  return (
    <g {...line}>
      <path d={`M-4 0V${neck * 0.45}M4 0V${neck * 0.45}`} strokeWidth="6" />
      <path
        d={`M-7 ${neck * 0.4}V${neck}h14V${neck * 0.4}z`}
        fill={String(shirt)}
      />
      <path
        d={`M-8 ${neck + 3}l-6 ${h * 0.24}M8 ${neck + 3}l6 ${h * 0.24}`}
        strokeLinecap="round"
      />
      <circle cy={-(h - r)} r={r} fill="#f3c6a5" />
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  if (level.mode === 'match') {
    const babies = String(level.goal.babies ?? '').split(',');
    return (
      <>
        <Hollow />
        <Uma x={240} y={62} />
        {['a', 'b', 'c'].map((key, i) => (
          <g key={key}>
            <ellipse
              cx={92 + i * 148}
              cy="196"
              rx="62"
              ry="18"
              fill="#b08954"
              stroke="#7b5b36"
              strokeWidth="4"
            />
            <BabyShape baby={babies[i]} x={92 + i * 148} y={164} />
            <rect
              x={40 + i * 148}
              y="103"
              width="104"
              height="24"
              rx="12"
              fill="#fff"
              opacity=".88"
            />
            <Label x={92 + i * 148} y={120} size={16}>
              {BABY_LABELS[babies[i]] ?? 'Baby'}
            </Label>
            <rect
              x={40 + i * 148}
              y="206"
              width="104"
              height="42"
              rx="10"
              fill="#01304c"
            />
            <Lines
              x={92 + i * 148}
              y={225}
              text={ADULT_LABELS[String(setup[key])] ?? 'Adult'}
              size={14}
              width={13}
              fill="#fff"
            />
          </g>
        ))}
      </>
    );
  }
  if (level.mode === 'needs') {
    const cards = [
      ['Food', FOOD_SHORT[String(setup.food)] ?? 'Food', '#fde8e8'],
      ['Shelter', SHELTER_SHORT[String(setup.shelter)] ?? 'Shelter', '#fff3d6'],
      ['Carer', CARER_SHORT[String(setup.carer)] ?? 'Carer', '#e2f2df'],
    ] as const;
    return (
      <>
        <Hollow />
        <Uma x={240} y={84} />
        <rect
          x="148"
          y="130"
          width="184"
          height="28"
          rx="14"
          fill="#fff"
          opacity="0.88"
        />
        <Label x={240} y={150} size={17}>
          Pack the care kit
        </Label>
        {cards.map(([title, value, colour], i) => (
          <g key={title}>
            <rect
              x={36 + i * 146}
              y="166"
              width="132"
              height="80"
              rx="14"
              fill={colour}
              stroke="#7b5b36"
              strokeWidth="4"
            />
            <Label x={102 + i * 146} y={188} size={15}>
              {title}
            </Label>
            <Lines
              x={102 + i * 146}
              y={212}
              text={value}
              size={15}
              width={15}
            />
          </g>
        ))}
      </>
    );
  }
  if (level.goal.kind === 'measure') {
    const height = Number(setup.height);
    const y = 224 - (height - 100) * 7;
    return (
      <>
        <Room look="home" floor={260} furnished={false} />
        <rect
          x="292"
          y="24"
          width="92"
          height="212"
          rx="10"
          fill="#fff"
          stroke="#7b5b36"
          strokeWidth="5"
        />
        {list(5).map((i) => {
          const cm = 100 + i * 5;
          const ty = 224 - (cm - 100) * 7;
          return (
            <g key={cm}>
              <path d={`M292 ${ty}h28`} stroke={ink} strokeWidth="3" />
              <Label x={356} y={ty + 5} size={15}>{`${cm}`}</Label>
            </g>
          );
        })}
        {list(24).map(
          (i) =>
            i % 5 > 0 && (
              <path
                key={i}
                d={`M292 ${224 - i * 7}h14`}
                stroke={ink}
                strokeWidth="1.5"
              />
            ),
        )}
        <path
          d={`M212 ${y}h116`}
          stroke="#e2574c"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <Label x={338} y={18} size={15}>
          cm
        </Label>
        <clipPath id="gu-chart">
          <rect x="204" y="24" width="86" height="212" />
        </clipPath>
        <g clipPath="url(#gu-chart)" stroke={ink} strokeWidth="3">
          <path
            d={`M210 ${y + 150}v-62q0-30 28-30h20q28 0 28 30v62z`}
            fill="#2f6f9f"
          />
          <path d={`M241 ${y + 48}h14v14h-14z`} fill="#f3c6a5" />
          <circle cx="248" cy={y + 27} r="25" fill="#f3c6a5" />
          <path
            d={`M223 ${y + 25}q2-24 25-24t25 24q-12-13-25-12t-25 12z`}
            fill="#5b3a22"
          />
          <circle cx="240" cy={y + 29} r="2.5" fill={ink} stroke="none" />
          <circle cx="256" cy={y + 29} r="2.5" fill={ink} stroke="none" />
          <path d={`M242 ${y + 39}q6 5 12 0`} fill="none" strokeWidth="2" />
        </g>
        <Uma x={54} y={64} />
        <rect
          x="14"
          y="150"
          width="184"
          height="86"
          rx="14"
          fill="#fff"
          stroke="#7b5b36"
          strokeWidth="4"
        />
        <Label x={106} y={180} size={17}>{`Now: ${height} cm`}</Label>
        <Lines
          x={106}
          y={206}
          text={`${CHANGE_SHORT[String(setup.change)] ?? ''} · ${CHANGE_SHORT[String(setup.other)] ?? ''}`}
          size={15}
          width={20}
        />
        {outcome === 'solved' && (
          <Label x={420} y={y - 10} size={16}>
            +7 cm!
          </Label>
        )}
      </>
    );
  }
  const stages = [setup.first, setup.second, setup.third];
  return (
    <>
      <Hollow />
      <Uma x={240} y={64} />
      {stages.map((stage, i) => (
        <g key={i}>
          <rect
            x={48 + i * 142}
            y="134"
            width="112"
            height="110"
            rx="14"
            fill={['#fde8e8', '#fff3d6', '#e2f2df'][i]}
            stroke="#7b5b36"
            strokeWidth="4"
          />
          <g transform={`translate(${104 + i * 142} 202)`}>
            <StageFigure stage={String(stage)} />
          </g>
          <Lines
            x={104 + i * 142}
            y={224}
            text={STAGE_SHORT[String(stage)] ?? 'Stage'}
            size={15}
            width={16}
            fit={98}
          />
          {i < 2 && (
            <path
              d={`M${167 + i * 142} 190h16m-7-7 7 7-7 7`}
              stroke={ink}
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
          )}
        </g>
      ))}
      <rect
        x="156"
        y="106"
        width="168"
        height="24"
        rx="12"
        fill="#fff"
        opacity=".88"
      />
      <Label x={240} y={124} size={16}>
        Youngest to oldest
      </Label>
    </>
  );
}
