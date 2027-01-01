'use client'

import { useState } from 'react'
import { SUBJECTS, type QuestionBank, type Subject } from './questions'

export { SUBJECTS }

// The caller supplies a fixed bank for the lifetime of this practice session.
// A null entry marks a question already tried but reopened for a fresh attempt.
export function useVisualPractice(questions: QuestionBank) {
  const [subject, setSubject] = useState<Subject>('Maths')
  const [round, setRound] = useState({ Maths: 0, English: 0, Science: 0 })
  const [answers, setAnswers] = useState<Record<string, number | null>>({})
  const index = round[subject]
  const key = `${subject}-${index}`
  const question = questions[subject][index]
  const pick = answers[key] ?? null
  const option = question.options[pick ?? question.right]
  const right = pick === question.right
  const tried = Object.keys(answers).length
  const total = SUBJECTS.reduce((sum, name) => sum + questions[name].length, 0)

  function choose(choice: number) {
    if (!question.options[choice]) return tried
    setAnswers(previous => ({ ...previous, [key]: choice }))
    return key in answers ? tried : tried + 1
  }

  function another() {
    const next = (index + 1) % questions[subject].length
    const nextKey = `${subject}-${next}`
    setRound(previous => ({ ...previous, [subject]: next }))
    setAnswers(previous => nextKey in previous ? { ...previous, [nextKey]: null } : previous)
  }

  function reset() {
    setSubject('Maths')
    setRound({ Maths: 0, English: 0, Science: 0 })
    setAnswers({})
  }

  return {
    subject, setSubject, index, key, question, option, pick, right,
    tried, total, choose, another, reset,
  }
}
