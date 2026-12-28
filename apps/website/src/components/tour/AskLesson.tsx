import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUp } from 'lucide-react';
import { ASK_FIRST, FLOATING, OUTSIDE_LESSON, LINES, type Line } from '@/content/tour/floating';
import { buttonStyle } from '@/components/demos/controls';
import { MAX_QUESTION, findLines } from '@/lib/tour/lessonSearch';
import { useReducedMotion } from '@/hooks/useRenderQuality';
import FloatPicture from './FloatPicture';
import { useWide } from './parts';
import { useTour } from './TourProvider';

type Mode = 'simply' | 'example' | 'check';
const MODES: { id: Mode; name: string }[] = [
  { id: 'simply', name: 'In other words' },
  { id: 'example', name: 'Example' },
  { id: 'check', name: 'Check me' },
];

const COVERS = [['Upthrust', 'upthrust'], ['Density', 'density'], ['Salty water', 'salt'], ['Ships', 'ship']] as const;

interface Open { line: string | null; asked: string | null; also: string | null }

const numberOf = (id: string) => LINES.findIndex((line) => line.id === id) + 1;

function Check({ line }: { line: Line }) {
  const [picked, setPicked] = useState<number | null>(null);
  const { ask, options, right, why } = line.check;
  return (
    <div>
      <p className="text-lg font-semibold leading-snug text-navy">{ask}</p>
      <div data-guide="check-answers" className="mt-3 flex flex-col gap-2">
        {options.map((option, index) => (
          <button
            key={option}
            type="button"
            aria-pressed={picked === index}
            onClick={() => setPicked(index)}
            className={`demo-press min-h-11 rounded-lg border-2 px-4 py-2 text-left text-base font-medium text-navy ${picked === index ? (index === right ? 'border-[#1c7a4a] bg-[#e9f7ef]' : 'border-signal bg-[#fdf0ef]') : 'border-navy/15 bg-white hover:border-navy/45'}`}
          >
            {option}
          </button>
        ))}
      </div>
      <p role="status" className="mt-3 min-h-12 text-base leading-relaxed text-navy">
        {picked !== null && (picked === right ? <><strong>Correct.</strong> {why}</> : <><strong>Incorrect.</strong> Read line {numberOf(line.id)} again, then try another answer.</>)}
      </p>
    </div>
  );
}

