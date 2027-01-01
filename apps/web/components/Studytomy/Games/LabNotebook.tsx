import type { Experiment } from '@studytomy/game-engine/lab'
import { agree } from '@studytomy/game-engine/words'
import type { GameDefinition } from '@studytomy/learning-types'
import { NotebookPen } from 'lucide-react'

export default function LabNotebook({ game, lab }: { game: GameDefinition, lab: Experiment }) {
  return (
    <section aria-label="Lab notebook" className="mt-6 rounded-2xl border bg-card p-4 text-card-foreground sm:p-6">
      <h2 className="flex items-center gap-2 text-xl font-extrabold"><NotebookPen aria-hidden className="size-5" /> Lab notebook</h2>
      <p className="mt-1 text-sm text-muted-foreground">Compare your two most recent runs. Changing the experiment clears these notes.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2" aria-live="polite">
        {[lab.previous, lab.latest].map((record, index) => (
          <div key={index} className="space-y-2 rounded-xl bg-secondary/60 p-4 text-sm leading-relaxed text-primary">
            <h3 className="text-base font-bold">{index ? 'Latest' : 'Previous'}{record && ' · Run ' + (lab.runs + index - 1)}</h3>
            {record ? (
              <>
                <dl className="flex flex-wrap gap-2">
                  {game.controls(lab.level, record.setup).map(control => {
                    const value = record.setup[control.key]
                    return (
                      <div key={control.key} className="rounded-lg border border-primary/15 bg-card px-2 py-1">
                        <dt className="text-xs">{control.label}</dt>
                        <dd className="font-bold">{control.kind === 'range'
                          ? control.format?.(Number(value)) ?? String(value) + control.unit
                          : control.options.find(option => option.value === value)?.label}</dd>
                      </div>
                    )
                  })}
                </dl>
                <p>{agree(record.description)}</p>
                <p className="font-semibold">{record.feedback}</p>
              </>
            ) : <p>{index ? 'Run the experiment to record your first observation.' : 'Change a setting and run again to compare.'}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}
