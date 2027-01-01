import type { Model3D, Solid } from '../three-d/model';
import {
  Label,
  list,
  wasTested,
  type SceneProps,
  type ModelProps,
} from '../scene-kit';
import { ball3, box3, disc3, useSvgId, Tab } from './grade7-kit';
import { stick, type V3 } from './grade7-props';
import {
  arms,
  banner,
  names,
  pairs,
  seams,
  skeleton,
} from '@studytomy/game-engine/carbon-tailor';
import type { Level, Setup } from '@studytomy/game-engine/types';
type Point = [number, number];
type Layout = Record<string, Point>;
const indigo = '#243264',
  thread = '#f8ca79',
  chalk = '#fff1d0',
  rust = '#972e25',
  coral = '#fb9569';
function arrangement(
  level: Level,
  s: Setup,
  taut: boolean,
  flip: boolean,
  suffix = '',
  align = false,
) {
  const points: Layout = {};
  if (level.mode === 'trace') {
    const up = level.id.endsWith('-l3') || level.id.endsWith('-r1');
    const twin = level.id.endsWith('-l6');
    const selected = String(s.tabs);
    const left = Number(level.goal[selected[0]]),
      right = Number(level.goal[selected[1]]);
    const x = taut
      ? 240 + 25 * (left - right)
      : twin
        ? 252
        : 240 + (Number(level.goal.X) - Number(level.goal.Y)) * 25;
    const y = taut ? 86 : up ? 182 : twin ? 137 : 104;
    points.J = [x, y];
    for (const [index, arm] of arms.entries()) {
      const [dx, dy] = taut
        ? arm === selected[0]
          ? [-52, 0]
          : arm === selected[1]
            ? [52, 0]
            : [0, 42]
        : twin
          ? [
              [-43, -38],
              [45, 44],
              [-43, 44],
            ][index]
          : [
              [-52, 0],
              [52, 0],
              [0, up ? -42 : 44],
            ][index];
      for (let k = 1; k <= Number(level.goal[arm]); k++)
        points[arm + k] = [x + dx * k, y + dy * k];
    }
  } else {
    const f = banner(level, s, suffix);
    const x = (k: number) => 240 + (k - (f.parent + 1) / 2) * 48;
    for (let i = 1; i <= f.parent; i++) points[i] = [x(i), 118];
    points[f.parent + 1] =
      !f.internal && taut
        ? [x(f.socket === 1 ? 0 : f.parent + 1), 118]
        : [x(f.socket), 175];
    if (
      align &&
      (f.reverse < f.socket || (f.reverse === f.socket && f.fromRight))
    )
      for (const a of Object.values(points)) a[0] = 480 - a[0];
  }
  if (flip) for (const a of Object.values(points)) a[0] = 480 - a[0];
  return points;
}
function upwardTab(l: Level, tested: boolean) {
  return !tested && l.id.endsWith('-r1') ? 115 : 240;
}
function Cloth({
  p,
  suffix,
  pattern,
}: {
  p: SceneProps;
  suffix: string;
  pattern: string;
}) {
  const {
    setup: s,
    level: l,
    inspection,
    comparison,
    outcome,
    misconception,
    supported,
  } = p;
  const trace = l.mode === 'trace',
    flip = !!inspection?.flip,
    hydrogens = !!inspection?.hydrogens;
  const full = l.mode === 'design',
    tested = wasTested(outcome),
    solved = outcome === 'solved';
  const align = full && tested;
  const f = trace ? null : banner(l, s, suffix);
  const graph = skeleton(l, s, suffix);
  const points = arrangement(l, s, tested, flip, suffix, align);
  const original = arrangement(l, s, false, flip, suffix);
  const picked = String(s.tabs);
  const interactive = !p.readOnly && !solved;
  function select(id: string) {
    if (!interactive) return;
    if (trace) {
      if (id === 'J') return;
      const arm = id[0];
      const previous = inspection?.tab;
      if (previous === undefined || previous < 0 || arms[previous] === arm) {
        p.onInspect?.(
          'tab',
          arms.findIndex((a) => a === arm),
        );
        return;
      }
      p.onSet('tabs', [arm, arms[previous]].sort().join(''));
      p.onInspect?.('tab', -1);
    } else if (f && Number(id) <= f.parent) {
      if (l.mode === 'number')
        p.onSet('start', Number(id) <= f.parent / 2 ? 'Left' : 'Right');
      else p.onSet('socket' + suffix, Number(id));
    }
  }
  const highlight = (id: string) =>
    trace
      ? id === 'J' || picked.includes(id[0])
      : Number(id) !== Number(f?.parent) + 1;
  const reveal = solved && (l.stage === 7 || l.stage === 8);
  return (
    <>
      {tested &&
        graph.edges.map(([a, b], i) => {
          return (
            <line
              key={i}
              x1={original[a][0]}
              y1={original[a][1]}
              x2={original[b][0]}
              y2={original[b][1]}
              stroke="#a88961"
              strokeWidth="35"
              opacity=".26"
              strokeDasharray="4 4"
            />
          );
        })}
      {f && (
        <g>
          {l.stage === 7 &&
            !full &&
            ['Near the edge', 'Near the centre'].map((str, i) => (
              <g key={str} transform={'translate(' + (i ? 413 : 67) + ' 201)'}>
                <path
                  d="M-45 0L-3-19Q9-25 0-33Q-7-35-6-27M-45 0H45L-3-19"
                  stroke={indigo}
                  strokeWidth="2"
                  fill="none"
                />
                <rect
                  x="-54"
                  y="-4"
                  width="108"
                  height="22"
                  rx="3"
                  fill={solved && f.minimum === i + 2 ? '#177265' : chalk}
                  stroke={indigo}
                />
                <Label
                  x={0}
                  y={11}
                  size={13}
                  fill={solved && f.minimum === i + 2 ? '#fff' : indigo}
                >
                  {str}
                </Label>
              </g>
            ))}
          {supported &&
            l.mode === 'reshape' &&
            list(f.parent).map((i) => {
              const start = i + 1,
                end = f.parent - i;
              const near = Math.min(start, end);
              const highlighted = String(l.goal.allowed).includes(String(near));
              return highlighted ? (
                <path
                  key={i}
                  transform={'translate(' + points[start][0] + ' 95)'}
                  d="M-8-4L0 3 8-4Z"
                  fill={rust}
                />
              ) : null;
            })}
          {supported && l.mode === 'number' && (
            <line
              x1={points[f.socket][0]}
              x2={points[f.socket][0]}
              y1="87"
              y2="198"
              stroke={rust}
              strokeWidth="3"
              strokeDasharray="3 3"
            />
          )}
          {full && tested && p.misconception === 'different' && (
            <circle
              cx={points[f.parent + 1][0]}
              cy={175}
              r={26}
              stroke="#a7420d"
              strokeWidth="4"
              fill="none"
            />
          )}
          <rect
            x={240 - f.parent * 24 + 3}
            y="66"
            width={f.parent * 48}
            height="26"
            rx="4"
            fill="#7a4a24"
            opacity=".3"
            pointerEvents="none"
            aria-hidden="true"
          />
          <rect
            x={240 - f.parent * 24}
            y="62"
            width={f.parent * 48}
            height="26"
            rx="4"
            fill={thread}
            stroke="#9d683d"
          />
          {[240 - f.parent * 24, 240 + f.parent * 24 - 7].map((x) => (
            <rect
              key={x}
              x={x}
              y="60"
              width="7"
              height="30"
              rx="2"
              fill="#b8862f"
              stroke="#7a5514"
              pointerEvents="none"
              aria-hidden="true"
            />
          ))}
          {list(f.parent).map((i) => {
            const [x] = points[i + 1];
            return (
              <g
                key={i}
                className={interactive ? 'ls-game-touch' : undefined}
                onClick={() =>
                  interactive &&
                  p.onSet('start' + suffix, i < f.parent / 2 ? 'Left' : 'Right')
                }
              >
                <path
                  d={'M' + (x - 23) + ' 63v12m7-12v5m8-5v5m17-5v5m8-5v5'}
                  stroke={rust}
                  strokeWidth="1.4"
                />
                <Label x={x} y={83} size={15}>
                  {String(f.fromRight ? f.parent - i : i + 1)}
                </Label>
              </g>
            );
          })}
          {['Left', 'Right'].map((side, i) => {
            const [x] = points[i ? f.parent : 1];
            return (
              <g
                key={side}
                className={interactive ? 'ls-game-touch' : undefined}
                onClick={() => interactive && p.onSet('start' + suffix, side)}
              >
                <Tab
                  x={x}
                  y={49}
                  text={side}
                  fill={s['start' + suffix] === side ? rust : indigo}
                  size={14}
                />
              </g>
            );
          })}
          {l.stage !== 7 &&
            (l.stage === 3 ||
              supported ||
              misconception === 'reverse' ||
              misconception === 'tape') &&
            list(f.parent).map((i) => (
              <Label
                key={i}
                x={points[i + 1][0]}
                y={212}
                size={15}
                fill={indigo}
              >
                {String(f.fromRight ? i + 1 : f.parent - i)}
              </Label>
            ))}
          {l.id.endsWith('-l7') && (
            <path
              d={
                'M' + (points[3][0] + (flip ? -24 : 24)) + ' 61l-6 9 11 7-6 12'
              }
              stroke={rust}
              fill="none"
              strokeWidth="2"
            />
          )}
          {reveal && f.internal && (
            <g
              key={p.runs}
              className="tailor-unfurl"
              transform={'translate(' + points[f.parent + 1][0] + ' 136)'}
            >
              <path
                d={
                  f.minimum === 2
                    ? 'M-35 0H35V80L0 59 -35 80Z'
                    : 'M-22 0H18Q77 30 92 76L-24 60Z'
                }
                fill={f.minimum === 2 ? '#177265' : rust}
                stroke={indigo}
                strokeWidth="2"
              />
              <path
                d={
                  f.minimum === 2
                    ? 'M-28 6V68L0 51 28 68V6'
                    : 'M-14 5Q67 25 78 68L-18 54Z'
                }
                fill="none"
                stroke={chalk}
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            </g>
          )}
          {comparison && solved && (
            <g
              transform={
                'translate(' +
                points[
                  f.fromRight
                    ? f.parent + 1 - banner(l, comparison).minimum
                    : banner(l, comparison).minimum
                ][0] +
                ' 174)'
              }
            >
              <rect
                x="-19"
                y="-19"
                width="38"
                height="38"
                rx="5"
                fill="none"
                stroke="#912c1e"
                strokeWidth="3"
                strokeDasharray="5 3"
              />
              <Label x={0} y={5} size={14} fill={rust}>
                First
              </Label>
            </g>
          )}
        </g>
      )}
      {graph.edges.map(([a, b]) => (
        <g key={b}>
          <line
            x1={points[a][0]}
            y1={points[a][1]}
            x2={points[b][0]}
            y2={points[b][1]}
            stroke={highlight(b) ? thread : coral}
            strokeWidth="15"
            strokeLinecap="round"
            opacity=".28"
            pointerEvents="none"
            aria-hidden="true"
          />
          <line
            x1={points[a][0]}
            y1={points[a][1]}
            x2={points[b][0]}
            y2={points[b][1]}
            stroke={highlight(b) ? indigo : rust}
            strokeWidth="9"
          />
          <line
            x1={points[a][0]}
            y1={points[a][1]}
            x2={points[b][0]}
            y2={points[b][1]}
            stroke={chalk}
            strokeDasharray="3 3"
            strokeWidth="2"
          />
        </g>
      ))}
      {Object.entries(points).map(([id, [x, y]]) => {
        const tab = trace && id === id[0] + l.goal[id[0]];
        const pin = tab && arms[inspection?.tab ?? -1] === id[0];
        const ring = id === 'J' && (l.stage === 2 || supported);
        const label = hydrogens
          ? 'CH' + ['', '', '₂', '₃'][graph.hydrogens[id]]
          : trace
            ? id === 'J'
              ? 'J'
              : tab
                ? id[0]
                : 'C'
            : id;
        return (
          <g
            key={id}
            className={interactive ? 'ls-game-touch' : undefined}
            onClick={() => select(id)}
            style={{ transform: 'translate(' + x + 'px,' + y + 'px)' }}
            transform={'translate(' + x + ' ' + y + ')'}
          >
            <rect x="-24" y="-24" width="48" height="48" fill="transparent" />
            {(ring || pin) && (
              <circle r="26" fill="none" stroke="#c55d1d" strokeWidth="4" />
            )}
            <rect
              x="-19"
              y="-16"
              width="38"
              height="38"
              rx="6"
              fill="#785139"
              opacity=".32"
            />
            <rect
              x="-19"
              y="-19"
              width="38"
              height="38"
              rx="5"
              fill={highlight(id) ? indigo : rust}
            />
            <rect
              x="-19"
              y="-19"
              width="38"
              height="38"
              fill={'url(#' + pattern + ')'}
            />
            <path
              d="M-19-19H19L-19 19Z"
              fill="#ffffff"
              opacity=".13"
              pointerEvents="none"
              aria-hidden="true"
            />
            <path
              d="M-19 14H19V19H-19Z"
              fill="#120e2e"
              opacity=".22"
              pointerEvents="none"
              aria-hidden="true"
            />
            <rect
              x="-15"
              y="-15"
              width="30"
              height="30"
              rx="3"
              stroke={chalk}
              strokeDasharray="3 3"
              fill="none"
            />
            {[-15, 15].map((cx) =>
              [-15, 15].map((cy) => (
                <circle
                  key={cx + ',' + cy}
                  cx={cx}
                  cy={cy}
                  r="1.6"
                  fill={thread}
                  pointerEvents="none"
                  aria-hidden="true"
                />
              )),
            )}
            <Label x={0} y={5} size={hydrogens ? 13 : 16} fill={chalk}>
              {label}
            </Label>
            {tab && (
              <circle cx={-12} cy={-12} r="3.4" fill={thread} stroke={indigo} />
            )}
          </g>
        );
      })}
      {trace && (
        <Tab
          x={upwardTab(l, tested)}
          y={40}
          text={
            tested
              ? 'Pulled ' +
                picked +
                ' · ' +
                seams(l)[pairs.indexOf(picked)] +
                ' carbons'
              : 'Pull tabs · ' + picked
          }
          size={15}
          fill={indigo}
        />
      )}
      <Label x={240} y={trace ? 247 : 240} size={16} fill={indigo}>
        {trace
          ? supported
            ? pairs.map((pair, i) => pair + ' ' + seams(l)[i]).join('   ·   ')
            : 'Predicted parent · ' + s.count + ' carbons'
          : f && tested && !f.internal
            ? f.name + ' · ' + graph.formula
            : (full ? 'Banner ' + (suffix ? '2' : '1') + ' · ' : '') +
              (solved
                ? f?.name
                : 'My tag · ' +
                  String(f?.locant) +
                  '-methyl' +
                  (s.stem ?? names[f!.parent])) +
              // A wrong parent name does not have the drawing's formula.
              (s.stem && s.stem !== names[f!.parent]
                ? ''
                : ' · ' + graph.formula)}
      </Label>
    </>
  );
}
export function Scene(p: SceneProps) {
  const pattern = useSvgId('weave');
  const wall = useSvgId('atelier-wall');
  const glow = useSvgId('atelier-glow');
  const floor = useSvgId('atelier-floor');
  const split = p.level.mode === 'design';
  return (
    <>
      <defs>
        <pattern
          id={pattern}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M1 0V5M0 1H5"
            stroke="#fffbe4"
            strokeWidth=".5"
            opacity=".36"
          />
        </pattern>
        <linearGradient id={wall} x2="0" y2="1">
          <stop stopColor="#fff6dc" />
          <stop offset=".55" stopColor="#ffe3b8" />
          <stop offset="1" stopColor="#f2c48d" />
        </linearGradient>
        <radialGradient id={glow} cx=".18" cy=".08" r=".95">
          <stop stopColor="#fffbe8" stopOpacity=".95" />
          <stop offset=".45" stopColor="#ffe9b0" stopOpacity=".38" />
          <stop offset="1" stopColor="#d98a4a" stopOpacity=".28" />
        </radialGradient>
        <linearGradient id={floor} x2="0" y2="1">
          <stop stopColor="#e9bd8a" />
          <stop offset="1" stopColor="#b97e4e" />
        </linearGradient>
      </defs>
      <style>{`@media (prefers-reduced-motion: reduce) {.tailor-spark {display: none}}
      
      @supports selector(svg:has(.tailor-first)){
       @media(max-width:500px) {
        .ls-game-scene:has(.tailor-first) {aspect-ratio:480/520;max-block-size:none;background:#fff0d4}
        .ls-game-scene:has(.tailor-first) .tailor-heading{display:none}
        .ls-game-scene:has(.tailor-first) .tailor-paper{transform:translateY(130px)}
        .ls-game-scene .tailor-first {transform:translateY(-130px)}
        .ls-game-scene .tailor-second{transform:translateY(130px);--align-banner:0 -260px}
       }
      }
      @media(prefers-reduced-motion:no-preference){.tailor-ray{animation:tailor-ray 5.5s ease-in-out infinite alternate}.tailor-mote{animation:tailor-mote 7s ease-in-out infinite alternate}.tailor-spark{animation:tailor-spark 1.9s ease-out both}.tailor-sway{animation:tailor-sway 2.6s ease-in-out infinite alternate;transform-origin:top center;transform-box:fill-box}@keyframes tailor-ray{from{opacity:.35}to{opacity:.8}}@keyframes tailor-mote{from{transform:translate(0,0)}to{transform:translate(7px,-11px)}}@keyframes tailor-spark{0%{opacity:0;transform:translateY(16px) scale(.5)}35%{opacity:1}100%{opacity:0;transform:translateY(-34px) scale(1.15)}}@keyframes tailor-sway{from{transform:rotate(-2.4deg)}to{transform:rotate(2.4deg)}}.tailor-overlay{animation:tailor-overlay 1.45s ease-in-out .15s both}@keyframes tailor-overlay{0%{translate:0 0}50%,70%{translate:var(--align-banner,-233px 0);opacity:.55}100%{translate:0 0}}.tailor-unfurl{animation:tailor-unfurl .85s both;transform-origin:top;transform-box:fill-box}@keyframes tailor-unfurl{0%{scale:1 .02}65%{scale:1 1.15}100%{scale:1 1}}.tailor-frame g.ls-game-touch,.tailor-frame g[style]{transition:transform .48s cubic-bezier(.22,.9,.42,1)}}`}</style>
      <g className="tailor-paper">
        <rect width="480" height="260" fill={'url(#' + wall + ')'} />
        <rect width="480" height="260" fill={'url(#' + pattern + ')'} />
        <g pointerEvents="none" aria-hidden="true">
          {/* Window light raking in from the upper left, over panelled walls. */}
          {list(9).map((i) => (
            <path
              key={i}
              d={'M' + (28 + i * 56) + ' 22V228'}
              stroke="#c98d54"
              strokeWidth="1.4"
              opacity=".3"
            />
          ))}
          <path d="M0 228H480" stroke="#a96f3c" strokeWidth="3" opacity=".55" />
          <g className="tailor-ray">
            <path d="M0 22L210 22L70 228L0 228Z" fill="#fff3c4" opacity=".34" />
            <path
              d="M70 22L150 22L24 228L0 228L0 150Z"
              fill="#ffffff"
              opacity=".22"
            />
            <path
              d="M480 22L400 22L470 200L480 200Z"
              fill="#ffd9a0"
              opacity=".2"
            />
          </g>
          <rect width="480" height="260" fill={'url(#' + glow + ')'} />
          {/* Arched atelier windows cropped by the frame edges. */}
          {[-26, 452].map((x) => (
            <g key={x} transform={'translate(' + x + ' 34)'}>
              <path
                d="M0 118V34Q27-8 54 34V118Z"
                fill="#cfe4ee"
                stroke="#8a5a33"
                strokeWidth="4"
              />
              <path
                d="M27 2V118M2 58H52M2 90H52"
                stroke="#8a5a33"
                strokeWidth="3"
              />
              <path
                d="M4 112L34 14L46 14L18 112Z"
                fill="#ffffff"
                opacity=".35"
              />
            </g>
          ))}
          {/* Wooden floor with perspective boards. */}
          <rect y="228" width="480" height="32" fill={'url(#' + floor + ')'} />
          {list(13).map((i) => (
            <path
              key={i}
              d={'M' + (i * 40 - 30) + ' 260L' + i * 40 + ' 228'}
              stroke="#8a5a33"
              strokeWidth="1.6"
              opacity=".5"
            />
          ))}
          <path
            d="M0 243H480"
            stroke="#8a5a33"
            strokeWidth="1.4"
            opacity=".45"
          />
          {/* Fabric bolts leaning in both corners. */}
          {[
            [14, indigo, -9],
            [34, rust, -4],
            [446, '#177265', 4],
            [466, '#b8862f', 9],
          ].map(([x, colour, lean]) => (
            <g
              key={String(x)}
              transform={'translate(' + x + ' 228) rotate(' + lean + ')'}
            >
              <rect
                x="-8"
                y="-96"
                width="16"
                height="96"
                rx="7"
                fill={String(colour)}
              />
              <path
                d="M-8-80H8M-8-58H8M-8-36H8"
                stroke={chalk}
                strokeWidth="2"
                strokeDasharray="3 3"
                opacity=".75"
              />
              <ellipse
                cx="0"
                cy="-96"
                rx="8"
                ry="3.6"
                fill={chalk}
                stroke="#8a5a33"
              />
              <ellipse cx="0" cy="-96" rx="3.4" ry="1.6" fill="#8a5a33" />
            </g>
          ))}
          {/* Thread spools and a pincushion on the floorboards. */}
          {[
            [58, coral],
            [76, thread],
            [404, thread],
            [422, coral],
          ].map(([x, colour]) => (
            <g key={String(x)} transform={'translate(' + x + ' 240)'}>
              <rect
                x="-7"
                y="-13"
                width="14"
                height="4"
                rx="2"
                fill="#8a5a33"
              />
              <rect
                x="-5.5"
                y="-9"
                width="11"
                height="10"
                fill={String(colour)}
              />
              <path
                d="M-5.5-6H5.5M-5.5-3H5.5M-5.5 0H5.5"
                stroke="#7a4a24"
                strokeWidth="1"
                opacity=".6"
              />
              <rect x="-7" y="1" width="14" height="4" rx="2" fill="#8a5a33" />
            </g>
          ))}
          <g transform="translate(380 254) scale(.8)">
            <ellipse rx="17" ry="7" fill={rust} />
            <path
              d="M-17 0Q0-9 17 0"
              fill="none"
              stroke={chalk}
              strokeDasharray="3 3"
            />
            {[-9, 0, 9].map((x) => (
              <g key={x}>
                <path
                  d={'M' + x + ' -4L' + x * 1.5 + ' -15'}
                  stroke="#5b6b7a"
                  strokeWidth="1.6"
                />
                <circle
                  cx={x * 1.5}
                  cy="-16"
                  r="2.6"
                  fill={thread}
                  stroke="#8a5a33"
                />
              </g>
            ))}
          </g>
          {/* Dust motes drifting in the window light. */}
          {list(14).map((i) => (
            <circle
              key={i}
              className="tailor-mote"
              style={{ animationDelay: i * 0.55 + 's' }}
              cx={26 + ((i * 67) % 428)}
              cy={44 + ((i * 41) % 168)}
              r={i % 3 === 0 ? 2.2 : 1.4}
              fill="#fff8dc"
              opacity=".65"
            />
          ))}
          {/* Hanging tailor lamps in the top corners. */}
          {[38, 442].map((x) => (
            <g key={x} transform={'translate(' + x + ' 22)'}>
              <path d="M0 0V16" stroke="#5b4632" strokeWidth="2.4" />
              <path
                d="M-13 30L0 15L13 30Z"
                fill="#177265"
                stroke="#0d4a42"
                strokeWidth="1.6"
              />
              <circle cy="33" r="5" fill="#ffe9a8" />
              <circle cy="33" r="11" fill="#ffe9a8" opacity=".3" />
            </g>
          ))}
        </g>
        <rect y="0" width="480" height="22" fill={indigo} />
        {list(23).map((i) => (
          <path
            key={i}
            transform={'translate(' + (10 + i * 21) + ' 0)'}
            d="M-10 4L0 17 10 4M-6 4L0 11 6 4"
            stroke={i % 2 ? thread : coral}
            strokeWidth="2"
            fill="none"
          />
        ))}
        <path
          d="M8 31V250H472V31"
          stroke={rust}
          strokeDasharray="5 4"
          strokeWidth="1.5"
          fill="none"
        />
      </g>
      {(split ? ['', '2'] : ['']).map((suffix, i) => (
        <g
          key={suffix}
          className={
            'tailor-frame' +
            (split ? (suffix ? ' tailor-second' : ' tailor-first') : '') +
            (suffix && p.outcome === 'solved' ? ' tailor-overlay' : '')
          }
          transform={
            split ? 'translate(' + (i * 233 + 6) + ' 66) scale(.49)' : undefined
          }
        >
          <Cloth p={p} suffix={suffix} pattern={pattern} />
        </g>
      ))}
      {p.outcome === 'solved' && (
        <g key={p.runs} pointerEvents="none" aria-hidden="true">
          {/* Bunting swags in the top corners and gold sparks rising at the edges. */}
          {[0, 1].map((side) => (
            <g
              key={side}
              className="tailor-sway"
              transform={
                'translate(' +
                (side ? 480 : 0) +
                ' 24) scale(' +
                (side ? -0.48 : 0.48) +
                ' .8)'
              }
            >
              <path
                d="M0 0Q52 26 108 8"
                fill="none"
                stroke="#8a5a33"
                strokeWidth="2"
              />
              {list(5).map((i) => (
                <path
                  key={i}
                  d={
                    'M' +
                    (6 + i * 15) +
                    ' ' +
                    (5 + Math.sin(i * 0.9) * 6) +
                    'l13 2l-7 15Z'
                  }
                  fill={[indigo, coral, thread, '#177265'][i % 4]}
                  stroke={chalk}
                  strokeWidth="1"
                />
              ))}
            </g>
          ))}
          {list(16).map((i) => {
            const left = i % 2 === 0;
            const x = left ? 10 + (i % 2) * 8 : 470 - (i % 2) * 8;
            const y = 208 - Math.floor(i / 4) * 34;
            return (
              <path
                key={i}
                className="tailor-spark"
                style={{ animationDelay: i * 0.09 + 's' }}
                transform={'translate(' + x + ' ' + y + ')'}
                d="M0-8L2-2L8 0L2 2L0 8L-2 2L-8 0L-2-2Z"
                fill={i % 3 === 0 ? coral : thread}
                stroke="#a96f3c"
                strokeWidth=".8"
              />
            );
          })}
        </g>
      )}
      {split && (
        <g className="tailor-heading">
          <Label x={240} y={57} size={16} fill={indigo}>
            {p.outcome === 'solved'
              ? 'Both nearer ends aligned'
              : wasTested(p.outcome)
                ? 'Check both drawings'
                : 'Hang the two drawings'}
          </Label>
          <Label x={240} y={225} size={15}>
            {p.outcome === 'solved'
              ? 'One skeleton · two drawings'
              : 'Compare the attachment points'}
          </Label>
        </g>
      )}
    </>
  );
}