function Answer({ open, mode, onMode, onLine }: { open: Open; mode: Mode; onMode: (mode: Mode) => void; onLine: (id: string) => void }) {
  const line = LINES.find(({ id }) => id === open.line);
  if (!line) {
    return (
      <div className="demo-arrive">
        <p className="text-xl font-bold text-navy">That isn’t in this lesson.</p>
        <p className="mt-2 text-base leading-relaxed text-navy-soft">There’s nothing here to answer it from, and a guess wouldn’t help you. This lesson can help with:</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {COVERS.map(([name, id]) => (
            <li key={id}><button type="button" onClick={() => onLine(id)} className={buttonStyle.quiet}>{name}</button></li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div key={line.id} className="demo-arrive">
      <p className="text-sm font-semibold text-[#a94a08]">Line {numberOf(line.id)}</p>
      <div role="group" aria-label="How to explain it" className="mt-2 flex flex-wrap gap-1 rounded-xl bg-navy/[0.07] p-1">
        {MODES.map(({ id, name }) => (
          <button key={id} type="button" data-guide={`mode-${id}`} aria-pressed={mode === id} onClick={() => onMode(id)} className="demo-press min-h-10 flex-1 whitespace-nowrap rounded-lg px-2.5 text-sm font-semibold text-navy hover:bg-white/60 aria-pressed:bg-white aria-pressed:shadow-sm">
            {name}
          </button>
        ))}
      </div>
      <div className="mt-4">
        {mode === 'check' ? (
          <Check line={line} />
        ) : (
          <>
            <p className="text-lg leading-relaxed text-navy" role="status">{line[mode]}</p>
            <div className="mt-4 max-w-[380px]"><FloatPicture picture={line.picture} /></div>
          </>
        )}
      </div>
      {open.also && (
        <p className="mt-3 text-[15px] text-navy-soft">
          Also useful:{' '}
          <button type="button" onClick={() => onLine(open.also!)} className="min-h-11 font-semibold text-navy underline underline-offset-4">line {numberOf(open.also)}</button>
        </p>
      )}
    </div>
  );
}

/** A lesson with its assistant. Every answer is tied to the line it came from. */
export default function AskLesson() {
  const [open, setOpen] = useState<Open>({ line: 'salt', asked: null, also: null });
  const [mode, setMode] = useState<Mode>('simply');
  const [question, setQuestion] = useState('');
  const [thread, setThread] = useState('');
  const used = useRef(new Set<string>());
  const place = useRef<HTMLDivElement>(null);
  const rows = useRef(new Map<string, HTMLElement>());
  const panel = useRef<HTMLDivElement>(null);
  const wide = useWide();
  const calm = useReducedMotion();
  const { record } = useTour();

  const show = (next: Open, bring = false) => {
    setOpen(next);
    setMode('simply');
    if (next.line) used.current.add(next.line);
    const count = used.current.size;
    record('assistant', count ? `You asked about ${count} ${count === 1 ? 'line' : 'lines'} of the lesson.` : 'You asked the lesson a question.', count > 0);
    if (bring && next.line && !wide) {
      requestAnimationFrame(() => rows.current.get(next.line!)?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }));
    }
  };

  const ask = (text: string) => {
    const [line = null, also = null] = findLines(text, LINES);
    show({ line, also, asked: text.slice(0, MAX_QUESTION) }, true);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!question.trim()) return;
    ask(question.trim());
    setQuestion('');
  };

  /** Joins the highlighted line to its answer. */
  const tie = useCallback(() => {
    const row = open.line && rows.current.get(open.line);
    if (!wide || !row || !panel.current || !place.current) return setThread('');
    const box = place.current.getBoundingClientRect();
    const from = row.getBoundingClientRect();
    const to = panel.current.getBoundingClientRect();
    const x1 = from.right - box.left;
    const y1 = from.top + from.height / 2 - box.top;
    const x2 = to.left - box.left;
    const y2 = to.top - box.top + 46;
    const bend = (x2 - x1) * 0.55;
    setThread(`M${x1} ${y1} C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`);
  }, [open.line, wide]);

  useLayoutEffect(tie, [tie]);
  useEffect(() => {
    if (!place.current) return;
    const observer = new ResizeObserver(tie);
    observer.observe(place.current);
    return () => observer.disconnect();
  }, [tie]);

  const answer = <Answer open={open} mode={mode} onMode={setMode} onLine={(line) => show({ line, asked: null, also: null }, true)} />;

  return (
    <div ref={place} className="relative grid gap-x-24 gap-y-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <article className="min-w-0">
        <p className="text-sm font-medium text-navy-soft">{FLOATING.subject} · {FLOATING.strand} · Sample lesson</p>
        <h3 className="mt-1 text-2xl font-bold tracking-tight text-navy sm:text-3xl">{FLOATING.title}</h3>
        <ol className="mt-4">
          {LINES.map((line, index) => {
            const on = open.line === line.id;
            return (
              <li key={line.id} ref={(element) => { if (element) rows.current.set(line.id, element); }} className="scroll-mt-24 border-t border-navy/10 last:border-b">
                <button
                  type="button"
                  data-guide={`line-${line.id}`}
                  aria-expanded={on}
                  onClick={() => show({ line: line.id, asked: null, also: null })}
                  className="group flex w-full gap-4 py-3.5 text-left text-lg leading-relaxed text-navy sm:text-xl sm:leading-relaxed"
                >
                  <span aria-hidden="true" className={`w-5 shrink-0 pt-0.5 text-right text-base font-semibold tabular-nums ${on ? 'text-[#a94a08]' : 'text-navy-soft'}`}>{index + 1}</span>
                  <span className="min-w-0"><span className={`tour-marker ${on ? 'is-on' : ''}`}>{line.text}</span></span>
                </button>
                {on && !wide && <div className="mb-5 rounded-xl border-l-4 border-brand bg-soft p-4">{answer}</div>}
              </li>
            );
          })}
        </ol>
      </article>

      <div className="flex min-w-0 flex-col">
        {(wide || !open.line) && (
          <div ref={panel} className="rounded-2xl bg-soft p-5 ring-1 ring-navy/10 sm:p-7 lg:min-h-[500px]">
            {open.asked && <p className="mb-4 ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-navy px-4 py-2.5 text-base text-white">{open.asked}</p>}
            {answer}
          </div>
        )}
        <form onSubmit={submit} className="mt-4 flex gap-2">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Ask about this lesson in your own words</span>
            <input
              value={question}
              maxLength={MAX_QUESTION}
              autoComplete="off"
              onChange={(event) => setQuestion(event.currentTarget.value)}
              placeholder="Ask about this lesson"
              className="h-12 w-full rounded-lg border border-navy/30 bg-white px-4 text-base text-navy placeholder:text-navy-soft"
            />
          </label>
          <button type="submit" aria-label="Ask" className={`${buttonStyle.primary} size-12 !px-0`}><ArrowUp size={20} aria-hidden="true" /></button>
        </form>
        <ul className="mt-3 flex flex-wrap gap-2">
          {ASK_FIRST.map((text) => (
            <li key={text}><button type="button" data-guide={text === OUTSIDE_LESSON ? 'ask-outside' : undefined} onClick={() => ask(text)} className={`${buttonStyle.quiet} !min-h-10 !font-medium`}>{text}</button></li>
          ))}
        </ul>
      </div>

      {thread && (
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <path key={thread} d={thread} pathLength={1} className="tour-thread" />
        </svg>
      )}
    </div>
  );
}
