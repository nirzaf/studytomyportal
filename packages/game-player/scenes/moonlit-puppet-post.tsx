import { useEffect, useRef, useState } from 'react';
import {
  MARKS,
  NOUN_PAIRS,
  PLACE_NAMES,
  checkSendWellFormed,
  formatSentence,
  type MarkId,
} from '@studytomy/game-engine/moonlit-puppet-post';
import type { Model3D, Solid } from '../three-d/model';
import {
  Label,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

/**
 * The Moonlit Puppet Post — travelling paper theatre with three open-front
 * wooden travel cases (A Shell, B Bell, C Drum) and crimson velvet curtains.
 * All <defs> IDs are prefixed with `mpp-`.
 */

const CASES = [
  {
    id: 'A',
    label: 'A',
    name: 'Shell',
    x: 84,
    wood: '#6e4b3a',
    trim: '#c7955b',
  },
  {
    id: 'B',
    label: 'B',
    name: 'Bell',
    x: 240,
    wood: '#3b5868',
    trim: '#e0b35c',
  },
  {
    id: 'C',
    label: 'C',
    name: 'Drum',
    x: 396,
    wood: '#5e3d4c',
    trim: '#d98a6c',
  },
] as const;

function TheatreDefs() {
  return (
    <defs>
      <linearGradient id="mpp-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#141e3c" />
        <stop offset="65%" stopColor="#23325b" />
        <stop offset="100%" stopColor="#2e3e6b" />
      </linearGradient>
      <radialGradient id="mpp-moon" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fff7d6" />
        <stop offset="55%" stopColor="#ffd97d" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#ffd97d" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="mpp-curtain" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#6c1a2e" />
        <stop offset="50%" stopColor="#9c2944" />
        <stop offset="100%" stopColor="#611526" />
      </linearGradient>
      <linearGradient id="mpp-stage-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#8d6243" />
        <stop offset="100%" stopColor="#5d3d28" />
      </linearGradient>
      <filter id="mpp-shadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow
          dx="0"
          dy="3"
          stdDeviation="2"
          floodColor="#0b1124"
          floodOpacity="0.5"
        />
      </filter>
    </defs>
  );
}

/** Iconic landmark emblem drawn on each travel case frame. */
function CaseEmblem({
  id,
  x,
  y,
}: {
  id: 'A' | 'B' | 'C';
  x: number;
  y: number;
}) {
  if (id === 'A') {
    return (
      <g transform={`translate(${x} ${y})`}>
        <path
          d="M-7 4q0-10 7-10t7 10z"
          fill="#ffe5c4"
          stroke={ink}
          strokeWidth="1"
        />
        <path d="M-4 4l4-9M4 4L0 -5" stroke="#c08055" strokeWidth="1" />
      </g>
    );
  }
  if (id === 'B') {
    return (
      <g transform={`translate(${x} ${y})`}>
        <path
          d="M-6 4q0-10 6-10t6 10h2v2H-8V4z"
          fill="#ffd166"
          stroke={ink}
          strokeWidth="1"
        />
        <circle cy="7" r="1.6" fill={ink} />
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="7" ry="4" fill="#f7c8a8" stroke={ink} strokeWidth="1" />
      <path
        d="M-7 0v5q7 4 14 0V0"
        fill="#d45d4a"
        stroke={ink}
        strokeWidth="1"
      />
    </g>
  );
}

/** Bespoke folded-origami puppet silhouette. */
function Puppet({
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
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      filter="url(#mpp-shadow)"
    >
      {kind === 'star' && (
        <polygon
          points="0,-13 3.8,-4.2 13,-3.8 5.8,2.2 8.2,11.5 0,6.4 -8.2,11.5 -5.8,2.2 -13,-3.8 -3.8,-4.2"
          fill="#ffd966"
          stroke={ink}
          strokeWidth="1.4"
        />
      )}
      {kind === 'fox' && (
        <g>
          <polygon
            points="-9,-4 -11,-14 -2,-8"
            fill="#e86f34"
            stroke={ink}
            strokeWidth="1.3"
          />
          <polygon
            points="9,-4 11,-14 2,-8"
            fill="#e86f34"
            stroke={ink}
            strokeWidth="1.3"
          />
          <polygon
            points="-10,-3 10,-3 0,10"
            fill="#f28444"
            stroke={ink}
            strokeWidth="1.3"
          />
          <polygon points="-4,5 4,5 0,10" fill="#fff4e6" />
          <circle cx="-3.5" cy="-1" r="1.2" fill={ink} />
          <circle cx="3.5" cy="-1" r="1.2" fill={ink} />
        </g>
      )}
      {kind === 'mouse' && (
        <g>
          <circle
            cx="-7"
            cy="-8"
            r="5"
            fill="#c9cdd4"
            stroke={ink}
            strokeWidth="1.2"
          />
          <circle
            cx="7"
            cy="-8"
            r="5"
            fill="#c9cdd4"
            stroke={ink}
            strokeWidth="1.2"
          />
          <ellipse
            cy="1"
            rx="9"
            ry="7"
            fill="#d9dde4"
            stroke={ink}
            strokeWidth="1.3"
          />
          <circle cx="-3" cy="-1" r="1.1" fill={ink} />
          <circle cx="3" cy="-1" r="1.1" fill={ink} />
          <circle cx="0" cy="3" r="1.5" fill="#e07a94" />
        </g>
      )}
      {kind === 'goose' && (
        <g>
          <path
            d="M-8 6q0-12 8-12h4q2-8 6-6l-2 5q5 5 0 13z"
            fill="#f8f6f0"
            stroke={ink}
            strokeWidth="1.3"
          />
          <polygon
            points="9,-11 15,-9 9,-7"
            fill="#f09238"
            stroke={ink}
            strokeWidth="1"
          />
          <circle cx="7" cy="-10" r="1" fill={ink} />
        </g>
      )}
      {kind === 'kite' && (
        <g>
          <polygon
            points="0,-13 9,-1 0,11 -9,-1"
            fill="#4cb5ab"
            stroke={ink}
            strokeWidth="1.3"
          />
          <path d="M0 -13v24M-9 -1h18" stroke="#fff6de" strokeWidth="1.2" />
          <path
            d="M0 11q-4 5 2 8"
            fill="none"
            stroke="#ffd166"
            strokeWidth="1.6"
          />
        </g>
      )}
      {kind === 'owl' && (
        <g>
          <ellipse
            cy="1"
            rx="9"
            ry="11"
            fill="#9c7a5c"
            stroke={ink}
            strokeWidth="1.3"
          />
          <polygon
            points="-7,-8 -10,-14 -3,-10"
            fill="#7c5d43"
            stroke={ink}
            strokeWidth="1.1"
          />
          <polygon
            points="7,-8 10,-14 3,-10"
            fill="#7c5d43"
            stroke={ink}
            strokeWidth="1.1"
          />
          <circle
            cx="-3.5"
            cy="-2"
            r="2.8"
            fill="#fff8dc"
            stroke={ink}
            strokeWidth="1"
          />
          <circle
            cx="3.5"
            cy="-2"
            r="2.8"
            fill="#fff8dc"
            stroke={ink}
            strokeWidth="1"
          />
          <circle cx="-3.5" cy="-2" r="1.2" fill={ink} />
          <circle cx="3.5" cy="-2" r="1.2" fill={ink} />
          <polygon points="0,1 -2,4 2,4" fill="#e89b38" />
        </g>
      )}
    </g>
  );
}

function PuppetGroup({
  noun,
  count,
  mark,
  offsetX = 0,
}: {
  noun: string;
  count: number;
  mark: MarkId;
  offsetX?: number;
}) {
  const m = MARKS[mark];
  const spread = count === 1 ? [0] : count === 2 ? [-13, 13] : [-20, 0, 20];
  const s = count >= 3 ? 0.8 : 0.92;
  return (
    <g>
      {spread.map((dx, i) => (
        <Puppet key={i} kind={noun} x={m.x + offsetX + dx} y={m.y} scale={s} />
      ))}
    </g>
  );
}

function TheatreStage({
  showGaps,
  highlightMarks,
  onMarkClick,
  children,
}: {
  showGaps: boolean;
  highlightMarks?: ReadonlySet<MarkId>;
  onMarkClick?: (mark: MarkId) => void;
  children?: React.ReactNode;
}) {
  return (
    <>
      <TheatreDefs />
      <rect width="480" height="260" fill="url(#mpp-sky)" />
      {/* Golden crescent moon glow */}
      <circle cx="428" cy="40" r="46" fill="url(#mpp-moon)" />
      <path d="M424 22a16 16 0 1 0 14 23a12 12 0 1 1-14-23z" fill="#fff2b5" />
      {/* Twinkling stars outside case zone */}
      {[
        [145, 28],
        [185, 42],
        [298, 26],
        [345, 44],
        [44, 48],
      ].map(([sx, sy]) => (
        <circle
          key={`${sx}-${sy}`}
          cx={sx}
          cy={sy}
          r="1.8"
          fill="#fff6d0"
          opacity="0.85"
        />
      ))}
      {/* Stage floor */}
      <rect
        x="0"
        y="190"
        width="480"
        height="70"
        fill="url(#mpp-stage-floor)"
      />
      <line
        x1="0"
        y1="190"
        x2="480"
        y2="190"
        stroke="#c89a64"
        strokeWidth="2.5"
      />
      {/* Three raised open-front travel cases */}
      {CASES.map((c) => {
        const left = c.x - 42;
        return (
          <g key={c.id} filter="url(#mpp-shadow)">
            {/* Case legs raising base off floor */}
            <rect x={left + 4} y="156" width="8" height="34" fill="#3a2619" />
            <rect x={left + 72} y="156" width="8" height="34" fill="#3a2619" />
            {/* Dark under-base bay */}
            <rect
              x={left + 12}
              y="156"
              width="60"
              height="34"
              rx="2"
              fill="#19233d"
              fillOpacity="0.65"
            />
            {/* Main wooden case box */}
            <rect
              x={left}
              y="92"
              width="84"
              height="66"
              rx="4"
              fill={c.wood}
              stroke={c.trim}
              strokeWidth="3"
            />
            {/* Open interior frame */}
            <rect
              x={left + 9}
              y="107"
              width="66"
              height="43"
              rx="2"
              fill="#222e4f"
              stroke={ink}
              strokeWidth="1.5"
            />
            {/* Emblem & letter badge neatly inside the wooden top fascia */}
            <g transform={`translate(${c.x - 16} 99) scale(0.82)`}>
              <CaseEmblem id={c.id} x={0} y={0} />
            </g>
            <rect
              x={c.x + 2}
              y="91"
              width="19"
              height="14"
              rx="3"
              fill="#fff7e2"
              stroke={ink}
              strokeWidth="1.1"
            />
            <Label x={c.x + 11.5} y={102} size={10}>
              {c.label}
            </Label>
          </g>
        );
      })}
      {/* Interactive destination marks */}
      {onMarkClick &&
        (Object.values(MARKS) as (typeof MARKS)[MarkId][])
          .filter((m) => showGaps || m.prep !== 'between')
          .map((m) => {
            const active = highlightMarks?.has(m.id);
            const boxY =
              m.prep === 'on'
                ? m.y - 26
                : m.prep === 'in'
                  ? m.y - 17
                  : m.prep === 'under'
                    ? m.y - 16
                    : m.y - 20;
            const boxH =
              m.prep === 'on'
                ? 34
                : m.prep === 'in' || m.prep === 'under'
                  ? 36
                  : 40;
            return (
              <g
                key={m.id}
                className="ls-game-touch"
                onClick={() => onMarkClick(m.id)}
              >
                <rect
                  x={m.x - 30}
                  y={boxY}
                  width="60"
                  height={boxH}
                  rx="8"
                  fill={active ? '#ffd166' : '#ffffff'}
                  fillOpacity={active ? 0.25 : 0.08}
                  stroke={active ? '#ffd166' : '#dce6f5'}
                  strokeWidth={active ? 2.5 : 1.2}
                  strokeDasharray={active ? undefined : '4 3'}
                />
              </g>
            );
          })}
      {/* Gap labels when unlocked */}
      {showGaps && (
        <>
          <Label x={162} y={160} size={10} fill="#ffe9b0">
            A–B
          </Label>
          <Label x={318} y={160} size={10} fill="#ffe9b0">
            B–C
          </Label>
        </>
      )}
      {children}
      {/* Crimson velvet proscenium drapes */}
      <path
        d="M0 0h480v16q-60 16-120 0t-120 0t-120 0t-120 0z"
        fill="url(#mpp-curtain)"
      />
      <path
        d="M0 0h480v16q-60 16-120 0t-120 0t-120 0t-120 0z"
        fill="none"
        stroke="#e0b35c"
        strokeWidth="1.5"
      />
    </>
  );
}

export function Scene({
  level,
  setup,
  outcome,
  misconception,
  supported,
  runs = 0,
  onSet,
}: SceneProps) {
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  // Remember the latest well-formed delivered scene on Send levels.
  const lastDelivered = useRef<{
    levelId: string;
    run: number;
    mark: MarkId;
    count: number;
    noun: string;
  } | null>(null);
  const [delivered, setDelivered] = useState<{
    mark: MarkId;
    count: number;
    noun: string;
  } | null>(null);

  useEffect(() => {
    if (mode !== 'send') return;
    if (runs === 0) {
      lastDelivered.current = null;
      setDelivered(null);
      return;
    }
    const check = checkSendWellFormed(String(goal.nounKey), setup);
    if (check.valid && lastDelivered.current?.run !== runs) {
      const next = {
        levelId: level.id,
        run: runs,
        mark: check.mark,
        count: Number(setup.count),
        noun: String(goal.nounKey),
      };
      lastDelivered.current = next;
      setDelivered({ mark: next.mark, count: next.count, noun: next.noun });
    }
  }, [mode, level.id, goal.nounKey, runs, setup]);

  if (mode === 'direct') {
    const g1 = String(setup.g1) as MarkId;
    const g2 = 'g2' in setup ? (String(setup.g2) as MarkId) : undefined;
    const overlap = g2 !== undefined && g1 === g2;
    const highlights = new Set<MarkId>([g1, ...(g2 ? [g2] : [])]);

    return (
      <TheatreStage
        showGaps={Boolean(goal.gaps)}
        highlightMarks={highlights}
        onMarkClick={(mark) => onSet('g1', mark)}
      >
        <PuppetGroup
          noun={String(goal.g1Noun)}
          count={Number(goal.g1Count)}
          mark={g1}
          offsetX={overlap ? -12 : 0}
        />
        {g2 && (
          <PuppetGroup
            noun={String(goal.g2Noun)}
            count={Number(goal.g2Count)}
            mark={g2}
            offsetX={overlap ? 12 : 0}
          />
        )}
        {/* Support outlines showing destination surfaces */}
        {supported && (
          <>
            <path
              d="M198 92h84"
              stroke="#ffd166"
              strokeWidth="3"
              strokeDasharray="5 3"
            />
            {Boolean(goal.gaps) && (
              <path
                d="M132 126h14M192 126h-14"
                stroke="#ffd166"
                strokeWidth="2.5"
              />
            )}
          </>
        )}
        {/* Bottom parchment cue bar */}
        <g transform="translate(26, 204)">
          <rect
            width="428"
            height="42"
            rx="8"
            fill="#fff7e2"
            stroke="#c7955b"
            strokeWidth="2"
          />
          <Label x={214} y={18} size={12}>
            {`${String(goal.g1Label)}: ${MARKS[g1].label}`}
          </Label>
          {g2 ? (
            <Label x={214} y={35} size={12}>
              {`${String(goal.g2Label)}: ${MARKS[g2].label}`}
            </Label>
          ) : (
            <Label x={214} y={35} size={11} fill="#506278">
              Tap a case mark or use the controls below
            </Label>
          )}
        </g>
      </TheatreStage>
    );
  }

  if (mode === 'cast') {
    const m1 = String(goal.m1) as MarkId;
    const m2 = String(goal.m2) as MarkId;
    const s1 = formatSentence(
      String(setup.v1),
      Number(setup.c1),
      String(setup.n1),
      MARKS[m1].prep,
      MARKS[m1].place,
    );
    const s2 = formatSentence(
      String(setup.v2),
      Number(setup.c2),
      String(setup.n2),
      MARKS[m2].prep,
      MARKS[m2].place,
    );

    return (
      <TheatreStage showGaps={false}>
        <PuppetGroup
          noun={String(goal.n1Key)}
          count={Number(goal.c1)}
          mark={m1}
        />
        <PuppetGroup
          noun={String(goal.n2Key)}
          count={Number(goal.c2)}
          mark={m2}
        />
        {/* Support count dots */}
        {supported && (
          <g>
            {list(Number(goal.c1)).map((i) => (
              <circle
                key={`d1-${i}`}
                cx={MARKS[m1].x - 14 + i * 14}
                cy={MARKS[m1].y + 18}
                r="4"
                fill="#ffd166"
                stroke={ink}
                strokeWidth="1"
              />
            ))}
            {list(Number(goal.c2)).map((i) => (
              <circle
                key={`d2-${i}`}
                cx={MARKS[m2].x - 14 + i * 14}
                cy={MARKS[m2].y + 18}
                r="4"
                fill="#ffd166"
                stroke={ink}
                strokeWidth="1"
              />
            ))}
          </g>
        )}
        {/* Two cream letter strips */}
        <g transform="translate(22, 198)">
          <rect
            width="436"
            height="24"
            rx="6"
            fill="#fff8e8"
            stroke={solved ? '#1d6b3a' : '#c7955b'}
            strokeWidth="1.8"
          />
          <Label x={218} y={16} size={12} fill={solved ? '#1d6b3a' : ink}>
            {s1}
          </Label>
        </g>
        <g transform="translate(22, 226)">
          <rect
            width="436"
            height="24"
            rx="6"
            fill="#fff8e8"
            stroke={solved ? '#1d6b3a' : '#c7955b'}
            strokeWidth="1.8"
          />
          <Label x={218} y={16} size={12} fill={solved ? '#1d6b3a' : ink}>
            {s2}
          </Label>
        </g>
      </TheatreStage>
    );
  }

  // send mode — Reference scene + live letter strip + second-stage preview
  const refMark = String(goal.mark) as MarkId;
  const nounKey = String(goal.nounKey);
  const [sing] = NOUN_PAIRS[nounKey];
  const check = checkSendWellFormed(nounKey, setup);
  const sentence = check.sentence;
  const errorAtWord = tested && !solved && !check.valid ? check.issue : null;

  return (
    <TheatreStage showGaps={refMark === 'AB' || refMark === 'BC'}>
      <PuppetGroup noun={nounKey} count={Number(goal.count)} mark={refMark} />
      {/* Enacted receiving cast marker when a well-formed misplaced letter was sent */}
      {tested && delivered && delivered.mark !== refMark && (
        <g opacity="0.65">
          <rect
            x={MARKS[delivered.mark].x - 30}
            y={MARKS[delivered.mark].y - 18}
            width="60"
            height="36"
            rx="6"
            fill="none"
            stroke="#ffd166"
            strokeWidth="2.4"
            strokeDasharray="4 3"
          />
          <Label
            x={MARKS[delivered.mark].x}
            y={MARKS[delivered.mark].y + 28}
            size={10}
            fill="#ffd166"
          >
            {`Sent here`}
          </Label>
        </g>
      )}
      {/* Optional teaching count dots on early scaffolded Send levels */}
      {(Boolean(goal.scaffolding) || supported) && (
        <g>
          {list(Number(goal.count)).map((i) => (
            <circle
              key={i}
              cx={MARKS[refMark].x - (Number(goal.count) - 1) * 7 + i * 14}
              cy={MARKS[refMark].y + 18}
              r="3.5"
              fill="#ffd166"
              stroke={ink}
              strokeWidth="1"
            />
          ))}
        </g>
      )}
      {/* Cream parchment letter strip */}
      <g transform="translate(20, 198)">
        <rect
          width="440"
          height="50"
          rx="8"
          fill="#fff8e8"
          stroke={
            solved
              ? '#1d6b3a'
              : errorAtWord || misconception === 'landmark-count'
                ? '#c93a2b'
                : '#c7955b'
          }
          strokeWidth="2.2"
        />
        <Label x={220} y={20} size={12} fill={solved ? '#1d6b3a' : ink}>
          {sentence}
        </Label>
        <Label x={220} y={39} size={11} fill="#4d5d73">
          {solved
            ? `Stamped & matched! Both stages show ${goal.count} ${Number(goal.count) === 1 ? sing : NOUN_PAIRS[nounKey][1]}.`
            : errorAtWord
              ? `Letter creased at the ${errorAtWord} — check agreement before sending.`
              : `Destination: ${PLACE_NAMES[String(setup.place)] ?? ''}`}
        </Label>
      </g>
    </TheatreStage>
  );
}

const box = (
  at: Solid['at'],
  size: Solid['size'],
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ shape: 'box', at, size, color, ...extra });

/** The Moonlit Puppet Post as a tabletop 3D puppet theatre. */
export function model({ level, setup }: ModelProps): Model3D {
  const solids: Solid[] = [
    // Theatre floor
    box([0, -0.05, 0], [3.8, 0.1, 1.9], '#6e4b3a'),
    // Brass stage lip trim
    box([0, 0.01, 0.94], [3.8, 0.04, 0.05], '#e0b35c', { metal: true }),
    // Backdrop night sky
    box([0, 0.85, -0.82], [3.8, 1.8, 0.08], '#1c2a52'),
    // Glowing moon disc against backdrop
    {
      shape: 'cylinder',
      at: [1.3, 1.32, -0.74],
      size: [0.34, 0.06, 0.34],
      color: '#ffe899',
      glow: 0.75,
      turn: [0, 90],
    },
    // Crimson velvet proscenium valance + supporting side curtain pillars
    box([0, 1.66, 0.65], [3.8, 0.24, 0.14], '#8c223b'),
    box([0, 1.53, 0.65], [3.8, 0.04, 0.16], '#e0b35c', { metal: true }),
    box([-1.8, 0.82, 0.65], [0.22, 1.66, 0.18], '#7c1d34'),
    box([1.8, 0.82, 0.65], [0.22, 1.66, 0.18], '#7c1d34'),
  ];

  // Three raised wooden travel cases with dark recessed front interiors
  const caseX: Record<string, number> = { A: -1.05, B: 0, C: 1.05 };
  const caseColor: Record<string, string> = {
    A: '#7a523e',
    B: '#3b5868',
    C: '#684152',
  };
  const caseTrim: Record<string, string> = {
    A: '#c7955b',
    B: '#e0b35c',
    C: '#d98a6c',
  };
  for (const id of ['A', 'B', 'C'] as const) {
    const cx = caseX[id];
    // Legs raising case off stage floor
    solids.push(box([cx - 0.28, 0.18, 0], [0.08, 0.36, 0.56], '#3a2619'));
    solids.push(box([cx + 0.28, 0.18, 0], [0.08, 0.36, 0.56], '#3a2619'));
    // Outer wooden travel case
    solids.push(box([cx, 0.62, 0], [0.7, 0.52, 0.56], caseColor[id]));
    // Recessed open front bay
    solids.push(box([cx, 0.61, 0.24], [0.54, 0.36, 0.1], '#1d2744'));
    // Top roof trim & brass plaque
    solids.push(
      box([cx, 0.89, 0], [0.74, 0.04, 0.6], caseTrim[id], { metal: true }),
    );
    solids.push(box([cx, 0.84, 0.28], [0.16, 0.08, 0.04], '#fff7e2'));
  }

  const markPos = (id: MarkId): [number, number, number] => {
    const m = MARKS[id];
    const x =
      m.place === 'A'
        ? -1.05
        : m.place === 'B'
          ? 0
          : m.place === 'C'
            ? 1.05
            : m.place === 'AB'
              ? -0.525
              : 0.525;
    const y =
      m.prep === 'on'
        ? 1.03
        : m.prep === 'in'
          ? 0.61
          : m.prep === 'under'
            ? 0.16
            : 0.61;
    const z = m.prep === 'in' ? 0.32 : 0.24;
    return [x, y, z];
  };

  const puppetColor: Record<string, string> = {
    star: '#ffd966',
    fox: '#e86f34',
    mouse: '#d9dde4',
    goose: '#f8f6f0',
    kite: '#4cb5ab',
    owl: '#a68262',
  };

  const addGroup = (noun: string, count: number, mark: MarkId) => {
    const [x, y, z] = markPos(mark);
    list(count).forEach((i) => {
      const dx = count === 1 ? 0 : (i - (count - 1) / 2) * 0.18;
      // Pedestal disc/token backing so puppets pop cleanly inside dark bays
      solids.push({
        shape: 'cylinder',
        at: [x + dx, y, z - 0.03],
        size: [0.22, 0.04, 0.22],
        color: '#ffd166',
        glow: 0.25,
        turn: [0, 90],
      });
      solids.push({
        shape: 'sphere',
        at: [x + dx, y, z + 0.02],
        size: [0.16, 0.16, 0.12],
        color: puppetColor[noun] ?? '#ffd966',
        glow: noun === 'star' ? 0.45 : 0.1,
      });
    });
  };

  if (level.mode === 'direct') {
    addGroup(
      String(level.goal.g1Noun),
      Number(level.goal.g1Count),
      String(setup.g1) as MarkId,
    );
    if ('g2' in setup) {
      addGroup(
        String(level.goal.g2Noun),
        Number(level.goal.g2Count),
        String(setup.g2) as MarkId,
      );
    }
  } else if (level.mode === 'cast') {
    addGroup(
      String(level.goal.n1Key),
      Number(level.goal.c1),
      String(level.goal.m1) as MarkId,
    );
    addGroup(
      String(level.goal.n2Key),
      Number(level.goal.c2),
      String(level.goal.m2) as MarkId,
    );
  } else {
    addGroup(
      String(level.goal.nounKey),
      Number(level.goal.count),
      String(level.goal.mark) as MarkId,
    );
  }

  return {
    solids,
    focus: [0, 0.65, 0],
    distance: 4.1,
    sky: '#1c2a52',
  };
}
