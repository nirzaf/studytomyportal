import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Undo2 } from 'lucide-react';
import { Button, Choice, Toggle } from '@/components/demos/controls';
import { WORKSHEET } from '@/content/tour/worksheet';
import { useReducedMotion } from '@/hooks/useRenderQuality';
import { markSheet, readNumber, type Marks } from '@/lib/tour/worksheet';
import { ForceArrow } from './FloatPicture';
import { useTour } from './TourProvider';

const PAD = { width: 400, height: 290, surface: 120 };
const MODEL = '#1c7a4a';
const PENS = { navy: '#01304c', orange: '#f27b1f' } as const;
type Pen = keyof typeof PENS;
interface Stroke { path: string; pen: Pen }

/** The block at its true depth: nine tenths under water, with equal arrows. */
function ModelDrawing() {
  const top = PAD.surface - 11;
  return (
    <g className="demo-arrive">
      <rect x={135} y={top} width={130} height={110} rx={4} fill={MODEL} fillOpacity={0.12} stroke={MODEL} strokeWidth={3} strokeDasharray="8 6" />
      <ForceArrow x={200} y={164} length={74} colour={MODEL} />
      <ForceArrow x={200} y={169.5} length={74} up colour={MODEL} />
      <g fontSize={15} fontWeight={700} fill={MODEL}>
        <text x={200} y={257} textAnchor="middle">weight</text>
        <text x={229} y={98}>upthrust</text>
        <text x={277} y={118}>1/10 above</text>
        <text x={277} y={174}>9/10 below</text>
      </g>
    </g>
  );
}

