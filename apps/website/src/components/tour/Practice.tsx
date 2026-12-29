import { ArrowRight, Check, X } from 'lucide-react';
import { Button } from '@/components/demos/controls';
import { QUESTIONS } from '@/content/tour/questions';
import AnswerDrawing from '../../../../web/components/Playground/visual-practice/AnswerDrawing';
import QuestionText from '../../../../web/components/Playground/visual-practice/QuestionText';
import { useVisualPractice } from '../../../../web/components/Playground/visual-practice/useVisualPractice';
import { useTour } from './TourProvider';

/** Questions where every wrong answer is drawn, so the mistake can be seen. */
export default function Practice() {
  const { record } = useTour();
  const { subject, setSubject, key, question, option, pick, right, choose, another } = useVisualPractice(QUESTIONS);

  const answer = (index: number) => {
    const count = choose(index);
    record('practice', `You answered ${count} practice ${count === 1 ? 'question' : 'questions'}.`, true);
  };

  return (
    <div>
      <div role="group" aria-label="Sample practice questions by subject" className="flex flex-wrap gap-x-3 border-b border-navy/15 sm:gap-x-9">
        {(['English', 'Maths', 'Science'] as const).map((name) => (
          <button key={name} type="button" aria-pressed={subject === name} onClick={() => setSubject(name)} className="demo-press -mb-px min-h-12 border-b-4 border-transparent text-base font-semibold text-navy-soft hover:text-navy aria-pressed:border-brand aria-pressed:text-navy sm:text-xl">
            {name === 'Maths' ? 'Mathematics' : name}
          </button>
        ))}
      </div>
      <div className="mt-8 grid items-start gap-x-14 gap-y-7 lg:grid-cols-2">
        <div className="min-w-0">
          <h3 className="min-h-[2.4em] text-balance text-2xl font-bold leading-snug tracking-tight text-navy sm:text-3xl sm:leading-snug"><QuestionText text={question.ask} /></h3>
          <div role="group" aria-label="Answers" data-guide="answers" className="mt-5 flex flex-col gap-2.5">
            {question.options.map(({ text }, index) => {
              const on = pick === index;
              return (
                <button
                  key={text}
                  type="button"
                  data-guide={index === question.right ? 'answer-right' : 'answer-wrong'}
                  aria-pressed={on}
                  onClick={() => answer(index)}
                  className={`demo-press flex min-h-14 items-center justify-between gap-4 rounded-xl border-2 px-5 py-2 text-left text-lg font-semibold text-navy ${on ? (right ? 'border-[#1c7a4a] bg-[#e9f7ef]' : 'border-signal bg-[#fdf0ef]') : 'border-navy/15 bg-white hover:border-navy/50'}`}
                >
                  <span><QuestionText text={text} /></span>
                  {on && (right ? <Check size={22} aria-hidden="true" className="shrink-0 text-[#1c7a4a]" /> : <X size={22} aria-hidden="true" className="shrink-0 text-signal" />)}
                </button>
              );
            })}
          </div>
        </div>
        <div data-guide="answer-drawing" className="min-w-0 rounded-2xl bg-soft p-4 ring-1 ring-navy/10 sm:p-7">
          <p role="status" aria-label="Answer feedback" className="mb-4 min-h-[8rem] text-lg leading-relaxed text-navy sm:min-h-[5.5rem]">
            {pick === null ? <span className="text-navy-soft">Pick an answer. If it’s wrong, you’ll see what it would really mean.</span> : <><strong>{right ? 'Correct. ' : 'Incorrect. '}</strong>{option.says}</>}
          </p>
          <AnswerDrawing key={`${key}-${pick}`} drawing={option.drawing} answered={pick !== null} right={right} text={option.text} says={option.says} />
          {pick !== null && <Button data-guide={right ? 'answer-solved' : undefined} look={right ? 'accent' : 'primary'} onClick={another}>Try a different question <ArrowRight size={17} aria-hidden="true" /></Button>}
        </div>
      </div>
    </div>
  );
}
