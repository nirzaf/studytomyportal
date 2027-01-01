import { useId, type ReactNode } from 'react';
import type { Drawing } from './questions';
import { ForceArrow, FORCE } from './ForceArrow';
import styles from './feedback.module.css';

const NAVY = '#01304c';
const ORANGE = '#f27b1f';
const GREEN = '#1c7a4a';
const RED = '#d52927';
const SOFT = '#47616f';

const W = 520;
const H = 260;

function Label({ x, y, children, colour = NAVY, size = 22, weight = 600, middle = true }: { x: number; y: number; children: ReactNode; colour?: string; size?: number; weight?: number; middle?: boolean }) {
  return <text x={x} y={y} textAnchor={middle ? 'middle' : undefined} fontSize={size} fontWeight={weight} fill={colour}>{children}</text>;
}

/** A fraction stacked the way it is written by hand. */
function Stacked({ x, y, top, bottom, colour }: { x: number; y: number; top: number; bottom: number; colour: string }) {
  return (
    <g fill={colour} fontSize={22} fontWeight={700} textAnchor="middle">
      <text x={x} y={y - 5}>{top}</text>
      <path d={`M${x - 11} ${y + 1} h22`} stroke={colour} strokeWidth={2} />
      <text x={x} y={y + 20}>{bottom}</text>
    </g>
  );
}

function Bars({ drawing, answered, right }: { drawing: Extract<Drawing, { kind: 'bars' }>; answered: boolean; right: boolean }) {
  const [a, b] = drawing.parts;
  const { numerator, denominator } = drawing.answer;
  const left = 20;
  const whole = W - 40;
  const wideA = (a.numerator / a.denominator) * whole;
  const wideB = (b.numerator / b.denominator) * whole;
  const end = left + wideA + wideB;
  const cell = whole / denominator;
  const colour = right ? GREEN : RED;
  return (
    <>
      <rect x={left} y={34} width={whole} height={66} rx={6} fill="#fff" stroke={NAVY} strokeOpacity={0.3} strokeDasharray="5 5" />
      <rect x={left} y={34} width={wideA} height={66} rx={6} fill={ORANGE} />
      <rect x={left + wideA} y={34} width={wideB} height={66} rx={6} fill={NAVY} />
      {answered && right ? (
        // The right answer cuts both pieces to the same size, so each cut piece gets its own name.
        <g key="cut" className={styles.arrive}>
          {Array.from({ length: denominator - 1 }, (_, i) => <path key={i} d={`M${left + (i + 1) * cell} 34 v66`} stroke="#fff" strokeWidth={3} />)}
          {Array.from({ length: numerator }, (_, i) => <Stacked key={i} x={left + (i + 0.5) * cell} y={66} top={1} bottom={denominator} colour={(i + 0.5) * cell < wideA ? NAVY : '#fff'} />)}
        </g>
      ) : (
        <>
          <Stacked x={left + wideA / 2} y={66} top={a.numerator} bottom={a.denominator} colour={NAVY} />
          <Stacked x={left + wideA + wideB / 2} y={66} top={b.numerator} bottom={b.denominator} colour="#fff" />
        </>
      )}
      <path d={`M${end} 24 V${answered ? 226 : 118}`} stroke={NAVY} strokeWidth={2.5} strokeDasharray="6 5" />
      <Label x={Math.min(end, W - 106)} y={19} size={20}>the total ends here</Label>
      {answered && (
        <g key={`${numerator}/${denominator}`}>
          <rect x={left} y={148} width={whole} height={66} rx={6} fill="#fff" stroke={NAVY} strokeOpacity={0.3} />
          {Array.from({ length: numerator }, (_, i) => (
            <rect key={i} x={left + i * cell + 1.5} y={149.5} width={cell - 3} height={63} rx={4} fill={colour} className={styles.cell} style={{ animationDelay: `${i * 90}ms` }} />
          ))}
          {Array.from({ length: denominator - 1 }, (_, i) => <path key={i} d={`M${left + (i + 1) * cell} 148 v66`} stroke={NAVY} strokeOpacity={0.3} />)}
          <Label x={Math.max(104, left + (numerator * cell) / 2)} y={245} colour={colour} size={21} weight={700}>your answer: {numerator}/{denominator}</Label>
        </g>
      )}
      {!answered && <Label x={W / 2} y={190} colour={SOFT} weight={500}>How much of the whole is that?</Label>}
    </>
  );
}

function Time({ drawing, answered, right, verb }: { drawing: Extract<Drawing, { kind: 'time' }>; answered: boolean; right: boolean; verb: string }) {
  const fade = useId();
  const left = 16;
  const wide = W - 32;
  const at = (share: number) => left + share * wide;
  const start = at(0.3);
  const now = at(drawing.now);
  const colour = right ? GREEN : RED;
  return (
    <>
      <defs>
        <linearGradient id={fade} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={RED} stopOpacity={0} /><stop offset="0.35" stopColor={RED} /><stop offset="0.65" stopColor={RED} /><stop offset="1" stopColor={RED} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={start} y={40} width={now - start} height={50} rx={6} fill="#ffd9b5" />
      <Label x={(start + now) / 2} y={73}>since {drawing.since}</Label>
      <path d={`M${left} 198 H${W - 30}`} stroke={NAVY} strokeWidth={4} strokeLinecap="round" />
      <path d={`M${W - 34} 190 l14 8 l-14 8 z`} fill={NAVY} />
      <path d={`M${start} 90 V206 M${now} 90 V206`} stroke={NAVY} strokeWidth={2.5} strokeDasharray="6 5" />
      <circle cx={start} cy={198} r={7} fill={NAVY} /><circle cx={now} cy={198} r={7} fill={ORANGE} stroke={NAVY} strokeWidth={3} />
      <Label x={start} y={232}>{drawing.since}</Label>
      <Label x={now} y={232}>now</Label>
      {answered && (
        <g key={verb}>
          <rect x={at(drawing.from)} y={118} width={at(drawing.to) - at(drawing.from)} height={50} rx={6} fill={drawing.fades ? `url(#${fade})` : colour} className={styles.grow} />
          {!drawing.fades && <Label x={(at(drawing.from) + at(drawing.to)) / 2} y={151} colour="#fff" weight={700}>{verb}</Label>}
          {drawing.fades && (
            <text x={(at(drawing.from) + at(drawing.to)) / 2} y={151} textAnchor="middle" fontSize={21} fontWeight={700} fill={NAVY} stroke="#fff" strokeWidth={4} paintOrder="stroke">{verb}</text>
          )}
        </g>
      )}
    </>
  );
}

