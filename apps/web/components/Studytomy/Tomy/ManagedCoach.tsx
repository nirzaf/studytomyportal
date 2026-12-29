'use client'

import { useState } from 'react'
import type { ManagedLessonIndex, ManagedLessonSummary, StudySequenceStep, TutorOptions } from '@services/api-sdk/types.gen'
import { usePlan } from '@components/Hooks/usePlan'
import { isWhiteLabelPlan } from '@components/Hooks/useLearnHouseBranding'
import { isMultiOrgModeEnabled } from '@services/config/config'
import { formatDateTime } from '@/lib/format'
import GuidedHelp from './GuidedHelp'
import Tomy from './Tomy'
import { policy } from './policy'
import { dueSoon, nextSession } from './learning'

type Props =
  | { kind: 'plan'; index: ManagedLessonIndex; step?: StudySequenceStep; open: (_lesson: ManagedLessonSummary) => void }
  | { kind: 'lesson'; options: TutorOptions; open: () => void; paragraphs: string[] }
  | { kind: 'lab'; focus: () => void }

const reasons = {
  prerequisite_gap: 'Build this prerequisite first',
  practice_needed: 'Try a little more practice',
  more_evidence_needed: 'Try another example to check your understanding',
  not_yet_assessed: 'Check this new concept',
  review_due: 'Time to revisit this idea',
}

const experiment = [
  'Choose two equal masses moving towards each other. Which way do you think each cart will go after the collision?',
  'Start the run. Compare the total momentum before and after contact. Include the direction of each velocity.',
  'Reset the run. Double just one mass and repeat. Which velocity changed more?',
  'In your notebook, compare the two runs. Momentum is mass times velocity. In an isolated pair, the total stays constant.',
]

/** This adapter never enters a lab frame or starts an access period. */
export default function ManagedCoach(props: Props) {
  const plan = usePlan()
  const [step, setStep] = useState(0)
  if (isWhiteLabelPlan(plan) || isMultiOrgModeEnabled()) return null
  if (props.kind === 'lab') return <Tomy area="lesson" restricted topic="Momentum" clue="momentum"
    intro={experiment[step]} actions={[{ label: 'Find the simulation', run: props.focus, capability: 'demonstrate' }]}
    tools={<div>
      <p>Experiment guide · {step+1} of {experiment.length}</p>
      {step > 0 && <button type="button" onClick={() => setStep(step-1)}>Previous step</button>}
      <button type="button" onClick={() => setStep((step+1)%experiment.length)}>{step===experiment.length-1 ? 'Start guide again' : 'Next step'}</button>
    </div>} />
  if (props.kind === 'lesson') {
    const access = policy(props.options)
    return access?.mode === 'guided' ? <GuidedHelp access={access} open={props.open} reading={props.paragraphs} /> : null
  }
  if (props.index.requires_first_use || props.index.assessments?.some(item => item.availability === 'in_progress')) return null
  return <Tomy area="portal" topic="Today’s study plan" restricted clue="portal"
    intro="Pick one small goal for today. Spend ten minutes on it, then close the lesson and recall one idea."
    actions={[]} tools={<Plan {...props} />} />
}

function Plan({index, step, open}: Extract<Props, {kind:'plan'}>) {
  const { completed, total, next, goal, reason } = nextSession(index, step)
  const [now] = useState(Date.now)
  const reminders = dueSoon(index, now)
  return <div>
    <p><strong>{completed} of {total} lessons completed</strong></p>
    {reason && <p>{reasons[reason]} · {goal}</p>}
    {next && <button type="button" onClick={() => open(next)}>{reason ? 'Study' : 'Continue'} · {next.name}</button>}
    {reminders.length > 0 && <section aria-label="Upcoming assignments">
      <strong>Upcoming assignments · Sri Lanka time</strong>
      {reminders.map(item => <p key={item.activity_uuid}>{item.title} · <time dateTime={item.deadline!}>
        {formatDateTime(item.deadline!, 'en-GB', {timeZone:'Asia/Colombo'})}
      </time></p>)}
    </section>}
  </div>
}
