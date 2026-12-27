'use client'

import { useId, useState } from 'react'
import { matchesWord, type ClozeItem, type PracticeItem } from './lessonContent'
import { checkNumericAnswer, type AnswerCheck } from './rational'

export const button = 'min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
export const quietButton = 'min-h-11 rounded-md border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
export const input = 'min-h-11 w-full max-w-xs rounded-md border border-border bg-background px-3 text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring'

export function PracticeCard({ item, index }: { item: PracticeItem; index: number }) {
  const inputId = useId()
  const [response, setResponse] = useState('')
  const [check, setCheck] = useState<AnswerCheck | null>(null)
  const [shown, setShown] = useState(false)
  const [selfMark, setSelfMark] = useState<'yes' | 'no' | null>(null)
  const auto = Boolean(item.value)

  return (
    <li className="grid gap-2 rounded-lg border border-border bg-background p-4">
      <label htmlFor={inputId} className="text-sm"><span className="font-semibold">Question {index + 1}: </span>{item.question}</label>
      <form className="flex flex-wrap items-center gap-2" onSubmit={event => {
        event.preventDefault()
        if (auto && item.value) setCheck(checkNumericAnswer(response.replace(/^[a-z]\s*=\s*/i, ''), item.value))
        else setShown(true)
      }}>
        <input id={inputId} value={response} autoComplete="off" maxLength={80} className={input}
          onChange={event => { setResponse(event.currentTarget.value); setCheck(null) }} />
        <button type="submit" className={button} disabled={!response.trim()}>{auto ? 'Check' : 'Compare'}</button>
      </form>
      {check && <p role="status" className="text-sm">{check === 'correct' ? 'Correct! That matches the lesson’s answer.' : check === 'invalid' ? 'Type your final answer as a number.' : 'Not quite. Look back at the worked example and try again.'}</p>}
      {item.answer && (shown || check === 'retry' || check === 'correct') && (
        <div className="grid gap-2 rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground">
          <p><span className="font-semibold">Lesson answer: </span>{item.answer}</p>
          {!auto && (selfMark ? (
            <p role="status">{selfMark === 'yes' ? 'Great, you matched the lesson.' : 'Good that you checked. Compare your working with the worked example.'}</p>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span>Did you get it?</span>
              <button type="button" className={quietButton} onClick={() => setSelfMark('yes')}>Yes</button>
              <button type="button" className={quietButton} onClick={() => setSelfMark('no')}>Not yet</button>
            </div>
          ))}
        </div>
      )}
      {!item.answer && shown && <p role="status" className="text-sm text-muted-foreground">This question has no answer in the lesson. Ask your teacher or the study assistant to check it.</p>}
    </li>
  )
}

export function ClozeCard({ item }: { item: ClozeItem }) {
  const inputId = useId()
  const [response, setResponse] = useState('')
  const [result, setResult] = useState<'correct' | 'retry' | 'shown' | null>(null)
  return (
    <li className="grid gap-2 rounded-lg border border-border bg-background p-4">
      <form className="grid gap-2" onSubmit={event => { event.preventDefault(); setResult(matchesWord(response, item.answer) ? 'correct' : 'retry') }}>
        <label htmlFor={inputId} className="text-sm leading-relaxed">
          {item.before}<span className="mx-1 inline-block min-w-16 border-b-2 border-chart-1 text-center font-semibold">{result === 'correct' || result === 'shown' ? item.answer : '?'}</span>{item.after}
        </label>
        <div className="flex flex-wrap gap-2">
          <input id={inputId} value={response} autoComplete="off" maxLength={40} className={input}
            onChange={event => { setResponse(event.currentTarget.value); setResult(null) }} aria-label="Missing word" />
          <button type="submit" className={button} disabled={!response.trim() || result === 'correct'}>Check</button>
          {result === 'retry' && <button type="button" className={quietButton} onClick={() => setResult('shown')}>Show the word</button>}
        </div>
      </form>
      {result && result !== 'shown' && <p role="status" className="text-sm">{result === 'correct' ? 'Correct!' : `Not quite. It starts with “${item.answer.slice(0, 1)}” and has ${item.answer.length} letters.`}</p>}
    </li>
  )
}

export function RecallCard({ lessonName }: { lessonName: string }) {
  const inputId = useId()
  const prompts = [
    'Explain the main idea of this lesson in your own words.',
    'Give one example that shows the idea.',
    'Write one question you still have about it.',
  ]
  const [index, setIndex] = useState(0)
  const [notes, setNotes] = useState<string[]>(['', '', ''])
  const finished = index >= prompts.length
  return (
    <div className="grid gap-3 rounded-lg border border-border bg-background p-4">
      <p className="text-sm font-semibold">{lessonName ? `Explain it back: ${lessonName}` : 'Explain it back'}</p>
      {finished ? (
        <>
          <p role="status" className="text-sm">All three done. Read your notes back and compare them with the lesson.</p>
          <ol className="list-decimal space-y-1 ps-5 text-sm text-muted-foreground">{notes.map((note, i) => <li key={i}>{note}</li>)}</ol>
          <button type="button" className={`${quietButton} w-fit`} onClick={() => { setIndex(0); setNotes(['', '', '']) }}>Start again</button>
        </>
      ) : (
        <form className="grid gap-2" onSubmit={event => { event.preventDefault(); setIndex(value => value + 1) }}>
          <label htmlFor={inputId} className="text-sm">{index + 1} of 3: {prompts[index]}</label>
          <textarea id={inputId} rows={3} maxLength={600} value={notes[index]}
            onChange={event => { const value = event.currentTarget.value; setNotes(current => current.map((n, i) => (i === index ? value : n))) }}
            className="w-full rounded-md border border-border bg-background p-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring" />
          <button type="submit" className={`${button} w-fit`} disabled={notes[index].trim().length < 3}>{index === 2 ? 'Finish' : 'Next'}</button>
        </form>
      )}
    </div>
  )
}

