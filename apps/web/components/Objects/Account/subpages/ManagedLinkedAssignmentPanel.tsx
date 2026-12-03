'use client'

import { useEffect, useState } from 'react'
import AssessmentAppeal from '@components/Studytomy/AssessmentAppeal'
import { Button } from '@components/ui/button'
import type { RubricCriterion } from '@services/studytomy/contentReview'
import { getAPIUrl } from '@services/config/config'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

type QuizResponse = { questionUUID: string; optionUUID: string; answer: boolean }
type QuizQuestion = {
  questionUUID: string
  questionText: string
  response_type: 'single' | 'multiple'
  options: { optionUUID: string; text: string; assigned_right_answer?: boolean }[]
}

type ExamTiming = {
  duration_minutes: number
  server_now: string
  startable: boolean
  started_at: string | null
  expires_at: string | null
}

export type LinkedAssignmentTask = {
  assignment_task_uuid: string
  title: string
  description: string
  assignment_type: string
  max_grade_value: number | null
  rubric?: { criteria: RubricCriterion[]; scores: Record<string, number> | null }
  student_grade: number | null
  teacher_feedback: string | null
  contents?: {
    prompt?: string
    question?: string
    instructions?: string
    unit?: string
    units?: string
    tolerance?: number
    hint?: string
    correct_value?: number | string
    correct_answers?: string[]
    questions?: QuizQuestion[]
    [key: string]: unknown
  }
  submitted_answer?: {
    answer?: string | number
    fileUUID?: string
    submissions?: QuizResponse[]
    [key: string]: unknown
  } | null
}

export type LinkedAssignment = {
  course_uuid: string
  release_uuid: string
  name: string
  activity_uuid: string
  assignment_uuid: string
  submission_uuid?: string | null
  result_uuid?: string
  grade_corrected_by_review?: boolean
  grade_before_review?: number
  title: string
  description: string
  due_date: string | null
  grading_type: string
  submission_status: string | null
  grade: number | null
  max_grade?: number
  overall_feedback: string | null
  attempt_number: number | null
  previous_results?: {
    attempt_number: number
    score_points: number
    maximum_points: number
    corrected_by_review: boolean
  }[]
  past_due?: boolean
  can_submit?: boolean
  can_retry?: boolean
  allow_retries?: boolean
  max_retries?: number
  release_conflict_uuid?: string | null
  exam_timing?: ExamTiming
  tasks: LinkedAssignmentTask[]
  accepted_file_formats: string[]
  manual_review_note: string
}

function makeIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `st-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = await response.json() as { detail?: unknown; message?: unknown }
    if (typeof data?.detail === 'string' && data.detail.trim()) return data.detail
    if (data?.detail && typeof data.detail === 'object') {
      const msg = (data.detail as { message?: unknown }).message
      if (typeof msg === 'string' && msg.trim()) return msg
    }
    if (typeof data?.message === 'string' && data.message.trim()) return data.message
  } catch {
    // Ignore parse error and fall back to generic error message.
  }
  return fallback
}

export function savedNumberDraftValue(task: LinkedAssignmentTask): string {
  const val = task.submitted_answer?.answer
  return val === undefined || val === null ? '' : String(val)
}

export function isCsvUploadRejected(filename: string): boolean {
  return filename.trim().toLowerCase().endsWith('.csv')
}

function formatSubmissionStatus(status: string | null): string {
  switch (status) {
    case 'GRADED':
      return 'Graded'
    case 'SUBMITTED':
      return 'Submitted — awaiting teacher review'
    case 'PENDING':
    case 'NOT_SUBMITTED':
      return 'Draft in progress'
    default:
      return 'Not submitted yet'
  }
}

function useRemainingExamSeconds(timing: ExamTiming | undefined, running: boolean): number | undefined {
  const serverTime = timing?.server_now
  const expires = timing?.expires_at
  const [sample, setSample] = useState<{ serverTime: string; expires: string; seconds: number }>()
  useEffect(() => {
    if (!running || !serverTime || !expires) return
    const initial = Date.parse(expires) - Date.parse(serverTime)
    const received = performance.now()
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((initial - (performance.now() - received)) / 1000))
      setSample({ serverTime, expires, seconds })
      if (seconds === 0) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [running, serverTime, expires])
  if (!running || !serverTime || !expires) return undefined
  return sample?.serverTime === serverTime && sample.expires === expires
    ? sample.seconds
    : Math.max(0, Math.ceil((Date.parse(expires) - Date.parse(serverTime)) / 1000))
}

export function ManagedLinkedAssignmentPanel({
  orgUuid,
  token,
  assignment,
  standalone = false,
  onAssignmentUpdated,
  onAssignmentAccessLost,
}: {
  orgUuid: string
  token: string
  assignment: LinkedAssignment
  standalone?: boolean
  onAssignmentUpdated: (_next: LinkedAssignment) => void
  onAssignmentAccessLost: () => void
}) {
  const [textDrafts, setTextDrafts] = useState<Record<string, string>>({})
  const [quizDrafts, setQuizDrafts] = useState<Record<string, QuizResponse[]>>({})
  const [busyTaskUuid, setBusyTaskUuid] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [retrying, setRetrying] = useState(false)
  const [checkingExam, setCheckingExam] = useState(false)
  const [downloadingTaskUuid, setDownloadingTaskUuid] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const basePath = `${getAPIUrl()}studytomy/orgs/${encodeURIComponent(orgUuid)}/learning/courses/${encodeURIComponent(assignment.course_uuid)}/releases/${encodeURIComponent(assignment.release_uuid)}/assignments/${encodeURIComponent(assignment.activity_uuid)}`

  const draftOpen = assignment.submission_status === null ||
    assignment.submission_status === 'PENDING' || assignment.submission_status === 'NOT_SUBMITTED'
  const exam = assignment.exam_timing
  const remaining = useRemainingExamSeconds(exam, draftOpen)
  const expired = remaining === 0
  const isEditable =
    !assignment.release_conflict_uuid &&
    !assignment.past_due &&
    draftOpen &&
    (!exam || Boolean(exam.started_at && !expired))

  async function updateExamWindow(start: boolean) {
    if (!exam || (start && !exam.startable) || checkingExam) return
    setErrorMessage(null)
    setStatusMessage(null)
    setCheckingExam(true)
    const fallback = start ? 'The exam could not be started.' : 'The exam deadline could not be refreshed.'
    try {
      const request = RequestBodyWithAuthHeader(start ? 'POST' : 'GET', null, null, token)
      const response = await secureFetch(start ? `${basePath}/start` : basePath, { ...request, cache: 'no-store' })
      if (!start && [401, 403, 404].includes(response.status)) {
        onAssignmentAccessLost()
        return
      }
      if (!response.ok) throw new Error(await readErrorMessage(response, fallback))
      const updated = await response.json() as LinkedAssignment
      onAssignmentUpdated(updated)
      if (start) setStatusMessage('Exam started.')
      else if (updated.can_submit) setStatusMessage('The reviewed deadline is available. You can continue the exam.')
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : fallback)
    } finally {
      setCheckingExam(false)
    }
  }

  async function saveDraftPayload(
    taskUuid: string,
    payload: Record<string, unknown>,
    announce = true,
  ): Promise<LinkedAssignment | null> {
    const reqInit = RequestBodyWithAuthHeader('PUT', { task_submission: payload }, null, token)
    const headers = new Headers(reqInit.headers)
    headers.set('Idempotency-Key', makeIdempotencyKey())
    const response = await secureFetch(
      `${basePath}/tasks/${encodeURIComponent(taskUuid)}/draft`,
      { ...reqInit, headers, cache: 'no-store' },
    )
    if (!response.ok) {
      throw new Error(await readErrorMessage(response, 'Could not save task draft.'))
    }
    const updated = await response.json() as LinkedAssignment
    onAssignmentUpdated(updated)
    if (announce) {
      setStatusMessage('Draft saved.')
    }
    return updated
  }

  function textResponse(task: LinkedAssignmentTask) {
    return textDrafts[task.assignment_task_uuid] ?? savedNumberDraftValue(task)
  }

  function quizResponses(task: LinkedAssignmentTask) {
    return quizDrafts[task.assignment_task_uuid] ?? task.submitted_answer?.submissions ?? []
  }

  function selectQuizOption(task: LinkedAssignmentTask, question: QuizQuestion, optionUuid: string, checked: boolean) {
    setQuizDrafts(previous => {
      const uuid = task.assignment_task_uuid
      const responses = previous[uuid] ?? task.submitted_answer?.submissions ?? []
      const retained = responses.filter(response => response.questionUUID !== question.questionUUID
        || (question.response_type === 'multiple' && response.optionUUID !== optionUuid))
      return {
        ...previous,
        [uuid]: checked ? [...retained, { questionUUID: question.questionUUID, optionUUID: optionUuid, answer: true }]
          : retained,
      }
    })
  }

  function draftPayload(task: LinkedAssignmentTask): Record<string, unknown> {
    if (task.assignment_type === 'QUIZ') return { submissions: quizResponses(task) }
    const answer = textResponse(task).trim()
    if (!answer) {
      throw new Error(task.assignment_type === 'NUMBER_ANSWER'
        ? 'Enter a numeric answer before saving.' : 'Enter a short answer before saving.')
    }
    return { answer }
  }

  async function handleSaveAnswer(task: LinkedAssignmentTask) {
    setErrorMessage(null)
    setStatusMessage(null)
    setBusyTaskUuid(task.assignment_task_uuid)
    try {
      await saveDraftPayload(task.assignment_task_uuid, draftPayload(task))
      if (task.assignment_type === 'QUIZ') {
        setQuizDrafts(previous => {
          const next = { ...previous }
          delete next[task.assignment_task_uuid]
          return next
        })
      } else {
        setTextDrafts(previous => {
          const next = { ...previous }
          delete next[task.assignment_task_uuid]
          return next
        })
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not save the answer.')
    } finally {
      setBusyTaskUuid(null)
    }
  }

  async function handleFileSelected(taskUuid: string, file: File | null) {
    if (!file) return
    setErrorMessage(null)
    setStatusMessage(null)
    if (isCsvUploadRejected(file.name)) {
      setErrorMessage(
        'Direct CSV uploads are not accepted. Package exported CSV readings inside a ZIP archive or upload a PDF report.'
      )
      return
    }
    setBusyTaskUuid(taskUuid)
    try {
      const formData = new FormData()
      formData.append('sub_file', file)
      const uploadResponse = await secureFetch(
        `${basePath}/tasks/${encodeURIComponent(taskUuid)}/files`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Idempotency-Key': makeIdempotencyKey(),
          },
          body: formData,
          credentials: 'include',
          cache: 'no-store',
        },
      )
      if (!uploadResponse.ok) {
        throw new Error(await readErrorMessage(uploadResponse, 'File upload failed.'))
      }
      const receipt = await uploadResponse.json() as { file_uuid: string }
      await saveDraftPayload(taskUuid, { fileUUID: receipt.file_uuid }, false)
      setStatusMessage(`Uploaded ${file.name} and saved to draft.`)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not upload practical report.')
    } finally {
      setBusyTaskUuid(null)
    }
  }

  async function handleSubmitAssignment() {
    setErrorMessage(null)
    setStatusMessage(null)
    setSubmitting(true)
    try {
      for (const task of assignment.tasks) {
        if (Object.hasOwn(textDrafts, task.assignment_task_uuid) || Object.hasOwn(quizDrafts, task.assignment_task_uuid)) {
          await saveDraftPayload(task.assignment_task_uuid, draftPayload(task), false)
        }
      }

      const reqInit = RequestBodyWithAuthHeader('POST', null, null, token)
      const headers = new Headers(reqInit.headers)
      headers.set('Idempotency-Key', makeIdempotencyKey())
      const response = await secureFetch(
        `${basePath}/submit`,
        { ...reqInit, headers, cache: 'no-store' },
      )
      if (!response.ok) {
        throw new Error(await readErrorMessage(response, 'Assignment submission failed.'))
      }
      const updated = await response.json() as LinkedAssignment
      setTextDrafts({})
      setQuizDrafts({})
      onAssignmentUpdated(updated)
      setStatusMessage(
        updated.submission_status === 'GRADED'
          ? 'Assignment submitted and graded.'
          : 'Assignment submitted for teacher review.'
      )
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Assignment submission failed.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRetryAssignment() {
    setErrorMessage(null)
    setStatusMessage(null)
    setRetrying(true)
    try {
      const reqInit = RequestBodyWithAuthHeader('POST', null, null, token)
      const response = await secureFetch(
        `${basePath}/retry`,
        { ...reqInit, cache: 'no-store' },
      )
      if (!response.ok) {
        throw new Error(await readErrorMessage(response, 'Could not start a new attempt.'))
      }
      const updated = await response.json() as LinkedAssignment
      setTextDrafts({})
      setQuizDrafts({})
      onAssignmentUpdated(updated)
      setStatusMessage(`Attempt ${updated.attempt_number ?? ''} started.`.trim())
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not start a new attempt.')
    } finally {
      setRetrying(false)
    }
  }

  async function handleDownloadFile(taskUuid: string, filename: string) {
    setErrorMessage(null)
    setDownloadingTaskUuid(taskUuid)
    try {
      const response = await secureFetch(
        `${basePath}/tasks/${encodeURIComponent(taskUuid)}/files/${encodeURIComponent(filename)}`,
        {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
          credentials: 'include',
          cache: 'no-store',
        },
      )
      if (!response.ok) {
        throw new Error(await readErrorMessage(response, 'Could not download uploaded file.'))
      }
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = objectUrl
      anchor.download = filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(objectUrl)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not download uploaded file.')
    } finally {
      setDownloadingTaskUuid(null)
    }
  }

  const maxScoreTotal = assignment.max_grade ?? assignment.tasks.reduce(
    (sum, t) => sum + (t.max_grade_value ?? 0), 0
  )
  const fileTasks = assignment.tasks.some(task => task.assignment_type === 'FILE_SUBMISSION')
  const saving = busyTaskUuid !== null || submitting || retrying

  return (
    <div className="space-y-4">
      {assignment.description && (
        <p className="max-w-prose text-sm leading-relaxed">{assignment.description}</p>
      )}
      <div className="rounded-lg border p-4 space-y-2 text-sm">
        <p>
          <strong>Status:</strong> {formatSubmissionStatus(assignment.submission_status)}
          {assignment.attempt_number ? ` · Attempt ${assignment.attempt_number}` : ''}
          {assignment.due_date ? ` · Due ${assignment.due_date}` : ''}
        </p>
        {exam?.startable && <div className="space-y-2">
          <p>You have up to {exam.duration_minutes} {exam.duration_minutes === 1 ? 'minute' : 'minutes'}. Starting opens the questions. The timer keeps running if you leave this page, and the course deadline still applies.</p>
          <Button type="button" className="min-h-11" disabled={checkingExam} onClick={() => void updateExamWindow(true)}>
            {checkingExam ? 'Starting exam…' : 'Start timed exam'}
          </Button>
        </div>}
        {remaining !== undefined && remaining > 0 && (
          <p role="timer" aria-label="Time remaining">
            <strong>Time remaining</strong>{' '}
            {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
          </p>
        )}
        {draftOpen && (assignment.past_due || expired) && (
          <p role="alert" className="text-destructive font-medium">
            {expired ? 'The exam time has ended. You can still view your saved answers.' : 'The submission deadline has passed.'}
          </p>
        )}
        {draftOpen && exam?.started_at && (assignment.past_due || expired) && (
          <Button type="button" variant="outline" className="min-h-11" disabled={checkingExam}
            onClick={() => void updateExamWindow(false)}>
            {checkingExam ? 'Checking deadline…' : 'Refresh deadline'}
          </Button>
        )}
        {assignment.release_conflict_uuid && (
          <p role="alert" className="rounded border border-destructive/50 bg-destructive/10 p-3 text-destructive">
            An existing attempt for this assignment is bound to another course release ({assignment.release_conflict_uuid}). Submissions are locked for this release to preserve grading history.
          </p>
        )}
        {assignment.grade !== null && (
          <p>
            <strong>Grade:</strong> {assignment.grade}
            {maxScoreTotal > 0 ? ` / ${maxScoreTotal}` : ''}
          </p>
        )}
        {assignment.grade_corrected_by_review && (
          <>
            {assignment.grade_before_review != null && (
              <p><strong>Grade before review</strong> {assignment.grade_before_review}
                {maxScoreTotal > 0 ? ` / ${maxScoreTotal}` : ''}
              </p>
            )}
            <p className="text-muted-foreground">
              The assessment review adjusted the final grade. Task marks show the original teacher assessment.
            </p>
          </>
        )}
        {!!assignment.previous_results?.length && <details className="rounded-md border p-3">
          <summary className="cursor-pointer font-medium">Previous attempt results</summary>
          <ul className="mt-2 space-y-1">
            {assignment.previous_results.map(result => <li key={result.attempt_number}>
              Attempt {result.attempt_number} · {result.score_points} / {result.maximum_points}
              {result.corrected_by_review && ' · Adjusted after review'}
            </li>)}
          </ul>
        </details>}
        {assignment.overall_feedback && (
          <p className="rounded bg-muted p-3">
            <strong>Teacher feedback:</strong> {assignment.overall_feedback}
          </p>
        )}
        {fileTasks && <p className="text-muted-foreground">
          <strong>{standalone ? 'Accepted upload formats:' : 'Accepted practical upload formats:'}</strong>{' '}
          {assignment.accepted_file_formats.join(', ')} (max 50 MiB).
          {!standalone && ' Package exported CSV files inside a ZIP archive or include measurements in a PDF report.'}
        </p>}
        {fileTasks && !standalone && <p className="text-xs text-muted-foreground">{assignment.manual_review_note}</p>}
      </div>

      {statusMessage && (
        <p role="status" className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
          {statusMessage}
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      {assignment.submission_status === 'GRADED' && assignment.submission_uuid && assignment.result_uuid && (
        <AssessmentAppeal
          key={assignment.result_uuid}
          orgUuid={orgUuid}
          courseUuid={assignment.course_uuid}
          assignmentUuid={assignment.assignment_uuid}
          submissionUuid={assignment.submission_uuid}
          resultUuid={assignment.result_uuid}
          accessToken={token}
          onRefreshGrade={async () => {
            const request = RequestBodyWithAuthHeader('GET', null, null, token)
            const response = await secureFetch(basePath, { ...request, cache: 'no-store' })
            if (!response.ok) return false
            const updated = await response.json() as LinkedAssignment
            onAssignmentUpdated(updated)
            return updated.submission_status === 'GRADED' && Boolean(updated.result_uuid)
          }}
        />
      )}

      <ol className="space-y-3">
        {assignment.tasks.map((task, idx) => {
          const taskBusy = busyTaskUuid === task.assignment_task_uuid
          const uploadedFileUuid = typeof task.submitted_answer?.fileUUID === 'string'
            ? task.submitted_answer.fileUUID
            : null
          const promptText = task.contents?.question || task.contents?.prompt || task.contents?.instructions
          const unitLabel = task.contents?.unit || task.contents?.units
          const isText = task.assignment_type === 'NUMBER_ANSWER' || task.assignment_type === 'SHORT_ANSWER'
          const isQuiz = task.assignment_type === 'QUIZ'
          const inputId = `task-answer-${task.assignment_task_uuid}`
          const saveAnswer = isEditable && (
            <Button type="button" variant="outline" className="min-h-11"
              disabled={saving} onClick={() => void handleSaveAnswer(task)}>
              {taskBusy ? 'Saving…' : 'Save draft'}
            </Button>
          )

          return (
            <li key={task.assignment_task_uuid} className="rounded-lg border p-4 space-y-3 text-sm">
              <div className="space-y-1">
                <h3 className="font-semibold">
                  {idx + 1}. {task.title}{' '}
                  <span className="font-normal text-xs text-muted-foreground">({task.assignment_type})</span>
                </h3>
                {task.description && <p className="text-muted-foreground">{task.description}</p>}
                {typeof promptText === 'string' && promptText.trim() && (
                  <p className="text-sm">{promptText}</p>
                )}
                {task.max_grade_value !== null && (
                  <p className="text-xs text-muted-foreground">
                    {task.student_grade !== null
                      ? `Score: ${task.student_grade} / ${task.max_grade_value}`
                      : `Max points: ${task.max_grade_value}`}
                  </p>
                )}
              </div>
              {task.rubric && <div className="space-y-1 rounded border p-3">
                <h4 className="font-medium">Marking criteria</h4>
                <dl className="space-y-1">
                  {task.rubric.criteria.map(criterion => <div key={criterion.key} className="flex justify-between gap-2">
                    <dt>{criterion.label}</dt>
                    <dd>{task.rubric?.scores
                      ? `${task.rubric.scores[criterion.key]} / ${criterion.maximum_points}`
                      : `${criterion.maximum_points} points`}</dd>
                  </div>)}
                </dl>
              </div>}

              {task.assignment_type === 'NUMBER_ANSWER' && (
                <div className="space-y-2">
                  <label
                    htmlFor={inputId}
                    className="block text-xs font-medium text-muted-foreground"
                  >
                    Numeric answer{typeof unitLabel === 'string' && unitLabel ? ` (${unitLabel})` : ''}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      id={inputId}
                      type="text"
                      inputMode="decimal"
                      disabled={!isEditable || saving}
                      value={textResponse(task)}
                      onChange={e =>
                        setTextDrafts(prev => ({
                          ...prev,
                          [task.assignment_task_uuid]: e.target.value,
                        }))
                      }
                      placeholder="Enter numeric value"
                      className="min-h-11 rounded-md border bg-background px-3 py-2 text-sm"
                    />
                    {saveAnswer}
                  </div>
                </div>
              )}

              {task.assignment_type === 'SHORT_ANSWER' && (
                <div className="space-y-2">
                  <label htmlFor={inputId} className="block text-xs font-medium text-muted-foreground">Short answer</label>
                  <textarea id={inputId} rows={3} value={textResponse(task)} disabled={!isEditable || saving}
                    onChange={event => setTextDrafts(previous => ({ ...previous, [task.assignment_task_uuid]: event.target.value }))}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm" />
                  {saveAnswer}
                  {Boolean(task.contents?.correct_answers?.length) &&
                    <p>Accepted answers {task.contents?.correct_answers?.join(', ')}</p>}
                </div>
              )}

              {isQuiz && (
                <div className="space-y-3">
                  {task.contents?.questions?.map(question => {
                    const multiple = question.response_type === 'multiple'
                    return (
                      <fieldset key={question.questionUUID} disabled={!isEditable || saving} className="min-w-0 space-y-1">
                        <legend className="font-medium">{question.questionText}</legend>
                        <p className="text-xs text-muted-foreground">{multiple ? 'Select all that apply.' : 'Select one option.'}</p>
                        {question.options.map(option => (
                          <label key={option.optionUUID} className="flex min-h-11 items-center gap-2 rounded border px-3">
                            <input
                              type={multiple ? 'checkbox' : 'radio'}
                              name={`${task.assignment_task_uuid}-${question.questionUUID}`}
                              checked={quizResponses(task).some(response => response.questionUUID === question.questionUUID
                                && response.optionUUID === option.optionUUID && response.answer)}
                              onChange={event => selectQuizOption(task, question, option.optionUUID, event.target.checked)}
                            />
                            <span>{option.text}{option.assigned_right_answer === true && ' (correct)'}</span>
                          </label>
                        ))}
                      </fieldset>
                    )
                  })}
                  {saveAnswer}
                </div>
              )}

              {isText && task.contents?.correct_value !== undefined && <p>Expected value {task.contents.correct_value}</p>}

              {task.assignment_type === 'FILE_SUBMISSION' && (
                <div className="space-y-2">
                  {uploadedFileUuid && (
                    <div className="flex flex-wrap items-center gap-2 rounded bg-muted/60 px-3 py-2 text-xs">
                      <span className="break-all">
                        <strong>Attached file:</strong> {uploadedFileUuid}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-9"
                        disabled={downloadingTaskUuid === task.assignment_task_uuid}
                        onClick={() => void handleDownloadFile(task.assignment_task_uuid, uploadedFileUuid)}
                      >
                        {downloadingTaskUuid === task.assignment_task_uuid ? 'Downloading…' : 'Download uploaded report'}
                      </Button>
                    </div>
                  )}
                  {isEditable && (
                    <div className="space-y-1">
                      <label
                        htmlFor={`task-file-${task.assignment_task_uuid}`}
                        className="block text-xs font-medium text-muted-foreground"
                      >
                        {standalone ? 'Upload your work' : 'Upload PDF report or ZIP archive containing exported CSV files'}
                      </label>
                      <input
                        id={`task-file-${task.assignment_task_uuid}`}
                        type="file"
                        accept={standalone ? assignment.accepted_file_formats.map(format => `.${format.toLowerCase()}`).join(',')
                          : '.pdf,.zip,application/pdf,application/zip'}
                        disabled={saving}
                        onChange={e => {
                          const chosen = e.target.files?.[0] ?? null
                          void handleFileSelected(task.assignment_task_uuid, chosen)
                          e.currentTarget.value = ''
                        }}
                        className="block w-full text-xs file:me-3 file:min-h-10 file:rounded-md file:border file:bg-background file:px-3 file:py-2 file:text-xs file:font-medium"
                      />
                      {taskBusy && <p className="text-xs text-muted-foreground">Uploading file…</p>}
                    </div>
                  )}
                </div>
              )}

              {task.teacher_feedback && (
                <p className="rounded bg-muted p-2.5 text-sm">
                  <strong>Task feedback:</strong> {task.teacher_feedback}
                </p>
              )}
            </li>
          )
        })}
      </ol>

      <div className="flex flex-wrap items-center gap-3">
        {isEditable && (
          <Button
            type="button"
            className="min-h-11"
            disabled={submitting || busyTaskUuid !== null || assignment.tasks.length === 0}
            onClick={() => void handleSubmitAssignment()}
          >
            {submitting ? 'Submitting assignment…' : 'Submit assignment'}
          </Button>
        )}
        {assignment.can_retry && (
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            disabled={retrying || submitting}
            onClick={() => void handleRetryAssignment()}
          >
            {retrying ? 'Starting new attempt…' : 'Try again'}
          </Button>
        )}
      </div>
    </div>
  )
}
