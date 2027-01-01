'use client'

import { useEffect, useId, useRef } from 'react'
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import AnswerDrawing from '@studytomy/ui/visual-practice/AnswerDrawing'
import QuestionText from '@studytomy/ui/visual-practice/QuestionText'
import { QUESTIONS, type QuestionBank } from '@studytomy/ui/visual-practice/questions'
import { SUBJECTS, useVisualPractice } from '@studytomy/ui/visual-practice/useVisualPractice'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600'

/** Ungraded, session-only practice. Mount with a new key to start a different bank. */
export default function VisualPractice({ questions = QUESTIONS }: { questions?: QuestionBank }) {
  const title = useId()
  const prompt = useRef<HTMLHeadingElement>(null)
  const {
    subject, setSubject, index, key, question, option, pick, right,
    tried, total, choose, another, reset,
  } = useVisualPractice(questions)

  // Move focus only for actions that remove or disable their own button.
  const focusPrompt = useRef(false)
  function changeQuestion(change: () => void) {
    focusPrompt.current = true
    change()
  }
  useEffect(() => {
    if (focusPrompt.current) {
      focusPrompt.current = false
      prompt.current?.focus()
    }
  }, [key, pick, tried])

  return (
    <section aria-labelledby={title} className="@container border-t border-teal-100 bg-white px-4 py-5 text-slate-900 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h3 id={title} className="text-xl font-bold tracking-tight">Visual practice</h3>
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
          <span className="tabular-nums">{tried} of {total} tried</span>
          <button type="button" disabled={!tried} onClick={() => changeQuestion(reset)}
            className={`flex min-h-11 items-center gap-1.5 rounded-md font-semibold text-teal-800 hover:underline disabled:text-slate-500 disabled:no-underline ${focus}`}>
            <RotateCcw size={15} aria-hidden="true" /> Start over
          </button>
        </div>
      </div>
      <p className="text-sm leading-relaxed text-slate-600">Try any answer to see why it works or where it goes wrong. This practice is ungraded and resets when you leave.</p>
      <div role="group" aria-label="Practice subject" className="mt-3 flex gap-5 border-b border-slate-200 sm:gap-8">
        {SUBJECTS.map(name => (
          <button key={name} type="button" aria-pressed={subject === name} onClick={() => setSubject(name)}
            className={`-mb-px min-h-12 border-b-4 border-transparent text-base font-semibold text-slate-600 hover:text-teal-900 aria-pressed:border-[#f27b1f] aria-pressed:text-teal-950 ${focus}`}>
            {name}
          </button>
        ))}
      </div>
      <div className="mt-5 grid items-start gap-4 @2xl:grid-cols-2 @2xl:gap-7">
        <div className="min-w-0">
          <p className="mb-2 text-sm font-semibold text-teal-800">Question {index + 1} of {questions[subject].length}</p>
          <h4 ref={prompt} tabIndex={-1} className={`scroll-mt-24 text-xl leading-snug font-bold tracking-tight text-balance ${focus}`}>
            <QuestionText text={question.ask} />
          </h4>
          <div role="group" aria-label="Answers" className="mt-4 grid gap-2.5">
            {question.options.map(({ text }, choice) => {
              const selected = pick === choice
              const colour = !selected ? 'border-slate-200 hover:border-slate-400'
                : right ? 'border-[#1c7a4a] bg-[#e9f7ef]' : 'border-[#d52927] bg-[#fdf0ef]'
              return (
                <button key={text} type="button" aria-pressed={selected} onClick={() => choose(choice)}
                  className={`flex min-h-14 items-center justify-between gap-3 rounded-xl border-2 px-4 py-2 text-start text-lg font-semibold motion-safe:transition motion-safe:active:scale-[0.97] ${colour} ${focus}`}>
                  <span><QuestionText text={text} /></span>
                  {selected && (right
                    ? <Check size={22} className="shrink-0 text-[#1c7a4a]" aria-hidden="true" />
                    : <X size={22} className="shrink-0 text-[#d52927]" aria-hidden="true" />)}
                </button>
              )
            })}
          </div>
        </div>
        <div className="min-w-0 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200 @2xl:p-5">
          <p role="status" aria-label="Answer feedback" aria-atomic="true" className="mb-3 leading-relaxed @2xl:min-h-24">
            {pick === null
              ? 'Pick an answer to see what it means in the drawing.'
              : <><strong className={right ? 'text-green-800' : 'text-red-700'}>{right ? 'Correct. ' : 'Incorrect. '}</strong>{option.says}</>}
          </p>
          <AnswerDrawing key={`${key}-${pick}`} drawing={option.drawing} answered={pick !== null}
            right={right} text={option.text} says={option.says} />
          {pick !== null && (
            <button type="button" onClick={() => changeQuestion(another)}
              className={`mt-3 flex min-h-11 items-center gap-2 rounded-lg bg-teal-950 px-4 font-semibold text-white hover:bg-teal-800 ${focus}`}>
              Next question <ArrowRight size={17} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
