import { useRef, type PointerEvent } from 'react';
import { useTomyVoice } from '../../../guide/tomy-voice';
import { lenses, mpa, net, signed, type Cell } from '@/lib/games/midnight-leaf';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  list,
  Label,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { ball3, box3, disc3, Tab, useSvgId } from './grade7-kit';
import { stick } from './grade7-props';

const night = '#0b1934',
  mint = '#6af0be',
  violet = '#bea5ff',
  aqua = '#89e7ff',
  gold = '#ffe184';
const y = (tick: number) => 113 - tick * 10;
const clamp = (n: number, low: number, high: number) =>
  Math.max(low, Math.min(n, high));
function PlantCell({
  x,
  cy = 119,
  c,
  r = 1,
  lit = false,
}: {
  x: number;
  cy?: number;
  c: Cell;
  r?: number;
  lit?: boolean;
}) {
  const id = useSvgId('leaf');
  return (
    <g transform={`translate(${x} ${cy}) scale(${r})`}>
      <defs>
        <radialGradient id={id} cx=".32" cy=".28" r=".9">
          <stop stopColor="#5cd8e0" />
          <stop offset=".6" stopColor="#248a9c" />
          <stop offset="1" stopColor="#174066" />
        </radialGradient>
        <radialGradient id={id + '-h'}>
          <stop stopColor="#7fffd4" stopOpacity=".34" />
          <stop offset=".62" stopColor="#2dd4bf" stopOpacity=".13" />
          <stop offset="1" stopColor="#2dd4bf" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={id + '-s'}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(35)"
        >
          <rect width="3" height="6" fill={violet} />
        </pattern>
      </defs>
      <g aria-hidden="true" pointerEvents="none">
        <ellipse rx="72" ry="76" fill={`url(#${id}-h)`} />
        <ellipse cy="60" rx="46" ry="8" fill="#020617" opacity=".42" />
        <ellipse cy="58" rx="34" ry="5" fill="#2dd4bf" opacity=".16" />
      </g>
      <path
        d="M-47 -27L-25 -54L27 -51L49 -26L48 26L26 54L-27 50L-49 25Z"
        fill="#143644"
        stroke={lit ? mint : '#4bb894'}
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <path
        d="M-47 -27L-25 -54L27 -51L49 -26L48 26L26 54L-27 50L-49 25Z"
        stroke="#cafbe7"
        strokeWidth="1.3"
        fill="none"
      />
      <path
        d="M-43 -25Q-32 -46 -21 -47L24 -45Q40 -35 43 -24L42 23Q36 39 23 47L-23 44Q-40 36 -43 22Z"
        stroke="#fff6c7"
        strokeWidth="2.4"
        fill={`url(#${id})`}
      />
      <path
        d="M-33 -18Q-23 -42 -4 -36T27 -26Q40 -6 26 19T-9 29Q-37 26 -33 -18"
        fill="#123761"
        stroke={aqua}
        strokeWidth="1.5"
      />
      <ellipse
        cx="-24"
        cy="25"
        rx="10"
        ry="9"
        fill="#c084e0"
        stroke="#fff0ff"
        strokeWidth="1.6"
      />
      <circle cx="-21" cy="23" r="3.5" fill="#542957" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <ellipse
            cx="35"
            cy="-20"
            rx="3.5"
            ry="7"
            fill="#63dc75"
            transform="rotate(-19 35 -20)"
          />
          <ellipse
            cx="36"
            cy="12"
            rx="3.5"
            ry="8"
            fill="#8af28c"
            transform="rotate(18 36 12)"
          />
        </g>
      ))}
      <g aria-hidden="true" pointerEvents="none">
        <path
          d="M-38 -34Q-14 -50 22 -44Q-8 -34 -30 -18Q-40 -25 -38 -34Z"
          fill="white"
          opacity=".16"
        />
        <path
          d="M-30 34Q-4 18 30 28M-24 -30Q0 -12 26 -28"
          stroke="#a5f3fc"
          strokeWidth="1.1"
          fill="none"
          opacity=".28"
        />
        {[
          [-34, -38, 3.2],
          [34, -34, 2.5],
          [40, 30, 3],
          [-40, 8, 2.2],
        ].map(([cx, cy, r]) => (
          <g key={cx}>
            <circle cx={cx} cy={cy} r={r} fill="#bae6fd" opacity=".72" />
            <circle
              cx={cx - r * 0.35}
              cy={cy - r * 0.4}
              r={r * 0.32}
              fill="white"
            />
          </g>
        ))}
      </g>
      <rect
        x="-16"
        y={14 + c.solute * 4.6}
        width="32"
        height={-c.solute * 4.6}
        rx="4"
        fill={`url(#${id}-s)`}
      />
      <path
        d="M0 -17V18M-6 12L0 18L6 12"
        fill="none"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {list(c.pressure).map((i) => (
        <path
          key={i}
          transform={`rotate(${(i * 360) / c.pressure})`}
          d="M-7 -54L0 -62L7 -54"
          stroke={gold}
          strokeWidth="3.6"
          strokeLinecap="round"
          fill="none"
        />
      ))}
    </g>
  );
}