function DrawingPad({ strokes, pen, model, locked, onDraw }: { strokes: Stroke[]; pen: Pen; model: boolean; locked: boolean; onDraw: (stroke: Stroke) => void }) {
  const live = useRef<SVGPathElement>(null);
  const path = useRef('');

  const add = (step: 'M' | 'L', { clientX, clientY }: { clientX: number; clientY: number }, pad: SVGSVGElement) => {
    const box = pad.getBoundingClientRect();
    path.current += `${step}${(((clientX - box.left) / box.width) * PAD.width).toFixed(1)} ${(((clientY - box.top) / box.height) * PAD.height).toFixed(1)}`;
    live.current?.setAttribute('d', `${path.current}l0 0`);
  };
  const down = (event: PointerEvent<SVGSVGElement>) => {
    if (locked || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    path.current = '';
    add('M', event, event.currentTarget);
  };
  const move = (event: PointerEvent<SVGSVGElement>) => {
    if (!path.current) return;
    const between = event.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const point of between.length ? between : [event.nativeEvent]) add('L', point, event.currentTarget);
  };
  const up = () => {
    if (!path.current) return;
    onDraw({ path: `${path.current}l0 0`, pen });
    path.current = '';
    live.current?.setAttribute('d', '');
  };

  return (
    <svg
      viewBox={`0 0 ${PAD.width} ${PAD.height}`}
      data-guide={locked ? undefined : 'sheet-pad'}
      role="img"
      aria-label={model ? `Your drawing with the model answer on top. ${WORKSHEET.drawing.note}` : 'A tank of water to draw in. Use a mouse, a pen or a finger, or choose to answer in words.'}
      className={`block h-auto w-full rounded-lg bg-white ring-2 ring-navy/20 ${locked ? '' : 'cursor-crosshair touch-none'}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <path d={`M16 ${PAD.surface} H384 V266 a8 8 0 0 1 -8 8 H24 a8 8 0 0 1 -8 -8 Z`} fill="#d5ecf5" />
      <path d="M16 62 V266 a8 8 0 0 0 8 8 H376 a8 8 0 0 0 8 -8 V62" fill="none" stroke="#01304c" strokeOpacity={0.4} strokeWidth={3} strokeLinecap="round" />
      <path d={`M16 ${PAD.surface} H384`} stroke="#5ba6c8" strokeWidth={2.5} />
      {!strokes.length && !model && <text x={200} y={200} textAnchor="middle" fontSize={17} fontWeight={500} fill="#24485b">Draw here</text>}
      <g fill="none" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={model ? 0.55 : 1}>
        {strokes.map((stroke, i) => <path key={i} d={stroke.path} stroke={PENS[stroke.pen]} />)}
        <path ref={live} stroke={PENS[pen]} />
      </g>
      {model && <ModelDrawing />}
    </svg>
  );
}

/** A tick or a cross in red pen, the points, and why. */
function Mark({ right, outOf, note }: { right: boolean; outOf: number; note: string }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 text-signal">
      <svg aria-hidden="true" viewBox="0 0 44 36" className="h-9 w-11 shrink-0">
        <path d={right ? 'M4 19 C8 23 12 28 15 32 C20 20 29 10 41 3' : 'M8 5 C16 14 25 22 35 31 M34 4 C26 13 17 23 8 33'} pathLength={1} fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" className="tour-pen" />
      </svg>
      <strong className="text-lg tabular-nums"><span className="sr-only">{right ? 'Correct. ' : 'Not correct. '}</span>{right ? outOf : 0}/{outOf}</strong>
      <span className="text-base font-medium">{note}</span>
    </p>
  );
}

/** One thing to look for in your own work, ticked in red pen. */
function OwnMark({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="relative flex min-h-11 cursor-pointer items-center gap-4 py-1 text-base font-medium leading-snug text-navy">
      <input type="checkbox" className="peer absolute inset-0 cursor-pointer opacity-0" checked={checked} onChange={(event) => onChange(event.currentTarget.checked)} />
      <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-md border-2 border-navy/45 bg-white peer-checked:border-signal peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
        {checked && <svg viewBox="0 0 44 36" className="h-6 w-7 -translate-y-0.5 translate-x-0.5 overflow-visible text-signal"><path d="M4 19 C8 23 12 28 15 32 C20 20 29 10 41 3" pathLength={1} fill="none" stroke="currentColor" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" className="tour-pen" /></svg>}
      </span>
      {label}
    </label>
  );
}

function Question({ number, ask, children }: { number: number; ask: ReactNode; children: ReactNode }) {
  return (
    <li className="tour-question">
      <span aria-hidden="true" className="text-center font-bold text-navy-soft">{number}</span>
      <div className="min-w-0 px-4 sm:px-6">{ask}{children}</div>
    </li>
  );
}

/** A page from an exercise book. Two answers are marked at once, then learners mark their own drawing. */
export default function Assignment() {
  const paper = useRef<HTMLDivElement>(null);
  const [choice, setChoice] = useState<number | null>(null);
  const [number, setNumber] = useState('');
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [pen, setPen] = useState<Pen>('navy');
  const [inWords, setInWords] = useState(false);
  const [words, setWords] = useState('');
  const [marks, setMarks] = useState<Marks | null>(null);
  const [own, setOwn] = useState<readonly boolean[]>([]);
  const [asked, setAsked] = useState(false);
  const [model, setModel] = useState(true);
  const calm = useReducedMotion();
  const { record } = useTour();
  const { choice: first, number: second, drawing } = WORKSHEET;
  const handed = marks !== null;
  const drawn = inWords ? words.trim() !== '' : strokes.length > 0;
  const total = (marks?.points ?? 0) + own.filter(Boolean).length;

  const blanks = [
    choice === null && '1',
    readNumber(number) === null && '2',
    !drawn && '3',
  ].filter((question) => question !== false);
  const missing = `Question${blanks.length > 1 ? 's' : ''} ${blanks.join(', ').replace(/, (?=\d$)/, ' and ')} still need${blanks.length > 1 ? '' : 's'} an answer.`;

  const note = (points: number, outOf: number) => record('assignment', `You handed in an assignment and got ${points} of ${outOf} points.`, true);

  const handIn = () => {
    if (blanks.length && !asked) return setAsked(true);
    const next = markSheet(choice, number);
    setMarks(next);
    setModel(true);
    note(next.points, next.outOf);
    if (paper.current && paper.current.getBoundingClientRect().top < 0) paper.current.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  };
  const markOwn = (index: number, checked: boolean) => {
    const next = drawing.checks.map((_, i) => (i === index ? checked : own[i] === true));
    setOwn(next);
    if (marks) note(marks.points + next.filter(Boolean).length, marks.outOf);
  };
  const again = () => {
    setMarks(null);
    setOwn([]);
    setAsked(false);
    setChoice(null);
    setNumber('');
    setStrokes([]);
    setWords('');
  };

  return (
    <div className="grid items-start gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div ref={paper} className="tour-paper scroll-mt-28 rounded-md shadow-[0_24px_50px_-28px_rgb(1_48_76/0.55)] ring-1 ring-navy/10">
        <div className="tour-question items-center pb-6 pt-7">
          <span />
          <div className="relative min-h-24 px-4 sm:min-h-16 sm:px-6">
            <h3 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">{WORKSHEET.title}</h3>
            <p className="text-base text-navy-soft">Science, 6 points</p>
            {marks && (
              <p className="absolute bottom-0 right-4 grid h-[62px] w-[117px] place-items-center text-3xl font-extrabold tabular-nums text-signal sm:right-6">
                <svg aria-hidden="true" viewBox="0 0 132 70" className="absolute inset-0 h-full w-full"><path d="M80 7 C38 1 6 14 7 37 C8 60 52 68 88 60 C124 52 132 28 106 14 C92 7 70 5 52 10" pathLength={1} fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" className="tour-pen tour-pen-late" /></svg>
                <span>{total}/{marks.outOf}<span className="sr-only"> points</span></span>
              </p>
            )}
          </div>
        </div>

        <ol>
          <Question number={1} ask={<p id="tour-q1" className="text-lg font-semibold text-navy">{first.ask}</p>}>
            <fieldset data-guide="sheet-choice" disabled={handed} aria-labelledby="tour-q1" className="flex flex-col gap-x-3 sm:flex-row">
              {first.options.map((option, index) => (
                <span key={option} className="flex min-h-16 items-center">
                  <label className="demo-press relative flex min-h-12 w-full cursor-pointer items-center rounded-lg border-2 border-navy/20 bg-white px-4 text-base font-semibold leading-snug text-navy hover:border-navy/50 has-checked:border-navy has-checked:bg-navy has-checked:text-white has-disabled:cursor-default has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand sm:w-auto">
                    <input type="radio" name="tour-q1" className="absolute inset-0 cursor-pointer opacity-0" checked={choice === index} onChange={() => { setChoice(index); setAsked(false); }} />
                    {option}
                  </label>
                </span>
              ))}
            </fieldset>
            <div className="min-h-24 sm:min-h-16">{marks && <Mark right={marks.choice} outOf={first.points} note={first.note} />}</div>
          </Question>

          <Question number={2} ask={<label htmlFor="tour-q2" className="block text-lg font-semibold text-navy">{second.ask}</label>}>
            <div className="flex min-h-16 items-center gap-3">
              <input
                id="tour-q2"
                data-guide={handed ? undefined : 'sheet-number'}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                maxLength={20}
                readOnly={handed}
                value={number}
                aria-describedby="tour-q2-unit"
                onChange={(event) => { setNumber(event.target.value); setAsked(false); }}
                className="h-12 w-32 rounded-lg border-2 border-navy/30 bg-white px-3 text-xl font-bold text-navy focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand"
              />
              <span id="tour-q2-unit" className="text-lg font-semibold text-navy">{second.unit}</span>
            </div>
            <div className="min-h-16">{marks && <Mark right={marks.number} outOf={second.points} note={second.note} />}</div>
          </Question>

          <Question number={3} ask={<p className="text-lg font-semibold text-navy">{drawing.ask}</p>}>
            {inWords && (
              <label className="mb-4 mt-2 block text-base font-medium text-navy">
                Your answer in words
                <textarea
                  rows={3}
                  maxLength={300}
                  readOnly={handed}
                  value={words}
                  onChange={(event) => { setWords(event.target.value); setAsked(false); }}
                  className="mt-1 block w-full resize-y rounded-lg border-2 border-navy/30 bg-white px-3 py-1 text-lg text-navy focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand"
                />
              </label>
            )}
            <div className="mt-2 grid gap-x-7 gap-y-3 leading-snug sm:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
              {(!inWords || handed) && <DrawingPad strokes={inWords ? [] : strokes} pen={pen} model={handed && model} locked={handed} onDraw={(stroke) => { setStrokes((before) => [...before, stroke]); setAsked(false); }} />}
              <div className="flex flex-col items-start gap-3">
                {handed ? (
                  <>
                    {drawn ? (
                      <fieldset data-guide="sheet-own-marks">
                        <legend className="mb-1 text-lg font-bold text-navy">Mark this one yourself</legend>
                        {drawing.checks.map((check, i) => <OwnMark key={check.drawn} label={inWords ? check.written : check.drawn} checked={own[i] === true} onChange={(checked) => markOwn(i, checked)} />)}
                      </fieldset>
                    ) : (
                      <p className="font-semibold text-navy">You left this one blank. Here’s what it could look like.</p>
                    )}
                    <Toggle label="Model answer on top" checked={model} onChange={setModel} />
                  </>
                ) : (
                  <>
                    {!inWords && (
                      <>
                        <Choice label="Pen" options={[{ value: 'navy', label: 'Navy' }, { value: 'orange', label: 'Orange' }]} value={pen} onChange={setPen} className="w-full" />
                        <Button disabled={!strokes.length} onClick={() => setStrokes(strokes.slice(0, -1))}><Undo2 size={16} aria-hidden="true" /> Undo</Button>
                      </>
                    )}
                    <button type="button" className="demo-focus min-h-11 text-left text-[15px] font-semibold text-navy underline underline-offset-4" onClick={() => { setInWords(!inWords); setAsked(false); }}>{inWords ? 'Draw it instead' : 'Answer in words instead'}</button>
                  </>
                )}
              </div>
            </div>
            <div className="h-10" />
          </Question>
        </ol>
      </div>

      <div className="lg:sticky lg:top-28">
        <div role="status" className="text-lg leading-relaxed text-navy">
          {marks ? (
            <>
              <p className="text-2xl font-bold tracking-tight">Handed in.</p>
              <p className="mt-2">{total} of {marks.outOf} points.{drawn && !own.some(Boolean) && ' Now tick what you got right in question 3.'}</p>
            </>
          ) : asked && blanks.length ? (
            <p className="rounded-r-lg border-l-4 border-brand bg-white px-4 py-3 text-base">{missing}</p>
          ) : (
            <p>Hand it in and questions 1 and 2 are marked straight away. Then you hold the red pen for question 3.</p>
          )}
        </div>
        <div className="mt-5">
          {handed
            ? <Button data-guide="sheet-marked" look="primary" className="px-6! text-base!" onClick={again}>Start a clean page</Button>
            : <Button data-guide="sheet-hand-in" look="accent" className="min-h-14 px-8! text-lg!" onClick={handIn}>{asked && blanks.length ? 'Hand it in anyway' : 'Hand it in'}</Button>}
        </div>
      </div>
    </div>
  );
}
