import type { PointerEvent } from 'react';
import { useTomyVoice } from '../../../guide/tomy-voice';
import {
  caption,
  film,
  fraction,
  prints,
  rate,
  strips,
  total,
  trend,
  type Pair,
} from '@/lib/games/colour-of-ash';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  Label,
  list,
  wasTested,
  type SceneProps,
  type ModelProps,
} from '../scene-kit';
import { Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { stick } from './grade7-props';
const dark = '#222038',
  paper = '#fff1ce',
  teal = '#0d525d',
  sun = '#f4b855';
function Skimmer({
  x,
  y,
  pale = false,
  scale = 1,
}: {
  x: number;
  y: number;
  pale?: boolean;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse
        cx="1.5"
        cy="12.5"
        rx="11"
        ry="2.6"
        fill="#1c1830"
        opacity=".18"
        pointerEvents="none"
        aria-hidden="true"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path
            d="M1 -2Q5 1 10 2Q9 11 4 9L1 4"
            fill={pale ? '#f3bc6a' : '#57527c'}
            stroke={dark}
            strokeWidth="1.3"
          />
          {pale ? (
            <>
              <ellipse
                cx="8"
                cy="-4"
                rx="8.4"
                ry="5.5"
                transform="rotate(-28 8 -4)"
                fill="#fff7d9"
                stroke={dark}
                strokeWidth="1.5"
              />
              <path d="M4 -8L9 0M8 -10L13 -3" stroke={dark} strokeWidth="1.9" />
            </>
          ) : (
            <path
              d="M0 2L3 -7L17 -11L10 3Z"
              fill={dark}
              stroke={paper}
              strokeWidth="1"
            />
          )}
          <path
            d="M0 -5Q2 -10 5 -11"
            stroke={dark}
            fill="none"
            strokeWidth="1.2"
          />
        </g>
      ))}
      <rect x="-1.7" y="-7" width="3.4" height="16" rx="1.7" fill={dark} />
      <path
        d="M-.7-6V7"
        stroke={paper}
        strokeWidth="1"
        opacity=".55"
        pointerEvents="none"
        aria-hidden="true"
      />
      <circle cx="0" cy="-8.6" r="2.5" fill={dark} />
      <circle cx=".8" cy="-9.4" r=".8" fill={paper} />
    </g>
  );
}

