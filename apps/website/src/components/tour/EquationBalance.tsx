import { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Undo2 } from 'lucide-react';
import { Button } from '@/components/demos/controls';
import { EQUATIONS } from '@/content/tour/equations';
import { useOnScreen } from '@/hooks/useOnScreen';
import { useReducedMotion } from '@/hooks/useRenderQuality';
import { advice, relation, restingTilt, share, shareInto, sideText, solved, swingStep, take, weightOf, type Item, type Scale, type Side, type SideName } from '@/lib/tour/balance';
import { useTour } from './TourProvider';

const PIVOT = { x: 320, y: 92 };
const ARM = 206;
const HANG = 196;
const PAN = 214;
const BOX = 60;
const ONE = 37;
const ROW = 40;

interface Thing { key: string; item: Item; x: number; y: number }

/** Boxes first, then the weights in short rows beside them. */
function arrange({ boxes, ones }: Side): Thing[] {
  const room = PAN - 8 - boxes * (BOX + 3);
  const perRow = Math.max(1, Math.min(4, Math.floor(room / ONE)));
  const wide = boxes * (BOX + 3) + (ones ? Math.min(ones, perRow) * ONE : 0);
  const left = -wide / 2;
  return [
    ...Array.from({ length: boxes }, (_, i): Thing => ({ key: `box${i}`, item: 'boxes', x: left + i * (BOX + 3) + BOX / 2, y: -BOX / 2 })),
    ...Array.from({ length: ones }, (_, i): Thing => ({ key: `one${i}`, item: 'ones', x: left + boxes * (BOX + 3) + (i % perRow) * ONE + ONE / 2, y: -ROW / 2 - Math.floor(i / perRow) * ROW })),
  ];
}

function Crate({ open }: { open: number | null }) {
  const half = BOX / 2;
  return (
    <>
      <rect x={-half} y={-half} width={BOX} height={BOX} rx={5} fill="#f27b1f" />
      <path d={`M${-half + 7} ${-half + 11} H${half - 7} M${-half + 7} ${half - 11} H${half - 7}`} stroke="#c8590d" strokeWidth={3} strokeLinecap="round" />
      {open === null
        ? <text y={10} textAnchor="middle" fontSize={35} fontStyle="italic" fontWeight={700} fill="#01304c" fontFamily="Georgia, serif">x</text>
        : <><rect x={-half + 6} y={-half + 6} width={BOX - 12} height={BOX - 12} rx={4} fill="#fff" /><text y={12} textAnchor="middle" fontSize={34} fontWeight={800} fill="#01304c">{open}</text></>}
    </>
  );
}

const Weight = () => (
  <>
    <path d="M-6 -15 a6 5 0 0 1 12 0 z" fill="#01304c" />
    <path d="M-11.5 -13 H11.5 L16 16 a3.5 3.5 0 0 1 -3.5 4 H-12.5 a3.5 3.5 0 0 1 -3.5 -4 Z" fill="#01304c" />
    <text y={11.5} textAnchor="middle" fontSize={20} fontWeight={700} fill="#fff">1</text>
  </>
);