function Scale({
  x,
  cell,
  pin,
  pointer,
  light,
  brackets = [],
}: {
  x: number;
  cell: Cell;
  pin?: number;
  pointer?: (n: number) => void;
  light: boolean;
  brackets?: number[];
}) {
  function place(e: PointerEvent<SVGGElement>) {
    const matrix = e.currentTarget.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    pointer?.(clamp(Math.round((113 - p.y) / 10), -9, 7));
  }
  return (
    <g transform={`translate(${x} 0)`}>
      <rect
        x="-12"
        y="34"
        width="24"
        height="178"
        rx="12"
        fill="#0b1835"
        stroke="#4c6c8c"
      />
      <g aria-hidden="true" pointerEvents="none">
        <rect
          x="-9"
          y="40"
          width="5"
          height="166"
          rx="2.5"
          fill="white"
          opacity=".13"
        />
        <rect
          x="5"
          y="40"
          width="3"
          height="166"
          rx="1.5"
          fill="#67e8f9"
          opacity=".16"
        />
        <circle cy="34" r="7" fill="#164e63" stroke={gold} strokeWidth="1.6" />
        <circle cy="212" r="7" fill="#164e63" stroke={gold} strokeWidth="1.6" />
        <path
          d="M-14 113H14"
          stroke={mint}
          strokeWidth="7"
          opacity=".18"
          strokeLinecap="round"
        />
      </g>
      <path d="M0 43V203" stroke="#86bde0" strokeWidth="2" />
      {list(17).map((i) => (
        <path
          key={i}
          d={`M${i === 7 ? -10 : -6} ${43 + 10 * i}h${i === 7 ? 40 : 12}`}
          stroke={i === 7 ? '#ffffff' : '#719eb3'}
          strokeDasharray={i === 7 ? '4 3' : undefined}
        />
      ))}
      {[7, 0, -9].map((n) => (
        <Label key={n} x={-17} y={y(n) + 4} anchor="end" size={12} fill="white">
          {signed(n)}
        </Label>
      ))}
      {list(-cell.solute).map((i) => (
        <path
          key={i}
          d={`M-9 ${y(-i) + 9}l8 -7`}
          stroke={violet}
          strokeWidth="3.2"
        />
      ))}
      {light &&
        list(cell.pressure).map((i) => (
          <path
            key={i}
            d={`M1 ${y(cell.solute + i) - 2}l4 -5 4 5`}
            fill="none"
            stroke={gold}
            strokeWidth="2.5"
          />
        ))}
      {light && (
        <g className="leaf-fade">
          <path d={`M-11 ${y(cell.total)}h24`} stroke={mint} strokeWidth="4" />
          <circle cx="0" cy={y(cell.total)} r="3" fill="white" />
        </g>
      )}
      {brackets.map((height, i) => (
        <path
          key={i}
          d={`M${14 + i * 8} ${y(cell.total)}h6v${height * 10}h-6`}
          fill="none"
          stroke={gold}
          strokeWidth="2.5"
        />
      ))}
      {pin !== undefined && (
        <g
          className="ls-game-drag"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            place(e);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) place(e);
          }}
        >
          <path
            d={`M12 ${y(pin)}l16 -8v16Z`}
            stroke="white"
            fill="#ea7852"
            strokeWidth="2"
          />
          <rect x="-27" y="29" width="65" height="185" fill="transparent" />
        </g>
      )}
    </g>
  );
}