function Panorama({
  level,
  setup,
  onSet,
  supported,
  inspection,
  onInspect,
  outcome,
}: SceneProps) {
  const { left, right, whole, duplicates } = prints(level.goal);
  const aligned = !!inspection?.align || outcome === 'solved';
  const magnify = !!inspection?.zoom;
  const joined = aligned ? [whole] : [left, right];
  const previous = film(level, setup).start;
  const ring = (cx: number, cy: number, r: number, n: number, d: number) => (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        stroke={paper}
        strokeWidth="15"
        fill={teal}
      />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        stroke={dark}
        strokeWidth="14"
        pathLength="100"
        strokeDasharray={`${100 * Math.min(1, d / n)} 100`}
        fill="none"
        transform={`rotate(-90 ${cx} ${cy})`}
      />
      {list(n).map((i) => (
        <path
          key={i}
          d={`M${cx} ${cy - r - 8}v16`}
          transform={`rotate(${(360 * i) / n} ${cx} ${cy})`}
          stroke="#d78b4a"
          strokeWidth="1.6"
        />
      ))}
      <Label
        x={cx}
        y={cy + 5}
        size={r < 30 ? 12 : 17}
        fill="white"
      >{`${d}/${n}`}</Label>
    </g>
  );
  function adjust(e: PointerEvent<SVGGElement>) {
    const matrix = e.currentTarget.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    const a = Math.atan2(p.x - 386, 110 - p.y);
    const v = Math.round(
      (((a + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI)) *
        Number(setup.whole),
    );
    onSet('dark', Math.min(9, v));
  }
  return (
    <>
      {joined.map(([d, p], i) => {
        const w = aligned ? 276 : 135;
        const x = 16 + i * 142;
        const letters = [...d, ...p];
        // The crater's eastern print has ten entries. Keep all labels on the plate.
        const compact = !aligned && letters.length > 9;
        const cols = aligned ? 5 : compact ? 4 : 3;
        const special = supported && level.id.endsWith('l6') && aligned;
        return (
          <g
            key={i}
            transform={`translate(${x} 34)`}
            className="ls-game-touch"
            onClick={() => onInspect?.('align', Number(!aligned))}
          >
            <rect
              width={w}
              height="154"
              rx="8"
              fill={paper}
              stroke="#673f33"
              strokeWidth="2"
            />
            <path
              d={`M0 122Q${w * 0.33} 104 ${w * 0.55} 114T${w} 92V154H0Z`}
              fill="#89bfae"
              opacity=".62"
            />
            <path
              d={`M0 118Q${w * 0.33} 100 ${w * 0.55} 110T${w} 88`}
              fill="none"
              stroke="#41787e"
              strokeWidth="2"
            />
            <g pointerEvents="none" aria-hidden="true">
              {[0, 1, 2].map((band) => (
                <path
                  key={band}
                  d={`M0 ${128 + band * 9}Q${w * 0.33} ${112 + band * 9} ${w * 0.55} ${121 + band * 9}T${w} ${100 + band * 9}`}
                  fill="none"
                  stroke={band % 2 ? '#513f52' : '#d78b4a'}
                  strokeWidth="2.4"
                  opacity=".4"
                />
              ))}
              <path d="M0 8L16 8L8 0Z" fill="#673f33" opacity=".8" />
              <path
                d={`M${w} 8L${w - 16} 8L${w - 8} 0Z`}
                fill="#673f33"
                opacity=".8"
              />
              <path d="M0 146L16 146L8 154Z" fill="#673f33" opacity=".8" />
              <path
                d={`M${w} 146L${w - 16} 146L${w - 8} 154Z`}
                fill="#673f33"
                opacity=".8"
              />
            </g>
            <Label x={w / 2} y={18} size={13}>
              {aligned
                ? 'Matched · one of each'
                : i
                  ? 'Right print'
                  : 'Left print'}
            </Label>
            {letters.map((letter, k) => {
              const pale = k >= d.length;
              const dup = duplicates.join('').includes(letter);
              const x =
                ((special ? Math.floor(k / 3) : k % cols) * w) / cols +
                w / (2 * cols);
              const y = 38 + (special ? k % 3 : Math.floor(k / cols)) * 41;
              return (
                <g key={letter} className={aligned ? 'ash-shutter' : ''}>
                  {supported && dup && !aligned && (
                    <rect
                      x={x - (compact ? 15 : 18)}
                      y={y - 14}
                      width={compact ? 30 : 36}
                      height="38"
                      rx="6"
                      fill={sun}
                      stroke={teal}
                      strokeDasharray="3 2"
                    />
                  )}
                  <Skimmer
                    x={x}
                    y={y}
                    pale={pale}
                    scale={(magnify ? 1.21 : 1) * (compact ? 0.79 : 1)}
                  />
                  <Label x={x} y={y + 22} size={magnify ? 15 : 13}>
                    {letter}
                  </Label>
                  {supported && level.id.endsWith('r1') && dup && i === 1 && (
                    <path
                      d={`M${x - 15} ${y + 8}l30 -19`}
                      stroke={teal}
                      strokeWidth="6"
                      opacity=".65"
                    />
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
      {supported &&
        !aligned &&
        level.id.endsWith('l1') &&
        [...duplicates.join('')].map((c) => {
          const a = left.join('').indexOf(c),
            b = right.join('').indexOf(c);
          return (
            <path
              key={c}
              d={`M${39 + (a % 3) * 45} ${98 + Math.floor(a / 3) * 41} H155 V${98 + Math.floor(b / 3) * 41} H${181 + (b % 3) * 45}`}
              fill="none"
              stroke={teal}
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
          );
        })}
      <rect
        x="307"
        y="34"
        width="157"
        height="154"
        rx="10"
        fill={teal}
        stroke={paper}
      />
      <circle
        cx="386"
        cy="110"
        r="58"
        fill={sun}
        opacity=".16"
        pointerEvents="none"
        aria-hidden="true"
      />
      <Label x={386} y={54} size={13} fill={paper}>
        Dark / whole
      </Label>
      {supported && level.id.endsWith('l3') ? (
        <>
          {ring(349, 103, 25, 10, 6)}
          {ring(423, 103, 25, 10, Number(setup.dark))}
          <Label x={349} y={153} size={12} fill={paper}>
            Earlier
          </Label>
          <Label x={423} y={153} size={12} fill={paper}>
            Your ten
          </Label>
        </>
      ) : (
        <g
          className="ls-game-drag"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            adjust(e);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) adjust(e);
          }}
        >
          {ring(386, 110, 41, Number(setup.whole), Number(setup.dark))}
          <circle cx="386" cy="110" r="51" fill="transparent" />
        </g>
      )}
      <Label x={386} y={180} size={13} fill={paper}>
        {'Earlier · ' + fraction(previous)}
      </Label>
    </>
  );
}

function Families({
  level,
  setup,
  onSet,
  outcome,
  supported,
  runs,
}: SceneProps) {
  const { start, next } = film(level, setup);
  const measured = wasTested(outcome);
  const rates = rate(level.goal.strip);
  function drag(e: PointerEvent<SVGGElement>, key: string) {
    const matrix = e.currentTarget.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    onSet(key, Math.min(16, Math.max(0, Math.round((p.x - 14) / 12))));
  }
  return (
    <>
      {['dark', 'pale'].map((key, i) => {
        const count = Number(setup[key]);
        return (
          <g transform={`translate(${16 + 228 * i} 34)`} key={key}>
            <rect width="220" height="154" rx="10" fill={paper} stroke={dark} />
            <Label
              x={110}
              y={18}
              size={14}
            >{`${start[i]} ${key} adults · ${rates[i]} per line`}</Label>
            <g key={runs} className={measured ? 'ash-parents' : ''}>
              {list(start[i]).map((j) => (
                <Skimmer
                  key={j}
                  x={110 + (j - (start[i] - 1) / 2) * 24}
                  y={39}
                  pale={!!i}
                  scale={0.73}
                />
              ))}
            </g>
            <g
              className="ls-game-drag"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                drag(e, key);
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId))
                  drag(e, key);
              }}
            >
              <rect
                x="8"
                y="54"
                width="204"
                height="61"
                rx="6"
                fill="#f2dfb7"
              />
              <path
                d="M8 108H212M8 61H212"
                stroke="#c99a5b"
                strokeWidth="2"
                opacity=".55"
                pointerEvents="none"
                aria-hidden="true"
              />
              {list(16).map((j) => (
                <path
                  key={j}
                  d={`M${14 + j * 12} 61l6 -6 6 6v35l-6 6 -6 -6Z`}
                  stroke={dark}
                  strokeWidth=".8"
                  fill={j < count ? (i ? paper : dark) : 'none'}
                  opacity={j < count ? 1 : 0.28}
                />
              ))}
              <path
                d={`M${14 + count * 12} 53v52`}
                stroke="#bc4727"
                strokeWidth="3.5"
              />
              {supported &&
                list(start[i]).map((j) => (
                  <path
                    key={j}
                    d={`M${15 + j * rates[i] * 12} 104v5h${rates[i] * 12 - 3}v-5`}
                    fill="none"
                    stroke={teal}
                    strokeWidth="2"
                  />
                ))}
            </g>
            <Label x={110} y={129} size={13}>{`Your fan · ${count}`}</Label>
            {measured && (
              <g key={runs} className="ash-unfold">
                {list(next[i]).map((j) => (
                  <Skimmer
                    key={j}
                    x={110 + (j - (next[i] - 1) / 2) * 21}
                    y={143}
                    pale={!!i}
                    scale={0.56}
                  />
                ))}
              </g>
            )}
          </g>
        );
      })}
      {supported && (
        <g>
          {[start, next].map((pair, i) => (
            <g key={i}>
              <rect
                x="22"
                y={192 + i * 7}
                width="436"
                height="5"
                fill={paper}
              />
              <rect
                x="22"
                y={192 + i * 7}
                width={(436 * pair[0]) / total(pair)}
                height="5"
                fill={dark}
              />
            </g>
          ))}
        </g>
      )}
    </>
  );
}

function Frames({
  level,
  setup,
  onSet,
  outcome,
  supported,
  inspection,
  onInspect,
  runs,
  comparison,
}: SceneProps) {
  const g = level.goal;
  const { start, next, end } = film(level, setup);
  const measured = wasTested(outcome);
  const design = level.mode === 'design';
  const proposal: Pair = [Number(setup.dark), Number(setup.pale)];
  const target: Pair = [Number(g.endDark), Number(g.endPale)];
  const flap =
    level.id.endsWith('l8') && supported && !inspection?.flap && !measured;
  const frames = [
    start,
    design || measured ? next : proposal,
    measured || design ? end : target,
  ];
  return (
    <>
      {frames.map(([d, p], i) => {
        const n = d + p;
        const bar = n ? (118 * d) / n : 0;
        const selected = inspection?.frame === i + 1;
        const prediction = i === 1 && !measured && !design;
        return (
          <g key={i} transform={`translate(${16 + 151 * i} 48)`}>
            <rect
              width="145"
              height="128"
              rx="8"
              fill={selected ? '#ffdb7d' : paper}
              stroke={dark}
              strokeWidth="2"
            />
            <g pointerEvents="none" aria-hidden="true">
              <path
                d="M4 84L34 46L58 62L84 38L110 58L141 44V86H4Z"
                fill="#513f52"
                opacity=".16"
              />
              <path
                d="M4 74Q40 62 72 70T141 64"
                fill="none"
                stroke="#d78b4a"
                strokeWidth="2"
                opacity=".4"
              />
              {list(7).map((j) => (
                <g key={j} fill={dark} opacity=".55">
                  <rect x={10 + j * 19} y="3" width="8" height="4" rx="1" />
                  <rect x={10 + j * 19} y="121" width="8" height="4" rx="1" />
                </g>
              ))}
            </g>
            <Label x={72} y={18} size={13}>
              {
                [
                  'Opening',
                  prediction ? 'Your middle' : 'Middle',
                  !measured && !design ? 'Final print' : 'Final',
                ][i]
              }
            </Label>
            <g
              key={runs}
              className={measured ? 'ash-shutter' : ''}
              style={{ animationDelay: i * 190 + 'ms' }}
            >
              {i === 1 && outcome === 'solved' && d > p && (
                <path
                  d="M5 80L27 40L61 56L83 32L140 76Z"
                  fill="#73627a"
                  opacity=".34"
                />
              )}
              {i === 1 && outcome === 'solved' && d < p && (
                <path d="M5 80Q59 10 140 73L140 80Z" fill={sun} opacity=".8" />
              )}
              {list(n).map((j) => (
                <Skimmer
                  key={j}
                  x={16 + (j % 8) * 16}
                  y={32 + Math.floor(j / 8) * 14}
                  scale={0.5}
                  pale={j >= d}
                />
              ))}
              {prediction && (
                <rect
                  x="6"
                  y="23"
                  width="133"
                  height="61"
                  rx="6"
                  fill="none"
                  stroke={teal}
                  strokeDasharray="5 3"
                />
              )}
              <Label x={72} y={100} size={13}>{`${d} dark · ${p} pale`}</Label>
              <rect
                x="13"
                y="108"
                width="118"
                height="12"
                rx="3"
                fill={n ? '#edd18b' : '#d1c4af'}
                stroke={dark}
              />
              {n > 0 && (
                <rect
                  x="13"
                  y="108"
                  width={bar}
                  height="12"
                  rx="2"
                  fill={dark}
                />
              )}
              <path d="M72 105v18" stroke={teal} strokeWidth="1.5" />
            </g>
            {flap && i === 2 && (
              <g
                className="ls-game-touch"
                onClick={() => onInspect?.('flap', 1)}
              >
                <rect width="145" height="128" rx="8" fill={dark} />
                <Label x={72} y={63} fill="white" size={15}>
                  Lift flap
                </Label>
              </g>
            )}
          </g>
        );
      })}
      {['first', 'second'].map((key, i) => {
        const strip = String(setup[key]);
        const [d, p] = rate(strip);
        return (
          <g
            key={key}
            className="ls-game-touch"
            onClick={() =>
              onSet(
                key,
                strips[
                  (strips.indexOf(strip as (typeof strips)[number]) + 1) % 3
                ],
              )
            }
          >
            <rect
              x={44 + i * 225}
              y="183"
              width="167"
              height="45"
              rx="8"
              fill={
                strip === 'Ash' ? dark : strip === 'Sand' ? '#85481b' : teal
              }
              stroke={paper}
              strokeWidth="1.4"
            />
            <g pointerEvents="none" aria-hidden="true" opacity=".35">
              {list(6).map((j) => (
                <path
                  key={j}
                  d={
                    strip === 'Mist'
                      ? `M${52 + i * 225} ${192 + j * 6}q18-5 36 0t36 0t36 0`
                      : `M${52 + i * 225 + j * 26} 226l14-38`
                  }
                  fill="none"
                  stroke={paper}
                  strokeWidth="2"
                />
              ))}
            </g>
            <Label
              x={127 + i * 225}
              y={201}
              fill="white"
              size={14}
            >{`${i + 1}. ${strip} ›`}</Label>
            <Label
              x={127 + i * 225}
              y={219}
              fill="white"
              size={13}
            >{`Dark ×${d}   Pale ×${p}`}</Label>
            {supported && (
              <Tab
                x={164 + i * 151}
                y={35}
                size={12}
                text={`×${d} · ×${p}`}
                fill={teal}
              />
            )}
          </g>
        );
      })}
      {comparison && measured && (
        <Label
          x={240}
          y={246}
          size={12}
          fill="white"
        >{`First film · ${comparison.dark} dark, ${comparison.pale} pale`}</Label>
      )}
    </>
  );
}

export function Scene(props: SceneProps) {
  const { level, setup, onSet } = props;
  const id = useSvgId('island');
  const sunGlow = useSvgId('ash-sun');
  const vignette = useSvgId('ash-vignette');
  const splice = level.mode === 'splice' || level.mode === 'design';
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#345d7b" />
          <stop offset=".46" stopColor="#ec9a68" />
          <stop offset=".49" stopColor="#ffe697" />
          <stop offset=".5" stopColor="#48969a" />
          <stop offset="1" stopColor="#114a5a" />
        </linearGradient>
        <radialGradient id={sunGlow}>
          <stop stopColor="#fff3c4" />
          <stop offset=".45" stopColor="#ffda86" stopOpacity=".75" />
          <stop offset="1" stopColor="#ff9a5c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={vignette} cx=".5" cy=".46" r=".78">
          <stop offset=".62" stopColor="#120e24" stopOpacity="0" />
          <stop offset="1" stopColor="#120e24" stopOpacity=".42" />
        </radialGradient>
      </defs>
      <style>{`@media (prefers-reduced-motion: reduce) {.ash-spark {display: none}}@media(prefers-reduced-motion:no-preference){.ash-ember{animation:ash-ember 6.5s ease-in-out infinite alternate}.ash-smoke{animation:ash-smoke 8s ease-in-out infinite alternate}.ash-shimmer{animation:ash-shimmer 4.5s ease-in-out infinite alternate}.ash-spark{animation:ash-spark 1.9s ease-out both}.ash-frame-glow{animation:ash-frame-glow 1.6s ease-in-out infinite alternate}@keyframes ash-ember{from{transform:translate(0,0);opacity:.35}to{transform:translate(-13px,-17px);opacity:.95}}@keyframes ash-smoke{from{transform:translate(0,0)}to{transform:translate(16px,-7px)}}@keyframes ash-shimmer{from{opacity:.25}to{opacity:.75}}@keyframes ash-spark{0%{opacity:0;transform:translateY(15px) scale(.5)}35%{opacity:1}100%{opacity:0;transform:translateY(-32px) scale(1.15)}}@keyframes ash-frame-glow{from{opacity:.45}to{opacity:1}}.ash-shutter{animation:ash-print .46s both}.ash-unfold{animation:ash-unfold .64s both;transform-origin:center;transform-box:fill-box}.ash-parents{animation:ash-parents .5s both}@keyframes ash-print{from{opacity:.18;transform:translateY(-9px)}to{opacity:1;transform:translateY(0)}}@keyframes ash-unfold{from{opacity:0;transform:scaleX(.15)}to{opacity:1;transform:scaleX(1)}}@keyframes ash-parents{from{opacity:1}to{opacity:.63}}}`}</style>
      <rect width="480" height="260" fill={`url(#${id})`} />
      <g pointerEvents="none" aria-hidden="true">
        <circle cx="395" cy="75" r="96" fill={`url(#${sunGlow})`} />
        {/* Distant second peak and drifting smoke plume. */}
        <path d="M-20 124L86 44L150 96L196 124Z" fill="#7a5a72" opacity=".55" />
        <path
          d="M300 124L392 58L470 112L500 124Z"
          fill="#7a5a72"
          opacity=".45"
        />
        <g className="ash-smoke" fill="#e8dcc8">
          <ellipse cx="252" cy="34" rx="26" ry="9" opacity=".5" />
          <ellipse cx="282" cy="27" rx="34" ry="10" opacity=".38" />
          <ellipse cx="318" cy="21" rx="42" ry="9" opacity=".26" />
        </g>
      </g>
      <circle cx="395" cy="75" r="51" fill="#ffda86" />
      <path
        d="M0 124L72 70L134 113L202 51L247 39L273 41L322 85L359 103L412 123Z"
        fill="#513f52"
      />
      <path
        d="M46 124L102 97L130 108L198 54L168 108L244 68L214 124Z"
        fill="#785f68"
      />
      <g pointerEvents="none" aria-hidden="true">
        {/* Ash strata banding and ember-lit cracks on the cone. */}
        {[0, 1, 2, 3].map((band) => (
          <path
            key={band}
            d={`M${30 + band * 34} ${122 - band * 4}L${150 + band * 22} ${104 - band * 13}L${268 - band * 8} ${118 - band * 9}`}
            fill="none"
            stroke={band % 2 ? '#3a2c44' : '#c9a189'}
            strokeWidth="3"
            opacity=".5"
          />
        ))}
        <path
          d="M244 44L232 66L244 82L228 104"
          fill="none"
          stroke="#ff8a4a"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".9"
        />
        <path
          d="M258 46L268 68L258 88"
          fill="none"
          stroke="#ffb35c"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity=".85"
        />
        <ellipse cx="250" cy="42" rx="17" ry="5" fill="#ffcf87" opacity=".95" />
        {/* Sun glitter path on the sea. */}
        <g className="ash-shimmer" stroke="#ffe9a8" strokeLinecap="round">
          {list(7).map((i) => (
            <path
              key={i}
              d={`M${372 - i * 4} ${140 + i * 13}h${46 + i * 8}`}
              strokeWidth="3"
              opacity={0.75 - i * 0.07}
            />
          ))}
        </g>
        {/* Drifting ash and embers, behind the archive panels. */}
        {list(22).map((i) => (
          <circle
            key={i}
            className="ash-ember"
            style={{ animationDelay: i * 0.42 + 's' }}
            cx={18 + ((i * 53) % 444)}
            cy={36 + ((i * 37) % 188)}
            r={i % 4 === 0 ? 2.4 : 1.5}
            fill={i % 3 === 0 ? '#ffb35c' : '#f4ead2'}
            opacity=".7"
          />
        ))}
        {/* Basalt foreground rocks in the bottom corners. */}
        <path d="M0 260V222L26 210L44 232L52 260Z" fill="#2c2438" />
        <path d="M480 260V218L452 208L436 234L428 260Z" fill="#2c2438" />
        <path
          d="M8 246L30 224M448 240L466 222"
          stroke="#6d5a72"
          strokeWidth="3"
        />
      </g>
      {list(8).map((i) => (
        <path
          key={i}
          d={`M${(i % 3) * 18} ${130 + 13 * i}q46 -5 94 0t94 0t94 0t94 0t94 0`}
          fill="none"
          stroke="#a7ddd2"
          strokeWidth="2"
          opacity=".44"
        />
      ))}
      <path d="M0 14h480v17H0zM0 232h480v28H0z" fill={dark} />
      <rect width="480" height="14" fill={dark} />
      {list(24).map((i) => (
        <g key={i} fill={paper}>
          <rect x={5 + i * 20} y="3" width="10" height="5" rx="1" />
          <rect x={5 + i * 20} y="251" width="10" height="5" rx="1" />
        </g>
      ))}
      <g pointerEvents="none" aria-hidden="true">
        <rect width="480" height="260" fill={`url(#${vignette})`} />
        <path
          d="M0 14H480M0 232H480"
          stroke={sun}
          strokeWidth="1.6"
          opacity=".65"
        />
        {[8, 472].map((x) =>
          [7, 246].map((y) => (
            <circle
              key={x + ',' + y}
              cx={x}
              cy={y}
              r="3"
              fill="#8a7a5c"
              stroke={paper}
              strokeWidth=".8"
            />
          )),
        )}
      </g>
      <Label x={240} y={25} size={14} fill={paper}>
        {level.mode === 'families'
          ? `${level.goal.strip} · family archive`
          : splice
            ? 'Island archive · successive generations'
            : 'Island archive · simultaneous prints'}
      </Label>
      {splice ? (
        <Frames {...props} />
      ) : (
        <>
          {level.mode === 'panorama' ? (
            <Panorama {...props} />
          ) : (
            <Families {...props} />
          )}
          {['Fall', 'Same', 'Rise'].map((word, i) => (
            <g
              key={word}
              className="ls-game-touch"
              onClick={() => onSet('trend', word)}
              transform={`translate(${55 + i * 126} 209)`}
            >
              <rect
                width="116"
                height="35"
                rx="8"
                fill={word === setup.trend ? sun : dark}
                stroke={paper}
              />
              <path
                d="M0 0h20l-6 -5m6 5l-6 5"
                fill="none"
                stroke={word === setup.trend ? dark : paper}
                strokeWidth="2.5"
                transform={`translate(14 ${10 + i * 7}) rotate(${(1 - i) * 40})`}
              />
              <Label
                x={72}
                y={23}
                size={15}
                fill={word === setup.trend ? dark : paper}
              >
                {word}
              </Label>
            </g>
          ))}
        </>
      )}
      {props.outcome === 'solved' && (
        <g key={props.runs} pointerEvents="none" aria-hidden="true">
          {/* Golden projection frame and sparks rising along both edges. */}
          <rect
            className="ash-frame-glow"
            x="5"
            y="5"
            width="470"
            height="250"
            rx="10"
            fill="none"
            stroke={sun}
            strokeWidth="3"
            strokeDasharray="14 7"
          />
          {[
            [16, 16],
            [464, 16],
            [16, 244],
            [464, 244],
          ].map(([x, y]) => (
            <path
              key={x + ',' + y}
              transform={`translate(${x} ${y})`}
              d="M0-11L2.6-2.6L11 0L2.6 2.6L0 11L-2.6 2.6L-11 0L-2.6-2.6Z"
              fill={sun}
              stroke="#a96f3c"
            />
          ))}
          {list(16).map((i) => {
            const left = i % 2 === 0;
            const x = left ? 9 + (i % 2) * 7 : 471 - (i % 2) * 7;
            const y = 206 - Math.floor(i / 4) * 38;
            return (
              <path
                key={i}
                className="ash-spark"
                style={{ animationDelay: i * 0.09 + 's' }}
                transform={`translate(${x} ${y})`}
                d="M0-7L1.8-1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8-1.8Z"
                fill={i % 3 === 0 ? '#ff9a5c' : sun}
              />
            );
          })}
        </g>
      )}
    </>
  );
}
export function Tools({
  level,
  setup,
  outcome,
  onInspect,
  inspection,
  readOnly,
  supported,
}: SceneProps) {
  const { start, next, end } = film(level, setup);
  const tested = wasTested(outcome);
  const splice = level.mode === 'splice' || level.mode === 'design';
  const { left, right } = prints(level.goal);
  const voice = useTomyVoice(false);
  if (readOnly) return null;
  const generations = splice ? [start, next, end] : [start, next];
  return (
    <>
      {level.mode === 'panorama' && (
        <>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={outcome === 'solved' || !!inspection?.align}
              disabled={outcome === 'solved'}
              onClick={() => onInspect?.('align', inspection?.align ? 0 : 1)}
            >
              {outcome === 'solved'
                ? 'Prints aligned'
                : inspection?.align
                  ? 'Separate prints'
                  : 'Align prints'}
            </button>
            <button
              type="button"
              aria-pressed={!!inspection?.zoom}
              onClick={() => onInspect?.('zoom', inspection?.zoom ? 0 : 1)}
            >
              Magnify marks
            </button>
          </div>
          <ul
            className="grid gap-1 sm:grid-cols-2"
            style={{ fontSize: inspection?.zoom ? '1.2em' : undefined }}
          >
            {[left, right].map(([d, p], i) => (
              <li key={i}>
                <strong>{i ? 'Right' : 'Left'} print</strong>
                <br />▲ Dark · {[...d].join(' ')}
                <br />◍ Pale · {[...p].join(' ')}
              </li>
            ))}
          </ul>
        </>
      )}
      {level.mode !== 'panorama' && (
        <p>
          Survivors per adult, dark then pale. Ash gives 2 and 1, Sand 1 and 2,
          Mist 1 and 1. Each generation replaces the former one. Wing marks stay
          inherited.
        </p>
      )}
      {splice && (
        <>
          {supported && level.id.endsWith('l8') && !tested && (
            <button
              type="button"
              onClick={() => onInspect?.('flap', inspection?.flap ? 0 : 1)}
            >
              {inspection?.flap ? 'Cover last print' : 'Lift flap'}
            </button>
          )}
          {tested && (
            <div className="flex flex-wrap gap-2">
              {['Opening', 'Middle', 'Final'].map((label, i) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={inspection?.frame === i + 1}
                  onClick={() => onInspect?.('frame', i + 1)}
                >
                  {label} frame
                </button>
              ))}
            </div>
          )}
          {tested && (
            <p aria-live="polite">
              {level.mode === 'splice' && (
                <>
                  Your middle drawing · {setup.dark} dark and {setup.pale}{' '}
                  pale.{' '}
                </>
              )}
              {inspection?.frame
                ? caption([start, next, end][inspection.frame - 1])
                : `Measured middle · ${caption(next)}. Measured final · ${caption(end)}.`}
            </p>
          )}
        </>
      )}
      {!splice && tested && (
        <p>
          Measured · {caption(next)}. Dark share moves from {fraction(start)} to{' '}
          {fraction(next)} · {trend(start, next)}.
        </p>
      )}
      {(tested || level.mode === 'design') && (
        <button
          type="button"
          onClick={() =>
            voice.speaking || voice.loading
              ? voice.stop()
              : voice.say(
                  generations.map(
                    ([d, p], i) =>
                      `Generation ${i + 1}. ${d} dark, ${p} pale. Dark fraction ${d} out of ${d + p}.`,
                  ),
                )
          }
        >
          {voice.speaking || voice.loading
            ? 'Stop reading generations'
            : 'Hear each generation'}
        </button>
      )}
      {voice.failed && (
        <p role="status">Speech is unavailable. Read the counts above.</p>
      )}
    </>
  );
}

// A hand-cranked field viewer: layered basalt, shoreline and two specimen wings.
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const { start, next, end } = film(level, setup);
  const tested = wasTested(outcome);
  const splice = level.mode === 'splice' || level.mode === 'design';
  const draft: Pair = [
    Number(setup.dark),
    level.mode === 'panorama'
      ? Math.max(0, Number(setup.whole) - Number(setup.dark))
      : Number(setup.pale),
  ];
  const frames: Pair[] = [
    start,
    tested || level.mode === 'design' ? next : draft,
  ];
  if (splice)
    frames.push(
      tested || level.mode === 'design'
        ? end
        : [Number(level.goal.endDark), Number(level.goal.endPale)],
    );
  const copper = '#b7713e';
  const solids: Solid[] = [
    box3([0, 0.02, 0], [5.4, 0.19, 2.6], dark),
    box3([0, 0.13, 0], [5.24, 0.06, 2.5], copper, { metal: true }),
    box3([0, 0.2, 0], [5.15, 0.09, 2.4], '#42888a', { rough: 0.16 }),
    disc3([-0.08, 0.59, -0.49], 1.85, 0.8, '#59475c', {
      taper: 0.24,
      sides: 8,
    }),
    disc3([-0.08, 1, -0.49], 0.48, 0.06, '#261c33', { sides: 8 }),
    disc3([-0.08, 1.04, -0.49], 0.34, 0.03, '#fc9755', { glow: 0.7 }),
  ];
  for (const sign of [-1, 1]) {
    const x = sign * 2.36;
    solids.push(
      box3([x, 0.81, -0.82], [0.14, 1.42, 0.16], copper, { metal: true }),
      disc3([x, 1.55, -0.82], 0.18, 0.16, sun, { metal: true }),
      stick([x, 1.48, -0.82], [x, 1.48, -0.6], 0.15, teal),
      disc3([x, 1.48, -0.65], 0.68, 0.11, dark, { turn: [0, 90] }),
      disc3([x, 1.48, -0.57], 0.58, 0.04, sun, { turn: [0, 90], metal: true }),
    );
    for (const i of list(5)) {
      const a = (i * Math.PI * 2) / 5;
      solids.push(
        disc3(
          [x + 0.18 * Math.cos(a), 1.48 + 0.18 * Math.sin(a), -0.53],
          0.13,
          0.035,
          dark,
          { turn: [0, 90] },
        ),
      );
    }
  }
  for (const i of list(9)) {
    const x = (i - 4) * 0.51,
      h = 0.14 + Math.abs(Math.sin(i * 18)) * 0.34;
    solids.push(
      disc3([x, 0.26 + h / 2, -0.83], 0.6, h, i % 2 ? '#62637a' : '#483d56', {
        sides: 6,
        taper: 0.65,
      }),
    );
  }
  frames.forEach(([d, p], i) => {
    const x = (i - (frames.length - 1) / 2) * (splice ? 1.55 : 2.27);
    const w = splice ? 1.43 : 2.08;
    const n = d + p;
    const base = 0.82;
    solids.push(
      box3([x, 0.87, base], [w, 1.19, 0.12], dark),
      box3([x, 0.87, base + 0.075], [w - 0.11, 0.94, 0.035], paper),
    );
    for (const j of list(6))
      for (const y of [0.335, 1.405])
        solids.push(
          box3(
            [x + (w * (j - 2.5)) / 7, y, base + 0.067],
            [0.085, 0.044, 0.017],
            sun,
          ),
        );
    for (const j of list(n)) {
      const xx = x + (((j % 8) - 3.5) * w) / 9.5;
      const yy = 1.21 - Math.floor(j / 8) * 0.17;
      const color = j < d ? dark : '#d68c44';
      for (const side of [-1, 1]) {
        solids.push(
          disc3([xx + 0.034 * side, yy, base + 0.119], 0.081, 0.025, color, {
            turn: [0, 90, side * 28],
            sides: j < d ? 3 : undefined,
            taper: 0.88,
          }),
        );
      }
    }
    for (const j of [0, 1]) {
      const f = (j ? p : d) / (n || 1);
      if (f)
        solids.push(
          box3(
            [x + ((j ? 1 : -1) * (1 - f) * (w - 0.19)) / 2, 0.48, base + 0.12],
            [(w - 0.19) * f, 0.07, 0.04],
            j ? sun : dark,
          ),
        );
    }
  });
  // Volcanic island set: second peak, strata, lava, smoke, embers, shore.
  solids.push(
    disc3([1.85, 0.52, -1.15], 1.7, 1.05, '#6d5468', { taper: 0.3, sides: 8 }),
    disc3([-2.1, 0.42, -1.2], 1.45, 0.85, '#7a5a72', { taper: 0.32, sides: 8 }),
    ball3([2.35, 1.85, -1.7], 0.62, '#ffda86', { glow: 0.85 }),
  );
  for (let i = 0; i < 3; i++)
    solids.push(
      disc3(
        [-0.08, 0.42 + i * 0.24, -0.49],
        1.62 - i * 0.42,
        0.055,
        i % 2 ? '#3a2c44' : '#c9a189',
        {
          sides: 8,
          rough: 1,
        },
      ),
    );
  for (const [lx, ly, lean] of [
    [-0.32, 0.72, 18],
    [0.14, 0.78, -14],
    [-0.08, 0.52, 8],
    [0.3, 0.55, -22],
  ] as const)
    solids.push(
      box3([lx, ly, -0.02], [0.055, 0.42, 0.04], '#ff8a4a', {
        glow: 0.9,
        turn: [0, 0, lean],
      }),
    );
  for (let i = 0; i < 4; i++)
    solids.push(
      ball3(
        [-0.08 + i * 0.34, 1.28 + i * 0.17, -0.62 - i * 0.08],
        0.34 + i * 0.13,
        '#e8dcc8',
        { clear: 0.55, rough: 1, castShadow: false },
      ),
    );
  for (let i = 0; i < 8; i++)
    solids.push(
      ball3(
        [-1.9 + ((i * 0.53) % 3.8), 0.55 + ((i * 0.37) % 1.15), 0.12],
        0.045,
        i % 2 ? '#ffb35c' : '#f4ead2',
        { glow: 0.9, castShadow: false },
      ),
    );
  for (let i = 0; i < 5; i++)
    solids.push(
      box3([-2 + i, 0.27, 1.16], [0.72, 0.045, 0.09], '#a7ddd2', {
        rough: 0.25,
        castShadow: false,
      }),
    );
  for (let i = 0; i < 3; i++)
    solids.push(
      box3(
        [0, 0.1 + i * 0.055, 1.28 - i * 0.05],
        [5.3 - i * 0.35, 0.05, 0.16],
        ['#2c2438', '#513f52', '#d9b47c'][i],
        {
          rough: 1,
        },
      ),
    );
  // Wildlife-film spot lamps flanking the viewer.
  for (const side of [-1, 1])
    solids.push(
      stick(
        [side * 2.62, 0.12, 0.95],
        [side * 2.62, 1.28, 0.95],
        0.055,
        copper,
        {
          metal: true,
        },
      ),
      disc3([side * 2.62, 1.38, 0.95], 0.42, 0.3, dark, {
        taper: 0.45,
        turn: [0, 55],
        rough: 0.45,
      }),
      ball3([side * 2.62, 1.38, 1.08], 0.16, '#ffe9a8', { glow: 0.95 }),
    );
  if (outcome === 'solved')
    for (let i = 0; i < 10; i++)
      solids.push(
        ball3(
          [-2.25 + i * 0.5, 1.78 + Math.sin(i * 1.25) * 0.15, 0.95],
          0.1,
          i % 2 ? '#ff9a5c' : sun,
          { glow: 0.9, metal: true, castShadow: false },
        ),
      );
  return {
    solids,
    lighting: 'studio',
    sky: '#436884',
    horizon: '#ffce89',
    focus: [0, 0.68, 0],
    distance: 6.65,
    sun: [3.5, 4, 2.5],
    shadowSpan: 3.4,
    lamps: [
      { at: [0, 1.4, -0.49], color: '#ff9152', power: 1.3, reach: 2.6 },
      { at: [-2.62, 1.38, 1.15], color: '#ffe9a8', power: 1.2, reach: 3.2 },
      { at: [2.62, 1.38, 1.15], color: '#ffe9a8', power: 1.2, reach: 3.2 },
    ],
  };
}

export function Opening() {
  const id = useSvgId('double-exposure');
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#b97075" />
          <stop offset=".46" stopColor="#ffe698" />
          <stop offset=".47" stopColor="#64c9bf" />
          <stop offset="1" stopColor="#145568" />
        </linearGradient>
        <linearGradient id={id + '-brass'} x2=".3" y2="1">
          <stop stopColor="#ffd786" />
          <stop offset=".58" stopColor="#b65b3d" />
          <stop offset="1" stopColor="#843a30" />
        </linearGradient>
        <clipPath id={id + '-slide'}>
          <rect width="188" height="111" rx="6" />
        </clipPath>
      </defs>
      <style>{`.ash-iris{transform:translateY(-145px)}@media(prefers-reduced-motion:no-preference){.ash-iris{animation:ash-iris 1.28s cubic-bezier(.6,0,.25,1) both;transform-origin:0 0}@keyframes ash-iris{0%,19%{transform:translateY(0)}65%{transform:translateY(-82px) rotate(8deg)}100%{transform:translateY(-145px) rotate(19deg)}}}`}</style>
      <rect width="480" height="180" fill={dark} />
      <g pointerEvents="none" aria-hidden="true">
        {list(18).map((i) => (
          <circle
            key={i}
            cx={16 + ((i * 61) % 448)}
            cy={16 + ((i * 29) % 148)}
            r={i % 4 === 0 ? 2.2 : 1.4}
            fill={i % 3 === 0 ? '#ffb35c' : '#f4ead2'}
            opacity=".55"
          />
        ))}
        <path d="M0 180V146L24 136L40 156L46 180Z" fill="#2c2438" />
        <path d="M480 180V142L454 134L440 158L434 180Z" fill="#2c2438" />
      </g>
      {list(24).map((i) => (
        <path
          key={i}
          d={`M${4 + i * 20} 4h12v6H${4 + i * 20}z m0 166h12v6h-12z`}
          fill={paper}
        />
      ))}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${29 + 234 * i} 27)`}>
          <rect
            x="-8"
            y="-9"
            width="204"
            height="139"
            rx="9"
            fill={`url(#${id}-brass)`}
          />
          <rect x="-6" y="-6" width="200" height="134" rx="8" fill={paper} />
          <g clipPath={`url(#${id}-slide)`}>
            <rect width="188" height="111" fill={`url(#${id})`} />
            <circle cx="137" cy="36" r="22" fill="#ffefc5" />
            <path
              d="M-5 52L32 21L47 30L78 10L96 14L120 41L134 53Z"
              fill="#634555"
            />
            <path
              d="M55 29L78 10L96 14L89 15L109 39L75 21L62 34L47 37Z"
              fill="#ae6662"
            />
            <path d="M0 45Q86 70 132 58T188 60V111H0Z" fill="#319ca2" />
            {list(7).map((j) => (
              <path
                key={j}
                stroke="#b4ede4"
                opacity=".76"
                fill="none"
                strokeWidth="1.5"
                d={`M${12 + 27 * j} ${58 + (j % 3) * 6}q10 -2 20 0`}
              />
            ))}
            <path
              d="M0 68Q39 66 68 86Q98 102 188 67V116H0Z"
              fill="#ffdb9b"
              stroke="#fff9dc"
              strokeWidth="4"
            />
            <path d="M0 54L32 73L87 90L133 111H0Z" fill="#342d41" />
            {list(14).map((j) => (
              <Skimmer
                key={j}
                x={17 + (j % 7) * 25.5}
                y={(j < 7 ? 38 : 77) + Math.sin(j * 3.8) * 9}
                pale={j % 7 >= 3}
                scale={0.78}
              />
            ))}
            {list(8).map((j) => (
              <g key={j} transform={`translate(94 55) rotate(${45 * j})`}>
                <g
                  className="ash-iris"
                  style={{ animationDelay: i * 0.28 + 's' }}
                >
                  <path
                    d="M-1 1L-125 -50L-80 -152L15 -140Z"
                    stroke="#ad896d"
                    fill={j % 2 ? dark : '#342f46'}
                    strokeWidth="2"
                  />
                </g>
              </g>
            ))}
          </g>
          <Label x={94} y={124} size={13} fill={dark}>
            {'Camera ' + (i ? 'B' : 'A') + ' · final print'}
          </Label>
        </g>
      ))}
    </>
  );
}
