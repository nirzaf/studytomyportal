'use client'
import { useEffect, useState } from 'react'
import { audiences, nextTip, type Audience, type Tip } from './tips'
import manifest from './assets/tips/manifest.json'

/** No inferred age, identity, free text, answer or server-side preference. */
export function StudyTips({ read, stop, initial }: {
  read: (tip: Tip) => void
  stop: () => void
  initial: Audience
}) {
  const [band, setBand] = useState(initial)
  const [recent, setRecent] = useState<string[]>([])
  const [tip, setTip] = useState<Tip>()
  useEffect(() => () => { if (tip) stop() }, [tip, stop])
  function choose() {
    stop()
    const next = nextTip(manifest.entries, band, recent)
    if (!next) return
    setRecent([...recent.slice(-7), next.path])
    setTip(next)
  }
  return (
    <div>
      <label>Study tips for{' '}
        <select value={band} onChange={event => {
          stop()
          setBand(event.currentTarget.value as Audience)
          setTip(undefined)
        }}>
          {audiences.map(group => <option key={group} value={group}>
            {group === 'Adults' ? 'Teachers and parents' : 'Grades ' + group}
          </option>)}
        </select>
      </label>
      <button type="button" onClick={choose}>{tip ? 'Another tip' : 'Show a tip'}</button>
      <p role="status" aria-atomic="true">{tip?.text}</p>
      {tip && <>
        <button type="button" onClick={() => read(tip)}>Read this tip</button>
      </>}
    </div>
  )
}
