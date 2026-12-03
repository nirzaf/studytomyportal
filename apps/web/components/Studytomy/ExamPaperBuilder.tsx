'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '@components/ui/button'
import { downloadBlob } from '@services/courses/transfer'
import { AdaptiveRequestError, type AdaptiveRequest } from '@services/studytomy/adaptive'
import type { ExamPaperPreview } from '@services/studytomy/contentReview'
import { printableExamCopy, type PrintCopy } from '@services/studytomy/printExamPaper'

type BuilderOptions = {
  blueprints: { key: string; title: string; curriculum_uuid: string }[]
  drafts: { assignment_uuid: string; title: string }[]
  bank_items: { task_uuid: string; assignment_title: string; title: string; digest: string }[]
}

type Receipt = { assignment_uuid: string; title: string; total_marks: number; question_count: number }

const invalidPreviewCodes = new Set([
  'EXAM_PAPER_REVIEW_REQUIRED',
  'EXAM_DRAFT_NOT_EMPTY',
  'EXAM_BLUEPRINT_UNAVAILABLE',
  'EXAM_BANK_COVERAGE_INCOMPLETE',
  'POLICY_NOT_APPROVED',
])

const selectClass = 'min-h-11 rounded-md border border-input bg-background px-3 py-2 text-sm'

export function ExamPaperDetails({ paper }: { paper: ExamPaperPreview }) {
  function download(copy: PrintCopy) {
    const file = new Blob([printableExamCopy(paper, copy)], { type: 'text/html;charset=utf-8' })
    downloadBlob(file, `studytomy-${copy}-${paper.digest.slice(0, 12)}.html`)
  }
  return (
    <article className="space-y-4 rounded-md border p-4 text-sm">
      <header>
        <h4 className="font-semibold">{paper.title}</h4>
        <p>
          {paper.total_marks} marks · Due <time dateTime={paper.due_at}>{new Date(paper.due_at).toLocaleString()}</time>
          {paper.duration_minutes && ` · ${paper.duration_minutes} min per attempt`}
        </p>
      </header>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" className="min-h-11" onClick={() => download('questions')}>
          Download printable paper
        </Button>
        <Button type="button" variant="outline" className="min-h-11" onClick={() => download('marking')}>
          Download marking scheme
        </Button>
      </div>
      {paper.sections.map((section, sectionIndex) => (
        <section key={sectionIndex} className="space-y-2">
          <h5 className="font-medium">{section.title}</h5>
          <ol className="list-decimal space-y-2 ps-5">
            {section.questions.map((question, index) => (
              <li key={index} className="space-y-1">
                <p className="whitespace-pre-wrap break-words">{question.prompt}</p>
                <p className="text-muted-foreground">{question.concept} · {question.marks} marks</p>
                {!!question.choices.length && <ul className="list-disc ps-5">
                  {question.choices.map((choice, choiceIndex) => <li key={choiceIndex}>{choice}</li>)}
                </ul>}
              </li>
            ))}
          </ol>
        </section>
      ))}
      <details className="border-t pt-2">
        <summary className="cursor-pointer font-medium">Marking scheme</summary>
        {paper.sections.map((section, sectionIndex) => (
          <div key={sectionIndex} className="mt-2">
            <p className="font-medium">{section.title}</p>
            <ol className="list-decimal space-y-1 ps-5">
              {section.questions.map((question, index) => (
                <li key={index} className="break-words">{question.title} · {question.key.join(', ')} · {question.marks} marks</li>
              ))}
            </ol>
          </div>
        ))}
      </details>
    </article>
  )
}

