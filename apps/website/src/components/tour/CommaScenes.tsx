import type { ReactNode } from 'react';
import type { SceneName } from '@/content/tour/sentences';

const NAVY = '#01304c';
const INK = '#1a2329';
const ORANGE = '#f27b1f';
const RED = '#d52927';
const CREAM = '#fff4e8';

type Mood = 'happy' | 'alarm' | 'sad' | 'talk' | 'asleep';
type Hair = 'bun' | 'short' | 'plaits';

/** A head centred on 0,0. Moods change the eyes, brows and mouth only. */
function Head({ skin, hair, mood, size = 1 }: { skin: string; hair: Hair; mood: Mood; size?: number }) {
  return (
    <g transform={`scale(${size})`}>
      {hair === 'bun' && <circle cx={14} cy={-41} r={15} fill={INK} />}
      {hair === 'plaits' && <path d="M-29 4 C-48 20 -42 44 -34 56 M29 4 C48 20 42 44 34 56" stroke={INK} strokeWidth={12} strokeLinecap="round" fill="none" />}
      <circle cx={-31} cy={5} r={7} fill={skin} />
      <circle cx={31} cy={5} r={7} fill={skin} />
      <path d="M-31 -4 C-31 -44 31 -44 31 -4 C31 26 17 38 0 38 C-17 38 -31 26 -31 -4 Z" fill={skin} />
      {hair === 'short'
        ? <path d="M-33 2 C-41 -50 41 -50 33 2 C30 -10 25 -17 18 -19 C4 -12 -14 -12 -22 -20 C-28 -14 -31 -8 -33 2 Z" fill={INK} />
        : <path d="M-34 4 C-42 -50 42 -50 34 4 C30 -10 20 -24 0 -27 C-20 -24 -30 -10 -34 4 Z" fill={INK} />}
      {mood === 'asleep' ? (
        <path d="M-19 4 q6 6 12 0 M7 4 q6 6 12 0" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />
      ) : mood === 'alarm' ? (
        <>
          <circle cx={-12} cy={2} r={8} fill="#fff" /><circle cx={12} cy={2} r={8} fill="#fff" />
          <circle cx={-12} cy={3} r={3.6} fill={INK} /><circle cx={12} cy={3} r={3.6} fill={INK} />
          <path d="M-20 -13 l11 -5 M20 -13 l-11 -5" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={-12} cy={3} r={3.8} fill={INK} /><circle cx={12} cy={3} r={3.8} fill={INK} />
          <path d={mood === 'sad' ? 'M-19 -7 l11 -4 M19 -7 l-11 -4' : 'M-18 -9 q6 -4 12 -1 M18 -9 q-6 -4 -12 -1'} stroke={INK} strokeWidth={2.6} strokeLinecap="round" fill="none" />
        </>
      )}
      {mood === 'happy' && <path d="M-11 17 Q0 30 11 17 Z" fill="#fff" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />}
      {mood === 'alarm' && <ellipse cx={0} cy={22} rx={6.5} ry={8.5} fill={INK} />}
      {mood === 'sad' && <path d="M-9 24 Q0 15 9 24" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />}
      {mood === 'talk' && <path d="M-9 16 Q0 13 9 16 Q7 29 0 29 Q-7 29 -9 16 Z" fill={INK} />}
      {mood === 'asleep' && <path d="M-4 21 q4 3 8 0" stroke={INK} strokeWidth={2.6} strokeLinecap="round" fill="none" />}
    </g>
  );
}

const Arm = ({ d, sleeve, skin, hand }: { d: string; sleeve: string; skin: string; hand: [number, number] }) => (
  <g>
    <path d={d} stroke={sleeve} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <circle cx={hand[0]} cy={hand[1]} r={9.5} fill={skin} />
  </g>
);

