'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { shuffled, type StudyCard } from './flashcardStudyModel'
import { matches, remainingSeconds, tiles } from './practiceRoundModel'

const button =
  'min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground [overflow-wrap:anywhere] hover:bg-muted focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-60'
type Mode = 'Match' | 'Memory' | 'Speed'

export function PracticeRound({
  cards,
  mode,
}: {
  cards: StudyCard[]
  mode: Mode
}) {
  const [round, setRound] = React.useState(0)
  return (
    <section
      aria-label={mode + ' practice'}
      className="space-y-3 rounded-lg border border-border p-4"
    >
      {mode === 'Speed' ? (
        <Speed key={round} cards={cards} />
      ) : (
        <Pairs key={mode + round} cards={cards} memory={mode === 'Memory'} />
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">
          Practice only. No grades or mastery changes.
        </span>
        <button
          type="button"
          className={button}
          onClick={() => setRound((n) => n + 1)}
        >
          Start over
        </button>
      </div>
    </section>
  )
}

function Pairs({ cards, memory }: { cards: StudyCard[]; memory: boolean }) {
  const [board] = React.useState(() => tiles(cards, memory))
  const [selected, select] = React.useState<number[]>([])
  const [found, setFound] = React.useState<string[]>([])
  const miss = selected.length === 2

  function choose(i: number) {
    if (miss) return
    const first = selected[0]
    if (first === undefined) return select([i])
    if (first === i) return select([])
    if (!matches(board[first], board[i])) return select([first, i])
    setFound([...found, board[i].key])
    select([])
  }

  return (
    <>
      <p>
        {memory
          ? 'Turn over two cards to find a question and its answer.'
          : 'Choose a question and its matching answer.'}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {board.map((tile, i) => {
          const done = found.includes(tile.key)
          const active = selected.includes(i)
          return (
            <button
              key={i}
              type="button"
              disabled={done || miss}
              aria-pressed={active}
              className={cn(
                button,
                active &&
                  'border-primary bg-primary text-primary-foreground hover:bg-primary'
              )}
              onClick={() => choose(i)}
            >
              {done && '✓ '}
              {memory && (active || done) && (
                <span className="block text-xs uppercase">{tile.side}</span>
              )}
              {memory && !active && !done ? 'Card ' + (i + 1) : tile.text}
            </button>
          )
        })}
      </div>
      <div role="status">
        {found.length === cards.length
          ? 'All pairs matched!'
          : found.length + ' of ' + cards.length + ' pairs matched.'}
        {miss && ' Those cards do not match.'}
      </div>
      {miss && (
        <button type="button" className={button} onClick={() => select([])}>
          Try another pair
        </button>
      )}
    </>
  )
}

function Speed({ cards }: { cards: StudyCard[] }) {
  const [seconds, setSeconds] = React.useState(30)
  const [deadline, start] = React.useState<number>()
  const [left, tick] = React.useState(0)
  const [questions] = React.useState(() => shuffled(cards))
  const [answers] = React.useState(() => shuffled(cards))
  const [index, advance] = React.useState(0)
  const [wrong, setWrong] = React.useState<string[]>([])
  const current = questions[index]
  const running = Boolean(current && left)
  React.useEffect(() => {
    if (!deadline || !running) return
    const id = window.setInterval(
      () => tick(remainingSeconds(deadline, performance.now())),
      200
    )
    return () => window.clearInterval(id)
  }, [deadline, running])

  if (!deadline)
    return (
      <>
        <p>
          Match each question to its answer before time runs out. Use Match for
          untimed practice.
        </p>
        <label>
          Round length{' '}
          <select
            className={button}
            value={seconds}
            onChange={(e) => setSeconds(Number(e.target.value))}
          >
            {[15, 30, 60, 120].map((n) => (
              <option key={n} value={n}>
                {n} seconds
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className={button}
          onClick={() => {
            tick(seconds)
            start(performance.now() + seconds * 1000)
          }}
        >
          Start round
        </button>
      </>
    )
  if (!running)
    return (
      <p role="status">
        {current ? 'Time is up.' : 'Round complete.'} {index} of {cards.length}{' '}
        solved.
      </p>
    )
  return (
    <>
      <div role="timer">{left} seconds left</div>
      <p role="status">
        {current.question}
        {wrong.length > 0 && ' — Try another answer.'}
      </p>
      <div className="grid gap-2">
        {answers.map((card) => (
          <button
            type="button"
            key={card.key}
            className={button}
            disabled={wrong.includes(card.key)}
            onClick={() => {
              if (performance.now() >= deadline) return tick(0)
              if (card.key !== current.key)
                return setWrong([...wrong, card.key])
              setWrong([])
              advance(index + 1)
            }}
          >
            {card.answer}
          </button>
        ))}
      </div>
    </>
  )
}
