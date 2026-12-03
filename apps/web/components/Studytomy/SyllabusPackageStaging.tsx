'use client'

import { useEffect, useRef, useState } from 'react'
import { FileArchive } from 'lucide-react'
import { Button } from '@components/ui/button'
import { Input } from '@components/ui/input'
import { secureFetch } from '@services/utils/ts/requests'
import type { SourceVersion } from './SyllabusLibraryManager'

type Preflight = {
  package_id: string
  title: string
  package_revision: number
  fingerprint: string
  source_sha256: string
  physical_pages: number
  chapters: number
  text_blocks: number
  figures: number
  pages_for_review: number
  unresolved_issues: number
  review_blockers?: ReviewBlockers
  estimated_embeddings: number
  existing_version_uuid: string | null
}

const maxZipBytes = 512 * 1024 * 1024

const reviewFieldLabels = {
  grade: 'grade',
  exam_board: 'exam board',
  syllabus_edition: 'syllabus edition',
  effective_cohort: 'effective cohort',
  publisher: 'publisher',
}

export type ReviewBlockers = {
  draft: boolean
  missing_fields: (keyof typeof reviewFieldLabels)[]
  pages_for_review: number
  unresolved_issues: number
}

export function PackageReviewRequirements({ blockers, staged = false }: { blockers: ReviewBlockers; staged?: boolean }) {
  if (!blockers.draft && !blockers.missing_fields.length && !blockers.pages_for_review && !blockers.unresolved_issues) return null
  return <div className="mt-2 text-xs leading-5 text-amber-900">
    <p className="font-medium">Package review requirements</p>
    <ul className="list-disc ps-5">
      {blockers.missing_fields.length > 0 && <li>Verify and record the {blockers.missing_fields.map(field => reviewFieldLabels[field]).join(', ')}.</li>}
      {blockers.pages_for_review > 0 && <li>Check {blockers.pages_for_review} flagged {blockers.pages_for_review === 1 ? 'page' : 'pages'} against the original.</li>}
      {blockers.unresolved_issues > 0 && <li>Resolve or document exclusions for {blockers.unresolved_issues} open {blockers.unresolved_issues === 1 ? 'issue' : 'issues'}.</li>}
      {blockers.draft && <li>Set the package review state to ready for review.</li>}
    </ul>
    {staged && <p>Seal a new revision after completing these checks.</p>}
  </div>
}

export default function SyllabusPackageStaging({ base, token, disabled, onStaged }: {
  base: string
  token: string
  disabled: boolean
  onStaged: (_version: SourceVersion) => void
}) {
  const [file, setFile] = useState<File>()
  const [preflight, setPreflight] = useState<Preflight>()
  const [operation, setOperation] = useState<'preflight' | 'stage'>()
  const [error, setError] = useState('')
  const [staged, setStaged] = useState<SourceVersion>()
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [base, token])

  async function send(mode: 'preflight' | 'stage') {
    if (!file || request.current || disabled || (mode === 'stage' && !preflight)) return
    const controller = new AbortController()
    request.current = controller
    setOperation(mode)
    setError('')
    if (mode === 'preflight') {
      setPreflight(undefined)
      setStaged(undefined)
    }
    try {
      const suffix = mode === 'preflight' ? '/preflight'
        : `?${new URLSearchParams({ expected_fingerprint: preflight!.fingerprint })}`
      const body = new FormData()
      body.append('file', file)
      const response = await secureFetch(`${base}/syllabus-packages${suffix}`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }, body,
        signal: controller.signal, cache: 'no-store', redirect: 'error',
      })
      const result = await response.json().catch(() => null)
      if (controller.signal.aborted) return
      if (!response.ok) {
        throw new Error(typeof result?.detail === 'string' ? result.detail
          : mode === 'stage' ? 'Staging could not finish. Retry the same package.' : 'The ZIP could not be validated.')
      }
      if (mode === 'preflight') {
        if (!/^[a-f0-9]{64}$/.test(result?.fingerprint ?? '')) throw new Error('The validation receipt was unavailable.')
        setPreflight(result as Preflight)
      } else {
        if (result?.package_fingerprint !== preflight?.fingerprint || typeof result?.version_uuid !== 'string') {
          throw new Error('The staging receipt was unavailable. Validate the same ZIP again to check whether it was saved.')
        }
        setStaged(result as SourceVersion)
        onStaged(result as SourceVersion)
      }
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'The package request was interrupted.')
    } finally {
      if (request.current === controller) {
        request.current = null
        setOperation(undefined)
      }
    }
  }

  const existingVersion = staged?.version_uuid ?? preflight?.existing_version_uuid
  const availableToStage = preflight && !existingVersion && preflight.estimated_embeddings > 0
  return <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="package-stage-title">
    <div className="flex items-start gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-800"><FileArchive size={20} aria-hidden /></span>
      <div>
        <h2 id="package-stage-title" className="text-lg font-semibold text-slate-900">Stage a syllabus package</h2>
        <p className="mt-1 text-sm text-slate-600">Validate a sealed ZIP up to 512 MiB before indexing it for private educator review.</p>
      </div>
    </div>
    <label className="grid gap-1.5 text-sm font-medium text-slate-700">Syllabus ZIP
      <Input type="file" accept=".zip,application/zip" disabled={disabled || Boolean(operation)} onChange={event => {
        const selected = event.currentTarget.files?.[0]
        const valid = !selected || (/\.zip$/i.test(selected.name) && selected.size > 0 && selected.size <= maxZipBytes)
        setFile(valid ? selected : undefined)
        setPreflight(undefined)
        setStaged(undefined)
        setError(valid ? '' : 'Choose a nonempty ZIP file up to 512 MiB.')
      }} />
    </label>
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" disabled={!file || disabled || Boolean(operation)}
        onClick={() => void send('preflight')}>Validate package</Button>
      {availableToStage && <Button type="button" disabled={disabled || Boolean(operation)}
        onClick={() => void send('stage')}>Stage for review</Button>}
    </div>
    {operation && <p role="status" className="text-sm text-slate-600">{operation === 'preflight'
      ? 'Validating archive and checking the source revision…' : 'Indexing and staging the package…'}</p>}
    {error && <p role="alert" className="text-sm text-rose-800">{error}</p>}
    {preflight && <div className="space-y-2 rounded-lg bg-slate-50 p-3 text-sm">
      <h3 className="font-semibold">{preflight.title} · revision {preflight.package_revision}</h3>
      <p className="text-slate-600">{preflight.physical_pages} PDF pages · {preflight.chapters} chapters · {preflight.text_blocks} text blocks · {preflight.figures} images</p>
      {preflight.review_blockers
        ? <PackageReviewRequirements blockers={preflight.review_blockers} staged={Boolean(existingVersion)} />
        : <p className="text-slate-600">{preflight.pages_for_review} pages to review · {preflight.unresolved_issues} unresolved issues</p>}
      {!existingVersion && <p className="text-slate-600">Estimated index chunks {preflight.estimated_embeddings}</p>}
      <p className="break-all text-xs text-slate-600">Package fingerprint {preflight.fingerprint}</p>
      <p className="break-all text-xs text-slate-600">Original PDF SHA-256 {preflight.source_sha256}</p>
      {existingVersion ? <p role="status" className="break-words">
        {staged && !staged.duplicate ? 'Package staged for independent review.' : 'This exact package is already staged.'}{' '}
        <a className="underline" href={`#source-version-${encodeURIComponent(existingVersion)}`}>Check the source version</a>
      </p> : preflight.estimated_embeddings === 0 && <p role="status">The package needs readable text before it can be indexed.</p>}
    </div>}
  </section>
}
