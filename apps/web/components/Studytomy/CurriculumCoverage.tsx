'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@components/ui/button'
import type { AdaptiveRequest } from '@services/studytomy/adaptive'

type ConceptCoverage = {
  concept_uuid: string
  title: string
  teaching_lessons: number
  practice_lessons: number
  review_lessons: number
  changed_mappings: number
  published_question_families: number
  reviewed_exam_questions: number | null
}

export default function CurriculumCoverage({ client, revisionUuid }: {
  client: AdaptiveRequest
  revisionUuid: string
}) {
  const heading = useId()
  const [concepts, setConcepts] = useState<ConceptCoverage[]>()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const active = useRef<AbortController | null>(null)
  useEffect(() => () => active.current?.abort(), [])

  async function load() {
    if (active.current) return
    const request = new AbortController()
    active.current = request
    setLoading(true)
    setError('')
    setConcepts(undefined)
    try {
      const result = await client<{ concepts: ConceptCoverage[] }>(
        `curriculum-revisions/${encodeURIComponent(revisionUuid)}/coverage`,
        'GET', undefined, undefined, request.signal,
      )
      if (!request.signal.aborted) setConcepts(result.concepts)
    } catch (failure) {
      if (!request.signal.aborted) setError(failure instanceof Error ? failure.message : 'Curriculum coverage is unavailable.')
    } finally {
      if (!request.signal.aborted) {
        active.current = null
        setLoading(false)
      }
    }
  }

  return (
    <section className="space-y-3 rounded-lg border bg-card p-4 sm:p-6" aria-labelledby={heading}>
      <h3 id={heading} className="font-semibold">Curriculum coverage</h3>
      <Button variant="outline" className="min-h-11" disabled={loading} onClick={() => void load()}>
        {concepts ? 'Refresh coverage' : 'Load coverage'}
      </Button>
      {loading && <p role="status" className="text-sm">Checking lessons and questions…</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {concepts?.length === 0 && <p className="text-sm">Add a concept to check its coverage.</p>}
      {!!concepts?.length && <div className="overflow-x-auto">
        <table className="w-full text-start text-sm">
          <caption className="sr-only">Lesson and assessment coverage by concept</caption>
          <thead>
            <tr className="border-b">
              {['Concept', 'Teach', 'Practice', 'Review', 'Changed mappings', 'Published question families', 'Reviewed exam questions'].map(label =>
                <th key={label} scope="col" className="px-2 py-2 text-start">{label}</th>)}
            </tr>
          </thead>
          <tbody>
            {concepts.map(concept => <tr key={concept.concept_uuid} className="border-b">
              <th scope="row" className="px-2 py-2 text-start font-medium">{concept.title}</th>
              <td className="px-2 py-2">{concept.teaching_lessons}</td>
              <td className="px-2 py-2">{concept.practice_lessons}</td>
              <td className="px-2 py-2">{concept.review_lessons}</td>
              <td className="px-2 py-2">{concept.changed_mappings}</td>
              <td className="px-2 py-2">{concept.published_question_families}</td>
              <td className="px-2 py-2">{concept.reviewed_exam_questions ?? 'Unavailable'}</td>
            </tr>)}
          </tbody>
        </table>
      </div>}
    </section>
  )
}