/** Amma is either in the pot or beside it. */
function Kitchen({ saved }: { saved: boolean }) {
  const skin = '#a9693f';
  const child = '#b97b50';
  return (
    <>
      <rect width={480} height={360} fill={ORANGE} />
      <rect y={296} width={480} height={64} fill="#d9620c" />
      <path d="M306 74 H452" stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
      <rect x={318} y={38} width={26} height={33} rx={5} fill={CREAM} /><rect x={318} y={32} width={26} height={9} rx={3} fill={RED} />
      <rect x={354} y={46} width={30} height={25} rx={5} fill={NAVY} /><rect x={354} y={40} width={30} height={9} rx={3} fill={CREAM} />
      <path d="M398 71 v-24 q14 -12 28 0 v24 z" fill="#8f3b1f" /><circle cx={412} cy={38} r={5} fill="#8f3b1f" />

      {/* The far edge of the pot, then Amma, then the near side of the pot. */}
      <ellipse cx={196} cy={194} rx={92} ry={17} fill="#4e2416" />
      <g className="tour-move" style={{ transform: saved ? 'translate(382px, 132px)' : 'translate(196px, 112px)' }}>
        <g key={String(saved)} className={saved ? 'tour-hop' : undefined}>
          <ellipse cx={-15} cy={191} rx={14} ry={7} fill={INK} /><ellipse cx={17} cy={191} rx={14} ry={7} fill={INK} />
          <path d="M-38 188 L-31 62 Q-28 42 0 42 Q28 42 31 62 L38 188 Z" fill={NAVY} />
          <path d="M-22 172 L-17 84 H17 L22 172 Z" fill={CREAM} />
          {saved ? (
            <>
              <path d="M-96 18 L-152 74" stroke="#6d3a1f" strokeWidth={8} strokeLinecap="round" />
              <Arm d="M-27 62 L-58 72 L-88 34" sleeve={NAVY} skin={skin} hand={[-90, 27]} />
              <Arm d="M27 62 L48 88 L28 106" sleeve={NAVY} skin={skin} hand={[26, 107]} />
            </>
          ) : (
            <>
              <Arm d="M-26 62 L-62 40 L-70 -4" sleeve={NAVY} skin={skin} hand={[-71, -14]} />
              <Arm d="M26 62 L62 40 L70 -4" sleeve={NAVY} skin={skin} hand={[71, -14]} />
            </>
          )}
          <Head skin={skin} hair="bun" mood={saved ? 'happy' : 'alarm'} />
        </g>
      </g>
      <path d="M104 194 Q196 226 288 194 L286 208 Q282 216 274 218 C302 238 304 282 278 304 Q196 322 114 304 C88 282 90 238 118 218 Q110 216 106 208 Z" fill="#a8482a" />
      <path d="M104 194 Q196 226 288 194 L286 207 Q196 240 106 207 Z" fill="#c25d39" />
      <path d="M126 250 C122 268 126 284 136 294" stroke="#d57e58" strokeWidth={7} strokeLinecap="round" fill="none" />
      <path d="M136 330 C126 314 146 312 142 296 C160 304 158 318 154 330 Z M188 332 C174 312 200 308 194 290 C218 302 214 320 206 332 Z M244 330 C234 314 254 312 250 296 C268 304 266 318 262 330 Z" fill="#ffd23f" />
      <path d="M118 334 H276" stroke="#5b2c17" strokeWidth={13} strokeLinecap="round" />

      <g transform="translate(52 196)">
        <path d="M-30 164 L-26 52 Q-24 36 0 36 Q24 36 26 52 L30 164 Z" fill={RED} />
        <Arm d="M-22 54 L-30 84 L-14 104" sleeve={RED} skin={child} hand={[-10, 107]} />
        {saved ? (
          <>
            <g transform="translate(66 6) rotate(32)"><path d="M-7 -20 Q0 -24 7 -20 L1 22 Z" fill="#ff8a2b" stroke="#a8482a" strokeWidth={1.6} /><path d="M0 -21 l-7 -13 M0 -21 v-16 M0 -21 l7 -13" stroke="#2f7d4f" strokeWidth={4} strokeLinecap="round" /></g>
            <Arm d="M22 54 L48 44 L60 14" sleeve={RED} skin={child} hand={[61, 6]} />
          </>
        ) : (
          <>
            <g stroke="#e8eef2" strokeWidth={5} strokeLinecap="round" fill="none"><path d="M48 60 V-6 M39 -28 V-14 Q39 -5 48 -5 Q57 -5 57 -14 V-28 M48 -28 V-8" /></g>
            <Arm d="M22 54 L42 70 L48 44" sleeve={RED} skin={child} hand={[48, 38]} />
          </>
        )}
        <Head skin={child} hair="short" mood="happy" size={0.86} />
      </g>
    </>
  );
}

