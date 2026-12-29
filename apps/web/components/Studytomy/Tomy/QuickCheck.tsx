import { ArrowRight, Check, Lightbulb, RotateCcw } from 'lucide-react'
import AnswerDrawing from '../../Playground/visual-practice/AnswerDrawing'
import QuestionText from '../../Playground/visual-practice/QuestionText'
import { advance, current, startRound, toggleClue, type Round } from './challenge'
import { welcome } from './lines'
import styles from './Tomy.module.css'

export function QuickCheck({ round, change }: { round: Round; change: (_next: Round) => void }) {
  const item = current(round)
  if (!item) return <>
    <p role="status">{welcome.finish}</p>
    <button type="button" className={styles.primary} onClick={() => change(startRound(round.subject))}>
      <RotateCcw /> Play again
    </button>
  </>
  const { question, right, option, hint } = item
  return <>
    <p className={styles.note}>{round.reviewing ? 'Try again' : round.subject} · {round.count + 1} of {round.queue.length}</p>
    <p className={styles.prompt}><QuestionText text={question.ask} /></p>
    <div className={styles.answers} role="group" aria-label="Choose an answer">
      {question.options.map(({ text }, index) => (
        <button key={text} type="button" aria-pressed={round.choice === index} aria-disabled={right} tabIndex={right ? -1 : 0}
          data-right={right} onClick={() => change(advance(round, index))}>
          <QuestionText text={text} />{right && round.choice === index && <Check />}
        </button>
      ))}
    </div>
    <div role="status" className={styles.feedback}>
      {round.hint ? hint : option && <>
        <strong>{right ? round.reviewing ? 'You worked it out! ' : 'Exactly! ' : 'Try again. '}</strong>{option.says}
        <AnswerDrawing key={round.choice} drawing={option.drawing} answered right={right} text={option.text} says={option.says} />
      </>}
    </div>
    {right ? (
      <button type="button" data-next-question className={styles.primary} onClick={() => change(advance(round))}>
        {round.count + 1 < round.queue.length ? 'Next question' : !round.reviewing && round.missed.length ? 'Review missed questions' : 'Finish round'} <ArrowRight />
      </button>
    ) : (
      <button type="button" onClick={() => change(toggleClue(round))}>
        <Lightbulb /> {round.hint ? 'Hide clue' : 'Give me a clue'}
      </button>
    )}
  </>
}
