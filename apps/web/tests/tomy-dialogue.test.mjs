import { expect, test } from 'bun:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { advance, current, replayRound, startRound, SUBJECTS, toggleClue } from '../components/Studytomy/Tomy/challenge'
import { QuickCheck } from '../components/Studytomy/Tomy/QuickCheck'
import { recordings } from '../components/Studytomy/Tomy/recordings'

const markup = round => renderToStaticMarkup(React.createElement(QuickCheck, { round, change() {} }))
const reaction = round => markup(round).match(/<strong>([^<]+)<\/strong>/)?.[1]
const solve = round => advance(round, current(round).question.right)

for (const subject of SUBJECTS) {
  test(subject + ' distinguishes a retry, experimentation and a comeback without nagging', () => {
    const start = startRound(subject)
    const right = current(start).question.right
    const miss = advance(start, (right + 1) % 3)
    const repeat = advance(miss, miss.choice)
    expect(reaction(repeat)).toMatch(/clue/i)
    expect(advance(repeat, repeat.choice)).toBe(repeat)
    const experiment = advance(repeat, (right + 2) % 3)
    expect(new Set([miss, repeat, experiment].map(reaction)).size).toBe(3)
    expect(reaction(experiment)).toBe(reaction(toggleClue(toggleClue(experiment))))
    expect(reaction(advance(experiment, miss.choice))).not.toBe(reaction(experiment))
    expect(experiment.missed).toEqual([0])
    const win = solve(experiment)
    const firstTry = solve(start)
    const withClue = solve(toggleClue(start))
    expect(new Set([win, firstTry, withClue].map(reaction)).size).toBe(3)
    expect(reaction(win)).toBe(reaction(advance(win, 0)))
    const second = advance(win)
    expect(second.attempts).toBe(0)
    const review = advance(solve(second))
    expect(review.reviewing).toBeTrue()
    expect(reaction(solve(review))).not.toBe(reaction(firstTry))
    const done = advance(solve(review))
    expect(markup(done)).toContain('comeback')
    const replay = replayRound(done)
    expect(replay.missed).toEqual([])
    expect(reaction(solve(replay))).not.toBe(reaction(firstTry))
    const cleanFinish = advance(solve(advance(solve(replay))))
    expect(markup(cleanFinish)).not.toContain('comeback')
    expect(markup(cleanFinish)).not.toEqual(markup(advance(solve(advance(firstTry)))))
  })

  test(subject + ' keeps the correct answer out of incorrect feedback, including speech and SVG labels', () => {
    let round = startRound(subject)
    while (current(round)) {
      const { question } = current(round)
      const answer = question.options[question.right].text.toLowerCase()
      for (const index of question.options.keys()) {
        const next = advance(round, index)
        const { option, right } = current(next)
        expect(recordings.has(option.says)).toBeTrue()
        const html = markup(next)
        expect(html).toContain('Drawing of the answer ' + option.text + '. ' + option.says)
        if (right) continue
        expect(option.says.toLowerCase()).not.toContain(answer)
        expect(reaction(next).toLowerCase()).not.toContain(answer)
      }
      round = advance(solve(round))
    }
  })
}