export default function ExamPaperBuilder({ client, courseUuid, curriculumUuid }: {
  client: AdaptiveRequest; courseUuid: string; curriculumUuid: string
}) {
  const path = `courses/${encodeURIComponent(courseUuid)}/exam-papers`
  const [options, setOptions] = useState<BuilderOptions>()
  const [assignment, setAssignment] = useState('')
  const [blueprint, setBlueprint] = useState('')
  const [paper, setPaper] = useState<ExamPaperPreview>()
  const [receipt, setReceipt] = useState<Receipt>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pending = useRef<AbortController | null>(null)
  const operation = useRef<{ digest: string; key: string } | null>(null)

  useEffect(() => () => {
    pending.current?.abort()
  }, [])

  async function run(action: (_signal: AbortSignal) => Promise<void>) {
    if (pending.current) return
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    setError('')
    try {
      await action(controller.signal)
    } catch (failure) {
      if (!controller.signal.aborted) {
        if (failure instanceof AdaptiveRequestError) {
          if ([401, 403, 404].includes(failure.status)) {
            setOptions(undefined)
            setAssignment('')
            setBlueprint('')
            setReceipt(undefined)
            setPaper(undefined)
          } else if (failure.status === 409 && invalidPreviewCodes.has(failure.code ?? '')) {
            setPaper(undefined)
          }
        }
        setError(failure instanceof Error ? failure.message : 'The exam request failed.')
      }
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  function load() {
    return run(async signal => {
      setPaper(undefined)
      const result = await client<BuilderOptions>(path, 'GET', undefined, undefined, signal)
      if (signal.aborted) return
      setOptions(result)
      setAssignment(current => result.drafts.some(row => row.assignment_uuid === current) ? current : '')
      setBlueprint(current => result.blueprints.some(row =>
        row.curriculum_uuid === curriculumUuid && row.key === current
      ) ? current : '')
    })
  }

  function preview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPaper(undefined)
    setReceipt(undefined)
    return run(async signal => {
      const result = await client<ExamPaperPreview>(`${path}/preview`, 'POST', {
        assignment_uuid: assignment, blueprint_key: blueprint,
      }, undefined, signal)
      if (!signal.aborted) setPaper(result)
    })
  }

  function assemble() {
    if (!paper || paper.curriculum_uuid !== curriculumUuid) return
    return run(async signal => {
      if (operation.current?.digest !== paper.digest) {
        operation.current = { digest: paper.digest, key: crypto.randomUUID() }
      }
      const result = await client<Receipt>(path, 'POST', {
        assignment_uuid: assignment, blueprint_key: blueprint, expected_digest: paper.digest,
      }, operation.current.key, signal)
      if (signal.aborted) return
      setReceipt(result)
      setPaper(undefined)
      setOptions(previous => previous && ({
        ...previous, drafts: previous.drafts.filter(row => row.assignment_uuid !== result.assignment_uuid),
      }))
      setAssignment('')
    })
  }

  const blueprints = options?.blueprints.filter(row => row.curriculum_uuid === curriculumUuid) ?? []

  return (
    <details className="space-y-4 rounded-lg border bg-card p-4 sm:p-6"
      onToggle={event => { if (event.currentTarget.open && !options && !error) void load() }}>
      <summary className="cursor-pointer font-semibold">Exam papers</summary>
      {busy && <p role="status" className="text-sm">Working on the exam paper…</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {options && <Button onClick={() => void load()} variant="outline" disabled={busy}>Refresh options</Button>}
      {!options && error && <Button onClick={() => void load()} variant="outline" disabled={busy}>Reload options</Button>}
      {receipt && <div role="status" className="space-y-2 text-sm">
        <p>Paper saved to draft. {receipt.question_count} questions · {receipt.total_marks} marks.</p>
        <Link className="underline" href={`/dash/assignments/${encodeURIComponent(receipt.assignment_uuid.replace(/^assignment_/, ''))}?subpage=editor`}>
          Open assignment draft
        </Link>
      </div>}
      {options && (!blueprints.length || !options.drafts.length) && <p className="text-sm">
        {!blueprints.length ? 'An approved exam blueprint is required for this curriculum.' : 'Create an empty unpublished assignment to hold the paper.'}
      </p>}
      {options && blueprints.length > 0 && options.drafts.length > 0 && (
        <form onSubmit={preview} className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">
            Approved blueprint
            <select className={selectClass} value={blueprint} required disabled={busy}
              onChange={event => { setBlueprint(event.target.value); setPaper(undefined) }}>
              <option value="">Choose a blueprint</option>
              {blueprints.map(row => <option key={row.key} value={row.key}>{row.title}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Assignment draft
            <select className={selectClass} value={assignment} required disabled={busy}
              onChange={event => { setAssignment(event.target.value); setPaper(undefined) }}>
              <option value="">Choose a draft</option>
              {options.drafts.map(row => <option key={row.assignment_uuid} value={row.assignment_uuid}>{row.title}</option>)}
            </select>
          </label>
          <Button type="submit" className="min-h-11 justify-self-start" disabled={busy}>Preview paper</Button>
        </form>
      )}
      {paper && <div className="space-y-3">
        <ExamPaperDetails paper={paper} />
        <Button onClick={() => void assemble()} className="min-h-11" disabled={busy}>Save paper to draft</Button>
      </div>}
      {!!options?.bank_items.length && (
        <details className="border-t pt-3 text-sm">
          <summary className="cursor-pointer font-medium">Question bank references for review</summary>
          <ul className="mt-2 space-y-2">
            {options.bank_items.map(item => <li key={item.task_uuid} className="rounded-md border p-2">
              <p>{item.assignment_title} · {item.title}</p>
              <code className="block break-all">{item.task_uuid}</code>
              <code className="block break-all">{item.digest}</code>
            </li>)}
          </ul>
        </details>
      )}
    </details>
  )
}