const BOOKS = [
  [118, 0, -1.5, '#d52927'], [104, 10, 1.6, '#fff4e8'], [124, -6, -0.8, '#f27b1f'], [96, 8, 2.4, '#7fc1a4'],
  [116, -4, -2, '#fff4e8'], [102, 12, 1.2, '#d52927'], [110, -2, -2.8, '#f6b352'], [92, 8, 2.2, '#f27b1f'],
] as const;

/** Homework falls out of the sky, book after book. */
function Bedroom({ more }: { more: boolean }) {
  const skin = '#b97b50';
  return (
    <>
      <rect width={480} height={360} fill={NAVY} />
      <rect x={40} y={34} width={104} height={118} rx={8} fill="#0a4a70" />
      <path d="M92 34 V152 M40 93 H144" stroke={NAVY} strokeWidth={7} />
      <path d="M120 58 a15 15 0 1 0 12 23 a18 18 0 0 1 -12 -23 z" fill="#ffe9b0" />
      <circle cx={64} cy={62} r={2.4} fill="#fff" /><circle cx={76} cy={120} r={2} fill="#fff" /><circle cx={56} cy={132} r={1.6} fill="#fff" />
      <g transform="translate(186 148)">
        <path d="M-52 214 L-40 66 Q-36 44 0 44 Q36 44 40 66 L52 214 Z" fill={ORANGE} />
        {more ? (
          <>
            <Head skin={skin} hair="plaits" mood="sad" />
            <Arm d="M-34 68 L-56 104 L-34 48" sleeve={ORANGE} skin={skin} hand={[-32, 38]} />
            <Arm d="M34 68 L56 104 L34 48" sleeve={ORANGE} skin={skin} hand={[32, 38]} />
          </>
        ) : (
          <>
            <Arm d="M-34 66 L-70 40 L-74 -16" sleeve={ORANGE} skin={skin} hand={[-75, -27]} />
            <Arm d="M34 66 L70 40 L74 -16" sleeve={ORANGE} skin={skin} hand={[75, -27]} />
            <Head skin={skin} hair="plaits" mood="happy" />
          </>
        )}
      </g>
      <rect x={24} y={262} width={432} height={18} rx={9} fill="#c98a55" />
      <path d="M58 280 V360 M422 280 V360" stroke="#a86c3c" strokeWidth={16} />
      <g transform="translate(76 246)"><rect width={64} height={16} rx={8} fill={RED} /><path d="M10 8 H54" stroke="#fff" strokeWidth={2.5} strokeDasharray="5 4" /></g>
      {BOOKS.map(([width, shift, turn, colour], i) => (
        <g key={i} className="tour-fall" style={{ transform: more ? 'none' : 'translateY(-330px)', transitionDelay: `${more ? i * 75 : (BOOKS.length - i) * 18}ms` }}>
          <g transform={`translate(${352 + shift} ${250 - i * 24}) rotate(${turn})`}>
            <rect x={-width / 2} y={-12} width={width} height={23} rx={4} fill={colour} />
            <path d={`M${-width / 2 + 12} -12 v23`} stroke={NAVY} strokeOpacity={0.35} strokeWidth={3} />
            <path d={`M${-width / 2 + 24} -0.5 h${width * 0.42}`} stroke={NAVY} strokeOpacity={0.45} strokeWidth={3} strokeLinecap="round" />
          </g>
        </g>
      ))}
    </>
  );
}

function Bubble({ x, tail, shown, children }: { x: number; tail: number; shown: boolean; children: ReactNode }) {
  return (
    <g className="tour-fade" style={{ opacity: shown ? 1 : 0 }}>
      <path d={`M${x + tail - 13} 92 L${x + tail + (tail < 100 ? -16 : 16)} 122 L${x + tail + 13} 92 Z`} fill="#fff" />
      <rect x={x} y={30} width={212} height={64} rx={18} fill="#fff" />
      <text x={x + 106} y={69} textAnchor="middle" fontSize={20} fontWeight={700} fill={NAVY}>{children}</text>
    </g>
  );
}