function Motion({ drawing, answered, right }: { drawing: Extract<Drawing, { kind: 'motion' }>; answered: boolean; right: boolean }) {
  const { positions, upright, pull = 1 } = drawing;
  const shown = answered ? positions : positions.slice(0, 1);
  const colour = right ? GREEN : RED;
  if (upright) {
    // One column for each second, so the lifts themselves draw the graph.
    const place = (position: number, i: number) => ({ x: 52 + i * 70, y: 172 - position * 146 });
    const last = place(positions[5], 5);
    return (
      <>
        <path d={`M20 218 H${W - 10}`} stroke={NAVY} strokeWidth={3} strokeLinecap="round" />
        {positions.map((_, i) => <Label key={i} x={52 + i * 70} y={244} size={20} colour={SOFT} weight={500}>{i} s</Label>)}
        {shown.map((position, i) => {
          const { x, y } = place(position, i);
          const latest = i === shown.length - 1;
          return (
            <g key={`${position}-${i}`} className={answered ? styles.arrive : ''} style={{ animationDelay: `${i * 130}ms` }} opacity={latest ? 1 : 0.55}>
              <path d={`M${x} ${y} V0`} stroke={NAVY} strokeWidth={2} strokeOpacity={0.4} />
              <rect x={x - 18} y={y} width={36} height={44} rx={5} fill={answered ? colour : NAVY} />
              <path d={`M${x} ${y + 6} v32`} stroke="#fff" strokeWidth={2} />
            </g>
          );
        })}
        {answered && (
          <g className={styles.arrive} style={{ animationDelay: '780ms' }}>
            <ForceArrow x={last.x + 44} y={last.y + 22} length={40} colour={FORCE.weight} wide={6} />
            <ForceArrow x={last.x + 68} y={last.y + 22} length={40 * pull} up colour={FORCE.upthrust} wide={6} />
            <Label x={last.x + 24} y={last.y + 88} size={20} weight={500}>weight</Label>
            <Label x={last.x + 92} y={last.y + 88} size={20} weight={500} colour="#a94a08">pull</Label>
          </g>
        )}
        {!answered && <Label x={300} y={110} colour={SOFT} weight={500}>Where is it after each second?</Label>}
      </>
    );
  }
  const x = (position: number) => 36 + position * (W - 90);
  return (
    <>
      <rect x={0} y={128} width={W} height={62} rx={10} fill="#d5ecf5" />
      <path d="M40 150 h90 M190 172 h140 M380 148 h70" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      {shown.map((position, i) => (
        <g key={`${position}-${i}`} className={answered ? styles.arrive : ''} style={{ animationDelay: `${i * 130}ms` }}>
          <ellipse cx={x(position)} cy={137} rx={17} ry={6} fill={NAVY} opacity={0.18} />
          <path d={`M${x(position) - 17} 122 v9 a17 7 0 0 0 34 0 v-9 z`} fill={answered ? colour : NAVY} opacity={i === shown.length - 1 ? 1 : 0.5} />
          <ellipse cx={x(position)} cy={122} rx={17} ry={7} fill={answered ? colour : NAVY} opacity={i === shown.length - 1 ? 1 : 0.62} />
          <Label x={x(position)} y={i % 2 ? 78 : 105} size={20} colour={SOFT} weight={500}>{i} s</Label>
        </g>
      ))}
      {answered && positions.slice(1).map((position, i) => (
        <path key={i} d={`M${x(positions[i])} 212 v-8 M${x(positions[i])} 208 H${x(position)} M${x(position)} 212 v-8`} stroke={colour} strokeWidth={2.5} className={styles.arrive} style={{ animationDelay: `${(i + 1) * 130}ms` }} />
      ))}
      <Label x={W / 2} y={240} colour={answered ? NAVY : SOFT} weight={500}>{answered ? 'how far it goes in each second' : 'Where is it after each second?'}</Label>
    </>
  );
}

/** Draws what an answer would mean if it were true. */
export default function AnswerDrawing({ drawing, answered, right, text, says }: { drawing: Drawing; answered: boolean; right: boolean; text: string; says: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={answered ? `Drawing of the answer ${text}. ${says}` : 'The question, drawn. Choose an answer to see what it would mean.'} className="block h-auto w-full">
      {drawing.kind === 'bars' && <Bars drawing={drawing} answered={answered} right={right} />}
      {drawing.kind === 'time' && <Time drawing={drawing} answered={answered} right={right} verb={text} />}
      {drawing.kind === 'motion' && <Motion drawing={drawing} answered={answered} right={right} />}
    </svg>
  );
}