/** Swings the beam without asking React to redraw every frame. */
function useSwing(scale: Scale, first: boolean) {
  const beam = useRef<SVGGElement>(null);
  const pans = { left: useRef<SVGGElement>(null), right: useRef<SVGGElement>(null) };
  const { left, right } = pans;
  const swing = useRef({ angle: 0, speed: 0 });
  const calm = useReducedMotion();
  const target = restingTilt(scale);
  const load = weightOf(scale.left, scale.box) + weightOf(scale.right, scale.box);

  useEffect(() => {
    const draw = () => {
      const { angle } = swing.current;
      const turn = (angle * Math.PI) / 180;
      beam.current?.setAttribute('transform', `rotate(${angle.toFixed(3)} ${PIVOT.x} ${PIVOT.y})`);
      for (const [pan, way] of [[left, -1], [right, 1]] as const) {
        const x = PIVOT.x + way * ARM * Math.cos(turn);
        const y = PIVOT.y + way * ARM * Math.sin(turn);
        pan.current?.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      }
    };
    if (calm || !first) {
      swing.current = { angle: target, speed: 0 };
      return draw();
    }
    let frame = 0;
    let before = performance.now();
    const tick = (now: number) => {
      const time = Math.min(0.05, (now - before) / 1000);
      before = now;
      for (let i = 0; i < 4; i += 1) swing.current = swingStep(swing.current, target, load, time / 4);
      const { angle, speed } = swing.current;
      if (Math.abs(angle - target) < 0.02 && Math.abs(speed) < 0.05) swing.current = { angle: target, speed: 0 };
      else frame = requestAnimationFrame(tick);
      draw();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, load, calm, first, left, right]);

  return { beam, left, right };
}

interface Working { scale: Scale; did: string }

const same = (a: Side, b: Side) => a.boxes === b.boxes && a.ones === b.ones;

/** What was done to both sides to get from one level line to the next. */
function whatChanged(from: Scale, to: Scale): string {
  const ones = from.left.ones - to.left.ones;
  const boxes = from.left.boxes - to.left.boxes;
  const parts = [];
  if (boxes) parts.push(boxes === 1 ? 'x' : `${boxes}x`);
  if (ones) parts.push(String(ones));
  return parts.length ? `take ${parts.join(' and ')} from both` : '';
}

const Equation = ({ scale }: { scale: Scale }) => (
  <span className="demo-formula inline-grid grid-cols-[3.1em_1.3em_2.7em] items-baseline whitespace-nowrap">
    {[sideText(scale.left), relation(scale), sideText(scale.right)].map((part, i) => (
      <span key={i} className={i === 0 ? 'text-right' : i === 1 ? 'text-center' : ''}>
        {part.split(/(x)/).map((bit, j) => (bit === 'x' ? <i key={j}>x</i> : bit))}
      </span>
    ))}
  </span>
);

const NAMES: Record<SideName, string> = { left: 'left', right: 'right' };

/** An equation as a pair of scales. Whatever is done to them is written down beside it as working. */
export default function EquationBalance() {
  const [level, setLevel] = useState(0);
  const [scale, setScale] = useState<Scale>(EQUATIONS[0]);
  const [working, setWorking] = useState<Working[]>([{ scale: EQUATIONS[0], did: '' }]);
  const [lifted, setLifted] = useState<{ id: number; side: SideName; item: Item; x: number; y: number }[]>([]);
  const [finished, setFinished] = useState<number[]>([]);
  const area = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);
  const showing = useOnScreen(area);
  const { beam, left, right } = useSwing(scale, showing);
  const { record } = useTour();
  const done = solved(scale);
  const balanced = relation(scale) === '=';
  const groups = shareInto(scale);
  const heavier: SideName = relation(scale) === '<' ? 'right' : 'left';

  const update = (next: Scale, did?: string) => {
    if (next === scale) return;
    setScale(next);
    const latest = working[working.length - 1];
    if (relation(next) === '=' && !(same(next.left, latest.scale.left) && same(next.right, latest.scale.right))) {
      setWorking([...working, { scale: next, did: did ?? whatChanged(latest.scale, next) }]);
    }
    const all = solved(next) && !finished.includes(level) ? [...finished, level] : finished;
    setFinished(all);
    record('equation', all.length ? `You solved ${all.length} of ${EQUATIONS.length} equations.` : 'You started an equation.', all.length > 0);
  };

  const lift = (side: SideName, item: Item, from?: Thing) => {
    if (done || scale[side][item] === 0) return;
    const things = arrange(scale[side]).filter((thing) => thing.item === item);
    const { x, y } = from ?? things[things.length - 1];
    const id = (nextId.current += 1);
    setLifted((before) => [...before, { id, side, item, x, y }]);
    update(take(scale, side, item));
  };

  const start = (to: number) => {
    setLevel(to);
    setScale(EQUATIONS[to]);
    setWorking([{ scale: EQUATIONS[to], did: '' }]);
    setLifted([]);
  };

  const pan = (side: SideName, reference: typeof left) => (
    <g ref={reference} transform={`translate(${PIVOT.x + (side === 'left' ? -ARM : ARM)} ${PIVOT.y})`}>
      <path d={`M0 0 L${-PAN / 2} ${HANG} M0 0 L${PAN / 2} ${HANG}`} stroke="#01304c" strokeWidth={2.5} />
      <g transform={`translate(0 ${HANG})`}>
        {arrange(scale[side]).map((thing) => (
          <g
            key={thing.key}
            onClick={() => lift(side, thing.item, thing)}
            className={`tour-item ${done ? '' : 'cursor-pointer'}`}
            style={{ transform: `translate(${thing.x}px, ${thing.y}px)` }}
          >
            {thing.item === 'boxes' ? <Crate open={done ? scale.box : null} /> : <Weight />}
          </g>
        ))}
        {lifted.filter((thing) => thing.side === side).map((thing) => (
          <g key={thing.id} transform={`translate(${thing.x} ${thing.y})`} pointerEvents="none">
            <g className="tour-lift" onAnimationEnd={() => setLifted((before) => before.filter(({ id }) => id !== thing.id))}>
              {thing.item === 'boxes' ? <Crate open={null} /> : <Weight />}
            </g>
          </g>
        ))}
        <path d={`M${-PAN / 2 - 6} 0 H${PAN / 2 + 6} C${PAN / 2 - 8} 26 ${-PAN / 2 + 8} 26 ${-PAN / 2 - 6} 0 Z`} fill="#01304c" />
      </g>
      <circle r={7} fill="#f27b1f" stroke="#01304c" strokeWidth={3} />
    </g>
  );

  const controls = (side: SideName) => (
    <div role="group" aria-label={`Take from the ${NAMES[side]} side`} className="flex flex-wrap justify-center gap-2">
      {scale[side].boxes > 0 && <Button disabled={done} className="!px-3" onClick={() => lift(side, 'boxes')}>Take off <i className="font-serif text-base">x</i><span className="sr-only"> from the {NAMES[side]}</span></Button>}
      {scale[side].ones > 0 && <Button data-guide={side === heavier ? 'take-next' : undefined} disabled={done} className="!px-3" onClick={() => lift(side, 'ones')}>Take off 1<span className="sr-only"> from the {NAMES[side]}</span></Button>}
    </div>
  );

  return (
    <div className="grid items-start gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-y-0">
      <div className="min-w-0 lg:col-start-2">
        <p className="text-sm font-medium text-navy-soft">Mathematics · Algebra · {level + 1} of {EQUATIONS.length}</p>
        <h3 className="mt-1 text-balance text-xl font-semibold tracking-tight text-navy sm:text-2xl">What’s in the box? Keep the scales level to find out.</h3>
      </div>
      <div ref={area} className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <svg viewBox="0 0 640 382" aria-hidden="true" className="block h-auto w-full select-none overflow-visible">
          <path d="M320 92 V350" stroke="#01304c" strokeWidth={15} strokeLinecap="round" />
          <path d="M244 372 q0 -24 24 -24 h104 q24 0 24 24 z" fill="#01304c" />
          {/* The pointer stands at the middle mark when the two sides are equal. */}
          <path d="M299 21 A74 74 0 0 1 341 21 M320 18 v-13" stroke="#01304c" strokeWidth={3.5} strokeLinecap="round" fill="none" />
          <g ref={beam}>
            <path d={`M${PIVOT.x - 5} ${PIVOT.y} L${PIVOT.x} 28 L${PIVOT.x + 5} ${PIVOT.y} Z`} fill="#d52927" />
            <path d={`M${PIVOT.x - ARM} ${PIVOT.y} H${PIVOT.x + ARM}`} stroke="#01304c" strokeWidth={13} strokeLinecap="round" />
          </g>
          {pan('left', left)}
          {pan('right', right)}
          <circle cx={PIVOT.x} cy={PIVOT.y} r={13} fill="#f27b1f" stroke="#01304c" strokeWidth={5} />
        </svg>
        <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {controls('left')}
          <div className="min-h-11 min-w-2">
            {groups && !done && <Button data-guide="take-next" look="accent" onClick={() => update(share(scale), `share into ${groups}`)}>Share into {groups}</Button>}
          </div>
          {controls('right')}
        </div>
      </div>

      <div className="min-w-0 lg:col-start-2">
        <div className="tour-squares lg:mt-5 min-h-[264px] rounded-xl bg-white px-3 py-4 ring-1 ring-navy/15 sm:px-5">
          <ol aria-label="Your working">
            {working.map((line, i) => (
              <li key={i} className="flex min-h-12 items-baseline gap-x-3 text-lg text-navy sm:gap-x-5 sm:text-2xl">
                <Equation scale={line.scale} />
                {line.did && <span className="demo-arrive text-sm font-medium leading-tight text-[#a94a08] sm:text-[15px]">{line.did}</span>}
              </li>
            ))}
          </ol>
          {!balanced && (
            <p className="flex min-h-12 items-baseline gap-x-3 text-lg text-signal sm:gap-x-5 sm:text-2xl">
              <Equation scale={scale} />
              <span className="text-sm font-medium sm:text-[15px]">not level</span>
            </p>
          )}
        </div>
        <p role="status" className="mt-4 min-h-14 text-lg leading-snug text-navy">{done ? <strong>Correct! Solved. </strong> : relation(scale) !== '=' && <strong>Not balanced yet. </strong>}{advice(scale)}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {done && <Button data-guide="equation-next" look="accent" onClick={() => start((level + 1) % EQUATIONS.length)}>Next equation <ArrowRight size={17} aria-hidden="true" /></Button>}
          <Button disabled={balanced && working.length === 1} onClick={() => {
            if (!balanced) return setScale(working[working.length - 1].scale);
            setScale(working[working.length - 2].scale);
            setWorking(working.slice(0, -1));
          }}><Undo2 size={17} aria-hidden="true" /> Undo</Button>
          <Button disabled={balanced && working.length === 1} onClick={() => start(level)}><RotateCcw size={17} aria-hidden="true" /> Start again</Button>
        </div>
      </div>
    </div>
  );
}
