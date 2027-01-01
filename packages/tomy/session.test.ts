import { lessonBand } from './tips'
import { expect, test } from 'bun:test'
import { decodePrefs } from './prefs'
import { advance, current, startRound, SUBJECTS, toggleClue } from './panel/challenge'
import { finishLine, reactionLine } from './panel/dialogue'
import { recordings } from './panel/recordings'
import { spokenForm } from './voice'
import { lineClips } from './panel/useVoice'

test('new and incomplete browser settings never opt a learner into automatic speech', () => {
  for (const raw of [null, 'bad', '{}', '{"muted":"false"}', '{"hidden":false,"quiet":true}']) {
    expect(decodePrefs(raw).muted).toBe(true)
  }
  expect(decodePrefs('{"muted":false}').muted).toBe(false)
})

test('a challenge reaction and its explanation share one request per bank, independent of the choice', () => {
  const packs = new Set<string>()
  for (const subject of SUBJECTS) {
    let round = startRound(subject)
    while (current(round)) {
      const { question } = current(round)!
      const miss = advance(round, (question.right + 1) % question.options.length)
      const retry = advance(miss, miss.choice!)
      const hint = current(toggleClue(miss))!.hint
      expect(lineClips([hint])?.[0].path).toMatch(/^\/tomy-replies-/)
      for (const choice of [miss, retry, advance(miss, question.right), advance(round, question.right)]) {
        const answer = current(choice)!
        const lines = [reactionLine(choice, answer.right), answer.option!.says]
        const clips = lineClips(lines)!
        expect(clips.map(c => c.line)).toEqual(lines)
        expect(clips[1].path).toBe('/tomy-check-v1.mp3')
        expect(clips[1].start).toBe(recordings.get(lines[1])![1])
        packs.add(clips[0].path)
      }
      round = advance(advance(round, question.right))
    }
    packs.add(lineClips([finishLine(round)])![0].path)
  }
  expect(packs.size).toBe(1)
  expect(lineClips(['My private answer'])).toBeUndefined()
})

test('adjacent algebra and SI units are read without changing a date or hyphenated prose', () => {
  expect(spokenForm('2x-3=−5')).toBe('2 x minus 3 equals minus 5')
  expect(spokenForm('9.8 m/s²')).toBe('nine point eight metres per second squared')
  expect(spokenForm('2027-01-01 and a 3-day trip')).toBe('2027-01-01 and a 3-day trip')
})

test('the lesson grade suggests a band and an unknown grade never implies a profile', () => {
  expect([1,3,4,6,7,9,10,11,12,13].map(lessonBand)).toEqual([
    '1–3','1–3','4–6','4–6','7–9','7–9','10–11','10–11','12–13','12–13',
  ])
  for (const value of [undefined, 0, -1, 1.5, 14]) expect(lessonBand(value)).toBeUndefined()
})
