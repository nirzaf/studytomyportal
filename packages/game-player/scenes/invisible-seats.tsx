import { stackPanels } from './chemistry-panels';
import type { Model3D, Solid } from '../three-d/model';
import {
  Label,
  list,
  wasTested,
  type SceneProps,
  type ModelProps,
} from '../scene-kit';
import { ball3, disc3, useSvgId, Tab } from './grade7-kit';
import { stick, type V3 } from './grade7-props';
import {
  brooch,
  drawings,
  fragments,
  frames,
} from '@studytomy/game-engine/invisible-seats';

const gold = '#f9c878',
  ivory = '#fff7df',
  velvet = '#162b38',
  jade = '#7ff6d9',
  rose = '#ffafa2';
type Frame = ReturnType<typeof brooch>;
// The tetrahedron's base lies a third of a radius beneath the centre.
// A and C, B and F, U and D remain true antipodes in the octahedron.
function directions(n: number): V3[] {
  const belt = (count: number, dy = 0) =>
    list(count).map((i): V3 => {
      const r = Math.sqrt(1 - dy * dy),
        a = (i / count + (count === 3 ? 0 : 0.075)) * Math.PI * 2;
      return [r * Math.cos(a), dy, r * Math.sin(a)];
    });
  const poles: V3[] = [
    [0, 1, 0],
    [0, -1, 0],
  ];
  if (n === 2) return poles;
  if (n === 3) return belt(3);
  if (n === 4) return [...belt(3, -1 / 3), [0, 1, 0]];
  return [...poles, ...belt(n - 2)];
}
function project([x, y, z]: V3, angle: number) {
  const a = (angle * Math.PI) / 180;
  return [
    x,
    -y * Math.cos(a) + z * Math.sin(a),
    z * Math.cos(a) + y * Math.sin(a),
  ];
}
function Outline({
  n,
  pads,
  angle,
  color,
  scale,
}: {
  n: number;
  pads: string[];
  angle: number;
  color: string;
  scale: number;
}) {
  return (
    <g>
      {directions(n).map((point, i) => {
        if (pads.includes('UDABCF'[i])) return null;
        const [x, y] = project(point, angle);
        return (
          <g key={i}>
            <path
              d={'M0 0L' + x * scale + ' ' + y * scale}
              stroke={color}
              strokeWidth={2.6}
            />
            <circle cx={x * scale} cy={y * scale} r={4} fill={color} />
          </g>
        );
      })}
      <circle r="4" fill={color} />
    </g>
  );
}
function Gem({
  pad,
  letter,
  conflict,
}: {
  pad: boolean;
  letter: string;
  conflict: boolean;
}) {
  return (
    <g>
      {conflict && (
        <circle
          r={22}
          fill="none"
          stroke="#ff8967"
          strokeWidth="3"
          strokeDasharray="4 3"
        />
      )}
      <ellipse
        cx="2"
        cy="18"
        rx="15"
        ry="4"
        fill="#04121d"
        opacity=".45"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      {pad ? (
        <>
          <circle
            r="17"
            fill="#422c4b"
            stroke={rose}
            strokeDasharray="2 3"
            strokeWidth="2.5"
          />
          <circle r="13.5" fill="#563a63" />
          <ellipse cx="-4" cy="-6" rx="9" ry="6" fill="#7a5684" opacity=".65" />
          <circle
            r="11"
            fill="none"
            stroke={ivory}
            strokeDasharray="1.5 3"
            strokeWidth="1"
            opacity=".55"
          />
          <circle cx="-4" cy="-9" r="4.4" fill={rose} opacity=".35" />
          <circle cx="4" cy="-9" r="4.4" fill={rose} opacity=".35" />
          <circle cx="-4" cy="-9" r="2" fill={ivory} />
          <circle cx="4" cy="-9" r="2" fill={ivory} />
          <path
            d="M-13-8Q-8-15 1-15"
            fill="none"
            stroke="#ffd9e4"
            strokeLinecap="round"
            strokeWidth="2"
            opacity=".8"
          />
        </>
      ) : (
        <>
          <path
            d="M-17 0 -12-12 0-17 12-12 17 0 12 12 0 17 -12 12Z"
            fill="#3ad8be"
            stroke={gold}
            strokeWidth="2.2"
          />
          <path d="M-17 0L-5-6 0-17 12-12 5-4Z" fill="#edfff1" />
          <path d="M-17 0L-6 4 0 17 12 12 17 0 0 6 -12 12Z" fill="#187787" />
          <path d="M-8-6H8L12 1 5 9H-6L-12 1Z" fill="#baffec" />
          <path
            d="M-17 0L-8-6M0-17L-1-7M12-12L8-6M17 0L12 1M12 12L5 9M0 17L-1 10M-12 12L-6 9"
            stroke="#ffffff"
            strokeWidth=".8"
            opacity=".55"
            aria-hidden="true"
            style={{ pointerEvents: 'none' }}
          />
          <path
            d="M-8-6H8L12 1 5 9H-6L-12 1Z"
            fill="none"
            stroke="#0d5c66"
            strokeWidth=".9"
            opacity=".6"
          />
          {[
            [-13, -13],
            [13, -13],
            [13, 13],
            [-13, 13],
          ].map(([x, y]) => (
            <g key={x + ',' + y} aria-hidden="true">
              <circle cx={x} cy={y} r="2.6" fill="#8a5a2b" />
              <circle cx={x - 0.7} cy={y - 0.7} r="1.7" fill={gold} />
            </g>
          ))}
          <g transform="translate(-9 -11)" aria-hidden="true">
            <path
              className="brooch-twinkle"
              style={{
                animationDelay:
                  (letter ? letter.charCodeAt(0) % 7 : 0) * 620 + 'ms',
                pointerEvents: 'none',
              }}
              d="M0-5L1.2-1.2 5 0 1.2 1.2 0 5-1.2 1.2-5 0-1.2-1.2Z"
              fill="#ffffff"
            />
          </g>
        </>
      )}
      <Label x={0} y={pad ? 9 : 5} size={14} fill={pad ? ivory : velvet}>
        {letter}
      </Label>
    </g>
  );
}
function Mount({
  p,
  f,
  angle,
  show,
  suffix,
  uid,
}: {
  p: SceneProps;
  f: Frame;
  angle: number;
  show: boolean;
  suffix: string;
  uid: string;
}) {
  const { level: l, outcome, misconception, setup: s } = p;
  const interactive = !p.readOnly && outcome !== 'solved';
  const seat = l.mode === 'seat';
  const sites = directions(f.seats)
    .map((point, i) => {
      const [x, y, z] = project(point, angle),
        name = f.sockets[i];
      return { x: x * 88, y: y * 88, z, name, pad: f.pads.includes(name) };
    })
    .sort((a, b) => a.z - b.z);
  const settled = wasTested(outcome);
  const issue = settled && misconception !== null;
  const selected = sites.filter((site) => show || !site.pad);
  const act = (name: string) => {
    if (!interactive) return;
    if (seat) p.onSet(name, s[name] === 'stone' ? 'pad' : 'stone');
    else p.onSet('pads' + suffix, (Number(s['pads' + suffix]) + 1) % 4);
  };
  return (
    <g>
      <ellipse
        cy="10"
        rx="112"
        ry="104"
        fill="#030d16"
        opacity=".55"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <circle r={114} fill="#241a2e" stroke="#6d4c2f" strokeWidth="5" />
      <circle
        r={111.5}
        fill="none"
        stroke={gold}
        strokeWidth="1"
        opacity=".75"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      />
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        {list(36).map((i) => (
          <line
            key={i}
            x1="0"
            y1="-114"
            x2="0"
            y2={i % 3 ? -110.5 : -108.5}
            stroke={i % 3 ? '#8a5a2b' : gold}
            strokeWidth={i % 3 ? 1 : 1.8}
            transform={'rotate(' + i * 10 + ')'}
          />
        ))}
      </g>
      <circle r={109} fill="#0b2934" stroke="#d0b076" strokeWidth={1.5} />
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        <circle r="96" fill="#102f3d" />
        <circle cx="-14" cy="-26" r="72" fill="#17434a" opacity=".55" />
        <ellipse
          cx="-22"
          cy="-44"
          rx="58"
          ry="34"
          fill="#2b6a66"
          opacity=".28"
        />
        {list(12).map((i) => (
          <line
            key={i}
            x1="0"
            y1="-18"
            x2="0"
            y2="-100"
            stroke="#3d7d7a"
            strokeWidth="1"
            opacity=".16"
            transform={'rotate(' + i * 30 + 15 + ')'}
          />
        ))}
        {[58, 78, 96].map((r) => (
          <circle
            key={r}
            r={r}
            fill="none"
            stroke="#2c5a5e"
            strokeDasharray="2 6"
            opacity=".5"
          />
        ))}
        {list(16).map((i) => {
          const a = i * 2.39996,
            r = 34 + ((i * 37) % 62);
          return (
            <circle
              key={i}
              className="brooch-dust"
              style={{ animationDelay: i * 430 + 'ms' }}
              cx={Math.cos(a) * r}
              cy={Math.sin(a) * r - 8}
              r={i % 4 ? 1.3 : 2}
              fill={i % 3 ? ivory : jade}
            />
          );
        })}
      </g>
      <circle
        r={102}
        fill="none"
        stroke="#986f4d"
        strokeWidth="1"
        strokeDasharray="1 5"
      />
      {f.seats >= 5 && (
        <ellipse
          rx="88"
          ry={88 * Math.sin((angle * Math.PI) / 180)}
          stroke="#63828b"
          fill={p.supported && f.seats === 5 ? '#577d783c' : 'none'}
          strokeDasharray="5 5"
        />
      )}
      <g key={p.runs} className={settled ? 'brooch-release' : ''}>
        {selected.map(({ name, x, y, z, pad }) => (
          <g key={name}>
            {z > 0.28 && !pad ? (
              <path
                d={
                  'M0 0L' +
                  (x - (6 * y) / 88) +
                  ' ' +
                  (y + (6 * x) / 88) +
                  'L' +
                  (x + (6 * y) / 88) +
                  ' ' +
                  (y - (6 * x) / 88) +
                  'Z'
                }
                fill={gold}
              />
            ) : (
              <line
                x1={0}
                y1={0}
                x2={x}
                y2={y}
                stroke={pad ? rose : gold}
                strokeWidth={pad ? 2 : 4}
                strokeDasharray={pad ? '2 4' : z < -0.28 ? '5 4' : undefined}
              />
            )}
          </g>
        ))}
        {p.supported && f.seats === 6 && (
          <g stroke={rose} strokeDasharray="4 3">
            {sites.map(({ name, x, y }) => (
              <line key={name} x1={-x} y1={-y} x2={x} y2={y} />
            ))}
          </g>
        )}
        <circle r="16" fill="#5a3a1e" opacity=".55" aria-hidden="true" />
        <circle r="13" fill="#e59631" stroke={gold} strokeWidth="2" />
        <path
          d="M-13 0A13 13 0 0 1 9-9L0 0Z"
          fill="#ffd98a"
          opacity=".8"
          aria-hidden="true"
          style={{ pointerEvents: 'none' }}
        />
        <circle
          r="10.5"
          fill="none"
          stroke="#8a5a2b"
          strokeDasharray="2 3"
          aria-hidden="true"
          style={{ pointerEvents: 'none' }}
        />
        <circle r="8" fill="#fff2c0" />
        <path
          d="M0-8L3-2 8 0 3 2 0 8-3 2-8 0-3-2Z"
          fill="#f4b84e"
          aria-hidden="true"
          style={{ pointerEvents: 'none' }}
        />
        <circle cx="-4" cy="-6" r="3" fill="#fff" />
        {selected.map(({ name, x, y, pad }) => (
          <g
            key={name}
            transform={'translate(' + x + ' ' + y + ')'}
            className={interactive ? 'ls-game-touch' : undefined}
            onClick={() => act(name)}
          >
            <circle r="23" fill="transparent" />
            <Gem
              pad={pad}
              letter={name}
              conflict={
                issue &&
                pad &&
                (['opposite', 'vacancy', 'reserves'].includes(
                  String(misconception),
                ) ||
                  (['U', 'D'].includes(name) &&
                    ['pole', 'poles', 'contacts'].includes(
                      String(misconception),
                    )))
              }
            />
          </g>
        ))}
      </g>
      <g
        clipPath={'url(#' + uid + '-case)'}
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      >
        <g className="brooch-sweep">
          <rect
            x="-26"
            y="-140"
            width="34"
            height="280"
            fill="#fff6d8"
            opacity=".08"
            transform="rotate(18)"
          />
          <rect
            x="14"
            y="-140"
            width="9"
            height="280"
            fill="#ffffff"
            opacity=".07"
            transform="rotate(18)"
          />
        </g>
        <ellipse
          cx="-42"
          cy="-72"
          rx="52"
          ry="20"
          fill="#ffffff"
          opacity=".05"
        />
      </g>
      {interactive && !seat && (
        <g
          className="ls-game-touch"
          onClick={() => p.onSet('seats' + suffix, 2 + ((f.seats - 1) % 5))}
        >
          <circle r="14" fill="transparent" />
        </g>
      )}
      {f.spare > 0 && (
        <Tab
          x={0}
          y={78}
          text={f.spare + ' pad in tray'}
          fill={rose}
          color={velvet}
          size={13}
        />
      )}
      {outcome === 'solved' && (
        <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
          <circle
            className="brooch-halo"
            r="104"
            fill="none"
            stroke={gold}
            strokeWidth="2.5"
          />
          <circle
            className="brooch-halo"
            style={{ animationDelay: '260ms' }}
            r="104"
            fill="none"
            stroke={jade}
            strokeWidth="1.6"
          />
          {list(12).map((i) => (
            <line
              key={'ray' + i}
              className="brooch-ray"
              style={{ animationDelay: i * 55 + 'ms' }}
              x1="0"
              y1="-96"
              x2="0"
              y2="-108"
              stroke={gold}
              strokeWidth="2.4"
              strokeLinecap="round"
              transform={'rotate(' + i * 30 + 15 + ')'}
            />
          ))}
          {list(10).map((i) => (
            <g key={i} transform={'rotate(' + i * 36 + ') translate(0 -100)'}>
              <path
                d="M0-9L2-2 6 0 2 2 0 9-2 2-6 0-2-2Z"
                className="brooch-glint"
                style={{ animationDelay: i * 43 + 'ms' }}
                fill={gold}
              />
            </g>
          ))}
          {list(14).map((i) => {
            const a = i * 2.39996,
              r = 52 + ((i * 29) % 42);
            return (
              <g
                key={'burst' + i}
                transform={
                  'translate(' + Math.cos(a) * r + ' ' + Math.sin(a) * r + ')'
                }
              >
                <path
                  className="brooch-burst"
                  style={{ animationDelay: 120 + i * 70 + 'ms' }}
                  d="M0-6L1.6-1.6 6 0 1.6 1.6 0 6-1.6 1.6-6 0-1.6-1.6Z"
                  fill={i % 3 ? '#fff3c4' : jade}
                />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}
function Lewis({ name, help }: { name: string; help?: boolean }) {
  const f = fragments[name],
    atoms = f.attached;
  return (
    <g>
      {list(atoms).map((i) => {
        const a = (Math.PI * 2 * i) / atoms + (atoms === 4 ? Math.PI / 4 : 0);
        const x = Math.cos(a),
          y = Math.sin(a);
        return (
          <g key={i}>
            {help && (
              <line
                x1={x * 12}
                y1={y * 12}
                x2={x * 33}
                y2={y * 33}
                stroke="#f5cb78"
                strokeWidth="13"
                strokeLinecap="round"
              />
            )}
            {(f.double ? [-3, 3] : [0]).map((d) => (
              <line
                key={d}
                x1={x * 10 + y * d}
                y1={y * 10 - x * d}
                x2={x * 33 + y * d}
                y2={y * 33 - x * d}
                stroke={velvet}
                strokeWidth="2"
              />
            ))}
            <Label x={x * 43} y={y * 43 + 5} size={15}>
              {f.neighbour}
            </Label>
          </g>
        );
      })}
      <Label x={0} y={5} size={16}>
        {f.centre}
      </Label>
      {list(f.pairs).map((i) => {
        const a =
          atoms === 2
            ? (f.pairs === 3
                ? [-Math.PI / 3, Math.PI / 2, (-2 * Math.PI) / 3]
                : [-Math.PI / 2, Math.PI / 2])[i]
            : atoms === 4
              ? (-0.5 + i) * Math.PI
              : ((i * 2 + 1) * Math.PI) / atoms;
        return (
          <g
            key={i}
            transform={'rotate(' + (a * 180) / Math.PI + ') translate(19 0)'}
          >
            {help && (
              <ellipse
                rx="5"
                ry="7"
                fill="none"
                stroke="#be412e"
                strokeWidth="1.5"
              />
            )}
            <circle cy="-3" r="2" fill={velvet} />
            <circle cy="3" r="2" fill={velvet} />
          </g>
        );
      })}
      {f.charge && (
        <>
          <path
            d="M-46-46H-53V46H-46M49-46H56V46H49"
            fill="none"
            stroke={velvet}
            strokeWidth="2"
          />
          <Label x={66} y={-39} size={20}>
            +
          </Label>
        </>
      )}
    </g>
  );
}
export function Scene(p: SceneProps) {
  const { level, setup, inspection, comparison, outcome } = p;
  const id = useSvgId('velvet');
  const f = brooch(level, setup),
    drawingsHere = drawings(level);
  const design = level.mode === 'design',
    seat = level.mode === 'seat';
  const tilt = inspection?.inspect ? 18 : 48;
  const show =
    outcome !== 'solved' ||
    !!(inspection?.show ?? (comparison || level.mode === 'design'));
  return (
    <>
      <defs>
        <radialGradient id={id} cx=".34" cy=".3" r="1.05">
          <stop stopColor="#4d7a76" />
          <stop offset=".45" stopColor="#274b5c" />
          <stop offset=".78" stopColor="#16283f" />
          <stop offset="1" stopColor="#0a1626" />
        </radialGradient>
        <linearGradient id={id + '-paper'} x2=".25" y2="1">
          <stop stopColor="#fffaf0" />
          <stop offset=".55" stopColor={ivory} />
          <stop offset="1" stopColor="#f3dfae" />
        </linearGradient>
        <linearGradient id={id + '-brass'} x2="1" y2="1">
          <stop stopColor="#ffe9ad" />
          <stop offset=".5" stopColor="#d99a45" />
          <stop offset="1" stopColor="#8a5a2b" />
        </linearGradient>
        <clipPath id={id + '-case'}>
          <circle r="109" />
        </clipPath>
      </defs>
      <style>
        {stackPanels +
          `@media (prefers-reduced-motion: reduce) {.brooch-halo {display: none}}@media(prefers-reduced-motion:no-preference){.brooch-release{animation:brooch-spring .65s ease-out}.brooch-glint{animation:brooch-glint .4s ease-out both}.brooch-twinkle{transform-box:fill-box;transform-origin:center;animation:brooch-twinkle 4.4s ease-in-out infinite}.brooch-dust{animation:brooch-dust 5.6s ease-in-out infinite}.brooch-sweep{animation:brooch-sweep 8.5s ease-in-out infinite}.brooch-lamp{animation:brooch-lamp 3.8s ease-in-out infinite}.brooch-halo{transform-box:fill-box;transform-origin:center;animation:brooch-halo 1.5s ease-out both}.brooch-ray{animation:brooch-ray 1.1s ease-out both}.brooch-burst{transform-box:fill-box;transform-origin:center;animation:brooch-burst 1.25s ease-out both}@keyframes brooch-spring{0%{transform:scale(.62) rotate(-16deg)}65%{transform:scale(1.07) rotate(3deg)}}@keyframes brooch-glint{0%{transform:scale(0)}60%{transform:scale(1.6)}100%{transform:scale(.45)}}@keyframes brooch-twinkle{0%,72%,100%{transform:scale(.25);opacity:.15}82%{transform:scale(1.25);opacity:.95}}@keyframes brooch-dust{0%,100%{transform:translateY(0);opacity:.18}50%{transform:translateY(-7px);opacity:.75}}@keyframes brooch-sweep{0%,58%{transform:translateX(-215px)}88%,100%{transform:translateX(215px)}}@keyframes brooch-lamp{0%,100%{opacity:.72}42%{opacity:1}58%{opacity:.84}}@keyframes brooch-halo{0%{transform:scale(.82);opacity:.9}100%{transform:scale(1.1);opacity:0}}@keyframes brooch-ray{0%{opacity:0}35%{opacity:.95}100%{opacity:.35}}@keyframes brooch-burst{0%{transform:scale(0) rotate(-40deg);opacity:0}45%{transform:scale(1.5) rotate(12deg);opacity:1}100%{transform:scale(.7) rotate(30deg);opacity:.55}}}` +
          `@media(prefers-reduced-motion:no-preference){.mahi-dust{animation:brooch-dust 5.2s ease-in-out infinite}.mahi-twinkle{transform-box:fill-box;transform-origin:center;animation:brooch-twinkle 4.8s ease-in-out infinite}}`}
      </style>
      <rect
        className="chem-wide"
        width="480"
        height="260"
        fill={'url(#' + id + ')'}
      />
      <g
        className="chem-wide"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      >
        {[58, 240, 422].map((x) => (
          <g key={x}>
            <path
              d={
                'M' +
                (x - 62) +
                ' 260V118Q' +
                (x - 62) +
                ' 34 ' +
                x +
                ' 34Q' +
                (x + 62) +
                ' 34 ' +
                (x + 62) +
                ' 118V260'
              }
              fill="#0d2136"
              opacity=".42"
              stroke={gold}
              strokeWidth="1.4"
            />
            <path
              d={
                'M' +
                (x - 50) +
                ' 260V120Q' +
                (x - 50) +
                ' 46 ' +
                x +
                ' 46Q' +
                (x + 50) +
                ' 46 ' +
                (x + 50) +
                ' 120V260'
              }
              fill="none"
              stroke="#7ff6d9"
              strokeWidth=".8"
              opacity=".16"
            />
          </g>
        ))}
        <path
          d="M0 0H34Q22 66 30 130Q20 196 32 260H0Z"
          fill="#2c1830"
          opacity=".72"
        />
        <path
          d="M480 0H446Q458 66 450 130Q460 196 448 260H480Z"
          fill="#2c1830"
          opacity=".72"
        />
        <path
          d="M14 0Q8 70 15 130Q8 196 15 260M466 0Q472 70 465 130Q472 196 465 260"
          fill="none"
          stroke="#5a3350"
          strokeWidth="3"
          opacity=".7"
        />
        {[64, 416].map((x, i) => (
          <g
            key={x}
            className="brooch-lamp"
            style={{ animationDelay: i * 900 + 'ms' }}
          >
            <line
              x1={x}
              y1="0"
              x2={x}
              y2="24"
              stroke={gold}
              strokeWidth="1.6"
            />
            <circle cx={x} cy="34" r="17" fill="#ffdf94" opacity=".16" />
            <circle cx={x} cy="34" r="9" fill="#ffdf94" opacity=".22" />
            <path
              d={
                'M' +
                (x - 8) +
                ' 30Q' +
                x +
                ' 18 ' +
                (x + 8) +
                ' 30L' +
                (x + 5) +
                ' 40H' +
                (x - 5) +
                'Z'
              }
              fill={'url(#' + id + '-brass)'}
              stroke="#6d4c2f"
            />
            <circle cx={x} cy="38" r="3.2" fill="#fff3c4" />
          </g>
        ))}
        <ellipse
          cx="240"
          cy="252"
          rx="218"
          ry="15"
          fill="#04101d"
          opacity=".5"
        />
        <path
          d="M36 246H444"
          stroke={gold}
          strokeWidth="1"
          strokeDasharray="1 7"
          opacity=".55"
        />
      </g>
      <rect
        className="chem-wide"
        x="4"
        y="4"
        width="472"
        height="252"
        rx="12"
        fill="none"
        stroke={gold}
        strokeWidth="1.5"
      />
      <g
        className="chem-wide"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      >
        {[
          'translate(8 8)',
          'translate(472 8) scale(-1 1)',
          'translate(8 252) scale(1 -1)',
          'translate(472 252) scale(-1 -1)',
        ].map((transform) => (
          <g key={transform} transform={transform}>
            <path
              d="M0 30Q1 8 10 3Q24 0 34 1M6 22Q8 10 18 8"
              fill="none"
              stroke={'url(#' + id + '-brass)'}
              strokeWidth="2.2"
            />
            <path d="M12 12L17 7 22 12 17 17Z" fill={gold} />
            <circle cx="30" cy="4" r="2" fill={jade} />
          </g>
        ))}
      </g>
      {(design ? ['', '2'] : ['']).map((suffix, i) => (
        <g key={suffix} className={i ? 'chem-lower' : 'chem-upper'}>
          <g
            transform={'translate(' + (design ? 121 + i * 238 : 130) + ' 120)'}
          >
            <Mount
              f={suffix ? brooch(level, setup, suffix) : f}
              p={p}
              suffix={suffix}
              angle={tilt}
              show={show}
              uid={id}
            />
            <Label x={0} y={128} fill={ivory} size={14}>
              {(design ? 'Pin ' + (i + 1) + ' · ' : '') +
                (suffix ? setup.seats2 : f.seats) +
                ' seats · ' +
                (suffix ? brooch(level, setup, suffix).visible : f.visible) +
                ' stones'}
            </Label>
          </g>
        </g>
      ))}
      {!design && (
        <g className="chem-lower">
          <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
            <rect
              x="252"
              y="148"
              width="213"
              height="104"
              rx="10"
              fill="#081a2a"
              opacity=".62"
            />
            <rect
              x="248"
              y="144"
              width="219"
              height="112"
              rx="10"
              fill="#0d2436"
              opacity=".72"
              stroke={gold}
              strokeDasharray="1 6"
            />
            <rect
              x="252"
              y="17"
              width="219"
              height="126"
              rx="9"
              fill="#04121d"
              opacity=".5"
            />
          </g>
          <rect
            x="248"
            y="12"
            width="219"
            height="126"
            rx="9"
            fill={'url(#' + id + '-paper)'}
            stroke={'url(#' + id + '-brass)'}
            strokeWidth="2"
          />
          <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
            <rect
              x="255"
              y="19"
              width="205"
              height="112"
              rx="6"
              fill="none"
              stroke="#b97f4c"
              strokeDasharray="2 4"
              opacity=".65"
            />
            {list(7).map((i) => (
              <line
                key={i}
                x1="260"
                x2="455"
                y1={36 + i * 15}
                y2={36 + i * 15}
                stroke="#d9b77c"
                strokeWidth=".7"
                opacity=".3"
              />
            ))}
            {[
              [260, 24],
              [455, 24],
              [260, 126],
              [455, 126],
            ].map(([x, y]) => (
              <g key={x + ',' + y}>
                <circle cx={x} cy={y} r="3.4" fill={'url(#' + id + '-brass)'} />
                <circle cx={x - 1} cy={y - 1} r="1.1" fill="#fff3c4" />
              </g>
            ))}
          </g>
          {drawingsHere.map((name, i) => (
            <g
              key={name}
              transform={
                'translate(' +
                (drawingsHere.length === 1 ? 356 : 304 + i * 107) +
                ' 84)'
              }
            >
              <Label x={0} y={-53} size={15}>
                {name}
              </Label>
              <g
                transform={
                  drawingsHere.length === 1 ? 'scale(.96)' : 'scale(.85)'
                }
              >
                <Lewis name={name} help={p.supported || level.stage === 2} />
              </g>
            </g>
          ))}
          <Label x={358} y={158} size={13} fill={ivory}>
            Terminal pairs omitted
          </Label>
          {seat && f.seats === 5 && (level.stage === 3 || p.supported) ? (
            <g>
              <Label x={358} y={185} size={15} fill={gold}>
                Contacts at 90°
              </Label>
              <Label x={358} y={211} size={15} fill={ivory}>
                U, D · 3 each
              </Label>
              <Label x={358} y={235} size={15} fill={ivory}>
                A, B, C · 2 each
              </Label>
            </g>
          ) : (
            [90, 0].map((angle, i) => (
              <g key={i} transform={'translate(' + (306 + i * 103) + ' 202)'}>
                {comparison && (
                  <Outline
                    n={Number(comparison.seats)}
                    pads={brooch(level, comparison).pads}
                    angle={angle}
                    color={rose}
                    scale={32}
                  />
                )}
                <Outline
                  n={f.seats}
                  pads={f.pads}
                  angle={angle}
                  color={jade}
                  scale={29}
                />
                <Label x={0} y={44} size={14} fill={ivory}>
                  {i ? 'Elevation' : 'Plan'}
                </Label>
              </g>
            ))
          )}
        </g>
      )}
    </>
  );
}
export function Tools({
  inspection,
  onInspect,
  level,
  setup,
  outcome,
  readOnly,
  supported,
  comparison,
}: SceneProps) {
  if (readOnly) return null;
  const show = !!(inspection?.show ?? (comparison || level.mode === 'design'));
  const edge = !!inspection?.inspect,
    f = brooch(level, setup);
  return (
    <>
      <div>
        <button
          type="button"
          aria-pressed={edge}
          onClick={() => onInspect?.('inspect', edge ? 0 : 1)}
        >
          Inspect {edge ? 'from above' : 'from the side'}
        </button>
        {outcome === 'solved' && (
          <button
            type="button"
            aria-pressed={show}
            onClick={() => onInspect?.('show', show ? 0 : 1)}
          >
            Show all seats
          </button>
        )}
      </div>
      <p>
        {edge ? 'Side' : 'Upper'} view. Dotted pads hold lone pairs. Wedges come
        towards you and dashed bonds recede.{' '}
        {outcome === 'solved'
          ? 'Inspect the frame or reveal the hidden positions.'
          : level.mode === 'seat'
            ? 'Tap a socket to exchange a pad and a stone.'
            : 'Tap the gold stud to resize the frame or an outer seat to cycle the pads.'}
      </p>
      {level.mode === 'seat' && (
        <p>
          U and D are poles.{' '}
          {f.seats === 5
            ? 'A, B and C form the belt.'
            : 'A, B, C and F form the square belt.'}
        </p>
      )}

      {supported && level.mode === 'silhouette' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {drawings(level).map((name) => {
            const t = fragments[name];
            const n = t.pairs + t.attached;
            const hint = brooch(level, { seats: n, pads: t.pairs });
            return (
              <div key={name}>
                <strong>
                  {name} · {t.attached} outer atoms
                </strong>
                <svg
                  role="img"
                  aria-label={
                    'Plan and elevation of ' +
                    name +
                    ' with ' +
                    t.pairs +
                    ' lone pairs removed'
                  }
                  width="170"
                  height="80"
                  viewBox="0 0 170 80"
                  style={{ display: 'block', maxWidth: '100%' }}
                >
                  {[90, 0].map((angle, i) => (
                    <g
                      key={i}
                      transform={'translate(' + (42 + 86 * i) + ' 40)'}
                    >
                      <Outline
                        n={n}
                        pads={hint.pads}
                        angle={angle}
                        scale={32}
                        color="#116553"
                      />
                    </g>
                  ))}
                </svg>
              </div>
            );
          })}
        </div>
      )}
      {supported && level.id.endsWith('-r2') && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {f.sockets.map((socket) => (
            <div key={socket} style={{ textAlign: 'center' }}>
              <svg
                width="56"
                height="56"
                viewBox="-28 -28 56 56"
                aria-hidden="true"
              >
                <Outline
                  n={6}
                  pads={[socket]}
                  angle={42}
                  color="#116553"
                  scale={23}
                />
              </svg>
              <div>Pad {socket}</div>
            </div>
          ))}
        </div>
      )}
      {level.mode !== 'design' && (
        <p>Lewis fragments omit the terminal lone pairs.</p>
      )}
      {outcome === 'solved' && level.mode !== 'design' && (
        <p>
          {f.shape} · {f.visible} outer stones. {f.seats} domains in the full
          frame.
        </p>
      )}
      {level.mode === 'design' && (
        <p>
          First pin · {f.seats} seats and {f.pads.length} pads. Second pin ·{' '}
          {setup.seats2} seats and {brooch(level, setup, '2').pads.length} pads.
        </p>
      )}
      <details>
        <summary style={{ cursor: 'pointer', paddingBlock: 12 }}>
          Mould reference · idealised directions
        </summary>
        <p>
          A marks the central atom. X counts bonded neighbours. E counts central
          lone pairs. Repulsion can distort the angles.
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,11rem),1fr))',
            gap: 8,
          }}
        >
          {Object.entries(frames).map(([n, shapes]) => (
            <section
              key={n}
              style={{
                padding: 8,
                border: '1px solid #9cb4be',
                borderRadius: 12,
              }}
            >
              <strong>
                {n} · {shapes[0]}
              </strong>
              {shapes.map((name, i) => {
                const pads = brooch(
                  { ...level, mode: 'silhouette', goal: {} },
                  { seats: Number(n), pads: i },
                ).pads;
                return (
                  <div
                    key={i}
                    style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                  >
                    <svg
                      width={54}
                      height={54}
                      viewBox="-27 -27 54 54"
                      aria-hidden="true"
                      style={{ flexShrink: 0 }}
                    >
                      <Outline
                        n={Number(n)}
                        pads={pads}
                        angle={Number(n) === 5 ? 18 : 40}
                        color="#006956"
                        scale={22}
                      />
                    </svg>
                    <span>
                      AX{Number(n) - i}
                      {i ? 'E' + (i > 1 ? i : '') : ''} · {name}
                    </span>
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      </details>
    </>
  );
}
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solids: Solid[] = [
    // Polished atelier floor with a brass inlay ring under the case.
    disc3([0, -0.04, 0.2], 6.9, 0.09, '#2a1c26', { rough: 0.42 }),
    {
      shape: 'torus',
      at: [0, 0.015, 0.2],
      size: [5.9, 0.045, 5.9],
      color: '#b97f4c',
      metal: true,
    },
    {
      shape: 'torus',
      at: [0, 0.015, 0.2],
      size: [4.7, 0.035, 4.7],
      color: '#7ff6d9',
      glow: 0.18,
    },
  ];
  const design = level.mode === 'design';
  for (const suffix of design ? ['', '2'] : ['']) {
    const f = brooch(level, setup, suffix);
    const cx = design ? (suffix ? 1.36 : -1.36) : 0;
    const at: V3 = [cx, 1.55, 0];
    const wall = design ? 2.58 : 3.5;
    const column = design ? 1.18 : 1.58;
    solids.push(
      // Arched atelier backdrop: panel, brass trim and flanking columns.
      {
        shape: 'box',
        at: [cx, 1.82, -1.72],
        size: [wall, 3.64, 0.14],
        color: '#14303e',
        rough: 0.8,
      },
      {
        shape: 'box',
        at: [cx, 1.82, -1.63],
        size: [wall - 0.34, 3.3, 0.05],
        color: '#1b4651',
        rough: 0.85,
      },
      {
        shape: 'box',
        at: [cx, 3.56, -1.58],
        size: [wall - 0.1, 0.09, 0.08],
        color: gold,
        metal: true,
      },
      {
        shape: 'box',
        at: [cx, 0.14, -1.58],
        size: [wall - 0.1, 0.09, 0.08],
        color: gold,
        metal: true,
      },
    );
    for (const side of [-1, 1]) {
      const x = cx + side * column;
      solids.push(
        disc3([x, 1.82, -1.42], 0.24, 3.3, '#274b5c', { rough: 0.55 }),
        disc3([x, 3.52, -1.42], 0.4, 0.16, gold, { metal: true }),
        disc3([x, 0.14, -1.42], 0.42, 0.2, gold, { metal: true }),
        // Hanging pendant lamp with a warm glowing bead.
        stick([x, 3.62, -0.95], [x, 3.18, -0.95], 0.022, gold, {
          metal: true,
        }),
        disc3([x, 3.14, -0.95], 0.3, 0.16, gold, {
          taper: 0.45,
          sides: 8,
          metal: true,
        }),
        ball3([x, 3.02, -0.95], 0.15, '#fff3c4', { glow: 1.1 }),
      );
    }
    solids.push(
      disc3([cx, 0.12, 0], 2.62, 0.22, '#16263a', { sides: 8 }),
      disc3([cx, 0.25, 0], 2.48, 0.07, gold, { sides: 8, metal: true }),
      disc3([cx, 0.32, 0], 2.36, 0.13, '#1b4651', { sides: 8 }),
      stick([cx, 0.36, -0.28], [cx, 1.56, -0.28], 0.052, gold, { metal: true }),
      stick([cx, 1.55, -0.28], at, 0.06, gold, { metal: true }),
      ball3(at, 0.45, gold, { rough: 0.25, metal: true }),
      ball3([cx, 1.55, 0.172], 0.2, ivory, { glow: 0.25 }),
    );
    for (let i = 0; i < 16; i++)
      solids.push(
        ball3(
          [
            cx + Math.cos((Math.PI * i) / 8) * 1.02,
            0.41,
            Math.sin((Math.PI * i) / 8) * 1.02,
          ],
          0.061,
          gold,
          { metal: true },
        ),
      );
    solids.push(
      // Plum velvet cushion with a gold rope edge on the plinth.
      disc3([cx, 0.44, 0], 2.05, 0.17, '#422c4b', { rough: 1 }),
      disc3([cx, 0.53, 0], 1.82, 0.08, '#563a63', { rough: 1 }),
      {
        shape: 'torus',
        at: [cx, 0.52, 0],
        size: [2.08, 0.07, 2.08],
        color: gold,
        metal: true,
      },
      // Display ring framing the brooch, held by the stand.
      {
        shape: 'torus',
        at: [cx, 1.55, -0.14],
        size: [2.72, 0.055, 2.72],
        color: '#d99a45',
        metal: true,
        turn: [0, 90, 0],
      },
      {
        shape: 'torus',
        at: [cx, 1.55, -0.2],
        size: [2.9, 0.03, 2.9],
        color: jade,
        glow: 0.22,
        turn: [0, 90, 0],
      },
      // Jeweller's plaque at the front of the plinth.
      {
        shape: 'box',
        at: [cx, 0.34, 1.52],
        size: [0.86, 0.3, 0.07],
        color: gold,
        metal: true,
        turn: [0, -18, 0],
      },
      {
        shape: 'box',
        at: [cx, 0.35, 1.56],
        size: [0.7, 0.19, 0.03],
        color: ivory,
        turn: [0, -18, 0],
      },
    );
    // Quilt buttons on the cushion and loose stones awaiting setting.
    for (let i = 0; i < 8; i++)
      solids.push(
        ball3(
          [
            cx + Math.cos((Math.PI * i) / 4 + 0.39) * 0.68,
            0.58,
            Math.sin((Math.PI * i) / 4 + 0.39) * 0.68,
          ],
          0.075,
          rose,
          { rough: 0.9 },
        ),
      );
    const loose: [number, number, string][] = [
      [-1.55, 0.95, '#50e4c0'],
      [-1.28, 1.28, rose],
      [1.42, 1.05, '#8fd8ff'],
      [1.68, 0.62, gold],
      [0.95, 1.55, '#c9a7ff'],
    ];
    for (const [dx, dz, color] of loose)
      solids.push(
        disc3([cx + dx * (design ? 0.72 : 1), 0.47, dz], 0.3, 0.2, color, {
          taper: 0.42,
          sides: 7,
          rough: 0.16,
          glow: 0.16,
        }),
      );
    // Tweezers resting on the plinth and dust motes in the lamplight.
    solids.push(
      stick([cx - 1.15, 0.46, 1.62], [cx - 0.35, 0.5, 1.1], 0.035, gold, {
        metal: true,
      }),
      stick([cx - 1.02, 0.46, 1.72], [cx - 0.35, 0.5, 1.1], 0.035, gold, {
        metal: true,
      }),
    );
    for (let i = 0; i < 10; i++) {
      const a = i * 2.39996;
      solids.push(
        ball3(
          [
            cx + Math.cos(a) * (1.25 + (i % 3) * 0.22),
            1.05 + ((i * 37) % 13) / 9,
            Math.sin(a) * 0.7 + 0.55,
          ],
          0.045,
          i % 3 ? ivory : jade,
          { glow: 0.9 },
        ),
      );
    }
    directions(f.seats).forEach(([x, y, z], i) => {
      const point: V3 = [cx + x, 1.55 + y, z];
      const pad = f.pads.includes(f.sockets[i]);
      solids.push(
        stick(at, point, pad ? 0.029 : 0.055, pad ? rose : gold, {
          metal: true,
        }),
      );
      if (pad) {
        solids.push(
          ball3(point, 0.43, rose, {
            clear: outcome === 'solved' ? 0.8 : 0.45,
          }),
        );
        for (const d of [-0.08, 0.08])
          solids.push(
            ball3([point[0] + d, point[1], point[2]], 0.109, ivory, {
              glow: 0.8,
            }),
          );
      } else {
        const [u, v, w] = point;
        solids.push(
          disc3([u, v - 0.065, w], 0.16, 0.23, '#038c91', {
            taper: 2.8,
            sides: 7,
            rough: 0.2,
          }),
          disc3([u, v + 0.096, w], 0.448, 0.12, '#50e4c0', {
            taper: 0.57,
            sides: 7,
            rough: 0.17,
          }),
          {
            shape: 'torus',
            at: [u, v + 0.036, w],
            size: [0.49, 0.038, 0.49],
            color: gold,
            metal: true,
          },
          ball3([u + 0.075, v + 0.155, w], 0.061, ivory, { glow: 0.7 }),
        );
      }
    });
  }
  return {
    solids,
    focus: [0, 1.06, 0],
    distance: design ? 6.35 : 5.2,
    lighting: 'studio',
    sky: '#0b1a2c',
    horizon: '#5a3d4d',
    shadowSpan: 4.2,
    sun: [-3.5, 5.5, 4],
    lamps: [
      { at: [-1.5, 3.2, 2.2], color: '#fff3bf', power: 3.2 },
      { at: [2.1, 2.1, -1.6], color: '#57f8df', power: 2.7 },
      { at: [0, 0.7, 2.6], color: '#ffafa2', power: 1.5 },
      { at: [0, 3.6, -0.6], color: '#ffe9ad', power: 2 },
    ],
  };
}

export function Opening() {
  const silk = useSvgId('mahi-velvet');
  const cushion = useSvgId('mahi-pad');
  return (
    <>
      <defs>
        <radialGradient id={silk} cy=".36">
          <stop stopColor="#29615e" />
          <stop offset=".74" stopColor="#143148" />
          <stop offset="1" stopColor="#0c1b2a" />
        </radialGradient>
        <radialGradient id={cushion} cx=".35" cy=".28" r=".8">
          <stop stopColor="#fffaed" stopOpacity=".8" />
          <stop offset=".5" stopColor={rose} stopOpacity=".12" />
          <stop offset="1" stopColor="#ec96c9" stopOpacity=".6" />
        </radialGradient>
      </defs>
      <style>{`@media(prefers-reduced-motion:no-preference){
  .mahi-visit{animation:mahi-visit 1.4s ease-out both}
  .mahi-lustre{animation:mahi-lustre 1.8s ease-out both}
  @keyframes mahi-visit{0%,18%{transform:translateY(-34px) scale(.65);opacity:0}64%{transform:translateY(4px) scale(1.07,.9)}82%{transform:translateY(-3px) scale(.96,1.04)}}
  @keyframes mahi-lustre{0%,48%{opacity:0;transform:rotate(-55deg) scale(.2)}78%{transform:rotate(15deg) scale(1.44)}}
  .mahi-dust{animation:mahi-dust 5.2s ease-in-out infinite}
  @keyframes mahi-dust{0%,100%{transform:translateY(0);opacity:.16}50%{transform:translateY(-6px);opacity:.7}}
  }`}</style>
      <rect width="480" height="180" fill="#83462f" />
      <rect
        x="6"
        y="4"
        width="468"
        height="172"
        rx="20"
        fill="#451e29"
        stroke={gold}
        strokeWidth="2"
      />
      <rect
        x="15"
        y="12"
        width="450"
        height="156"
        rx="16"
        fill={'url(#' + silk + ')'}
        stroke="#b97f4c"
        strokeWidth="3"
      />
      <rect
        x="23"
        y="20"
        width="434"
        height="140"
        rx="12"
        fill="none"
        stroke={gold}
        strokeDasharray="1 5"
      />
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        {[110, 240, 370].map((x) => (
          <path
            key={x}
            d={
              'M' +
              (x - 58) +
              ' 168V84Q' +
              (x - 58) +
              ' 28 ' +
              x +
              ' 28Q' +
              (x + 58) +
              ' 28 ' +
              (x + 58) +
              ' 84V168'
            }
            fill="#0a1c2c"
            opacity=".34"
            stroke={gold}
            strokeWidth="1"
          />
        ))}
        {list(9).map((i) => (
          <line
            key={i}
            x1={45 + i * 49}
            y1="24"
            x2={15 + i * 49}
            y2="156"
            stroke="#3d7d7a"
            strokeWidth="1"
            opacity=".14"
          />
        ))}
        {list(18).map((i) => (
          <circle
            key={'dust' + i}
            className="mahi-dust"
            style={{ animationDelay: i * 360 + 'ms' }}
            cx={42 + ((i * 83) % 396)}
            cy={34 + ((i * 47) % 112)}
            r={i % 4 ? 1.3 : 2}
            fill={i % 3 ? ivory : jade}
          />
        ))}
        <ellipse
          cx="240"
          cy="154"
          rx="150"
          ry="13"
          fill="#020c16"
          opacity=".5"
        />
      </g>
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(480 0) scale(-1 1)' : undefined}>
          <path
            d="M33 55Q35 32 54 30Q66 30 55 38Q48 41 48 27 M33 125Q35 148 54 150Q66 150 55 142Q48 139 48 153M48 90Q102 58 145 90Q102 122 48 90Z"
            stroke={gold}
            fill="none"
          />
          <path
            d="M60 90Q96 32 142 68Q119 42 105 45M60 90Q96 148 142 112Q119 138 105 135"
            fill="none"
            stroke="#bb9163"
            strokeWidth="2"
          />
          <path d="M41 90L52 83 63 90 52 97Z" fill={gold} />
          <rect
            x="99"
            y="3"
            width="51"
            height="12"
            rx="3"
            fill={gold}
            stroke="#652c24"
          />
          <path d="M105 6H144M105 11H144" stroke="#ad7949" strokeWidth="2" />
        </g>
      ))}
      <ellipse
        cx="240"
        cy="100"
        rx="119"
        ry="55"
        fill="#001a26"
        opacity=".46"
      />
      <ellipse
        cx="240"
        cy="90"
        rx="122"
        ry="61"
        fill="none"
        stroke="#f0ac53"
        strokeWidth="3"
      />
      <ellipse
        cx="240"
        cy="90"
        rx="116"
        ry="55"
        fill="none"
        stroke={ivory}
        strokeDasharray="2 6"
        strokeWidth="2"
      />
      <path
        d="M156 90Q181 90 207 58Q240 98 273 58Q299 90 324 90Q295 90 240 132Q182 90 156 90Z"
        stroke={gold}
        strokeWidth="6"
        fill="none"
      />
      {[
        [156, 90],
        [207, 58],
        [240, 132],
        [324, 90],
      ].map(([x, y], i) => (
        <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
          <circle cy="3" r="25" fill="#623c35" />
          <circle r="24" fill={velvet} stroke={gold} strokeWidth="3" />
          <circle
            r="19"
            fill="none"
            stroke="#cf8b56"
            strokeWidth="3"
            strokeDasharray="6 4"
          />
          {i === 3 ? (
            <g className="mahi-visit">
              <circle
                r="22"
                fill={'url(#' + cushion + ')'}
                stroke="#ffcddb"
                strokeWidth="2"
              />
              <circle cx="-6" r="3.5" fill={ivory} />
              <circle cx="6" r="3.5" fill={ivory} />
              <path
                d="M-16-7Q-11-18 2-17"
                stroke="white"
                fill="none"
                strokeLinecap="round"
                strokeWidth="3"
              />
            </g>
          ) : (
            <g transform="scale(1.1)">
              <Gem pad={false} letter="" conflict={false} />
            </g>
          )}
          <g transform="translate(16 -16)">
            <path
              className="mahi-lustre"
              d="M0-11L2-2 10 0 2 2 0 11-2 2-10 0-2-2Z"
              fill="#fffbe6"
            />
          </g>
        </g>
      ))}
      <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
        {[
          'translate(10 10)',
          'translate(470 10) scale(-1 1)',
          'translate(10 170) scale(1 -1)',
          'translate(470 170) scale(-1 -1)',
        ].map((transform) => (
          <g key={transform} transform={transform}>
            <path
              d="M0 34Q2 10 14 4Q30 0 42 1M7 25Q10 11 24 9"
              fill="none"
              stroke={gold}
              strokeWidth="2.2"
            />
            <path d="M15 14L21 8 27 14 21 20Z" fill={gold} />
            <circle cx="38" cy="4" r="2.2" fill={jade} />
          </g>
        ))}
        <rect x="206" y="160" width="68" height="20" rx="7" fill="#5a3a1e" />
      </g>
      <rect x="212" y="163" width="56" height="17" rx="6" fill={gold} />
      <path d="M225 171H255" stroke="#895830" strokeWidth="4" />
      <circle cx="240" cy="171.5" r="3" fill="#fff3c4" aria-hidden="true" />
    </>
  );
}