/** Whoever is not talking has fallen asleep on the desk. */
function Person({ x, y, skin, hair, top, asleep, lean }: { x: number; y: number; skin: string; hair: Hair; top: string; asleep: boolean; lean: 1 | -1 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="tour-move" style={{ transform: asleep ? `translate(${lean * 14}px, 52px) rotate(${lean * 8}deg)` : 'none' }}>
        <path d="M-42 132 L-38 64 Q-34 43 0 43 Q34 43 38 64 L42 132 Z" fill={top} />
      </g>
      <g className="tour-move" style={{ transform: asleep ? `translate(${lean * 30}px, 74px) rotate(${lean * 76}deg)` : 'none' }}>
        <Head skin={skin} hair={hair} mood={asleep ? 'asleep' : 'talk'} />
      </g>
    </g>
  );
}

function Classroom({ teacherAsleep }: { teacherAsleep: boolean }) {
  return (
    <>
      <rect width={480} height={360} fill="#bfe0ea" />
      <rect y={306} width={480} height={54} fill="#8fc0cf" />
      <rect x={150} y={34} width={180} height={108} rx={6} fill="#2d5f53" stroke="#c98a55" strokeWidth={9} />
      <path d="M176 122 l24 -34 l24 34 z M200 88 v34" stroke="#fff" strokeOpacity={0.75} strokeWidth={3} fill="none" strokeLinejoin="round" />
      <path d="M246 104 h58 M246 120 h42" stroke="#fff" strokeOpacity={0.6} strokeWidth={4} strokeLinecap="round" />

      <Person x={112} y={148} skin="#8a5636" hair="bun" top={RED} asleep={teacherAsleep} lean={1} />
      <Person x={372} y={156} skin="#c08457" hair="short" top="#fff" asleep={!teacherAsleep} lean={-1} />

      <rect x={18} y={258} width={196} height={17} rx={8} fill="#a86c3c" /><rect x={32} y={275} width={168} height={85} fill="#c98a55" />
      <rect x={280} y={264} width={180} height={15} rx={7} fill="#a86c3c" /><path d="M300 279 V360 M440 279 V360" stroke="#8b5730" strokeWidth={12} /><rect x={294} y={279} width={152} height={52} fill="#c98a55" />
      <g className="tour-fade" style={{ opacity: teacherAsleep ? 1 : 0 }}><rect x={92} y={239} width={96} height={20} rx={10} fill={RED} /></g>
      <g className="tour-fade" style={{ opacity: teacherAsleep ? 0 : 1 }}><rect x={296} y={245} width={96} height={20} rx={10} fill="#fff" /></g>
      <g transform="translate(40 232)"><path d="M0 26 v-18 h24 v18 z" fill={NAVY} /><path d="M24 12 h7 a5 5 0 0 1 0 10 h-7" stroke={NAVY} strokeWidth={4} fill="none" /></g>

      <g fill={NAVY} fontWeight={800} className="tour-move" style={{ transform: teacherAsleep ? 'translate(186px, 0)' : 'translate(246px, 0)' }}>
        <text x={0} y={226} fontSize={20}>z</text><text x={14} y={207} fontSize={27}>z</text><text x={32} y={182} fontSize={36}>Z</text>
      </g>
      <Bubble x={16} tail={74} shown={!teacherAsleep}>Student’s asleep!</Bubble>
      <Bubble x={252} tail={138} shown={teacherAsleep}>Teacher’s asleep!</Bubble>
    </>
  );
}

const SAYS: Record<SceneName, string> = {
  pot: 'Mum is sitting in a huge cooking pot over a fire, looking alarmed. A child waits with a fork.',
  cook: 'Mum stands beside the pot, stirring and smiling. The child adds a carrot.',
  free: 'A student at an empty desk throws both arms up.',
  pile: 'A student sits with their head in their hands beside a tall pile of books.',
  'student-asleep': 'The teacher is speaking. The student is asleep at a desk.',
  'teacher-asleep': 'The student is speaking. The teacher is asleep at a desk.',
};

/** The picture a sentence makes. Moving a comma moves the people in it. */
export default function CommaScene({ scene }: { scene: SceneName }) {
  return (
    <svg viewBox="0 0 480 360" role="img" aria-label={SAYS[scene]} className="block h-auto w-full rounded-2xl">
      {(scene === 'pot' || scene === 'cook') && <Kitchen saved={scene === 'cook'} />}
      {(scene === 'free' || scene === 'pile') && <Bedroom more={scene === 'pile'} />}
      {(scene === 'student-asleep' || scene === 'teacher-asleep') && <Classroom teacherAsleep={scene === 'teacher-asleep'} />}
    </svg>
  );
}
