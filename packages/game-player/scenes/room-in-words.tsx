import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cue, roomInWords, consequence } from '@studytomy/game-engine/room-in-words';
import type { Level, Setup } from '@studytomy/game-engine/types';
import type { Model3D, Solid } from '../three-d/model';
import { useTomyVoice } from '../voice';
import {
  Label,
  Lines,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { stick } from './grade7-props';

const ink = '#1e1937',
  ivory = '#fff0c7',
  stageRed = '#ac2443',
  brass = '#ecaa52',
  peach = '#ffdc9d';
function Tower({
  paper,
  role,
  signal = false,
}: {
  paper: boolean;
  role: string;
  signal?: boolean;
}) {
  const lamp = role === 'a lighthouse';
  const mast = role === 'a radio mast';
  return (
    <>
      {lamp ? (
        <g className="room-fold">
          <path
            d="M-16 40L-10 -28H10L16 40"
            fill={ivory}
            stroke={ink}
            strokeWidth="2"
          />
          <path d="M-12 -19H12L13 -7H-13ZM-14 7H14L15 21H-15" fill="#ce3843" />
          <rect x="-4" y="25" width="8" height="15" rx="4" fill={ink} />
          <rect
            x="-14"
            y="-42"
            width="28"
            height="14"
            fill="#fff797"
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M-17 -42L0 -52L17 -42ZM-19 -30H19V-26H-19Z"
            fill={stageRed}
            stroke={ink}
            strokeWidth="2"
          />
          <g aria-hidden="true" pointerEvents="none">
            <circle cy="-35" r="19" fill="#fde68a" opacity=".28" />
            <path
              d="M-18 -26H18M-15 -26v-6M-7 -26v-6M1 -26v-6M9 -26v-6M16 -26v-6"
              stroke={ink}
              strokeWidth="1.6"
            />
            {[-13, 0, 13].map((cy) => (
              <rect
                key={cy}
                x="-2.6"
                y={cy}
                width="5.2"
                height="7"
                rx="2.4"
                fill="#fef3c7"
                stroke={ink}
                strokeWidth=".8"
              />
            ))}
            <path
              d="M-13 38Q0 31 13 38"
              stroke="#78350f"
              strokeWidth="2"
              fill="none"
              opacity=".55"
            />
          </g>
          {signal && (
            <>
              <path
                d="M-2 -36L-104 -68V2L-2 -32"
                fill="#fef3c7"
                className="room-beam"
                opacity=".34"
                aria-hidden="true"
                pointerEvents="none"
              />
              <path
                d="M-2 -36L-92 -57V-10L-2 -33"
                fill="#ffe48d"
                className="room-beam"
                opacity=".87"
              />
            </>
          )}
        </g>
      ) : paper ? (
        <g>
          <path
            d="M-17 40V-40L6 -46V34Z"
            fill="#f05c50"
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M6 -46L18 -40V40L6 34Z"
            fill="#ab2540"
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M-12 -28L4 -32M-12 -8L4 -12M-12 12L4 8"
            stroke={ivory}
            strokeDasharray="4 3"
          />
        </g>
      ) : (
        <g fill="none" stroke="#e94e4b" strokeWidth="4" strokeLinejoin="round">
          <path d="M-19 41L-5 -40H5L19 41M-16 23L12 1L-8 -21L6 -37M16 23L-12 1L8 -21L-6 -37M-16 22H16M-11 1H11M-7 -20H7" />
        </g>
      )}
      {mast && (
        <g>
          <path d="M0 -40V-53M-11 -45H11" stroke={ivory} strokeWidth="3" />
          <circle cy="-53" r="3.7" fill={brass} />
          {signal &&
            [1, -1].map((i) => (
              <g key={i} transform={`scale(${i} 1)`}>
                <path
                  className="room-signal"
                  d="M9 -59q7 6 0 14m6 -19q12 12 0 24"
                  stroke={ivory}
                  fill="none"
                  strokeWidth="2.3"
                />
              </g>
            ))}
        </g>
      )}
    </>
  );
}

function TowerScene({
  s,
  back,
  solved,
  design,
}: {
  s: Setup;
  back: boolean;
  solved: boolean;
  design: boolean;
}) {
  const single = solved;
  const paper = s.third === 'paper';
  const role = String(s.complement);
  const sea = single ? role === 'a lighthouse' : !back;
  return (
    <>
      <path
        d="M0 112Q34 68 95 107T216 95V132H0Z"
        fill={sea ? '#108899' : '#405861'}
      />
      <g aria-hidden="true" pointerEvents="none">
        <circle
          cx="188"
          cy="20"
          r="11"
          fill="#fef3c7"
          opacity={sea ? 0.9 : 0.35}
        />
        <circle cx="188" cy="20" r="19" fill="#fde68a" opacity=".18" />
        {list(9).map((i) => (
          <path
            key={i}
            d={`M${14 + i * 24} ${14 + (i % 3) * 9}v5m-2.5 -2.5h5`}
            stroke={ivory}
            opacity=".7"
          />
        ))}
      </g>
      {sea
        ? list(4).map((i) => (
            <path
              key={i}
              d={`M0 ${113 + i * 5}q23 -6 44 0t44 0t44 0t44 0t44 0`}
              fill="none"
              stroke="#a9f0e7"
              strokeWidth="1.8"
            />
          ))
        : list(5).map((i) => (
            <g
              key={i}
              transform={`translate(${15 + i * 40} ${92 + (i % 2) * 13})`}
            >
              <path d="M0 4L14 -9L28 4V22H0Z" fill="#2b2849" />
              <rect
                x="6"
                y="5"
                width="5"
                height="7"
                fill={single ? peach : '#695a68'}
                className={single ? 'room-signal' : ''}
              />
              <rect
                x="17"
                y="5"
                width="5"
                height="7"
                fill={single ? peach : '#695a68'}
              />
            </g>
          ))}
      {single ? (
        <g transform="translate(116 73)">
          <path d="M-53 45L-18 24L16 26L43 45Z" fill={ink} />
          <Tower paper={paper} role={role} signal={!back || design} />
        </g>
      ) : (
        <>
          <g transform="translate(56 67) scale(.85)">
            <Tower paper role="" />
          </g>
          <g transform="translate(155 67) scale(.85)">
            <Tower paper={false} role={design ? '' : 'a radio mast'} />
          </g>
          <Tab x={56} y={116} text="Paper" size={12} />
          <Tab x={155} y={116} text="Steel" size={12} />
        </>
      )}
    </>
  );
}
function Props({
  level,
  s,
  back,
  solved,
  supported,
}: {
  level: Level;
  s: Setup;
  back: boolean;
  solved: boolean;
  supported: boolean;
}): ReactNode {
  const noun = level.goal.noun;
  switch (noun) {
    case 'tower':
      return (
        <TowerScene
          s={s}
          back={back}
          solved={solved}
          design={level.mode === 'design'}
        />
      );
    case 'panel':
      return (
        <>
          <rect
            x="43"
            y="8"
            width="128"
            height="108"
            rx="35"
            fill="#995435"
            stroke={ink}
            strokeWidth="3"
          />
          <g aria-hidden="true" pointerEvents="none">
            <path
              d="M52 24Q107 8 162 24M50 100Q107 116 164 100"
              stroke="#6b341c"
              strokeWidth="3"
              fill="none"
              opacity=".65"
            />
            {[
              [54, 20],
              [160, 20],
              [54, 104],
              [160, 104],
            ].map(([cx, cy]) => (
              <circle
                key={cx + '-' + cy}
                cx={cx}
                cy={cy}
                r="3"
                fill={brass}
                stroke={ink}
              />
            ))}
          </g>
          <circle
            cx="107"
            cy="61"
            r="36"
            fill={ink}
            stroke={brass}
            strokeWidth="5"
          />
          {(!solved || back) && (
            <g>
              <circle
                cx="148"
                cy="64"
                r="43"
                fill="#337ca9"
                stroke={ivory}
                strokeWidth="3"
              />
              <path
                d="M119 69L152 35M124 77L160 40"
                stroke="#9bdcf5"
                strokeWidth="4"
              />
            </g>
          )}
          <g transform={`translate(${solved && !back ? 107 : 62} 62)`}>
            <circle r="34" fill="#43acdd" stroke={ivory} strokeWidth="3" />
            <path
              d="M-22 1L1 -23M-17 9L10 -18"
              stroke="#c8f9ff"
              strokeWidth="4"
            />
          </g>
          {(back || supported) && (
            <Tab x={108} y={114} size={12} text="Blue glass · two sizes" />
          )}
        </>
      );
    case 'wall':
      return (
        <>
          <rect
            x="20"
            y="15"
            width="174"
            height="93"
            fill="#868798"
            stroke={ink}
            strokeWidth="3"
          />
          {list(5).map((i) => (
            <path
              key={i}
              d={`M20 ${23 + i * 19}h174m-${i % 2 ? 90 : 132} 0v18m60 0v-18`}
              stroke="#d3d1d4"
              fill="none"
              strokeWidth="1.5"
            />
          ))}
          <path d="M19 8L42 2L52 17L28 28Z" fill={ink} />
          <path
            d="M27 25L50 16L194 23V108H31Z"
            fill="#ffbd39"
            opacity={back || solved ? 0.09 : 0.83}
            className={solved && !back ? 'room-filter' : ''}
          />
          {(back || solved) && (
            <g transform="translate(54 42) rotate(-19)">
              <rect
                x="-9"
                y="-22"
                width="18"
                height="44"
                rx="3"
                fill="#ffc341"
                stroke={ink}
                strokeWidth="3"
              />
              <path d="M0 22v22" stroke={ink} strokeWidth="4" />
            </g>
          )}
          <Tab
            x={108}
            y={114}
            text={
              back
                ? 'Grey · gold filter'
                : solved
                  ? 'Filter lifted'
                  : 'From the seats'
            }
            size={12}
          />
        </>
      );
    case 'trunk':
      return (
        <>
          {[48, 122].map((x, i) => (
            <g key={i} transform={`translate(${x - 17} ${55 + i * 5})`}>
              <rect
                width="75"
                height="51"
                rx="7"
                fill="#8d4727"
                stroke={ink}
                strokeWidth="2"
              />
              <path
                d="M1 14H74M27 0v-8h21v8"
                stroke={ink}
                strokeWidth="3"
                fill="none"
              />
              <path d="M12 1V49M63 1V49" stroke="#c08549" strokeWidth="6" />
              <g aria-hidden="true" pointerEvents="none">
                <path
                  d="M4 24Q37 18 71 25M4 40Q37 46 71 39"
                  stroke="#5f2d18"
                  strokeWidth="1.6"
                  fill="none"
                  opacity=".6"
                />
                <rect
                  x="2"
                  y="2"
                  width="9"
                  height="9"
                  fill="none"
                  stroke={brass}
                  strokeWidth="2"
                />
                <rect
                  x="64"
                  y="2"
                  width="9"
                  height="9"
                  fill="none"
                  stroke={brass}
                  strokeWidth="2"
                />
              </g>
              <rect x="32" y="9" width="12" height="12" fill={brass} />
              {(supported || back) && (
                <Tab
                  x={37}
                  y={34}
                  text={
                    supported ? (i ? 'New' : 'Old') : i ? 'Delivery' : 'Archive'
                  }
                  size={11}
                />
              )}
            </g>
          ))}
          {solved && !back && (
            <g className="room-fold">
              <path
                d="M24 23L54 14L94 23L119 13V79L90 89L55 80L24 90Z"
                fill={ivory}
                stroke={brass}
                strokeWidth="2"
              />
              <path
                d="M44 30Q69 32 46 53T74 66L90 49"
                fill="none"
                stroke="#057487"
                strokeWidth="4"
              />
            </g>
          )}
        </>
      );
    case 'platform':
    case 'stool':
      return (
        <>
          {noun === 'platform' &&
            back &&
            list(18).map((i) => (
              <circle
                key={i}
                cx={12 + ((i * 29) % 190)}
                cy={8 + ((i * 41) % 78)}
                r="2.4"
                fill="white"
                className="room-snow"
              />
            ))}
          {(noun === 'platform' ? [108] : [59, 156]).map((x, i) => {
            const w = noun === 'platform' ? 124 : 59;
            return (
              <g key={i} transform={`translate(${x} 78)`}>
                {[-1, 1].map((side) => (
                  <path
                    key={side}
                    d={`M${side * w * 0.31} 0l${side * 5} 29`}
                    stroke="#85492e"
                    strokeWidth="7"
                  />
                ))}
                {noun === 'stool' && !i ? (
                  <ellipse
                    cy="-1"
                    rx={w / 2}
                    ry="10"
                    fill="#db9656"
                    stroke={ink}
                    strokeWidth="2"
                  />
                ) : (
                  <rect
                    x={-w / 2}
                    y="-7"
                    width={w}
                    height="14"
                    rx="2"
                    fill="#db9656"
                    stroke={ink}
                    strokeWidth="2"
                  />
                )}
                {noun === 'platform' &&
                  [-24, 24].map((dx) => (
                    <g key={dx} transform={`translate(${dx} -38)`}>
                      <circle r="9" fill="#f5b675" />
                      <path
                        d="M0 11v21h12l6 19"
                        stroke={ink}
                        fill="none"
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                    </g>
                  ))}
              </g>
            );
          })}
          {noun === 'platform' && (
            <Tab
              x={108}
              y={113}
              text={back ? 'After the snow' : 'Before the snow'}
              size={12}
            />
          )}
          {supported && noun === 'platform' && (
            <path
              d="M0 71H215"
              stroke="#ffd56d"
              strokeWidth="3"
              strokeDasharray="7 3"
            />
          )}
        </>
      );
    case 'sheet':
    case 'screen': {
      const paper = noun === 'sheet';
      if ((!back && solved) || (back && supported))
        return paper ? (
          <g>
            <path d="M0 89Q30 70 70 82T149 82T216 90V130H0Z" fill="#168a9a" />
            <g className="room-fold">
              <path
                d="M36 66L169 66L137 96H71Z"
                fill={ivory}
                stroke={ink}
                strokeWidth="2"
              />
              <path
                d="M105 15V83L51 66Z"
                fill="white"
                stroke={ink}
                strokeWidth="2"
              />
              <path
                d="M109 23L157 63H109Z"
                fill="#ffda93"
                stroke={ink}
                strokeWidth="2"
              />
            </g>
          </g>
        ) : (
          <g className="room-fold">
            <path
              d="M93 26L145 43L112 94L67 57Z"
              fill="#1a9b72"
              stroke={ink}
              strokeWidth="3"
            />
            <path
              d="M93 26L112 94Q113 110 68 118M67 57L145 43"
              fill="none"
              stroke={ivory}
              strokeWidth="2"
            />
          </g>
        );
      return [0, 1].map((i) => (
        <g key={i} transform={`translate(${43 + i * 80} 13)`}>
          <rect
            width="52"
            height="83"
            rx="3"
            fill={paper ? '#fffaf1' : '#2f9662'}
            stroke={ink}
            strokeWidth="2"
          />
          {!i && (
            <path
              d="M0 1L52 82M0 81L52 1M26 0V83"
              stroke={paper ? '#948160' : peach}
              strokeDasharray="4 3"
              strokeWidth="2"
            />
          )}
          <Tab
            x={26}
            y={101}
            text={(paper ? ['Paper', 'Linen'] : ['Silk', 'Wood'])[i]}
            size={12}
          />
        </g>
      ));
    }
    case 'frame':
      return (
        <>
          <rect
            x="33"
            y="24"
            width="61"
            height="64"
            stroke="#57311f"
            strokeWidth="10"
            fill="none"
          />
          <ellipse
            cx="149"
            cy="56"
            rx="25"
            ry="39"
            stroke="#57311f"
            strokeWidth="10"
            fill={solved && !back ? ivory : 'none'}
          />
          {list(3).map((i) => (
            <g
              key={i}
              fill="none"
              stroke={i === 1 ? '#4b2819' : '#8b5335'}
              strokeWidth="1.2"
            >
              <rect
                x={30 + i * 3}
                y={21 + i * 3}
                width={67 - i * 6}
                height={70 - i * 6}
              />
              <ellipse cx="149" cy="56" rx={22 + i * 3} ry={36 + i * 3} />
            </g>
          ))}
          {supported && (
            <ellipse
              cx="149"
              cy="56"
              rx="32"
              ry="46"
              stroke={brass}
              strokeWidth="2"
              fill="none"
              strokeDasharray="5 3"
            />
          )}
          <Tab x={108} y={112} text="Old · wooden" size={12} />
        </>
      );
    case 'seats':
      return (
        <>
          {list(18).map((j) => (
            <g
              key={j}
              className={solved ? 'room-signal' : ''}
              style={{ animationDelay: (j % 3) * 90 + 'ms' }}
              transform={`translate(${27 + (j % 6) * 27 + (Math.floor(j / 6) % 2) * 8} ${15 + Math.floor(j / 6) * 28})`}
            >
              <rect
                width="22"
                height="22"
                rx="6"
                fill={stageRed}
                stroke={ink}
                strokeWidth="2"
              />
              <rect
                x="-1"
                y="16"
                width="24"
                height="7"
                rx="3"
                fill="#dd5a55"
                stroke={ink}
              />
              <path
                d="M3 4h16"
                stroke="#fecdd3"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity=".75"
                aria-hidden="true"
                pointerEvents="none"
              />
            </g>
          ))}
          <Tab
            x={108}
            y={112}
            text={back ? 'First inspection · all clear' : 'New auditorium'}
            size={12}
          />
        </>
      );
    case 'room':
      return (
        <>
          <path
            d="M24 5L95 38V85L24 122M192 5L121 38V85L192 122"
            fill="#896985"
            stroke={ink}
            strokeWidth="2"
          />
          <rect
            x="65"
            y="12"
            width="85"
            height="94"
            fill="#81d5dc"
            stroke={brass}
            strokeWidth="6"
          />
          <path d="M70 59L117 15M73 77L136 18" stroke={ivory} strokeWidth="7" />
          {(back || supported) && (
            <Tab x={108} y={112} text="Fixed walls · mirror" size={12} />
          )}
        </>
      );
    default:
      return (
        <>
          <circle
            cx="62"
            cy="62"
            r="36"
            fill="#62def1"
            fillOpacity={solved && s.third === 'glass' && !back ? 0.25 : 0.54}
            stroke={solved && s.third === 'glass' && !back ? brass : ivory}
            className={
              solved && s.third === 'glass' && !back ? 'room-signal' : ''
            }
            strokeWidth="3"
          />
          <path d="M41 59L67 33M48 68L76 40" stroke="white" strokeWidth="4" />
          {solved && !back && s.third === 'paper' ? (
            <g className="room-fold">
              {list(10).map((i) => (
                <path
                  key={i}
                  d="M143 102L135 32H151Z"
                  fill={i % 2 ? '#438dca' : '#286795'}
                  stroke={ink}
                  transform={`rotate(${i * 11 - 49} 143 102)`}
                />
              ))}
            </g>
          ) : (
            <circle
              cx="149"
              cy="62"
              r="36"
              fill="#286795"
              stroke={ink}
              strokeWidth="3"
            />
          )}
          <Tab x={62} y={112} text="Glass" size={12} />
          <Tab x={149} y={112} text="Paper" size={12} />
        </>
      );
  }
}

export function Scene({
  level,
  setup,
  outcome,
  onSet,
  inspection,
  onInspect,
  supported,
  runs,
  comparison,
  readOnly,
}: SceneProps) {
  const id = useSvgId('theatre');
  const view = inspection?.view ?? 2;
  const design = level.mode === 'design';
  const tomorrow = design && !!inspection?.day;
  const drums = roomInWords
    .controls(level, setup)
    .filter((c) => c.key.startsWith('next') === tomorrow);
  const span = 458 / drums.length;
  const solved = outcome === 'solved';
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#28395c" />
          <stop offset="1" stopColor="#c07685" />
        </linearGradient>
        <linearGradient id={id + '-v'}>
          <stop stopColor="#741234" />
          <stop offset=".37" stopColor="#d63f52" />
          <stop offset=".7" stopColor="#a91c3f" />
          <stop offset="1" stopColor="#540f35" />
        </linearGradient>
        <linearGradient id={id + '-house'} x2="0" y2="1">
          <stop stopColor="#17102e" />
          <stop offset=".58" stopColor="#2b1738" />
          <stop offset="1" stopColor="#120d24" />
        </linearGradient>
        <radialGradient id={id + '-spot'} cx=".5" cy="0" r="1">
          <stop stopColor="#fff7cc" stopOpacity=".55" />
          <stop offset=".62" stopColor="#fbbf24" stopOpacity=".12" />
          <stop offset="1" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + '-floor'} x2="0" y2="1">
          <stop stopColor="#a16207" />
          <stop offset=".35" stopColor="#895041" />
          <stop offset="1" stopColor="#4a2436" />
        </linearGradient>
        <clipPath id={id + '-window'}>
          <rect width="215" height="132" rx="6" />
        </clipPath>
      </defs>
      <style>{`@media (prefers-reduced-motion: reduce) {.room-confetti {display: none}}@media(prefers-reduced-motion:no-preference){.room-fold,.room-hinge,.room-signal,.room-beam,.room-snow{transform-box:fill-box;transform-origin:center;animation:room-fold .65s ease-out both}.room-hinge{animation-name:room-hinge;transform-origin:left}.room-signal{animation:room-signal .6s ease-in-out 2}.room-beam{animation:room-beam 1.65s ease-out both;transform-origin:right}.room-snow{animation-name:room-snow}@keyframes room-fold{0%{transform:scale(.55,.17) rotate(-13deg);opacity:.2}65%{transform:scale(1.07,1.02)}100%{transform:scale(1)}}@keyframes room-hinge{from{transform:scaleX(.38);opacity:.5}to{transform:scaleX(1)}}@keyframes room-signal{50%{opacity:.35}}@keyframes room-beam{from{transform:rotate(24deg) scaleX(.07)}to{transform:rotate(0)}}@keyframes room-snow{from{transform:translateY(-51px)}to{transform:translateY(0)}}.room-dust{animation:room-dust 5.2s ease-in-out infinite alternate}.room-curtain{transform-box:fill-box;transform-origin:top center;animation:room-curtain 6.5s ease-in-out infinite alternate}.room-bulb{animation:room-bulb .72s ease-in-out infinite alternate}.room-confetti{animation:room-confetti 1.9s ease-in 3 both}.room-sparkle{transform-box:fill-box;transform-origin:center;animation:room-sparkle 1.05s ease-in-out infinite alternate}@keyframes room-dust{from{transform:translate(0,-4px);opacity:.18}55%{opacity:.85}to{transform:translate(7px,9px);opacity:.3}}@keyframes room-curtain{from{transform:rotate(-.8deg)}to{transform:rotate(.9deg)}}@keyframes room-bulb{from{opacity:.38}to{opacity:1}}@keyframes room-confetti{0%{transform:translateY(-8px) rotate(0deg);opacity:0}18%{opacity:1}100%{transform:translateY(42px) rotate(210deg);opacity:0}}@keyframes room-sparkle{from{transform:scale(.65) rotate(0deg);opacity:.55}to{transform:scale(1.2) rotate(24deg);opacity:1}}}`}</style>
      <rect width="480" height="260" fill={`url(#${id}-house)`} />
      <g aria-hidden="true" pointerEvents="none">
        <path d="M0 12Q240 -14 480 12V0H0Z" fill={stageRed} />
        <path
          d="M0 12Q240 -14 480 12"
          fill="none"
          stroke={brass}
          strokeWidth="3"
        />
        {list(12).map((i) => (
          <path
            key={i}
            d={`M${i * 40} 0h40v7q-20 13 -40 0Z`}
            fill={i % 2 ? '#8b173b' : stageRed}
            stroke="#ed8c5f"
            strokeWidth=".8"
          />
        ))}
        {list(25).map((i) => (
          <circle
            key={i}
            className={solved ? 'room-bulb' : ''}
            cx={10 + i * 19.2}
            cy="6"
            r="2.6"
            fill={i % 2 ? peach : brass}
            style={{ animationDelay: `${(i % 2) * 0.36}s` }}
          />
        ))}
        {[0, 1].map((side) => (
          <g
            key={side}
            transform={side ? 'translate(480) scale(-1 1)' : undefined}
          >
            <rect x="0" y="12" width="11" height="238" fill="#3b2145" />
            <rect
              x="2"
              y="18"
              width="7"
              height="226"
              fill="#5b2a4a"
              opacity=".75"
            />
            <rect x="0" y="12" width="14" height="12" fill={brass} />
            <rect x="0" y="238" width="14" height="12" fill={brass} />
            {list(7).map((i) => (
              <circle
                key={i}
                className={solved ? 'room-bulb' : ''}
                cx="5.5"
                cy={42 + i * 31}
                r="2.4"
                fill={peach}
                style={{ animationDelay: `${(i % 2) * 0.36}s` }}
              />
            ))}
          </g>
        ))}
        <ellipse
          cx="240"
          cy="256"
          rx="232"
          ry="12"
          fill="#f59e0b"
          opacity=".08"
        />
      </g>
      <style>{`@media(prefers-reduced-motion:no-preference){.room-filter{animation:room-filter .9s both}@keyframes room-filter{0%{transform:translateX(0);opacity:.86}100%{transform:translateX(210px);opacity:0}}}`}</style>
      <path d="M0 3H480M0 187H480M0 252H480" stroke={brass} strokeWidth="3" />
      {[false, true].map((back, i) => {
        const selected = view === i || view === 2;
        const current =
          back && comparison && solved
            ? comparison
            : back && design
              ? {
                  ...setup,
                  first: setup.nextfirst,
                  second: setup.nextsecond,
                  third: setup.nextthird,
                  verb: setup.nextverb,
                  complement: setup.nextcomplement,
                }
              : setup;
        return (
          <g
            key={i}
            transform={`translate(${17 + i * 231} 39)`}
            className="ls-game-touch"
            onClick={() => onInspect?.(design ? 'day' : 'view', i)}
          >
            <rect
              x="-3"
              y="-3"
              width="221"
              height="138"
              rx="8"
              fill={selected ? brass : '#8d7078'}
            />
            <g clipPath={`url(#${id}-window)`}>
              <g
                key={`${runs}-${view}`}
                className={selected && !readOnly ? 'room-hinge' : ''}
              >
                <rect width="215" height="132" fill={`url(#${id})`} />
                <g aria-hidden="true" pointerEvents="none">
                  <path
                    d="M18 108Q28 38 107 30Q187 38 197 108"
                    fill="none"
                    stroke={ivory}
                    strokeOpacity=".24"
                    strokeWidth="5"
                  />
                  <path
                    d="M34 108Q42 52 107 45Q173 52 181 108"
                    fill="none"
                    stroke={brass}
                    strokeOpacity=".3"
                    strokeWidth="2.4"
                  />
                  {list(12).map((j) => (
                    <path
                      key={j}
                      d={`M${24 + ((j * 53) % 168)} ${14 + ((j * 29) % 58)}v5m-2.5 -2.5h5`}
                      stroke={ivory}
                      opacity=".55"
                    />
                  ))}
                </g>
                <path
                  d="M35 0L170 126H0L12 0M185 0L52 128H215L204 0"
                  fill={ivory}
                  opacity={back ? 0.1 : 0.21}
                />
                <path d="M0 105H215V132H0Z" fill={`url(#${id}-floor)`} />
                <ellipse
                  cx="107"
                  cy="112"
                  rx="82"
                  ry="13"
                  fill={`url(#${id}-spot)`}
                  aria-hidden="true"
                  pointerEvents="none"
                />
                {list(9).map((j) => (
                  <path
                    key={j}
                    d={`M${j * 27} 105l${(j - 4) * 6} 27`}
                    stroke="#512338"
                    opacity=".6"
                  />
                ))}
                <Props
                  level={level}
                  s={current}
                  back={back}
                  solved={solved}
                  supported={!!supported}
                />
                <g aria-hidden="true" pointerEvents="none">
                  <path
                    d="M78 0H137L186 126H29Z"
                    fill={`url(#${id}-spot)`}
                    opacity={back ? 0.4 : 0.75}
                  />
                  {list(16).map((j) => (
                    <circle
                      key={j}
                      className="room-dust"
                      cx={38 + ((j * 47) % 140)}
                      cy={16 + ((j * 31) % 96)}
                      r={j % 4 === 0 ? 1.9 : 1.2}
                      fill="#fff7cc"
                      opacity=".55"
                      style={{ animationDelay: `${-(j % 7) * 0.71}s` }}
                    />
                  ))}
                  {list(7).map((j) => (
                    <g key={j}>
                      <ellipse
                        cx={28 + j * 26.5}
                        cy="128"
                        rx="12"
                        ry="4.5"
                        fill="#fbbf24"
                        opacity=".22"
                      />
                      <circle
                        cx={28 + j * 26.5}
                        cy="127"
                        r="2.5"
                        fill={peach}
                      />
                    </g>
                  ))}
                </g>
              </g>
              {[false, true].map((right, k) => (
                <g
                  key={k}
                  transform={right ? 'translate(215) scale(-1 1)' : undefined}
                >
                  <path
                    className="room-curtain"
                    d="M0 0H23Q24 39 9 77Q17 92 14 132H0Z"
                    fill={`url(#${id}-v)`}
                  />
                  <g aria-hidden="true" pointerEvents="none">
                    <path
                      d="M6 2Q8 42 5 76Q9 104 7 130M14 2Q16 36 10 70"
                      stroke="#4c0519"
                      strokeWidth="2"
                      fill="none"
                      opacity=".55"
                    />
                    <path
                      d="M10 2Q12 40 8 74"
                      stroke="#fda4af"
                      strokeWidth="1.3"
                      fill="none"
                      opacity=".5"
                    />
                    <circle cx="11" cy="82" r="3" fill={brass} />
                    <path
                      d="M11 85v9m-3 0l3-4 3 4"
                      stroke={brass}
                      strokeWidth="1.8"
                      fill="none"
                    />
                  </g>
                  <path d="M0 77H11" stroke={brass} strokeWidth="5" />
                </g>
              ))}
            </g>
            <Tab
              x={107}
              y={-17}
              text={
                design
                  ? back
                    ? 'Tomorrow'
                    : 'Today'
                  : comparison && solved
                    ? back
                      ? 'First signal'
                      : 'New signal'
                    : back
                      ? 'Backstage'
                      : 'Front view'
              }
              fill={selected ? ivory : ink}
              color={selected ? ink : ivory}
              size={14}
            />
            {[-5, 220].map((x) => (
              <g key={x}>
                <rect
                  x={x - 2}
                  y="43"
                  width="5"
                  height="14"
                  rx="2"
                  fill={ivory}
                />
                <rect
                  x={x - 2}
                  y="80"
                  width="5"
                  height="14"
                  rx="2"
                  fill={ivory}
                />
              </g>
            ))}
          </g>
        );
      })}
      <g aria-hidden="true" pointerEvents="none">
        <rect x="4" y="184" width="472" height="5" rx="2.5" fill="#78350f" />
        {list(25).map((i) => (
          <g key={i}>
            <circle
              cx={12 + i * 19}
              cy="180"
              r={solved ? 7 : 5}
              fill="#fbbf24"
              opacity={solved ? 0.3 : 0.16}
            />
            <path
              d={`M${7 + i * 19} 186h10l-2-5h-6Z`}
              fill={ink}
              stroke={brass}
              strokeWidth=".8"
            />
          </g>
        ))}
      </g>
      {list(25).map((i) => (
        <circle
          key={i}
          className={solved ? 'room-bulb' : ''}
          style={{ animationDelay: `${(i % 2) * 0.36}s` }}
          cx={12 + i * 19}
          cy="180"
          r="2.7"
          fill={solved ? ivory : brass}
          aria-hidden="true"
          pointerEvents="none"
        />
      ))}
      {drums.map((c, i) => {
        if (c.kind !== 'choice') return null;
        const text = String(setup[c.key]);
        const options = c.options;
        const index = options.findIndex((o) => o.value === text);
        const changed =
          solved && comparison && setup[c.key] !== comparison[c.key];
        const size = text.length > 11 ? (drums.length === 5 ? 11 : 12) : 13;
        return (
          <g key={c.key} transform={`translate(${11 + i * span} 194)`}>
            <rect
              width={span - 5}
              height="51"
              rx="8"
              fill={changed ? brass : ivory}
            />
            <g aria-hidden="true" pointerEvents="none">
              <rect
                x="2.5"
                y="2.5"
                width={span - 10}
                height="46"
                rx="6"
                fill="none"
                stroke={brass}
                strokeOpacity=".65"
                strokeWidth="1.4"
              />
              <path
                d={`M6 8H${span - 11}`}
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                opacity=".65"
              />
              <path
                d={`M6 45H${span - 11}`}
                stroke="#92400e"
                strokeWidth="2"
                strokeLinecap="round"
                opacity=".28"
              />
            </g>
            <Lines
              x={span / 2 - 3}
              y={text.length > 11 ? 17 : 22}
              size={size}
              width={drums.length === 5 ? 12 : 22}
              text={text}
              fill={ink}
            />
            {[-1, 1].map((side) => (
              <g
                key={side}
                className="ls-game-touch"
                onClick={() =>
                  onSet(
                    c.key,
                    options[(index + side + options.length) % options.length]
                      .value,
                  )
                }
              >
                <path
                  d="M0 -4L5 0L0 4"
                  stroke={stageRed}
                  fill="none"
                  strokeWidth="2.5"
                  transform={`translate(${span / 2 - 3 + side * 17} 40) scale(${side} 1)`}
                />
                <rect
                  x={side === 1 ? span / 2 : 0}
                  width={span / 2}
                  height="51"
                  fill="transparent"
                />
              </g>
            ))}
          </g>
        );
      })}
      {solved && (
        <g aria-hidden="true" pointerEvents="none">
          {list(22).map((i) => (
            <rect
              key={i}
              className="room-confetti"
              x={i % 2 ? 446 - ((i * 17) % 24) : 12 + ((i * 17) % 24)}
              y={2 + (i % 3) * 3}
              width="5"
              height="9"
              rx="1.5"
              fill={[stageRed, brass, '#2dd4bf', '#f9a8d4', ivory][i % 5]}
              style={{ animationDelay: `${(i % 7) * 0.23}s` }}
            />
          ))}
          {[22, 458].map((x) =>
            [58, 104, 150].map((cy, j) => (
              <g key={x + '-' + cy} transform={`translate(${x} ${cy})`}>
                <path
                  className="room-sparkle"
                  d="M0 -9L2.4 -2.4L9 0L2.4 2.4L0 9L-2.4 2.4L-9 0L-2.4 -2.4Z"
                  fill={j % 2 ? brass : peach}
                  style={{ animationDelay: `${j * 0.22}s` }}
                />
              </g>
            )),
          )}
        </g>
      )}
    </>
  );
}

