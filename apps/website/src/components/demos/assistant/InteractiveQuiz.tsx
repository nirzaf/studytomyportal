import { Check, X } from 'lucide-react';
import { useState } from 'react';
import type { QuizQuestion } from '@/content/demos/conversations';
import { Feedback } from '../controls';

/** One multiple-choice question. A wrong choice can be changed. */
export default function InteractiveQuiz({ question, onRight }: { question: QuizQuestion; onRight: () => void }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const right = chosen === question.answer;
  return (
    <div>
      <p className="text-[17px] font-semibold leading-snug text-navy">{question.prompt}</p>
      <ul data-guide="quiz-choices" className="mt-3 grid gap-2 sm:grid-cols-2">
        {question.choices.map((choice, index) => {
          const picked = chosen === index;
          const look = !picked ? 'border-navy/25 hover:border-navy/60 hover:bg-soft' : right ? 'border-[#1c7a4a] bg-[#e9f7ef]' : 'border-signal bg-[#fdecec]';
          return (
            <li key={choice}>
              <button
                type="button"
                aria-pressed={picked}
                aria-disabled={right || undefined}
                onClick={() => {
                  if (right) return;
                  setChosen(index);
                  if (index === question.answer) onRight();
                }}
                className={`demo-press flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border-2 px-4 py-2 text-left text-[15px] font-medium text-navy ${look}`}
              >
                {choice}
                {picked && (right ? <Check size={18} aria-hidden="true" className="shrink-0 text-[#1c7a4a]" /> : <X size={18} aria-hidden="true" className="shrink-0 text-signal" />)}
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite">
        {chosen !== null && (
          <div className="mt-3">
            <Feedback tone={right ? 'right' : 'hint'}>{right ? question.explanation : 'Not that one. Read the question once more and try another answer.'}</Feedback>
          </div>
        )}
      </div>
    </div>
  );
}
