import type { Dispatch, RefObject } from 'react'
import { Award, RotateCcw } from 'lucide-react'
import { canPlayBonus, earnedBadges, sessionXp, skillStatus } from '@studytomy/game-engine'
import type { Action, GameDefinition, Session } from '@studytomy/learning-types'
import { OUTLINE_BUTTON, SOLID_BUTTON } from '@components/Landings/Studytomy/ActivityParts'

export default function Results({ game, session, dispatch, heading }: {
  game: GameDefinition
  session: Session
  dispatch: Dispatch<Action>
  heading: RefObject<HTMLHeadingElement | null>
}) {
  const bridge = game.id === 'plank-bridge'
  return (
    <section className="mx-auto max-w-2xl space-y-5 rounded-2xl bg-secondary p-6 text-primary sm:p-10">
      <Award className="size-12" aria-hidden="true" />
      <h2 tabIndex={-1} ref={heading} className="scroll-mt-20 text-3xl font-extrabold outline-none">{bridge ? 'You rebuilt the bridges!' : 'Mission complete!'}</h2>
      <p className="font-bold">{session.queue.length} {bridge ? 'bridges' : 'levels'} · {sessionXp(session)} XP this game</p>
      <p>Badges earned · {earnedBadges(game, session).join(' · ')}</p>
      <p>{game.recap.join(' ')}</p>
      <ul className="space-y-3">
        {game.skills.map(skill => (
          <li key={skill.id} className="flex items-center justify-between gap-3 border-t border-current/20 pt-3">
            {skill.label}<strong className="capitalize">{skillStatus(game, session, skill.id)}</strong>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        {canPlayBonus(game, session) && <button className={SOLID_BUTTON} onClick={() => dispatch({ type: 'bonus' })}>Play bonus level</button>}
        <button className={OUTLINE_BUTTON} onClick={() => dispatch({ type: 'start' })}><RotateCcw className="size-5" aria-hidden="true" />Play again</button>
      </div>
    </section>
  )
}