function Exchange({
  x,
  cy = 116,
  balanced,
}: {
  x: number;
  cy?: number;
  balanced: boolean;
}) {
  return (
    <g transform={`translate(${x} ${cy})`}>
      {[1, -1].map((side) => (
        <g key={side} transform={`scale(${side} ${side})`}>
          <path
            d="M-25 -10H25l-6 -5m6 5l-6 5"
            stroke={aqua}
            strokeWidth="2"
            fill="none"
          />
          <circle className="leaf-drop" cx="-21" cy="-10" r="3.7" fill="#fff" />
        </g>
      ))}
      {balanced && <circle r="4" fill={gold} />}
    </g>
  );
}
function Band({
  direction,
  length,
  measured,
}: {
  direction: string;
  length: number;
  measured: boolean;
}) {
  const sign = direction === 'In' ? -1 : 1;
  const width = length * 5.8;
  return (
    <g
      transform={`translate(240 175) scale(${sign} 1)`}
      className={measured ? 'leaf-fade' : ''}
    >
      <path
        d={`M${-width} 0H${width}`}
        stroke={measured ? mint : paperWhite}
        strokeDasharray={measured ? undefined : '5 4'}
        strokeWidth="4"
      />
      {direction === 'Still' ? (
        <circle r="7" fill={night} stroke={gold} strokeWidth="3" />
      ) : (
        <path
          d={`M${width - 9} -8L${width + 1} 0L${width - 9} 8`}
          stroke={gold}
          strokeWidth="4"
          strokeLinejoin="round"
          fill="none"
        />
      )}
    </g>
  );
}
const paperWhite = '#f3f0ff';
export function Scene(props: SceneProps) {
  const { level, setup, outcome, onSet, supported, comparison, runs } = props;
  const id = useSvgId('moon');
  const cells = lenses(level, setup);
  const outside = Number(level.goal.outside ?? setup.outside);
  const inside = cells[0];
  const pulse = net(inside, outside);
  const pins = level.mode === 'pins',
    design = level.mode === 'design',
    portrait = level.mode === 'portrait';
  const measured = wasTested(outcome);
  const balanced = measured && pulse.direction === 'Still';
  const arrow =
    measured || portrait
      ? pulse
      : { direction: String(setup.direction), length: Number(setup.length) };
  const dragStart = useRef(0);
  function offset(e: PointerEvent<SVGGElement>) {
    const m = e.currentTarget.getScreenCTM();
    if (!m) return 0;
    const x = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x;
    return x - 240;
  }
  function stretch(e: PointerEvent<SVGGElement>) {
    onSet('length', clamp(Math.round(Math.abs(offset(e)) / 5.8), 0, 16));
  }
  return (
    <>
      <defs>
        <linearGradient id={id} x2=".3" y2="1">
          <stop stopColor="#0a1028" />
          <stop offset=".42" stopColor="#173a5e" />
          <stop offset=".74" stopColor="#0d2f47" />
          <stop offset="1" stopColor="#04182c" />
        </linearGradient>
        <radialGradient id={id + '-vig'} cx=".5" cy=".42" r=".78">
          <stop offset=".58" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#01040f" stopOpacity=".52" />
        </radialGradient>
        <linearGradient id={id + '-beam'} x2="0" y2="1">
          <stop stopColor="#fef9c3" stopOpacity=".5" />
          <stop offset="1" stopColor="#67e8f9" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + '-panel'} x2=".25" y2="1">
          <stop stopColor="#16294d" />
          <stop offset=".55" stopColor="#0b1e3a" />
          <stop offset="1" stopColor="#07162e" />
        </linearGradient>
        <radialGradient id={id + '-moon'}>
          <stop stopColor="#fffbe6" />
          <stop offset=".55" stopColor="#fde68a" />
          <stop offset="1" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <style>{`@media(prefers-reduced-motion:no-preference){.leaf-drop{animation:leaf-travel 1.1s ease-in-out 3 both}.leaf-fade{animation:leaf-light .52s both}.leaf-firefly{animation:leaf-drift 4.6s ease-in-out infinite alternate}.leaf-beam{animation:leaf-shimmer 5s ease-in-out infinite alternate}.leaf-celebrate{transform-box:fill-box;transform-origin:center;animation:leaf-sparkle 1.15s ease-in-out infinite alternate}.leaf-sway{transform-box:fill-box;transform-origin:top center;animation:leaf-sway 6s ease-in-out infinite alternate}@keyframes leaf-travel{0%{transform:translateX(0);opacity:.4}50%{opacity:1}100%{transform:translateX(40px);opacity:.6}}@keyframes leaf-light{0%{opacity:0}100%{opacity:1}}@keyframes leaf-drift{0%{transform:translate(0,0);opacity:.25}45%{opacity:1}100%{transform:translate(9px,-13px);opacity:.45}}@keyframes leaf-shimmer{from{opacity:.35}to{opacity:.85}}@keyframes leaf-sparkle{from{transform:scale(.65) rotate(0deg);opacity:.55}to{transform:scale(1.18) rotate(24deg);opacity:1}}@keyframes leaf-sway{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}}`}</style>
      <rect width="480" height="260" fill={`url(#${id})`} />
      <g aria-hidden="true" pointerEvents="none">
        <circle
          cx="240"
          cy="17"
          r="34"
          fill={`url(#${id}-moon)`}
          opacity=".8"
        />
        <circle cx="240" cy="17" r="13" fill="#fef3c7" />
        <circle cx="235" cy="13" r="2.6" fill="#fcd34d" opacity=".65" />
        <circle cx="245" cy="21" r="1.8" fill="#fcd34d" opacity=".55" />
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${-30 + i * 26} 262Q${70 + i * 18} ${-38 + i * 24} 240 ${-44 + i * 24}Q${410 - i * 18} ${-38 + i * 24} ${510 - i * 26} 262`}
            fill="none"
            stroke="#5eead4"
            strokeWidth={i ? 1.4 : 2.6}
            opacity={0.3 - i * 0.07}
          />
        ))}
        {list(9).map((i) => (
          <path
            key={i}
            d={`M${30 + i * 52} 260Q${52 + i * 47} 110 ${86 + i * 38} ${18 + Math.abs(i - 4) * 9}`}
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="1"
            opacity=".13"
          />
        ))}
        <path
          className="leaf-beam"
          d="M226 24L118 260H238L248 30Z"
          fill={`url(#${id}-beam)`}
          opacity=".5"
        />
        <path
          className="leaf-beam"
          d="M254 24L362 260H252L240 30Z"
          fill={`url(#${id}-beam)`}
          opacity=".38"
          style={{ animationDelay: '-2.4s' }}
        />
        {list(26).map((i) => (
          <circle
            key={i}
            cx={12 + ((i * 83) % 456)}
            cy={10 + ((i * 47) % 150)}
            r={i % 4 === 0 ? 1.7 : 1}
            fill="#e0f2fe"
            opacity=".55"
          />
        ))}
        {list(15).map((i) => (
          <circle
            key={i}
            className="leaf-firefly"
            cx={22 + ((i * 67) % 436)}
            cy={42 + ((i * 53) % 196)}
            r={i % 3 === 0 ? 3 : 2}
            fill={i % 3 === 0 ? gold : mint}
            opacity=".75"
            style={{ animationDelay: `${-(i % 7) * 0.63}s` }}
          />
        ))}
        <g className="leaf-sway" opacity=".5">
          <path
            d="M-4 -2Q54 8 66 58Q28 52 8 24Q0 10 -4 -2Z"
            fill="#065f46"
            stroke="#34d399"
          />
          <path d="M2 4Q34 22 58 50" stroke="#6ee7b7" fill="none" />
        </g>
        <g className="leaf-sway" opacity=".5" style={{ animationDelay: '-3s' }}>
          <path
            d="M484 -2Q426 8 414 58Q452 52 472 24Q480 10 484 -2Z"
            fill="#065f46"
            stroke="#34d399"
          />
          <path d="M478 4Q446 22 422 50" stroke="#6ee7b7" fill="none" />
        </g>
        <ellipse
          cx="240"
          cy="254"
          rx="238"
          ry="17"
          fill="#22d3ee"
          opacity=".09"
        />
        <ellipse
          cx="240"
          cy="250"
          rx="150"
          ry="9"
          fill="#fef9c3"
          opacity=".07"
        />
        <rect width="480" height="260" fill={`url(#${id}-vig)`} />
      </g>
      <g stroke="#49c8ad" fill="none" opacity=".16" strokeWidth="1.8">
        <path d="M-40 259Q103 -71 530 12Q429 290 -40 259L505 9" />
        {list(7).map((i) => (
          <path
            key={i}
            d={`M${35 + 60 * i} ${225 - i * 27}q29 -62 -2 -145M${35 + 60 * i} ${225 - i * 27}q66 8 129 68`}
          />
        ))}
      </g>
      {pins ? (
        <>
          {cells.map((c, i) => {
            const key = i ? 'right' : 'left';
            const pin = Number(setup[key]);
            return (
              <g key={i} transform={`translate(${i * 234 + 6} 0)`}>
                <rect
                  x="4"
                  y="9"
                  width="225"
                  height="242"
                  rx="18"
                  fill={`url(#${id}-panel)`}
                  fillOpacity=".9"
                  stroke="#497daa"
                />
                <g aria-hidden="true" pointerEvents="none">
                  <rect
                    x="10"
                    y="15"
                    width="213"
                    height="230"
                    rx="14"
                    fill="none"
                    stroke="#7dd3fc"
                    strokeOpacity=".22"
                  />
                  <path
                    d="M14 42Q116 18 219 42"
                    stroke="#5eead4"
                    fill="none"
                    opacity=".28"
                  />
                  <ellipse
                    cx="67"
                    cy="176"
                    rx="52"
                    ry="9"
                    fill="#2dd4bf"
                    opacity=".1"
                  />
                  {[
                    [16, 21],
                    [217, 21],
                    [16, 239],
                    [217, 239],
                  ].map(([cx, cy]) => (
                    <circle
                      key={cx + '-' + cy}
                      cx={cx}
                      cy={cy}
                      r="2.6"
                      fill={gold}
                      opacity=".8"
                    />
                  ))}
                </g>
                <Label x={116} y={29} fill={aqua} size={14}>
                  {(i ? 'Right' : 'Left') + ' · MPa'}
                </Label>
                <PlantCell x={67} cy={111} c={c} r={0.87} lit={measured} />
                <Label
                  x={67}
                  y={187}
                  size={14}
                  fill={violet}
                >{`${signed(c.solute)} solute`}</Label>
                <Label
                  x={67}
                  y={205}
                  size={14}
                  fill={gold}
                >{`${signed(c.pressure)} pressure`}</Label>
                <Scale
                  x={181}
                  cell={c}
                  pin={pin}
                  pointer={(n) => onSet(key, n)}
                  light={measured || supported || level.stage === 2}
                  brackets={supported ? [c.pressure] : []}
                />
                <Tab
                  x={116}
                  y={231}
                  size={15}
                  text={`Pin ${signed(pin)}${measured ? ' · total ' + signed(c.total) : ''}`}
                  fill={measured ? '#155f5f' : '#3c426d'}
                />
              </g>
            );
          })}
        </>
      ) : design ? (
        <>
          <rect
            x="76"
            y="7"
            width="328"
            height="26"
            rx="13"
            fill="#0b2530"
            opacity=".92"
          />
          <Label
            x={240}
            y={25}
            size={15}
            fill={paperWhite}
          >{`Outside ${mpa(outside)} · independent windows`}</Label>
          {cells.map((c, i) => (
            <g key={i} transform={`translate(${i * 152 + 88} 0)`}>
              <rect
                x="-70"
                y="37"
                width="140"
                height="166"
                rx="23"
                stroke="#78b4bb"
                fill={`url(#${id}-panel)`}
                fillOpacity=".88"
              />
              <g aria-hidden="true" pointerEvents="none">
                <rect
                  x="-64"
                  y="43"
                  width="128"
                  height="154"
                  rx="18"
                  fill="none"
                  stroke="#7dd3fc"
                  strokeOpacity=".2"
                />
                <path
                  d="M-62 66Q0 44 62 66"
                  stroke="#5eead4"
                  fill="none"
                  opacity=".3"
                />
                <ellipse cy="172" rx="48" ry="8" fill="#2dd4bf" opacity=".1" />
              </g>
              <PlantCell x={0} cy={108} c={c} r={0.97} lit={measured} />
              <Label
                x={0}
                y={188}
                size={14}
                fill={gold}
              >{`Pressure ${signed(c.pressure)}`}</Label>
              {measured && (
                <Label x={0} y={240} fill="white" size={14}>
                  {'Total ' + signed(c.total)}
                </Label>
              )}
            </g>
          ))}
          {measured && cells.every((c) => c.total === outside) && (
            <path d="M23 215H457" stroke={mint} strokeWidth="4" />
          )}
        </>
      ) : (
        <>
          <path
            d="M247 31Q227 76 242 115T239 202H466V31Z"
            fill="#358eae"
            opacity=".16"
          />
          <Label x={144} y={24} size={15} fill={mint}>
            {inside.pressure ? 'Turgid cell' : 'Flaccid cell'}
          </Label>
          <Label x={363} y={24} size={15} fill={aqua}>
            Outside solution
          </Label>
          <PlantCell x={147} cy={100} c={inside} r={1.05} lit={measured} />
          <Scale x={56} cell={inside} light={measured || !!supported} />
          <Scale
            x={436}
            cell={{ solute: outside, pressure: 0, total: outside }}
            light
            brackets={
              supported && portrait
                ? [...new Set([Number(level.goal.p), Number(level.goal.q)])]
                : []
            }
          />
          <Label x={340} y={59} size={17} fill={paperWhite}>
            {mpa(outside)}
          </Label>
          <Label x={342} y={78} size={13} fill={aqua}>
            Pressure 0.0 MPa
          </Label>
          <Label
            x={329}
            y={117}
            size={13}
            fill={violet}
          >{`Cell solute ${signed(inside.solute)}`}</Label>
          <Label
            x={329}
            y={138}
            size={14}
            fill={gold}
          >{`Pressure ${signed(inside.pressure)}`}</Label>
          {(balanced || (supported && level.id.endsWith('l7'))) && (
            <g key={runs}>
              <Exchange x={198} cy={100} balanced={balanced} />
              <Label x={249} y={94} size={12} fill={aqua}>
                Out
              </Label>
              <Label x={249} y={114} size={12} fill={aqua}>
                In
              </Label>
            </g>
          )}
          {(!portrait || measured) && (
            <g key={`band${runs}`}>
              <Band {...arrow} measured={measured} />
              <Label
                x={240}
                y={200}
                size={14}
                fill="white"
              >{`${measured ? 'Net' : 'Draft'} · ${arrow.direction} · ${mpa(arrow.length)}`}</Label>
            </g>
          )}
          {!portrait ? (
            <>
              <g
                className="ls-game-drag"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  dragStart.current = e.clientX;
                }}
                onPointerMove={(e) => {
                  if (
                    e.currentTarget.hasPointerCapture(e.pointerId) &&
                    Math.abs(e.clientX - dragStart.current) > 3
                  )
                    stretch(e);
                }}
                onPointerUp={(e) => {
                  if (Math.abs(e.clientX - dragStart.current) > 3)
                    return stretch(e);
                  const x = offset(e);
                  onSet(
                    'direction',
                    Math.abs(x) < 6 ? 'Still' : x < 0 ? 'In' : 'Out',
                  );
                }}
              >
                <rect
                  x="139"
                  y="155"
                  width="202"
                  height="35"
                  fill="transparent"
                />
              </g>
              {['In', 'Still', 'Out'].map((direction, i) => (
                <g
                  key={direction}
                  className="ls-game-touch"
                  onClick={() => onSet('direction', direction)}
                  transform={`translate(${i * 119 + 66} 212)`}
                >
                  <rect
                    width="110"
                    height="38"
                    rx="12"
                    fill={direction === setup.direction ? mint : night}
                    stroke={mint}
                  />
                  <Label
                    x={55}
                    y={24}
                    size={16}
                    fill={direction === setup.direction ? night : 'white'}
                  >
                    {['← In', 'Still', 'Out →'][i]}
                  </Label>
                </g>
              ))}
            </>
          ) : (
            <>
              {[0, 1].map((i) => (
                <g
                  key={i}
                  className="ls-game-touch"
                  onClick={() =>
                    i
                      ? onSet('pressure', (inside.pressure + 1) % 9)
                      : onSet(
                          'solute',
                          inside.solute === -9 ? -1 : inside.solute - 1,
                        )
                  }
                >
                  <Tab
                    x={131 + i * 218}
                    y={232}
                    fill={i ? gold : violet}
                    color={night}
                    size={16}
                    text={
                      i
                        ? `Pressure ${mpa(inside.pressure)} ↑`
                        : `Solute ${mpa(inside.solute)} ↓`
                    }
                  />
                </g>
              ))}
              {comparison && balanced && (
                <path
                  d={`M55 ${y(outside)}H436`}
                  stroke={mint}
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              )}
            </>
          )}
        </>
      )}
      {outcome === 'solved' && (
        <g aria-hidden="true" pointerEvents="none">
          <path d="M0 0H480" stroke={gold} strokeWidth="3" opacity=".85" />
          <path d="M0 259H480" stroke={mint} strokeWidth="3" opacity=".8" />
          {list(13).map((i) => (
            <g
              key={i}
              transform={`translate(${18 + i * 37} ${i % 2 ? 6 : 253}) scale(0.6)`}
            >
              <path
                className="leaf-celebrate"
                d="M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z"
                fill={i % 3 === 0 ? gold : i % 3 === 1 ? mint : aqua}
                style={{ animationDelay: `${(i % 5) * 0.14}s` }}
              />
            </g>
          ))}
          {[8, 472].map((x) => (
            <g key={x}>
              <circle
                cx={x}
                cy="130"
                r="5"
                fill={gold}
                className="leaf-celebrate"
              />
              <circle
                cx={x}
                cy="86"
                r="3"
                fill={mint}
                className="leaf-celebrate"
                style={{ animationDelay: '.3s' }}
              />
              <circle
                cx={x}
                cy="174"
                r="3"
                fill={aqua}
                className="leaf-celebrate"
                style={{ animationDelay: '.55s' }}
              />
            </g>
          ))}
        </g>
      )}
    </>
  );
}

