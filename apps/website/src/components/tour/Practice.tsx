import { useRef, useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { Button } from '@/components/demos/controls';
import type { Subject } from '@/content/demos/learningActivities';
import { QUESTIONS } from '@/content/tour/questions';
import AnswerDrawing from './Drawings';
import { useTour } from './TourProvider';

const SUBJECTS: readonly Subject[] = ['Maths', 'English', 'Science'];

/** Writes 1/2 the way it is written by hand and ___ as a gap to fill. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\d+\/\d+|_{3})/).map((part, i) => {
        const fraction = /^(\d+)\/(\d+)$/.exec(part);
        if (fraction) {
          return (
            <span key={i} role="img" aria-label={`${fraction[1]} over ${fraction[2]}`} className="mx-1 inline-flex flex-col items-center align-middle text-[0.86em] leading-none">
              <span aria-hidden="true" className="min-w-[1.25em] border-b-2 border-current pb-[0.16em] text-center">{fraction[1]}</span>
              <span aria-hidden="true" className="pt-[0.16em]">{fraction[2]}</span>
            </span>
          );
        }
        if (part === '___') return <span key={i} className="inline-block w-[2.2em] border-b-4 border-brand"><span className="sr-only">blank</span></span>;
        return part;
      })}
    </>
  );
}

/** Questions where every wrong answer is drawn, so the mistake can be seen. */
export default function Practice() {
  const [subject, setSubject] = useState<Subject>('Maths');
  const [round, setRound] = useState<Record<Subject, number>>({ Maths: 0, English: 0, Science: 0 });
  const [picked, setPicked] = useState<Record<string, number>>({});
  const answered = useRef(new Set<string>());
  const { record } = useTour();
  const key = `${subject}-${round[subject]}`;
  const question = QUESTIONS[subject][round[subject]];
  const pick = picked[key] ?? null;
  const option = question.options[pick ?? question.right];
  const right = pick === question.right;

  const choose = (index: number) => {
    setPicked({ ...picked, [key]: index });
    answered.current.add(key);
    const count = answered.current.size;
    record('practice', `You answered ${count} practice ${count === 1 ? 'question' : 'questions'}.`, true);
  };
  const another = () => {
    const next = 1 - round[subject];
    setRound({ ...round, [subject]: next });
    const rest = { ...picked };
    delete rest[`${subject}-${next}`];
    setPicked(rest);
  };

  return (
    <div>
      <div role="group" aria-label="Subject" className="flex gap-6 border-b border-navy/15 sm:gap-9">
        {SUBJECTS.map((name) => (
          <button key={name} type="button" aria-pressed={subject === name} onClick={() => setSubject(name)} className="demo-press -mb-px min-h-12 border-b-4 border-transparent text-lg font-semibold text-navy-soft hover:text-navy aria-pressed:border-brand aria-pressed:text-navy sm:text-xl">
            {name}
          </button>
        ))}
      </div>
      <div className="mt-8 grid items-start gap-x-14 gap-y-7 lg:grid-cols-2">
        <div className="min-w-0">
          <h3 className="min-h-[2.4em] text-balance text-2xl font-bold leading-snug tracking-tight text-navy sm:text-3xl sm:leading-snug"><Rich text={question.ask} /></h3>
          <div role="group" aria-label="Answers" data-guide="answers" className="mt-5 flex flex-col gap-2.5">
            {question.options.map(({ text }, index) => {
              const on = pick === index;
              return (
                <button
                  key={text}
                  type="button"
                  data-guide={index === question.right ? 'answer-right' : 'answer-wrong'}
                  aria-pressed={on}
                  onClick={() => choose(index)}
                  className={`demo-press flex min-h-14 items-center justify-between gap-4 rounded-xl border-2 px-5 py-2 text-left text-lg font-semibold text-navy ${on ? (right ? 'border-[#1c7a4a] bg-[#e9f7ef]' : 'border-signal bg-[#fdf0ef]') : 'border-navy/15 bg-white hover:border-navy/50'}`}
                >
                  <span><Rich text={text} /></span>
                  {on && (right ? <Check size={22} aria-hidden="true" className="shrink-0 text-[#1c7a4a]" /> : <X size={22} aria-hidden="true" className="shrink-0 text-signal" />)}
                </button>
              );
            })}
          </div>
        </div>
        <div data-guide="answer-drawing" className="min-w-0 rounded-2xl bg-soft p-4 ring-1 ring-navy/10 sm:p-7">
          <p role="status" className="mb-4 min-h-[8rem] text-lg leading-relaxed text-navy sm:min-h-[5.5rem]">
            {pick === null ? <span className="text-navy-soft">Pick an answer. If it’s wrong, you’ll see what it would really mean.</span> : <><strong>{right ? 'Correct. ' : 'Incorrect. '}</strong>{option.says}</>}
          </p>
          <AnswerDrawing key={key} drawing={option.drawing} answered={pick !== null} right={right} text={option.text} says={option.says} />
          {pick !== null && <Button data-guide={right ? 'answer-solved' : undefined} look={right ? 'accent' : 'primary'} onClick={another}>Try a different question <ArrowRight size={17} aria-hidden="true" /></Button>}
        </div>
      </div>
    </div>
  );
}
