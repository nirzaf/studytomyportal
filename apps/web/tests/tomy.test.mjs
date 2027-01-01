import { expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createHash } from 'node:crypto'
import stage from '@studytomy/tomy/stage-recordings'
import { join } from 'node:path'
import { QUESTIONS } from '@studytomy/ui/visual-practice/questions'
import { advance, current, startRound, toggleClue, SUBJECTS } from '@studytomy/tomy/panel/challenge'
import { clues, welcome, challengeHints } from '@studytomy/tomy/panel/lines'
import { recordings } from '@studytomy/tomy/panel/recordings'
import { bubbleWidth, placement, relativePosition } from '@studytomy/tomy/panel/position'
import { isLearnerPage } from '../components/Studytomy/Tomy/scope'

for (const subject of SUBJECTS) {
  test(subject + ' revisits only first attempts that missed, and only once', () => {
    let round = startRound(subject)
    expect(advance(round)).toBe(round)
    expect(advance(round, -1)).toBe(round)
    const first = current(round)
    const wrong = (first.question.right + 1) % first.question.options.length
    round = advance(advance(round, wrong), wrong)
    expect(advance(round)).toBe(round)
    expect(round.missed).toEqual([0])
    for (const question of QUESTIONS[subject]) {
      expect(current(round).question).toBe(question)
      round = advance(round, question.right)
      expect(advance(round, wrong)).toBe(round)
      round = advance(round)
    }
    expect(round.reviewing).toBeTrue()
    expect(current(round).question).toBe(first.question)
    round = advance(advance(advance(round, wrong), first.question.right))
    expect(current(round)).toBeNull()
    expect(advance(round)).toBe(round)
    expect(startRound(subject).missed).toEqual([])
  })
}

test('both independent builds have identical audio for every fixed prompt and response', () => {
  const groups = {
    welcome: Object.values(welcome), clues: Object.values(clues),
    check: [...Object.values(challengeHints).flat(), ...Object.values(QUESTIONS).flat().flatMap(q => [q.ask, ...q.options.map(o => o.says)])],
  }
  expect(recordings.size).toBe(new Set(Object.values(groups).flat()).size)
  const root = mkdtempSync(join(tmpdir(), 'studytomy-recording-hosts-'))
  try {
    for (const app of ['web', 'website']) stage.stageRecordings(join(root, app, 'public'))
    for (const [group, lines] of Object.entries(groups)) {
      let end = 0
      for (const line of lines) {
        const [key, start, seconds] = recordings.get(line)
        expect(key).toBe(group)
        expect(start).toBeGreaterThanOrEqual(end)
        expect(seconds).toBeGreaterThan(0)
        end = start + seconds
      }
      const name = 'tomy-' + group + '-v1.mp3'
      const clip = app => readFileSync(join(root, app, 'public', name))
      const audio = clip('web')
      expect(audio.equals(clip('website'))).toBeTrue()
      expect(audio.length).toBe(stage.manifest[name].bytes)
      expect(createHash('sha256').update(audio).digest('hex')).toBe(stage.manifest[name].sha256)
      expect(audio.length).toBeGreaterThan(end * 5000) // 40 kbit/s
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('dragging and rotating keep both controls inside the usable area', () => {
  for (const [width, height, size] of [[305, 568, 66], [375, 667, 66], [812, 375, 66], [1440, 900, 104]]) {
    const view = { width, height, size }
    for (const x of [-10, width / 2, width * 2]) {
      for (const y of [-10, height / 2, height * 2]) {
        const { dock, bubble } = placement(relativePosition(x, y, view), view)
        expect(dock.left).toBeGreaterThanOrEqual(12)
        expect(dock.top).toBeGreaterThanOrEqual(12)
        expect(dock.left + size).toBeLessThanOrEqual(width - 12)
        expect(dock.top + size).toBeLessThanOrEqual(height - 12)
        expect(dock.left + bubble.left).toBeGreaterThanOrEqual(12)
        expect(dock.left + bubble.left + bubbleWidth(width)).toBeLessThanOrEqual(width - 12)
        const top = bubble.top === 'auto' ? dock.top + size - bubble.bottom - bubble.maxHeight : dock.top + bubble.top
        expect(top).toBeGreaterThanOrEqual(12)
        expect(top + bubble.maxHeight).toBeLessThanOrEqual(height - 12)
      }
    }
  }
})

test('only learner navigation surfaces are allowed, never an assessment or staff route', () => {
  for (const path of ['/', '/courses', '/orgs/school/trail', '/paths/', '/course/demo', '/playgrounds']) {
    expect(isLearnerPage(path)).toBeTrue()
  }
  for (const path of ['/admin', '/course/demo/activity/test', '/orgs/school/assignments', '/store', '/messages', '/settings', '/unknown']) {
    expect(isLearnerPage(path)).toBeFalse()
  }
})

for (const subject of SUBJECTS) {
  test(subject + ' changes approach on another clue and leaves the next question fresh', () => {
    const start = startRound(subject)
    const first = toggleClue(start)
    const second = toggleClue(toggleClue(first))
    expect(current(first).hint).toBe(challengeHints[subject][0])
    expect(current(second).hint).not.toBe(current(first).hint)
    expect(second.choice).toBeNull()
    expect(second.missed).toEqual([])
    const right = current(first).question.right
    const missed = toggleClue(advance(start, (right + 1) % 3))
    expect(current(missed).hint).toBe(current(second).hint)
    const solved = advance(missed, right)
    expect(toggleClue(solved)).toBe(solved)
    expect(current(toggleClue(advance(solved))).hint).toBe(challengeHints[subject][1])
  })
}
