import { MousePointerClick } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { CELL_PARTS, cellPart } from '@/content/demos/cell';
import { CELL_QUESTIONS } from '@/content/demos/questions';
import { PLAYGROUND_ACTIVITIES } from '@/content/demos/learningActivities';
import { useDemoState } from '@/hooks/useDemoState';
import type { CellPart, DemoState } from '@/lib/demos/demoState';
import { ActivityHeading, Button, Feedback, Toggle } from '../controls';
import SceneView from '../three/SceneView';
import CellDiagram from './CellDiagram';

const INFO = PLAYGROUND_ACTIVITIES.find(({ id }) => id === 'cell')!;

/** Choosing a part means "tell me about it", or "this is my answer" during the quiz. */
export function choosePart(cell: DemoState['cell'], part: CellPart): Partial<DemoState['cell']> {
  if (!cell.quiz) return { selected: cell.selected === part ? null : part };
  const { answer } = CELL_QUESTIONS[cell.quiz.round];
  if (cell.quiz.answer === answer) return { selected: part };
  return { selected: part, quiz: { ...cell.quiz, answer: part } };
}

export default function PlantCellExplorer() {
  const { state, dispatch } = useDemoState();
  const { cell } = state;
  const panel = useRef<HTMLDivElement>(null);
  const change = (value: Partial<DemoState['cell']>) => dispatch({ type: 'patch', slice: 'cell', value });
  const select = (part: CellPart) => change(choosePart(cell, part));

  const question = cell.quiz && CELL_QUESTIONS[cell.quiz.round];
  const right = question !== null && cell.quiz?.answer === question.answer;
  const info = cell.selected && cellPart(cell.selected);
  const last = cell.quiz?.round === CELL_QUESTIONS.length - 1;

  useEffect(() => {
    if (right) dispatch({ type: 'finish', demo: 'playground', cta: 'cell' });
  }, [right, dispatch]);

  return (
    <div className="p-4 sm:p-6">
      <ActivityHeading title={INFO.name} goal={INFO.goal}>
        <Button
          data-guide="challenge"
          look={cell.quiz ? 'quiet' : 'accent'}
          onClick={() => change(cell.quiz ? { quiz: null } : { quiz: { round: 0, answer: null }, selected: null, labels: false })}
        >
          {cell.quiz ? 'Leave the quiz' : 'Start the quiz'}
        </Button>
      </ActivityHeading>
      {question && (
        <div className="mt-4 rounded-xl bg-navy px-4 py-3.5 text-white sm:px-5" role="group" aria-label="Quiz question">
          <p className="text-[13px] text-white/80">Question {cell.quiz!.round + 1} of {CELL_QUESTIONS.length}</p>
          <p className="text-lg font-semibold leading-snug" aria-live="polite">{question.prompt}</p>
        </div>
      )}
      {!question && (
        <p className="mt-4 flex items-start gap-2.5 rounded-lg bg-brand/15 px-3.5 py-2.5 text-[15px] font-medium leading-snug text-navy">
          <MousePointerClick size={19} aria-hidden="true" className="mt-px shrink-0" />
          <span>
            Try comparing a chloroplast with a mitochondrion.
            <span className="sm:hidden"> In the labelled diagram, match each number to the list.</span>
          </span>
        </p>
      )}
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-5 lg:grid-cols-[minmax(0,1fr)_292px]">
        <SceneView
          scene="cell"
          className="aspect-square sm:aspect-[4/3]"
          label="A plant cell cut open to show its parts. Use the list of parts to choose one."
          flat={<CellDiagram selected={cell.selected} labels={cell.labels} onSelect={select} />}
          tools={
            <>
              <Toggle guide="apart" label="Pull the parts apart" checked={cell.exploded} onChange={(exploded) => change({ exploded })} />
              <button type="button" className="demo-press min-h-9 rounded-md px-1 font-semibold text-navy underline-offset-4 hover:underline" onClick={() => change({ cameraResets: cell.cameraResets + 1 })}>Reset the camera</button>
            </>
          }
        />
        <div className="min-w-0">
          <div ref={panel} aria-live="polite" className="min-h-36">
            {question && cell.quiz!.answer ? (
              <div className="space-y-3">
                <Feedback tone={right ? 'right' : 'wrong'}>
                  {right ? <>The {cellPart(question.answer).name.toLowerCase()}. {cellPart(question.answer).job} {cellPart(question.answer).detail}</> : <>That is the {cellPart(cell.quiz!.answer).name.toLowerCase()}. {cellPart(cell.quiz!.answer).job} Try another part.</>}
                </Feedback>
                {right && (
                  <Button look="accent" onClick={() => change({ quiz: last ? null : { round: cell.quiz!.round + 1, answer: null }, selected: null, ...(last ? { labels: true } : {}) })}>
                    {last ? 'Finish the quiz' : 'Next question'}
                  </Button>
                )}
              </div>
            ) : info && !question ? (
              <div className="border-l-4 border-brand pl-4">
                <h4 className="text-lg font-bold text-navy">{info.name}</h4>
                <p className="mt-1 text-[15px] leading-relaxed text-navy">{info.job}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-navy-soft">{info.detail}</p>
              </div>
            ) : (
              <p className="text-[15px] leading-relaxed text-navy-soft">
                {question ? 'Choose a part in the picture, or from the list.' : 'The highlighted part’s name and job will appear here.'}
              </p>
            )}
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-1.5" aria-label="Parts of the cell">
            {CELL_PARTS.map((part, index) => (
              <li key={part.id}>
                <button
                  type="button" data-guide={`part-${part.id}`} aria-pressed={cell.selected === part.id} onClick={() => select(part.id)}
                  className="demo-press flex size-full min-h-11 items-center gap-2 rounded-lg border border-navy/20 px-2.5 py-1.5 text-left text-[13.5px] font-medium leading-tight text-navy hover:border-navy/60 aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-white"
                >
                  <span aria-hidden="true" className="w-4 shrink-0 text-right tabular-nums opacity-75 sm:hidden">{index + 1}</span>
                  {part.name}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-2"><Toggle label="Show labels" checked={cell.labels} onChange={(labels) => change({ labels })} /></div>
          <p className="mt-1 text-[13px] leading-relaxed text-navy-soft">A sample made for this page. The parts are not drawn to scale.</p>
        </div>
      </div>
    </div>
  );
}
