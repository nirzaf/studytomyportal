import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/demos/controls';
import { SENTENCES } from '@/content/tour/sentences';
import { readSentence, sentenceWith, solvedGaps } from '@/lib/tour/commas';
import CommaScene from './CommaScenes';
import { useTour } from './TourProvider';

interface Spot { x: number; y: number }
type Places = (number | null)[];

/** Sentences whose meaning depends on where the commas are. */
export default function CommaMoves() {
  const [index, setIndex] = useState(0);
  const puzzle = SENTENCES[index];
  const [places, setPlaces] = useState<Places>([null]);
  const [spots, setSpots] = useState<Spot[]>([]);
  const [near, setNear] = useState<number | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const [solved, setSolved] = useState<string[]>([]);
  const board = useRef<HTMLDivElement>(null);
  const gaps = useRef(new Map<number, HTMLElement>());
  const trays = useRef<(HTMLElement | null)[]>([]);
  const drag = useRef({ x: 0, y: 0, moved: false });
  const { record } = useTour();

  const last = puzzle.words.length - 2;
  const verdict = readSentence(puzzle, places);
  const right = verdict.kind === 'reads' && verdict.solved;
  const goal = solvedGaps(puzzle);
  const attempted = places.some((gap) => gap !== null);
  const partial = attempted && places.includes(null) && places.every((gap) => gap === null || goal.includes(gap));

  const settle = useCallback(() => {
    const box = board.current?.getBoundingClientRect();
    if (!box) return;
    setSpots(
      places.map((gap, comma) => {
        const target = gap === null ? trays.current[comma] : gaps.current.get(gap);
        const at = target?.getBoundingClientRect();
        // The comma sits in the middle of its button, close behind the word before it.
        const lead = gap === null ? 0 : parseFloat(getComputedStyle(board.current!).fontSize) * 0.33;
        return at ? { x: at.left - box.left - lead, y: at.top - box.top } : { x: 0, y: 0 };
      }),
    );
  }, [places]);

  useLayoutEffect(settle, [settle, index]);
  useEffect(() => {
    if (!board.current) return;
    const observer = new ResizeObserver(settle);
    observer.observe(board.current);
    return () => observer.disconnect();
  }, [settle]);

  const put = (comma: number, gap: number | null) => {
    if (gap !== null && places.some((other, i) => i !== comma && other === gap)) return;
    const next = places.map((place, i) => (i === comma ? gap : place));
    setPlaces(next);
    const read = readSentence(puzzle, next);
    const done = read.kind === 'reads' && read.solved && !solved.includes(puzzle.id) ? [...solved, puzzle.id] : solved;
    setSolved(done);
    record('sentence', done.length ? `You changed the meaning of ${done.length} of ${SENTENCES.length} sentences.` : 'You moved a comma.', done.length > 0);
  };

  /** Along the sentence, then back to the start, skipping a gap that is taken. */
  const step = (comma: number, way: 1 | -1) => {
    const taken = places.filter((_, i) => i !== comma);
    let gap = places[comma] ?? (way === 1 ? -1 : last + 1);
    do gap += way; while (taken.includes(gap));
    put(comma, gap < 0 || gap > last ? null : gap);
  };

  const fill = (gap: number) => {
    const free = places.indexOf(null);
    const closest = places.reduce<number>((best, place, i) => (Math.abs((place ?? 99) - gap) < Math.abs((places[best] ?? 99) - gap) ? i : best), 0);
    put(free === -1 ? closest : free, gap);
  };

  const nearest = (event: PointerEvent) => {
    let best: { gap: number; distance: number } | null = null;
    for (const [gap, element] of gaps.current) {
      if (gap > last) continue;
      const box = element.getBoundingClientRect();
      const distance = Math.hypot(event.clientX - (box.left + box.width / 2), (event.clientY - (box.top + box.height / 2)) * 0.8);
      if (distance < 90 && (!best || distance < best.distance)) best = { gap, distance };
    }
    return best?.gap ?? null;
  };

  const onDown = (comma: number) => (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, moved: false };
    setHeld(comma);
  };
  const onMove = (comma: number) => (event: PointerEvent<HTMLButtonElement>) => {
    if (held !== comma) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    if (!drag.current.moved && Math.hypot(dx, dy) < 5) return;
    drag.current.moved = true;
    event.currentTarget.style.transform = `translate(${spots[comma].x + dx}px, ${spots[comma].y + dy}px)`;
    setNear(nearest(event));
  };
  const onUp = (comma: number) => (event: PointerEvent<HTMLButtonElement>) => {
    if (held !== comma) return;
    setHeld(null);
    setNear(null);
    if (!drag.current.moved) return;
    event.currentTarget.style.transform = `translate(${spots[comma].x}px, ${spots[comma].y}px)`;
    if (event.type === 'pointerup') put(comma, nearest(event));
  };
  const onKey = (comma: number) => (event: KeyboardEvent) => {
    const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key] as 1 | -1 | undefined;
    if (way) step(comma, way);
    else if (event.key === 'Delete' || event.key === 'Backspace') put(comma, null);
    else return;
    event.preventDefault();
  };

  const go = (to: number) => {
    setIndex(to);
    setPlaces(Array<null>(SENTENCES[to].commas).fill(null));
  };

  return (
    <div className="grid items-center gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <p className="text-sm font-medium text-navy-soft">English · Punctuation · {index + 1} of {SENTENCES.length}</p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight text-navy sm:text-2xl">{puzzle.goal}</h3>
        <div ref={board} className="tour-sentence relative mt-6 select-none font-extrabold tracking-[-0.03em] text-navy">
          <p aria-hidden="true" key={puzzle.id}>
            {puzzle.words.map((word, i) => (
              <Fragment key={i}>
              <span className="whitespace-nowrap">
                {word}{i === puzzle.words.length - 1 && puzzle.end}
                {i <= last && (
                  <span
                    ref={(element) => { if (element) gaps.current.set(i, element); else gaps.current.delete(i); }}
                    data-guide={goal.includes(i) && !places.includes(i) ? 'comma-gap' : undefined}
                    className={`tour-gap ${near === i ? 'is-near' : ''} ${held !== null ? 'is-open' : ''}`}
                    onClick={() => fill(i)}
                  >
                    {'\u200b'}
                  </span>
                )}
              </span>
              <wbr />
              </Fragment>
            ))}
          </p>
          <p className="sr-only">{sentenceWith(puzzle, places)}</p>
          <div className="mt-3 flex items-center gap-3">
            {places.map((_, comma) => <span key={comma} ref={(element) => { trays.current[comma] = element; }} aria-hidden="true" className="tour-tray">{'\u200b'}</span>)}
            <span className="max-w-[26ch] text-base font-medium leading-snug tracking-normal text-navy-soft">
              {puzzle.commas === 1 ? 'Drag the comma into the sentence, or tap a gap.' : 'Drag the commas into the sentence, or tap the gaps.'}
            </span>
          </div>
          {places.map((gap, comma) => (
            <button
              key={comma}
              type="button"
              data-guide={gap === null || !goal.includes(gap) ? 'comma' : undefined}
              aria-label={gap === null ? `Comma${places.length > 1 ? ` ${comma + 1}` : ''}, not in the sentence yet. Use the arrow keys to move it.` : `Comma${places.length > 1 ? ` ${comma + 1}` : ''}, after “${puzzle.words[gap]}”. Use the arrow keys to move it.`}
              className={`tour-comma ${held === comma ? 'is-held' : ''}`}
              style={{ transform: spots[comma] && `translate(${spots[comma].x}px, ${spots[comma].y}px)`, visibility: spots[comma] ? undefined : 'hidden' }}
              onPointerDown={onDown(comma)}
              onPointerMove={onMove(comma)}
              onPointerUp={onUp(comma)}
              onPointerCancel={onUp(comma)}
              onKeyDown={onKey(comma)}
              onClick={() => { if (!drag.current.moved) step(comma, 1); drag.current.moved = false; }}
            >
              ,
            </button>
          ))}
        </div>
        <p role="status" aria-label="Comma feedback" className="mt-4 text-base leading-snug text-navy">
          {attempted && <strong className={right ? 'text-[#14633c]' : partial ? 'text-navy' : 'text-[#a32b28]'}>
            {right ? 'Correct! ' : partial ? 'One more comma. ' : 'Incorrect. '}
          </strong>}
          {verdict.says}
        </p>
      </div>
      <div className="min-w-0">
        <CommaScene scene={verdict.scene} />
        <div className="mt-4 flex justify-end">
          <div className="flex shrink-0 gap-2">
            {places.some((place) => place !== null) && (
              <Button aria-label="Start this sentence again" className="!px-3" onClick={() => setPlaces(places.map(() => null))}><RotateCcw size={17} aria-hidden="true" /></Button>
            )}
            <Button data-guide={right ? 'sentence-next' : undefined} look={right ? 'accent' : 'quiet'} onClick={() => go((index + 1) % SENTENCES.length)}>Next sentence <ArrowRight size={17} aria-hidden="true" /></Button>
          </div>
        </div>
      </div>
    </div>
  );
}
