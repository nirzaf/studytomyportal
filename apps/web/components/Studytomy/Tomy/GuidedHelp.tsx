import type { policy } from './policy'
import Tomy from './Tomy'

export default function GuidedHelp({ access, open, reading }: {
  access: Extract<ReturnType<typeof policy>, { mode: 'guided' }>
  open: () => void
  reading?: readonly string[]
}) {
  return <Tomy area="lesson" topic="Lesson guidance" restricted clue="lesson"
    intro={access.reviewed ? 'Only reviewed guidance is available. Choose a step in the lesson panel.' :
      'Choose what to ask in the lesson panel. Opening it here won’t send a question.'}
    reading={access.practice ? undefined : reading}
    actions={[{ capability: 'tutor', label: 'Open lesson guidance', run: open }]}
    tools={<ul>{access.labels.map(label => <li key={label}>{label}</li>)}</ul>} />
}
