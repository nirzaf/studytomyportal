'use client'

import { useEffect, useId, useMemo, useState, type FormEvent } from 'react'
import { Button } from '@components/ui/button'
import { Input } from '@components/ui/input'
import { Textarea } from '@components/ui/textarea'
import { getAPIUrl } from '@services/config/config'
import { adaptiveRequest } from '@services/studytomy/adaptive'
import type { RubricCriterion } from '@services/studytomy/contentReview'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

type RubricTask = {
  task_uuid: string
  submission_uuid: string
  title: string
  criteria: RubricCriterion[]
  scores: Record<string, number> | null
  feedback: string
}

export default function AssessmentRubrics({ orgUuid, token, courseUuid, assignmentUuid, submissionUuid, onMarked }: {
  orgUuid: string
  token: string
  courseUuid: string
  assignmentUuid: string
  submissionUuid: string
  onMarked: () => void
}) {
  const client = useMemo(() => adaptiveRequest(orgUuid, token), [orgUuid, token])
  const [tasks, setTasks] = useState<RubricTask[]>([])
  useEffect(() => {
    const controller = new AbortController()
    const path = `courses/${encodeURIComponent(courseUuid)}/assignments/${encodeURIComponent(assignmentUuid)}/submissions/${encodeURIComponent(submissionUuid)}/rubrics`
    client<RubricTask[]>(path, 'GET', undefined, undefined, controller.signal).then(result => {
      if (!controller.signal.aborted) setTasks(result)
    }).catch(() => {
      if (!controller.signal.aborted) setTasks([])
    })
    return () => controller.abort()
  }, [client, courseUuid, assignmentUuid, submissionUuid])
  if (!tasks.length) return null
  return (
    <section className="space-y-3 rounded-xl border p-4" aria-label="Approved assessment rubrics">
      <h3 className="text-sm font-semibold">Approved assessment rubrics</h3>
      {tasks.map(task => <RubricForm key={task.submission_uuid} task={task} assignmentUuid={assignmentUuid}
        token={token} onMarked={onMarked} />)}
    </section>
  )
}

function RubricForm({ task, assignmentUuid, token, onMarked }: {
  task: RubricTask; assignmentUuid: string; token: string; onMarked: () => void
}) {
  const feedbackId = useId()
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<{ text: string; error: boolean }>()
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const values = new FormData(event.currentTarget)
    const rubric_scores = Object.fromEntries(task.criteria.map(criterion => [criterion.key, Number(values.get(`criterion:${criterion.key}`))]))
    setSaving(true)
    setStatus(undefined)
    try {
      const path = `${getAPIUrl()}assignments/${encodeURIComponent(assignmentUuid)}/tasks/${encodeURIComponent(task.task_uuid)}/submissions`
      const response = await secureFetch(path, {
        ...RequestBodyWithAuthHeader('PUT', {
          rubric_scores,
          assignment_task_submission_uuid: task.submission_uuid,
          manually_graded: true,
          task_submission_grade_feedback: values.get('feedback') ?? '',
        }, null, token),
        cache: 'no-store',
      })
      if (!response.ok) {
        const problem = await response.json().catch(() => null)
        throw new Error(typeof problem?.detail === 'string' ? problem.detail : 'The rubric mark could not be recorded.')
      }
      const saved = await response.json()
      setStatus({ text: `Rubric mark recorded. ${saved.grade} points.`, error: false })
      onMarked()
    } catch (reason) {
      setStatus({ text: reason instanceof Error ? reason.message : 'The rubric mark could not be recorded.', error: true })
    } finally {
      setSaving(false)
    }
  }
  return (
    <form onSubmit={save} className="rounded-lg border p-3 text-sm">
      <fieldset disabled={saving} className="space-y-3">
        <legend className="font-medium">{task.title}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {task.criteria.map(criterion => <label key={criterion.key} className="grid gap-1">
            {criterion.label} · {criterion.maximum_points} points
            <Input type="number" name={`criterion:${criterion.key}`} min={0} max={criterion.maximum_points} step={1}
              required defaultValue={task.scores?.[criterion.key]} className="min-h-11" />
          </label>)}
        </div>
        <div className="grid gap-1">
          <label htmlFor={feedbackId}>Task feedback</label>
          <Textarea id={feedbackId} name="feedback" rows={3} defaultValue={task.feedback} />
        </div>
        <Button type="submit" variant="outline" className="min-h-11">Record rubric mark</Button>
      </fieldset>
      {status && <p role={status.error ? 'alert' : 'status'} className="mt-2">{status.text}</p>}
    </form>
  )
}