// Pull the same junction into three rows so the unused arm is explicit.
function Paths({ level: l, setup: s }: { level: Level; setup: Setup }) {
  const lengths = seams(l);
  return (
    <svg
      viewBox="0 0 300 104"
      role="img"
      aria-label={pairs
        .map((pair, i) => pair + ' through J, ' + lengths[i] + ' carbons')
        .join('. ')}
      style={{ width: '100%', maxWidth: 420 }}
    >
      <rect width="300" height="104" rx="8" fill={chalk} />
      <rect
        x="4"
        y="4"
        width="292"
        height="96"
        rx="6"
        fill="none"
        stroke={rust}
        strokeDasharray="5 4"
        strokeWidth="1.6"
        pointerEvents="none"
        aria-hidden="true"
      />
      {pairs.map((pair, i) => {
        const junction = Number(l.goal[pair[0]]);
        return (
          <g key={pair} transform={'translate(20 ' + (19 + 33 * i) + ')'}>
            <Label x={0} y={5} size={14} fill={indigo}>
              {pair}
            </Label>
            <line
              x1={32}
              y1={0}
              x2={32 + 31 * (lengths[i] - 1)}
              y2={0}
              stroke={indigo}
              strokeWidth="4"
            />
            {list(lengths[i]).map((k) => (
              <g key={k} transform={'translate(' + (32 + 31 * k) + ' 0)'}>
                <rect
                  x="-11"
                  y="-11"
                  width="22"
                  height="22"
                  rx="3"
                  fill={k === junction ? rust : indigo}
                />
                <Label x={0} y={5} size={13} fill={chalk}>
                  {k === junction
                    ? 'J'
                    : k === 0
                      ? pair[0]
                      : k === lengths[i] - 1
                        ? pair[1]
                        : 'C'}
                </Label>
              </g>
            ))}
            <Label x={248} y={5} size={15} fill={rust}>
              {(s.tabs === pair ? '› ' : '') + lengths[i]}
            </Label>
          </g>
        );
      })}
    </svg>
  );
}

