import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import type { VisualId } from '@/content/demos/conversations';
import type { CellPart } from '@/lib/demos/demoState';
import { TOTAL } from '@/content/demos/experiments';
import { formatNumber } from '@/lib/demos/mathematics';
import { DEFAULT_MOMENTUM, planRun, stateAt } from '@/lib/demos/momentumPhysics';
import { RunClock } from '@/lib/demos/runClock';
import { Button } from '../controls';
import MomentumDiagram from '../labs/MomentumDiagram';

const CellDiagram = dynamic(() => import('../playground/CellDiagram'), { loading: () => <div className="aspect-[4/3]" /> });

/** Two thirds, cut again into sixths. The shaded edge never moves. */
function FractionSplit() {
  const [cut, setCut] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setCut(true), 900);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div className="max-w-lg">
      <div className="relative h-20 overflow-hidden rounded-lg border-2 border-navy bg-white" role="img" aria-label={cut ? 'A bar cut into six parts with four shaded. The shaded length is the same as two thirds.' : 'A bar cut into three parts with two shaded.'}>
        <div className="absolute inset-y-0 left-0 w-2/3 bg-brand" />
        {[1, 2].map((line) => <span key={line} className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-navy" style={{ left: `${(line * 100) / 3}%` }} />)}
        {[1, 3, 5].map((line, order) => (
          <span
            key={line}
            className="absolute inset-y-0 w-[3px] origin-top -translate-x-1/2 bg-navy transition-transform duration-500 ease-out motion-reduce:transition-none"
            style={{ left: `${(line * 100) / 6}%`, transform: `scaleY(${cut ? 1 : 0})`, transitionDelay: `${order * 140}ms` }}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button data-guide="visual" onClick={() => setCut(!cut)}>{cut ? 'Join the parts again' : 'Cut each part in two'}</Button>
        <p className="text-sm text-navy" aria-live="polite"><strong>{cut ? '4 out of 6' : '2 out of 3'}</strong> parts shaded. The orange length is the same.</p>
      </div>
    </div>
  );
}

const ring = (count: number, radius: number, offset = 0) =>
  Array.from({ length: count }, (_, index) => {
    const angle = offset + (index * 2 * Math.PI) / count;
    return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
  });

/** Sodium's outer electron moving to chlorine. Only the outer shells are drawn. */
function ElectronTransfer() {
  const [moved, setMoved] = useState(false);
  const chlorine = ring(8, 62, Math.PI);
  return (
    <div className="max-w-lg">
      <svg viewBox="0 0 460 190" className="w-full" role="img" aria-label={moved ? 'The electron has moved. Sodium is now a positive sodium ion and chlorine a negative chloride ion. Each ion has eight outer electrons.' : 'Sodium has one outer electron. Chlorine has seven.'}>
        {[{ x: 110, name: moved ? 'Na⁺' : 'Na', fill: '#fff4e8' }, { x: 350, name: moved ? 'Cl⁻' : 'Cl', fill: '#e6f1ec' }].map((atom) => (
          <g key={atom.x} transform={`translate(${atom.x} 95)`}>
            <circle r="62" fill="none" stroke="#01304c" strokeWidth="2" />
            <circle r="36" fill={atom.fill} stroke="#01304c" strokeWidth="2" />
            <text y="8" textAnchor="middle" fontSize="24" fontWeight="700" fill="#01304c">{atom.name}</text>
          </g>
        ))}
        {moved && ring(8, 62).map((dot, index) => <circle key={index} cx={110 + dot.x} cy={95 + dot.y} r="7" fill="#01304c" />)}
        {chlorine.slice(1).map((dot, index) => <circle key={index} cx={350 + dot.x} cy={95 + dot.y} r="7" fill="#01304c" />)}
        <circle r="8" cx="172" cy="95" fill="#d52927" className="transition-transform duration-700 ease-in-out motion-reduce:transition-none" style={{ transform: `translateX(${moved ? 116 : 0}px)` }} />
      </svg>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button data-guide="visual" onClick={() => setMoved(!moved)}>{moved ? 'Move it back' : 'Move the electron'}</Button>
        <p className="text-sm text-navy" aria-live="polite">{moved ? 'Each ion now has eight outer electrons. The second shell is now the outer shell of Na⁺. The ions attract.' : 'Only outer electrons are shown. Sodium has one and chlorine has seven.'}</p>
      </div>
    </div>
  );
}

/** Two equal carts meeting head-on, worked out by the same engine as the lab. */
function CollisionPreview() {
  const run = useMemo(() => planRun(DEFAULT_MOMENTUM), []);
  const [clock] = useState(() => new RunClock());
  const [playing, setPlaying] = useState(false);
  const [, redraw] = useState(0);
  const frame = useRef(0);

  useEffect(() => {
    if (!playing) return;
    let last: number | null = null;
    const tick = (now: number) => {
      const ended = clock.advance(last === null ? 0 : (now - last) / 1000, 0.5, run.endTime);
      last = now;
      if (ended) setPlaying(false);
      else frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [playing, clock, run]);

  useEffect(() => {
    let was = false;
    return clock.subscribe(() => {
      const { collided } = stateAt(run, clock.time);
      if (collided !== was || clock.time === 0) redraw((count) => count + 1);
      was = collided;
    });
  }, [clock, run]);

  const now = stateAt(run, clock.time);
  return (
    <div className="max-w-xl">
      <div className="aspect-[12/5] overflow-hidden rounded-lg bg-[#e9eff3]"><MomentumDiagram run={run} clock={clock} vectors /></div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          data-guide="visual"
          disabled={playing}
          onClick={() => {
            clock.set(0);
            setPlaying(true);
          }}
        >
          <Play size={16} aria-hidden="true" />
          Run the collision
        </Button>
        <p className="text-sm tabular-nums text-navy">
          A {formatNumber(now.momentumA)}, B {formatNumber(now.momentumB)}, <strong style={{ color: TOTAL }}>total {formatNumber(now.totalMomentum)} kg m/s</strong>
        </p>
      </div>
    </div>
  );
}

const SUBJECTS = [
  { subject: 'I', verb: 'am', rest: 'ready.' },
  { subject: 'She', verb: 'is', rest: 'ready.' },
  { subject: 'The bus', verb: 'is', rest: 'late.' },
  { subject: 'You', verb: 'are', rest: 'early.' },
  { subject: 'My friends', verb: 'are', rest: 'here.' },
] as const;

/** Choose a subject and the verb follows it. */
function VerbMatch() {
  const [index, setIndex] = useState(0);
  const { subject, verb, rest } = SUBJECTS[index];
  return (
    <div className="max-w-lg">
      <div data-guide="visual" className="flex flex-wrap gap-2" role="group" aria-label="Choose a subject">
        {SUBJECTS.map((item, position) => (
          <Button key={item.subject} aria-pressed={position === index} className="aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-white" onClick={() => setIndex(position)}>{item.subject}</Button>
        ))}
      </div>
      <p className="mt-4 text-2xl font-semibold text-navy" aria-live="polite">
        {subject} <span className="rounded-md bg-brand px-2 py-0.5">{verb}</span> {rest}
      </p>
    </div>
  );
}

/** The interactive picture that goes with an answer. */
export default function AnswerVisual({ id }: { id: VisualId }) {
  switch (id) {
    case 'fraction-split': return <FractionSplit />;
    case 'electron-transfer': return <ElectronTransfer />;
    case 'collision': return <CollisionPreview />;
    case 'verb-match': return <VerbMatch />;
    case 'cell-diagram': return <CellPreview />;
  }
}

function CellPreview() {
  const [selected, setSelected] = useState<CellPart | null>('chloroplast');
  return <div className="max-w-lg"><CellDiagram selected={selected} labels onSelect={setSelected} describe /></div>;
}