function spokenPressure(ticks: number) {
  const digits = [
    'zero',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
  ];
  const n = Math.abs(ticks);
  return (
    (ticks < 0 ? 'minus ' : ticks > 0 ? 'plus ' : '') +
    digits[Math.floor(n / 10)] +
    ' point ' +
    digits[n % 10] +
    ' megapascals'
  );
}

export function Tools({
  level,
  setup,
  outcome,
  supported,
  readOnly,
  comparison,
}: SceneProps) {
  const voice = useTomyVoice(false);
  const cells = lenses(level, setup);
  const tested = wasTested(outcome);
  const pins = level.mode === 'pins';
  const outside = Number(level.goal.outside ?? setup.outside);
  const pulse = net(cells[0], outside);
  const label = (i: number) =>
    pins
      ? i
        ? 'Right'
        : 'Left'
      : cells.length === 1
        ? 'Cell'
        : 'Cell ' + (i + 1);
  function speak() {
    const lines = cells.map(
      (c, i) =>
        `${label(i)}. Solute ${spokenPressure(c.solute)}. Pressure ${spokenPressure(c.pressure)}.` +
        (pins
          ? ' Pin ' + spokenPressure(Number(i ? setup.right : setup.left)) + '.'
          : '') +
        (tested ? ' Total ' + spokenPressure(c.total) + '.' : ''),
    );
    if (!pins)
      lines.push(
        'Outside ' +
          spokenPressure(outside) +
          '. Pressure zero point zero megapascals.',
      );
    if (level.mode === 'pulse')
      lines.push(
        `Draft ${setup.direction}, ${spokenPressure(Number(setup.length))}.`,
      );
    if (tested && !pins && cells.length === 1)
      lines.push(
        `Net movement ${pulse.direction}. Difference ${spokenPressure(pulse.length)}.`,
      );
    voice.say(lines);
  }
  if (readOnly) return null;
  return (
    <div className="grid gap-2">
      <p>
        <strong>Water potential</strong> = solute potential + pressure
        potential. One tick is 0.1 MPa. Stripes show solute, chevrons show
        pressure. The pale line inside the rigid green wall is the membrane.
      </p>
      <style>{`@media(max-width:420px){.ls-game-tools .leaf-readings :is(tbody,tr){display:block}.ls-game-tools .leaf-readings thead{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}.ls-game-tools .leaf-readings td{display:flex;justify-content:space-between;gap:10px}.leaf-readings td::before{content:attr(data-label)}}`}</style>
      <table
        className="leaf-readings w-full text-left"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        <caption>Readings in MPa</caption>
        <thead>
          <tr>
            <th scope="col">View</th>
            <th scope="col">Solute</th>
            <th scope="col">Pressure</th>
            {tested && <th scope="col">Total</th>}
          </tr>
        </thead>
        <tbody>
          {cells.map((c, i) => (
            <tr key={i}>
              <th scope="row">{label(i)}</th>
              <td data-label="Solute">{signed(c.solute)}</td>
              <td data-label="Pressure">{signed(c.pressure)}</td>
              {tested && <td data-label="Total">{signed(c.total)}</td>}
            </tr>
          ))}
          {!pins && (
            <tr>
              <th scope="row">Outside</th>
              <td data-label="Solute">{signed(outside)}</td>
              <td data-label="Pressure">0.0</td>
              {tested && <td data-label="Total">{signed(outside)}</td>}
            </tr>
          )}
        </tbody>
      </table>
      <button
        type="button"
        onClick={voice.speaking || voice.loading ? voice.stop : speak}
      >
        {voice.speaking || voice.loading ? 'Stop reading' : 'Hear the readings'}
      </button>
      {voice.failed && (
        <p role="status">Speech is unavailable. Read the table above.</p>
      )}
      {comparison && outcome === 'solved' && (
        <p>
          Both totals equal {mpa(outside)}. The five-chevron cell presses harder
          against its wall.
        </p>
      )}
      {level.mode === 'pulse' && (
        <p>
          The band represents the initial driving difference. It gives no rate
          or volume.{supported ? ' Begin at the higher total.' : ''}
        </p>
      )}
      {tested && !pins && cells.length === 1 && (
        <p>
          {pulse.direction === 'Still'
            ? 'Water crosses in and out equally. Net movement is zero.'
            : `Initial net movement · ${pulse.direction}. Driving difference · ${mpa(pulse.length)}.`}
        </p>
      )}
      {level.mode === 'design' && (
        <p>
          Each window is a separate snapshot. Compare the readings from left to
          right.
        </p>
      )}
    </div>
  );
}