export function Tools({
  level,
  setup,
  outcome,
  inspection,
  onInspect,
  comparison,
  supported,
  readOnly,
}: SceneProps) {
  if (readOnly) return null;
  const trace = level.mode === 'trace';
  const graph = skeleton(level, setup);
  const label = level.mode === 'number';
  const full = level.mode === 'design';
  const tested = wasTested(outcome);
  const flip = !!inspection?.flip,
    h = !!inspection?.hydrogens;
  return (
    <>
      <div>
        <button
          type="button"
          aria-pressed={flip}
          onClick={() => onInspect?.('flip', flip ? 0 : 1)}
        >
          Flip fabric
        </button>
        <button
          type="button"
          aria-pressed={h}
          onClick={() => onInspect?.('hydrogens', h ? 0 : 1)}
        >
          Show hydrogens
        </button>
      </div>
      <p>
        {outcome === 'solved'
          ? 'Flip the fabric to check the same connections from the back.'
          : trace
            ? 'Tap two arms or select an endpoint pair. Count J once.'
            : label
              ? 'Tap either end to roll the tape.'
              : 'Tap a numbered square to attach the loose tab. Tap either end of the tape to turn it.'}{' '}
        {flip
          ? 'Viewing the back. Left and Right still name the original ends.'
          : ''}
      </p>
      <p>
        <strong>Parent strip</strong> · 4 butane · 5 pentane · 6 hexane · 7
        heptane · 8 octane. One hanging carbon is methyl.
      </p>
      {trace && supported && <Paths level={level} setup={setup} />}
      {trace && inspection?.tab !== undefined && inspection.tab >= 0 && (
        <p aria-live="polite">
          First tab {arms[inspection.tab]}. Choose its partner.
        </p>
      )}
      {tested &&
        (full ? ['', '2'] : ['']).map((suffix, i) => {
          const f = trace ? null : banner(level, setup, suffix);
          return (
            <p key={suffix}>
              {full ? 'Banner ' + (i + 1) + '. ' : ''}
              {f
                ? f.internal
                  ? 'Attachment reads ' +
                    f.socket +
                    ' from the left, ' +
                    f.reverse +
                    ' from the right. ' +
                    (outcome === 'solved' ? f.name + '.' : '')
                  : 'End joined to end. The continuous chain is ' + f.name + '.'
                : 'Pulled ' +
                  setup.tabs +
                  ' through J. This path contains ' +
                  seams(level)[pairs.indexOf(String(setup.tabs))] +
                  ' carbons.'}
            </p>
          );
        })}
      {comparison && outcome === 'solved' && (
        <p>
          First {banner(level, comparison).name}, now{' '}
          {banner(level, setup).name}. Both have {graph.formula}. The outlined
          square marks the old attachment from the nearer end.
        </p>
      )}
      {full &&
        tested &&
        banner(level, setup).minimum !== banner(level, setup, '2').minimum && (
          <p>
            First mismatch from the nearer end · socket{' '}
            {Math.min(
              banner(level, setup).minimum,
              banner(level, setup, '2').minimum,
            )}{' '}
            carries a branch on just one banner.
          </p>
        )}
      <details>
        <summary style={{ cursor: 'pointer', paddingBlock: 10 }}>
          Carbon neighbours · {graph.formula}
        </summary>
        <p>
          One square is one carbon. A stitch is one bond. Each carbon carries
          four hydrogens minus one for every carbon neighbour.
        </p>
        {(full ? ['', '2'] : ['']).map((suffix, i) => {
          const g = skeleton(level, setup, suffix);
          return (
            <p key={suffix}>
              {full ? 'Banner ' + (i + 1) + '. ' : ''}
              {Object.entries(g.atoms)
                .map(
                  ([atom, neighbours]) =>
                    atom +
                    ' joins ' +
                    neighbours.join(', ') +
                    (h ? ' (' + g.hydrogens[atom] + ' H)' : '') +
                    '.',
                )
                .join(' ')}
            </p>
          );
        })}
      </details>
    </>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solids: Solid[] = [];
  const full = level.mode === 'design';
  const trace = level.mode === 'trace';
  const tested = wasTested(outcome);
  for (const suffix of full ? ['', '2'] : ['']) {
    const points = arrangement(
      level,
      setup,
      tested,
      false,
      suffix,
      full && tested,
    );
    const graph = skeleton(level, setup, suffix);
    const z = full ? (suffix ? 0.8 : -0.8) : 0;
    const fixture: Record<string, V3> = {};
    for (const [id, [x, y]] of Object.entries(points)) {
      const branch = trace
        ? id !== 'J' && !String(setup.tabs).includes(id[0])
        : Number(id) > Number(level.goal.parent);
      const xx = (x - 240) / 90,
        yy = 1.57 - (y - 110) / 90;
      fixture[id] = [xx, yy, z];
      const fabric = branch ? rust : indigo;
      solids.push(
        box3([xx, yy, z], [0.411, 0.414, 0.051], fabric, { rough: 0.96 }),
        box3(
          [xx, yy, z + 0.028],
          [0.346, 0.356, 0.01],
          branch ? '#b84c36' : '#384584',
          { rough: 0.98 },
        ),
        ball3([xx - 0.141, yy + 0.142, z + 0.037], 0.044, thread, {
          metal: true,
        }),
      );
      for (const side of [-1, 1])
        for (let i = -1; i <= 1; i++) {
          solids.push(
            box3(
              [xx + 0.11 * i, yy + 0.156 * side, z + 0.039],
              [0.071, 0.014, 0.01],
              thread,
            ),
          );
        }
      if (!trace) {
        // A pip for each socket, always numbered from the original left.
        for (let i = 0; i < Number(id); i++)
          solids.push(
            ball3(
              [
                xx - 0.083 + (i % 3) * 0.085,
                yy + 0.08 - Math.floor(i / 3) * 0.08,
                z + 0.053,
              ],
              0.048,
              chalk,
            ),
          );
      } else if (id === 'J') {
        solids.push({
          shape: 'torus',
          at: [xx, yy, z + 0.04],
          size: [0.22, 0.035, 0.22],
          color: thread,
          turn: [0, 90],
          metal: true,
        });
      } else if (id === id[0] + level.goal[id[0]]) {
        for (let t = 0; t <= arms.findIndex((a) => a === id[0]); t++)
          solids.push(
            box3(
              [xx - 0.075 + 0.076 * t, yy, z + 0.04],
              [0.03, 0.22, 0.023],
              thread,
            ),
          );
      }
    }
    for (const [a, b] of graph.edges)
      solids.push(
        stick(fixture[a], fixture[b], 0.072, thread, { metal: true }),
      );
    const top = Math.max(...Object.values(fixture).map(([, y]) => y)) + 0.49;
    for (const x of [-2.45, 2.45]) {
      solids.push(
        disc3([x, top / 2, z], 0.079, top, '#795334'),
        disc3([x, 0.088, z], 0.62, 0.13, indigo),
        ball3([x, top, z], 0.158, thread, { metal: true }),
      );
    }
    solids.push(stick([-2.45, top, z], [2.45, top, z], 0.086, '#805340'));
    const holds = Object.values(fixture).filter(([, y]) => y > top - 0.57);
    for (const [x, y] of [holds[0], holds.at(-1)!]) {
      solids.push(
        stick([x, top, z], [x, y + 0.206, z], 0.019, chalk),
        box3([x, y + 0.187, z + 0.024], [0.14, 0.13, 0.065], thread, {
          metal: true,
        }),
      );
    }
  }
  solids.push(box3([0, -0.03, 0], [5.65, 0.077, full ? 3 : 1.7], '#be875e'));
  // Atelier set dressing behind and beside the hanging cloth.
  const back = full ? -1.55 : -0.95;
  solids.push(
    box3([0, 1.45, back], [6.1, 3.1, 0.12], '#f3d3a4', { rough: 0.95 }),
    box3([0, 0.42, back + 0.08], [6.1, 0.1, 0.06], '#a96f3c'),
    box3([0, 0.015, full ? 0.2 : 0.35], [4.4, 0.03, full ? 2.2 : 1.15], rust, {
      rough: 1,
    }),
  );
  for (const side of [-1, 1]) {
    const wx = side * 2.55;
    solids.push(
      box3([wx, 1.95, back + 0.09], [0.92, 1.7, 0.05], '#cfe4ee', {
        glow: 0.35,
        rough: 0.2,
      }),
      box3([wx, 1.95, back + 0.13], [0.07, 1.7, 0.04], '#8a5a33'),
      box3([wx, 1.95, back + 0.13], [0.92, 0.07, 0.04], '#8a5a33'),
      disc3(
        [side * 2.72, 0.62, 0.42],
        0.34,
        1.24,
        side < 0 ? indigo : '#177265',
        {
          turn: [0, 0, side * -10],
          rough: 0.95,
        },
      ),
      disc3(
        [side * 2.42, 0.52, 0.55],
        0.3,
        1.04,
        side < 0 ? coral : '#b8862f',
        {
          turn: [0, 0, side * -6],
          rough: 0.95,
        },
      ),
      stick([side * 1.9, 3, 0.5], [side * 1.9, 2.62, 0.5], 0.03, '#5b4632'),
      disc3([side * 1.9, 2.56, 0.5], 0.52, 0.26, '#177265', {
        taper: 0.35,
        rough: 0.5,
      }),
      ball3([side * 1.9, 2.42, 0.5], 0.17, '#ffe9a8', { glow: 0.9 }),
    );
  }
  for (const [sx, colour] of [
    [-2.15, coral],
    [2.15, thread],
  ] as const)
    solids.push(
      disc3([sx, 0.16, 0.72], 0.3, 0.24, colour, { rough: 0.9 }),
      disc3([sx, 0.3, 0.72], 0.38, 0.05, '#8a5a33'),
      disc3([sx, 0.025, 0.72], 0.38, 0.05, '#8a5a33'),
    );
  for (let i = 0; i < 4; i++)
    solids.push(
      box3(
        [0, 0.008, (full ? -1.15 : -0.55) + i * 0.42],
        [5.65, 0.016, 0.035],
        '#8a5a33',
        { rough: 1 },
      ),
    );
  if (outcome === 'solved')
    for (let i = 0; i < 8; i++)
      solids.push(
        ball3(
          [-2.45 + i * 0.7, 2.78 + Math.sin(i * 1.4) * 0.16, 0.65],
          0.11,
          i % 2 ? coral : thread,
          { glow: 0.8, metal: true },
        ),
      );
  return {
    solids,
    lighting: 'studio',
    focus: [0, 1.07, 0],
    distance: full ? 6.35 : 6.2,
    sky: '#c5d9e6',
    horizon: '#ffedc9',
    sun: [-3.5, 4.5, 3],
    shadowSpan: 3.4,
    lamps: [
      { at: [-1, 3.5, 1.8], power: 2.5, color: '#fff3df' },
      { at: [-1.9, 2.42, 0.7], power: 1.1, color: '#ffe9a8', reach: 3 },
      { at: [1.9, 2.42, 0.7], power: 1.1, color: '#ffe9a8', reach: 3 },
    ],
  };
}

export function Opening() {
  const beam = useSvgId('devi-steel');
  const weave = useSvgId('devi-weave');
  return (
    <>
      <defs>
        <linearGradient id={beam} x2="0" y2="1">
          <stop stopColor="#577287" />
          <stop offset=".35" stopColor="#fff7df" />
          <stop offset=".56" stopColor="#99b4c5" />
          <stop offset="1" stopColor="#43566b" />
        </linearGradient>
        <pattern id={weave} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 1H5M1 0V5" stroke={chalk} opacity=".22" />
        </pattern>
      </defs>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .devi-fold{animation:devi-fold 1.68s cubic-bezier(.35,0,.3,1) both}
 .devi-flip{animation:devi-flip 1.76s ease-in-out both}
 .devi-seam{animation:devi-seam 1.98s ease-out both}
 @keyframes devi-fold{0%,13%{transform:rotate(-24deg) translate(4px,-4px) skewX(-14deg)}75%{transform:rotate(4deg)}}
 @keyframes devi-flip{0%,14%{transform:scaleX(-1) rotate(13deg)}55%{transform:scaleX(.04) skewY(-20deg)}80%{transform:scaleX(1.06) rotate(-3deg)}}
 @keyframes devi-seam{0%,65%{stroke-dashoffset:70;opacity:0}100%{stroke-dashoffset:0}}
 }`}</style>
      <rect width="480" height="180" fill={chalk} />
      <rect width="480" height="180" fill={'url(#' + weave + ')'} />
      <g pointerEvents="none" aria-hidden="true">
        <path d="M0 0L190 0L40 166L0 166Z" fill="#fff3c4" opacity=".4" />
        <path d="M480 0L410 0L462 166L480 166Z" fill="#ffd9a0" opacity=".3" />
        {[
          [16, indigo, -8],
          [464, rust, 8],
        ].map(([x, colour, lean]) => (
          <g
            key={String(x)}
            transform={'translate(' + x + ' 166) rotate(' + lean + ')'}
          >
            <rect
              x="-8"
              y="-104"
              width="16"
              height="104"
              rx="7"
              fill={String(colour)}
            />
            <path
              d="M-8-86H8M-8-62H8M-8-38H8"
              stroke={chalk}
              strokeWidth="2"
              strokeDasharray="3 3"
              opacity=".75"
            />
            <ellipse
              cx="0"
              cy="-104"
              rx="8"
              ry="3.6"
              fill={chalk}
              stroke="#8a5a33"
            />
          </g>
        ))}
        {[36, 444].map((x) => (
          <g key={x} transform={'translate(' + x + ' 158)'}>
            <rect x="-7" y="-13" width="14" height="4" rx="2" fill="#8a5a33" />
            <rect x="-5.5" y="-9" width="11" height="10" fill={coral} />
            <rect x="-7" y="1" width="14" height="4" rx="2" fill="#8a5a33" />
          </g>
        ))}
        {list(10).map((i) => (
          <circle
            key={i}
            cx={30 + ((i * 83) % 420)}
            cy={26 + ((i * 37) % 122)}
            r="1.7"
            fill="#fff8dc"
            opacity=".7"
          />
        ))}
      </g>
      {list(16).map((i) => (
        <path
          key={i}
          transform={'translate(' + i * 32 + ' 0)'}
          d="M0 0L9 180H15L27 0"
          fill="#f0c48a"
          opacity=".35"
        />
      ))}
      <rect
        x="10"
        y="14"
        width="460"
        height="15"
        rx="7"
        fill={'url(#' + beam + ')'}
        stroke={indigo}
      />
      <path d="M0 166H480V180H0Z" fill={indigo} />
      <path
        d="M0 171H480"
        stroke={thread}
        strokeWidth="4"
        strokeDasharray="1 8"
      />
      {[0, 1].map((i) => (
        <g key={i} transform={'translate(' + (132 + 216 * i) + ' 26)'}>
          {[-64, 64].map((x) => (
            <g key={x} transform={'translate(' + x + ' 0)'}>
              <rect
                y="-15"
                x="-6"
                width="12"
                height="48"
                rx="4"
                fill="#a86a36"
                stroke="#583524"
              />
              <path d="M-2-13V31" stroke={thread} strokeWidth="3" />
              <circle cy="8" r="3" fill={indigo} />
            </g>
          ))}
          <g className={i ? 'devi-flip' : 'devi-fold'}>
            <path
              d="M-82 28Q-74 20-65 23H70L83 28V89L48 81H14L-16 87V130L-39 116L-57 130V81L-82 89Z"
              fill={i ? rust : indigo}
            />
            <path
              d="M-82 28Q-74 20-65 23H70L83 28V89L48 81H14L-16 87V130L-39 116L-57 130V81L-82 89Z"
              fill={'url(#' + weave + ')'}
            />
            <path
              d="M-78 36Q-43 16-17 33T36 33Q63 18 79 35L78 54Q47 32 18 51T-38 47Q-65 35-78 49Z"
              fill="#fff6de"
              opacity=".17"
            />
            <path
              d="M-76 33H76M-76 77H76M-52 77V120L-39 109-21 120V77"
              fill="none"
              stroke={thread}
              strokeDasharray="4 3"
              strokeWidth="2"
            />
            <path
              d="M-63 55H63M-32 55V97"
              fill="none"
              stroke={chalk}
              strokeWidth="4"
            />
            {[-64, -32, 0, 32, 64, -32].map((x, j) => (
              <g
                key={j}
                transform={'translate(' + x + ' ' + (j === 5 ? 97 : 55) + ')'}
              >
                <rect
                  x="-12"
                  y="-12"
                  width="24"
                  height="24"
                  rx="3"
                  fill={j === 5 ? thread : chalk}
                  stroke={indigo}
                />
                <rect
                  x="-9"
                  y="-9"
                  width="18"
                  height="18"
                  rx="2"
                  stroke={i ? rust : indigo}
                  strokeDasharray="2 2"
                  fill="none"
                />
                <path d="M-4 0L0-5 4 0 0 5Z" fill={j === 5 ? rust : indigo} />
              </g>
            ))}
          </g>
        </g>
      ))}
      <path
        className="devi-seam"
        d="M217 81H263M217 75L223 81 217 87M263 75L257 81 263 87"
        fill="none"
        stroke={rust}
        strokeWidth="3"
        strokeDasharray="4 3"
      />
    </>
  );
}