export function Tools({
  level,
  setup,
  inspection,
  onInspect,
  readOnly,
  outcome,
  supported,
  comparison,
}: SceneProps) {
  const voice = useTomyVoice(false);
  const [hearEdits, setHearEdits] = useState(false);
  const previous = useRef({ setup, level });
  useEffect(() => {
    const last = previous.current;
    previous.current = { setup, level };
    if (!hearEdits || last.level.id !== level.id || readOnly) return;
    const changes = Object.entries(setup).filter(
      ([k, v]) => last.setup[k] !== v,
    );
    if (changes.length === 1) voice.say([String(changes[0][1])]);
  }, [hearEdits, level, readOnly, setup, voice]);
  const view = inspection?.view ?? 2;
  const design = level.mode === 'design';
  const { front, back } = level.goal;
  const directions =
    level.goal.noun === 'panel'
      ? 'size · colour · material'
      : level.goal.noun === 'trunk'
        ? 'age · colour · material'
        : level.goal.noun === 'frame'
          ? 'age · shape · material'
          : level.goal.noun === 'stool'
            ? 'height · shape · material'
            : 'size · colour · material';
  const lines = (design ? ['', 'next'] : ['']).map((prefix) =>
    cue(level, setup, prefix),
  );
  if (readOnly) return null;
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        {['Front view', 'Backstage', 'Read both'].map((v, i) => (
          <button
            type="button"
            key={v}
            aria-pressed={view === i}
            onClick={() => onInspect?.('view', i)}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {[front, back].map(
          (v, i) =>
            (view === 2 || view === i) && (
              <p
                key={i}
                style={{
                  borderInlineStart: '3px solid ' + (i ? stageRed : '#106961'),
                  paddingInlineStart: 8,
                }}
              >
                <strong>{i ? 'Backstage' : 'Front view'}</strong> · {v}
              </p>
            ),
        )}
      </div>
      <div
        className="rounded-xl px-3 py-2"
        style={{ background: '#fff3d4', color: ink }}
      >
        {lines.map(({ line, subject, verb, complement }, i) => (
          <p key={line + i} className="font-bold">
            {design && (i ? 'Tomorrow · ' : 'Today · ')}
            {comparison && outcome === 'solved' ? (
              <>
                The tall red <mark>{setup.third}</mark> tower{' '}
                <mark>{verb}</mark> <mark>{complement}</mark>.
              </>
            ) : (
              <>
                <span style={{ color: '#125968' }}>{subject}</span>
                {verb && (
                  <>
                    {' '}
                    <span style={{ color: stageRed }}>{verb}</span> {complement}
                    .
                  </>
                )}
              </>
            )}
          </p>
        ))}
      </div>
      {design && (
        <div className="flex flex-wrap gap-2">
          {['Today', 'Tomorrow'].map((word, i) => (
            <button
              type="button"
              key={word}
              aria-pressed={(inspection?.day ?? 0) === i}
              onClick={() => onInspect?.('day', i)}
            >
              {word}’s drums
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={hearEdits}
          onClick={() => {
            if (hearEdits) voice.stop();
            setHearEdits(!hearEdits);
          }}
        >
          Hear each edit
        </button>
        <button
          type="button"
          onClick={() => voice.say(lines.map((d) => d.line))}
        >
          Hear the {level.mode === 'cast' ? 'phrase' : 'sentence'}
        </button>
        <button
          type="button"
          onClick={() =>
            voice.say([
              view === 2
                ? `Front view. ${front} Backstage. ${back}`
                : String(view ? back : front),
            ])
          }
        >
          Hear the evidence
        </button>
        {(voice.speaking || voice.loading) && (
          <button type="button" onClick={voice.stop}>
            Stop voice
          </button>
        )}
      </div>
      {voice.failed && (
        <p role="status">Speech is unavailable. Read the full cue above.</p>
      )}
      {(supported || level.stage === 2) && level.mode !== 'light' && (
        <p>
          House order · {directions} · <strong>{level.goal.noun}</strong>
        </p>
      )}
      {level.mode !== 'cast' && wasTested(outcome) && (
        <p>{lines.map((d) => consequence(d.verb)).join(' ')}</p>
      )}
    </div>
  );
}

// A physical proscenium with velvet pleats, a brass footlight rail and working props.
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solids: Solid[] = [];
  const solved = outcome === 'solved';
  const noun = level.goal.noun;
  const gold = { metal: true, rough: 0.29 };
  solids.push(
    box3([0, 0, 0], [4.8, 0.24, 2.25], ink),
    box3([0, 0.123, 0], [4.7, 0.07, 2.18], brass, gold),
    box3(
      [0, 1.23, -0.95],
      [4.56, 2.3, 0.12],
      noun === 'wall' ? '#777785' : '#223957',
    ),
    box3([0, 2.38, -0.06], [4.85, 0.15, 1.95], stageRed),
    box3([0, 2.27, 0.9], [4.74, 0.11, 0.1], brass, gold),
  );
  for (let j = 0; j < 11; j++) {
    solids.push(
      box3(
        [(j - 5) * 0.42, 0.18, -0.03],
        [0.41, 0.08, 2.05],
        j % 2 ? '#ae6443' : '#b36d4e',
      ),
      ball3([(j - 5) * 0.39, 0.235, 1.04], 0.096, peach, { glow: 0.7 }),
      ball3([(j - 5) * 0.4, 2.24, 0.83], 1, stageRed, {
        size: [0.62, 0.37, 0.24],
      }),
    );
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const pos = sign * (1.78 + 0.094 * i);
      solids.push(
        disc3(
          [pos, 1.24, 0.66 + (i % 2) * 0.09],
          0.192,
          2.07,
          i % 2 ? '#8b173b' : '#d33753',
          { taper: 1.16 },
        ),
        box3([pos, 1, 0.83], [0.134, 0.11, 0.1], brass, gold),
      );
    }
    solids.push(
      box3([sign * 2.34, 1.26, 0.72], [0.096, 2.21, 0.23], ink),
      disc3([sign * 2.34, 0.28, 0.72], 0.24, 0.17, brass, gold),
    );
  }
  const wood = '#8b4a2c',
    glass = '#42b3da';
  const frame = (x: number, width: number, height: number, color: string) => {
    for (const side of [-1, 1]) {
      solids.push(
        box3([x + (side * width) / 2, 0.99, 0], [0.067, height, 0.09], color),
        box3([x, 0.99 + (side * height) / 2, 0], [width, 0.067, 0.09], color),
      );
    }
  };
  if (noun === 'tower') {
    const signal = solved ? setup.complement : null;
    for (const side of [-1, 1]) {
      const x = side * 0.76;
      const paper = side === -1;
      const active = signal && paper === (setup.third === 'paper');
      const lamp = active && signal === 'a lighthouse';
      const mast = active
        ? signal === 'a radio mast'
        : !paper && level.mode !== 'design';
      solids.push(
        disc3([x, 0.31, 0.04], 1.19, 0.19, paper ? '#138291' : '#337560', {
          sides: 8,
          taper: 0.87,
        }),
      );
      if (lamp) {
        for (let i = 0; i < 5; i++)
          solids.push(
            disc3(
              [x, 0.51 + i * 0.214, 0.04],
              0.56 - 0.045 * i,
              0.219,
              i % 2 ? stageRed : ivory,
              { taper: 0.91 },
            ),
          );
        solids.push(
          disc3([x, 1.57, 0.04], 0.57, 0.07, ink),
          disc3([x, 1.74, 0.04], 0.34, 0.28, '#fff7bf', { glow: 0.85 }),
          {
            shape: 'cone',
            at: [x, 1.96, 0.04],
            size: [0.62, 0.26, 0.62],
            color: stageRed,
          },
          {
            shape: 'cone',
            at: [x - 0.32, 1.74, 0.48],
            turn: [-36, -90],
            color: '#ffec9c',
            size: [0.66, 1.16, 0.66],
            clear: 0.59,
            glow: 0.32,
          },
        );
      } else if (paper) {
        solids.push(
          box3([x, 0.99, 0], [0.41, 1.2, 0.4], '#e84944', { turn: [23, 0] }),
        );
        for (const j of list(4))
          solids.push(
            box3([x, 0.61 + j * 0.22, 0], [0.43, 0.025, 0.42], '#ffb190', {
              turn: [23, 0],
            }),
          );
      } else {
        for (const sign of [-1, 1])
          for (const z of [-1, 1]) {
            solids.push(
              stick(
                [x + sign * 0.31, 0.39, z * 0.21],
                [x + sign * 0.056, 1.67, z * 0.045],
                0.046,
                '#fa504b',
                gold,
              ),
            );
            for (const j of list(4))
              solids.push(
                stick(
                  [
                    x + sign * (0.31 - 0.064 * j),
                    0.39 + j * 0.32,
                    z * (0.21 - 0.041 * j),
                  ],
                  [
                    x - sign * (0.246 - 0.064 * j),
                    0.71 + j * 0.32,
                    z * (0.169 - 0.041 * j),
                  ],
                  0.031,
                  '#fe7666',
                  gold,
                ),
              );
          }
      }
      if (mast) {
        solids.push(
          stick([x, 1.54, 0], [x, 2.02, 0], 0.032, ivory),
          ball3([x, 2.025, 0], 0.1, active ? '#ffe3a5' : brass, {
            glow: active ? 0.95 : 0.14,
          }),
        );
        for (let j = 0; j < 3; j++)
          solids.push(
            box3(
              [x, 1.72 + 0.1 * j, 0],
              [0.55 - 0.09 * j, 0.033, 0.033],
              ivory,
            ),
          );
      }
    }
  } else if (noun === 'panel' || noun === 'disc') {
    [-1, 1].forEach((sign) => {
      const x = sign * 0.72;
      const r = sign === -1 && noun === 'panel' ? 0.89 : 1.15;
      if (noun === 'disc' && solved && setup.third === 'paper' && sign === 1) {
        for (let j = -5; j <= 5; j++)
          solids.push(
            box3(
              [
                x + 0.46 * Math.sin(j * 0.21),
                0.56 + 0.46 * Math.cos(j * 0.21),
                j * 0.009,
              ],
              [0.16, 0.94, 0.039],
              j % 2 ? '#7ac7ef' : '#4898cc',
              { turn: [0, 0, -j * 12] },
            ),
          );
      } else {
        solids.push(
          disc3([x, 0.98, 0.06], r, 0.08, glass, {
            turn: [0, 90],
            rough: 0.11,
            clear: noun === 'panel' || sign < 0 ? 0.42 : 0,
          }),
          {
            shape: 'torus',
            at: [x, 0.98, 0.06],
            size: [r + 0.046, 0.048, r + 0.046],
            turn: [0, 90],
            color: brass,
            metal: true,
          },
        );
      }
      solids.push(
        box3([x, 0.48, -0.13], [0.092, 0.53, 0.14], wood),
        box3([x, 0.26, 0], [0.8, 0.11, 0.49], wood),
      );
    });
  } else if (noun === 'wall' || noun === 'room') {
    frame(0, 1.86, 1.41, brass);
    solids.push(
      box3(
        [0, 1, -0.08],
        [1.87, 1.46, 0.08],
        noun === 'room' ? glass : '#88868a',
        { rough: 0.09, metal: noun === 'room' },
      ),
    );
    if (noun === 'wall') {
      solids.push(
        disc3([-0.82, 1.72, 0.54], 0.39, 0.43, ink, { turn: [-60, 66] }),
        box3([0, 0.99, 0.08], [1.78, 1.32, 0.018], '#ffbe42', {
          clear: 0.42,
          glow: 0.21,
        }),
      );
    }
  } else if (noun === 'trunk') {
    for (const side of [-1, 1]) {
      const x = 0.72 * side;
      solids.push(
        box3([x, 0.54, 0], [1.15, 0.63, 0.78], wood),
        box3([x, 0.93, 0], [1.17, 0.21, 0.81], '#ab5c33'),
        box3([x, 0.8, 0.414], [0.17, 0.19, 0.072], brass, gold),
      );
      for (const side of [-1, 1])
        solids.push(box3([x + 0.39 * side, 0.62, 0], [0.069, 0.85, 0.84], ink));
    }
    if (solved)
      solids.push(
        box3([-0.72, 1.08, 0.15], [0.8, 0.027, 0.93], ivory, { turn: [9, 7] }),
      );
  } else if (noun === 'stool' || noun === 'platform') {
    for (const x of noun === 'stool' ? [-0.67, 0.67] : [0]) {
      const w = noun === 'stool' ? 0.88 : 2.36;
      solids.push(
        x < 0
          ? disc3([x, 0.86, 0], w, 0.11, wood)
          : box3([x, 0.86, 0], [w, 0.11, 0.81], wood),
      );
      for (const dx of [-1, 1])
        for (const dz of [-1, 1])
          solids.push(
            stick(
              [x + dx * 0.3 * w, 0.81, dz * 0.19],
              [x + dx * 0.36 * w, 0.23, dz * 0.28],
              0.088,
              wood,
            ),
          );
    }
    if (noun === 'platform')
      list(18).forEach((i) =>
        solids.push(
          ball3(
            [
              1.39 * Math.sin(i * 2),
              0.5 + ((i * 7) % 17) * 0.092,
              -0.6 + ((i * 11) % 9) * 0.127,
            ],
            0.046,
            ivory,
          ),
        ),
      );
  } else if (noun === 'frame') {
    frame(-0.75, 0.99, 1, wood);
    solids.push({
      shape: 'torus',
      at: [0.75, 1, 0],
      size: [0.89, 0.09, 1.4],
      color: wood,
      turn: [0, 90],
    });
    if (solved)
      solids.push(
        ball3([0.75, 1, 0], 1, ivory, { size: [0.79, 1.31, 0.12], glow: 0.44 }),
      );
  } else if (noun === 'seats') {
    for (let row = 0; row < 3; row++)
      for (let j = 0; j < 6; j++) {
        const x = (j - 2.5) * 0.49,
          z = 0.61 - row * 0.56,
          h = 0.43 + row * 0.25;
        solids.push(
          box3([x, h, z], [0.425, 0.12, 0.38], stageRed),
          box3([x, h + 0.2, z - 0.2], [0.43, 0.55, 0.12], '#d24552', {
            turn: [0, -9],
          }),
          disc3([x, (h + 0.18) / 2, z], 0.11, h - 0.18, ink),
        );
      }
  } else if (noun === 'sheet' && solved) {
    solids.push(
      disc3([0, 0.53, 0], 1, 0.43, ivory, {
        size: [1.69, 0.43, 0.48],
        taper: 1.51,
        sides: 6,
      }),
      stick([0, 0.43, 0.07], [0, 1.99, 0.07], 0.04, wood),
      disc3([-0.32, 1.28, 0.09], 1, 0.04, '#fffaff', {
        sides: 3,
        turn: [0, 90],
        size: [1.35, 0.041, 1.24],
      }),
      disc3([0.44, 1.23, 0.12], 1, 0.05, '#ffd093', {
        sides: 3,
        turn: [0, 90],
        size: [0.99, 0.041, 1.11],
      }),
    );
  } else if (noun === 'screen' && solved) {
    solids.push(
      box3([0, 1.28, 0], [0.86, 0.86, 0.05], '#43be79', { turn: [0, 0, 45] }),
      box3([0, 1.25, 0.06], [0.028, 1.29, 0.05], ivory),
      box3([0, 1.28, 0.06], [1.28, 0.028, 0.05], ivory),
      stick([0, 0.69, 0], [-0.65, 0.25, 0.27], 0.021, brass),
    );
  } else {
    for (const x of [-0.69, 0.69]) {
      frame(x, 0.82, 1.39, wood);
      solids.push(
        box3(
          [x, 0.99, 0],
          [0.79, 1.37, 0.056],
          noun === 'sheet' ? ivory : '#3db471',
        ),
      );
    }
  }
  // Proscenium arch, painted backdrop, side flats and footlight housings.
  for (let j = 0; j < 11; j++) {
    const a1 = (j * Math.PI) / 11,
      a2 = ((j + 1) * Math.PI) / 11;
    solids.push(
      stick(
        [2.42 * Math.cos(a1), 0.72 + 1.78 * Math.sin(a1), 0.98],
        [2.42 * Math.cos(a2), 0.72 + 1.78 * Math.sin(a2), 0.98],
        0.085,
        brass,
        { metal: true, rough: 0.25, glow: 0.18 },
      ),
    );
  }
  for (const sign of [-1, 1]) {
    solids.push(
      box3([sign * 2.42, 2.42, 0.9], [0.34, 0.18, 0.3], brass, gold),
      box3([sign * 2.42, 0.3, 0.9], [0.36, 0.2, 0.32], brass, gold),
      box3(
        [sign * 2.02, 1.22, -0.62],
        [0.72, 1.92, 0.07],
        sign < 0 ? '#31556e' : '#5b3358',
        {
          turn: [0, sign * -24],
        },
      ),
      ball3([sign * 2.02, 1.62, -0.56], 1, sign < 0 ? '#fde68a' : '#f9a8d4', {
        size: [0.34, 0.34, 0.05],
        glow: 0.35,
      }),
      {
        shape: 'cone',
        at: [sign * 0.72, 1.55, 0.42],
        turn: [sign * 18, 0, sign * -12],
        color: '#ffec9c',
        size: [1.05, 1.9, 1.05],
        clear: 0.78,
        glow: 0.2,
      },
    );
  }
  solids.push(
    ball3([1.55, 2.02, -0.86], 1, '#fef3c7', {
      size: [0.4, 0.4, 0.07],
      glow: 0.7,
    }),
    disc3([1.55, 2.02, -0.9], 0.82, 0.03, brass, {
      turn: [0, 90],
      clear: 0.6,
      glow: 0.32,
    }),
  );
  list(14).forEach((j) =>
    solids.push(
      ball3(
        [-2.05 + ((j * 61) % 41) * 0.1, 1.55 + ((j * 29) % 8) * 0.1, -0.86],
        0.04,
        ivory,
        {
          glow: 0.6,
        },
      ),
    ),
  );
  for (let j = 0; j < 11; j++)
    solids.push(
      disc3([(j - 5) * 0.39, 0.17, 1.04], 0.17, 0.09, ink, { metal: true }),
    );
  if (solved)
    list(18).forEach((j) =>
      solids.push(
        box3(
          [-2.15 + ((j * 47) % 43) * 0.1, 1.85 + ((j * 31) % 6) * 0.09, 0.72],
          [0.07, 0.12, 0.02],
          [stageRed, brass, '#2dd4bf', '#f9a8d4', ivory][j % 5],
          { turn: [j * 23, j * 17, j * 31], glow: 0.25 },
        ),
      ),
    );
  return {
    solids,
    lighting: 'stage',
    sky: '#27162c',
    horizon: '#9f4147',
    focus: [0, 1.1, 0],
    distance: 6.45,
    lamps: [
      { at: [-1.07, 2, 1.33], color: '#ffdcaa', power: 3.3 },
      { at: [1.33, 1.98, 0.9], color: '#c2dfff', power: 2.4 },
      { at: [0, 0.45, 1.65], color: '#ffb86b', power: 1.7 },
      { at: [0, 2.55, 0.35], color: '#fff3c4', power: 2 },
    ],
  };
}

export function Opening() {
  const id = useSvgId('wings');
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#111d4d" />
          <stop offset=".65" stopColor="#694677" />
          <stop offset="1" stopColor="#ee8583" />
        </linearGradient>
        <linearGradient id={id + '-cloth'}>
          <stop stopColor="#76172e" />
          <stop offset=".5" stopColor="#e14951" />
          <stop offset="1" stopColor="#711332" />
        </linearGradient>
        <radialGradient id={id + '-light'}>
          <stop stopColor="#fff9c1" />
          <stop offset=".48" stopColor="#ffcf62" stopOpacity=".65" />
          <stop offset="1" stopColor="#ff996b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <style>{`@media(prefers-reduced-motion:no-preference){.wings-glow{animation:wings-glow 1.35s ease both}.wings-drape{animation:wings-drape 1.77s cubic-bezier(.35,0,.2,1) both}.wings-dust{animation:wings-dust 5s ease-in-out infinite alternate}@keyframes wings-dust{from{transform:translate(0,-3px);opacity:.2}55%{opacity:.9}to{transform:translate(6px,8px);opacity:.35}}@keyframes wings-glow{from{opacity:.08}57%{opacity:1}100%{opacity:.9}}@keyframes wings-drape{0%,34%{transform:translateX(0)}100%{transform:translateX(237px)}}}`}</style>
      <rect width="480" height="180" fill={ink} />
      <g aria-hidden="true" pointerEvents="none">
        <path d="M0 9Q240 -10 480 9V0H0Z" fill={stageRed} />
        {list(25).map((i) => (
          <circle
            key={i}
            cx={10 + i * 19.2}
            cy="5"
            r="2.4"
            fill={i % 2 ? peach : brass}
          />
        ))}
        {list(18).map((i) => (
          <circle
            key={i}
            className="wings-dust"
            cx={24 + ((i * 53) % 432)}
            cy={26 + ((i * 37) % 112)}
            r={i % 4 === 0 ? 1.9 : 1.2}
            fill="#fff7cc"
            opacity=".6"
            style={{ animationDelay: `${-(i % 7) * 0.68}s` }}
          />
        ))}
      </g>
      <rect x="8" y="10" width="226" height="141" rx="7" fill={`url(#${id})`} />
      {list(18).map((j) => (
        <path
          key={j}
          d={`M${28 + ((j * 59) % 185)} ${26 + ((j * 37) % 92)}v6m-3 -3h6`}
          stroke={ivory}
          opacity=".82"
        />
      ))}
      <circle cx="122" cy="78" r="40" fill="#b4a6a3" />
      <g className="wings-glow">
        <circle cx="122" cy="78" r="82" fill={`url(#${id}-light)`} />
        <circle cx="122" cy="78" r="40" fill="#fff8c1" />
        <path
          d="M97 56Q75 84 105 105"
          fill="none"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <path d="M7 104Q72 150 143 130T236 109V151H8Z" fill="#322748" />
      <rect x="246" y="10" width="226" height="141" rx="7" fill="#3a2a47" />
      <path d="M246 125H472V151H246Z" fill="#965549" />
      <path
        d="M251 29H462M265 24V129M449 22V131"
        stroke="#bb8753"
        strokeWidth="5"
      />
      <path
        d="M277 29L311 37V133L277 125Z"
        fill={ivory}
        stroke="#f5b263"
        strokeWidth="3"
      />
      <path d="M285 31V126M300 36V130" stroke="#e4c59a" strokeWidth="3" />
      <ellipse
        cx="294"
        cy="79"
        rx="10"
        ry="35"
        fill="#fce893"
        stroke="#d9a25d"
      />
      <path
        d="M387 72L310 39V125L387 88Z"
        fill="#ffda7d"
        opacity=".73"
        className="wings-glow"
      />
      <path
        d="M407 88V119L378 142M407 117L435 142M407 119V146"
        fill="none"
        stroke={ink}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M390 59H429L437 69V91L428 98H390Z"
        fill="#344d68"
        stroke="#16172f"
        strokeWidth="3"
      />
      <path
        d="M399 70H426M399 78H426M399 86H426"
        stroke="#7891a2"
        strokeWidth="3"
      />
      <path
        d="M391 66L373 54V103L391 92Z"
        fill="#bd7148"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse
        cx="374"
        cy="78"
        rx="6"
        ry="24"
        fill="#fff6b6"
        stroke={brass}
        strokeWidth="3"
      />
      <g className="wings-drape" style={{ transform: 'translateX(237px)' }}>
        {list(12).map((i) => (
          <rect
            key={i}
            x={242 + i * 20}
            width="21"
            height="152"
            fill={`url(#${id}-cloth)`}
          />
        ))}
      </g>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${i * 238})`}>
          {[-1, 1].map((side) => (
            <g
              key={side}
              transform={side === 1 ? 'translate(241) scale(-1 1)' : undefined}
            >
              <path
                d="M0 0H55Q49 50 23 91Q35 124 27 152H0Z"
                fill={`url(#${id}-cloth)`}
              />
              <path
                d="M4 90H23M27 92Q42 111 36 126"
                stroke={brass}
                strokeWidth="5"
                fill="none"
              />
            </g>
          ))}
          {list(5).map((j) => (
            <path
              key={j}
              d={`M${j * 48} 0h48v10q-24 25 -48 0Z`}
              fill={stageRed}
              stroke="#ed8c5f"
              strokeWidth="1.5"
            />
          ))}
          <Label x={120} y={170} fill={ivory} size={15}>
            {i ? 'From the wings' : 'From the seats'}
          </Label>
        </g>
      ))}
    </>
  );
}