// Optical plinths enclose an octagonal wall, a separate membrane and a vacuole.
// Pressure rays radiate outwards. Solute ticks descend from a common zero rail.
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const cells = lenses(level, setup);
  const measured = wasTested(outcome);
  const solids: Solid[] = [
    box3([0, 0.02, 0], [5.2, 0.12, 2.26], night, { rough: 0.2 }),
    box3([0, 0.095, 0], [5.1, 0.04, 2.18], '#20605f', { metal: true }),
    box3([0, 0.13, 0], [5, 0.045, 2.12], night),
  ];
  const count = cells.length;
  const fill = '#1f9288';
  cells.forEach((c, i) => {
    const x =
      (i - (count - 1) / 2) * (count === 3 ? 1.57 : 2.35) -
      (count === 1 ? 0.86 : 0);
    const r = count === 3 ? 0.56 : 0.77;
    const cy = 1.16;
    const z = -0.06;
    const ring = (radius: number, width: number, color: string) => {
      const pos = (j: number): [number, number, number] => [
        x + radius * Math.cos(((j + 0.5) * Math.PI) / 4),
        cy + radius * Math.sin(((j + 0.5) * Math.PI) / 4),
        z,
      ];
      for (let j = 0; j < 8; j++)
        solids.push(
          stick(pos(j), pos(j + 1), width, color, { rough: 0.32, glow: 0.16 }),
        );
    };
    solids.push(
      disc3([x, 0.235, 0], r * 1.94, 0.14, fill, { sides: 8, metal: true }),
      disc3([x, 0.31, 0], r * 1.69, 0.07, mint, { sides: 8, glow: 0.35 }),
      disc3([x, cy, z], r * 1.8, 0.24, '#37ced5', {
        turn: [0, 90],
        clear: 0.75,
        sides: 8,
        rough: 0.14,
      }),
      ball3([x, cy, z], 1, '#3997ce', {
        size: [r * 1.18, r * 1.36, 0.45],
        clear: 0.27,
        rough: 0.21,
      }),
      ball3([x - 0.35 * r, cy - 0.45 * r, z + 0.25], r * 0.35, '#e99df3', {
        glow: 0.23,
      }),
      ball3([x - 0.38 * r, cy - 0.4 * r, z + 0.33], r * 0.16, '#804bab'),
    );
    ring(r, 0.076, mint);
    ring(r - 0.093, 0.035, paperWhite);
    list(c.pressure).forEach((j) => {
      const angle = (j * 2 * Math.PI) / c.pressure;
      const dot = (delta: number, len: number): [number, number, number] => [
        x + (r + len) * Math.sin(angle + delta),
        cy + (r + len) * Math.cos(angle + delta),
        z,
      ];
      for (const side of [-1, 1])
        solids.push(
          stick(dot(side * 0.11, 0.04), dot(0, 0.16), 0.048, gold, {
            glow: 0.42,
          }),
        );
    });
    for (let j = 0; j < -c.solute; j++)
      solids.push(
        box3(
          [x + 0.09, cy + 0.28 - j * 0.065, z + 0.28],
          [r * 0.51, 0.033, 0.044],
          violet,
          { turn: [0, 0, -12], glow: 0.3 },
        ),
      );
    if (count > 1) {
      const pin =
        level.mode === 'pins' ? Number(i ? setup.right : setup.left) : c.total;
      solids.push(
        stick([x + r + 0.18, 0.28, 0], [x + r + 0.18, 1.95, 0], 0.032, aqua, {
          metal: true,
        }),
        ball3([x + r + 0.18, 1.18 + pin * 0.092, 0], 0.12, gold, { glow: 0.5 }),
      );
      if (measured)
        solids.push(
          disc3([x + r + 0.18, 1.18 + c.total * 0.092, 0], 0.23, 0.039, mint, {
            glow: 0.6,
          }),
        );
    }
  });
  if (count === 1) {
    const outside = Number(level.goal.outside);
    const pulse = net(cells[0], outside);
    const direction =
      level.mode === 'pulse' && !measured ? setup.direction : pulse.direction;
    const magnitude =
      level.mode === 'pulse' && !measured ? Number(setup.length) : pulse.length;
    const visible = level.mode === 'pulse' || measured;
    solids.push(
      box3([1.48, 1, -0.15], [1.45, 1.64, 1.13], '#5bd7ec', {
        clear: 0.78,
        rough: 0.14,
      }),
      box3([1.48, 1.18 + outside * 0.097, -0.1], [1.48, 0.042, 1.16], aqua, {
        glow: 0.38,
      }),
    );
    list(8).forEach((i) =>
      solids.push(
        ball3(
          [
            1.25 + 0.39 * Math.cos(i * 4),
            0.4 + i * 0.17,
            0.09 + 0.31 * Math.sin(i * 4),
          ],
          0.088,
          aqua,
          { glow: 0.57 },
        ),
      ),
    );
    if (visible) {
      const dx = magnitude * 0.061;
      if (dx > 0)
        solids.push(
          stick([0.45 - dx, 0.88, 0.65], [0.45 + dx, 0.88, 0.65], 0.061, mint, {
            glow: 0.47,
          }),
        );
      if (direction === 'Still')
        solids.push(ball3([0.45, 0.88, 0.65], 0.16, gold, { glow: 0.4 }));
      else
        solids.push({
          shape: 'cone',
          at: [0.45 + (direction === 'In' ? -dx : dx), 0.88, 0.65],
          size: [0.19, 0.26, 0.19],
          turn: [0, 0, direction === 'In' ? 90 : -90],
          color: gold,
          glow: 0.48,
        });
    }
  }
  // Moonlit glasshouse: arched ribs, hanging leaves, fireflies and floor inlay.
  for (let j = 0; j < 9; j++) {
    const a1 = (j * Math.PI) / 9,
      a2 = ((j + 1) * Math.PI) / 9;
    solids.push(
      stick(
        [2.62 * Math.cos(a1), 0.18 + 2.35 * Math.sin(a1), -1.02],
        [2.62 * Math.cos(a2), 0.18 + 2.35 * Math.sin(a2), -1.02],
        0.045,
        '#2dd4bf',
        { metal: true, glow: 0.22 },
      ),
    );
  }
  for (let j = -2; j <= 2; j++)
    solids.push(
      stick(
        [j * 1.05, 0.16, -1.04],
        [j * 0.72, 2.28 - Math.abs(j) * 0.24, -1.04],
        0.028,
        '#38bdf8',
        {
          clear: 0.35,
          glow: 0.16,
        },
      ),
    );
  solids.push(
    ball3([0, 2.62, -1.18], 1, '#fef3c7', {
      size: [0.52, 0.52, 0.12],
      glow: 0.85,
    }),
    disc3([0, 2.62, -1.26], 1.05, 0.035, gold, {
      turn: [0, 90],
      clear: 0.62,
      glow: 0.4,
    }),
    disc3([0, 0.165, 0.72], 2.5, 0.025, '#155e75', { clear: 0.45, glow: 0.18 }),
    disc3([0, 0.175, 0.72], 1.55, 0.025, mint, { clear: 0.68, glow: 0.28 }),
  );
  for (let j = 0; j < 6; j++) {
    const side = j % 2 ? 1 : -1;
    solids.push(
      ball3(
        [side * (1.72 + (j % 3) * 0.34), 2.28 - (j % 3) * 0.17, -0.72],
        1,
        j % 2 ? '#059669' : '#10b981',
        {
          size: [0.62, 0.2, 0.08],
          turn: [0, 0, side * 32],
          glow: 0.14,
        },
      ),
    );
  }
  list(16).forEach((j) =>
    solids.push(
      ball3(
        [
          2.25 * Math.sin(j * 2.39),
          0.55 + ((j * 37) % 17) * 0.105,
          -0.72 + ((j * 29) % 11) * 0.13,
        ],
        0.052,
        j % 3 ? mint : gold,
        { glow: 0.9 },
      ),
    ),
  );
  list(12).forEach((j) =>
    solids.push(
      ball3(
        [-2.3 + j * 0.42, 2.02 + ((j * 31) % 7) * 0.11, -1.16],
        0.035,
        aqua,
        { glow: 0.65 },
      ),
    ),
  );
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      solids.push(
        disc3([sx * 2.48, 0.34, sz * 0.98], 0.13, 0.5, '#164e63', {
          metal: true,
        }),
        ball3([sx * 2.48, 0.65, sz * 0.98], 0.14, gold, { glow: 0.45 }),
      );
  for (let j = -2; j <= 2; j++)
    solids.push(
      stick([0, 0.19, 0.98], [j * 0.72, 0.19, 0.42], 0.026, '#34d399', {
        glow: 0.3,
      }),
    );
  return {
    solids,
    lighting: 'night',
    sky: '#0e142e',
    horizon: '#357287',
    focus: [0, 0.87, 0],
    distance: 6.1,
    lamps: [
      { at: [-1, 1.85, 1.7], power: 2.4, color: '#a4ffea' },
      { at: [1.6, 2.15, -1.22], power: 3, color: '#91b4ff' },
      { at: [0, 2.7, 0.7], power: 2.1, color: '#fde68a' },
      { at: [-2.1, 0.7, 1.35], power: 1.5, color: '#c4b5fd' },
    ],
  };
}

export function Opening() {
  const id = useSvgId('dew');
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop stopColor="#34b588" />
          <stop offset=".56" stopColor="#067270" />
          <stop offset="1" stopColor="#084161" />
        </radialGradient>
        <radialGradient id={id + '-drop'} cx=".29" cy=".26" r=".86">
          <stop stopColor="white" />
          <stop offset=".25" stopColor="#9cf6fd" />
          <stop offset=".63" stopColor="#4593c8" />
          <stop offset="1" stopColor="#16436a" />
        </radialGradient>
        <clipPath id={id + '-lens'}>
          <circle cx="338" cy="90" r="77" />
        </clipPath>
      </defs>
      <style>{`@media(prefers-reduced-motion:no-preference){.dew-veins{animation:dew-light 1.7s ease both}.dew-bead{animation:dew-move 1.68s ease-in-out both}.dew-firefly{animation:dew-drift 4.4s ease-in-out infinite alternate}@keyframes dew-drift{from{transform:translate(0,0);opacity:.3}50%{opacity:1}to{transform:translate(8px,-11px);opacity:.5}}@keyframes dew-light{0%{opacity:.15}42%{opacity:1;stroke-width:3}100%{opacity:.74}}@keyframes dew-move{0%,12%{transform:translateX(-87px)}100%{transform:translateX(0)}}}`}</style>
      <rect width="480" height="180" fill={night} />
      <g aria-hidden="true" pointerEvents="none">
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${-20 + i * 18} 182Q120 ${-42 + i * 20} 240 ${-46 + i * 20}Q360 ${-42 + i * 20} ${500 - i * 18} 182`}
            fill="none"
            stroke="#5eead4"
            strokeWidth="1.6"
            opacity={0.3 - i * 0.08}
          />
        ))}
        <ellipse
          cx="240"
          cy="176"
          rx="235"
          ry="13"
          fill="#22d3ee"
          opacity=".1"
        />
        {list(13).map((i) => (
          <circle
            key={i}
            className="dew-firefly"
            cx={18 + ((i * 71) % 444)}
            cy={24 + ((i * 43) % 132)}
            r={i % 3 === 0 ? 3 : 2}
            fill={i % 3 === 0 ? gold : mint}
            opacity=".8"
            style={{ animationDelay: `${-(i % 6) * 0.7}s` }}
          />
        ))}
      </g>
      {list(11).map((i) => (
        <circle
          key={i}
          cx={14 + ((i * 87) % 461)}
          cy={12 + ((i * 111) % 149)}
          r={1 + (i % 3)}
          fill={aqua}
          opacity=".65"
        />
      ))}
      <circle
        cx="54"
        cy="41"
        r="44"
        fill={gold}
        opacity=".16"
        aria-hidden="true"
        pointerEvents="none"
      />
      <circle cx="54" cy="41" r="26" fill={gold} />
      <circle cx="64" cy="32" r="26" fill={night} />
      <path d="M-2 186Q33 144 88 123" stroke="#349f86" strokeWidth="11" />
      <path
        d="M22 155Q63 16 243 16Q213 175 22 155Z"
        fill={`url(#${id})`}
        stroke={mint}
        strokeWidth="2.5"
      />
      <g
        className="dew-veins"
        stroke={mint}
        fill="none"
        strokeWidth="1.7"
        opacity=".74"
      >
        <path d="M22 155Q134 94 243 16M54 138Q100 153 155 137M54 138Q71 83 98 55M85 118Q132 137 183 119M85 118Q110 58 129 38M126 94Q174 109 213 84M126 94Q145 43 166 26M168 67Q192 76 226 56M168 67L201 22" />
      </g>
      {[
        [90, 90, 9],
        [163, 54, 6],
        [146, 127, 12],
      ].map(([x, y, r]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r={r}
          fill={`url(#${id}-drop)`}
          stroke="#d5fff1"
        />
      ))}
      <path d="M136 81L324 9L343 173L137 104Z" fill={aqua} opacity=".13" />
      <circle
        cx="138"
        cy="92"
        r="16"
        stroke={gold}
        fill="none"
        strokeWidth="2"
      />
      <path
        d="M397 143L442 179"
        stroke="#367697"
        strokeWidth="24"
        strokeLinecap="round"
      />
      <path d="M397 141L448 180" stroke={aqua} strokeWidth="4" />
      <circle
        cx="338"
        cy="90"
        r="82"
        fill="#314766"
        stroke={gold}
        strokeWidth="3"
      />
      <g clipPath={`url(#${id}-lens)`}>
        <circle cx="338" cy="90" r="77" fill="#0b3755" />
        <path d="M218 0H340Q329 41 338 95T329 180H218Z" fill="#176959" />
        <path
          d="M336 0Q324 41 333 95T324 180"
          fill="none"
          stroke="#99e688"
          strokeWidth="10"
        />
        <path
          d="M343 0Q331 41 340 95T331 180"
          fill="none"
          stroke="#fff9bd"
          strokeWidth="3"
        />
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(338 90) scale(${s} ${s})`}>
            <path
              d="M-56 -15H56l-9 -8m9 8l-9 8"
              stroke={aqua}
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
            <g className="dew-bead">
              {[21, 38].map((x) => (
                <circle
                  key={x}
                  cx={x}
                  cy="-15"
                  r="6.8"
                  fill={`url(#${id}-drop)`}
                  stroke="#d2ffff"
                />
              ))}
            </g>
          </g>
        ))}
        <Label x={301} y={52} size={14} fill="white">
          Cell
        </Label>
        <Label x={364} y={139} size={13} fill="white">
          Water
        </Label>
      </g>
    </>
  );
}
