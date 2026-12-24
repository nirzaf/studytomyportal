'use client'

import * as portalApi from '@services/api-sdk/operations.gen'

import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@components/ui/button'
import { Input } from '@components/ui/input'
import { Textarea } from '@components/ui/textarea'
import { StaffTopicTimeline } from '@components/Studytomy/ManagedPdfTopicCheck'
import StaffReportReview from '@components/Studytomy/StaffReportReview'
import StaffTutorFeedback from '@components/Studytomy/StaffTutorFeedback'
import StaffMasteryReview from '@components/Studytomy/StaffMasteryReview'
import ExamPaperBuilder from '@components/Studytomy/ExamPaperBuilder'
import CurriculumCoverage from '@components/Studytomy/CurriculumCoverage'
import {
  adaptiveRequest, type AdaptiveConfiguration as Catalog, type CurriculumReview, type Definition,
  type DefinitionKind, type DiagnosticReview, type ItemReview, type NativePreview, type Question,
} from '@services/studytomy/adaptive'

const selectClass = 'min-h-11 max-w-full rounded-md border border-input bg-background p-2 text-sm focus-visible:outline-ring'
const card = 'rounded-lg border bg-card p-4 sm:p-6'
const grid = 'mt-4 grid gap-4 sm:grid-cols-2'

function Field({ name, label, children, type = 'text', min, max, defaultValue }: {
  name: string; label: string; children?: ReactNode; type?: string; min?: number; max?: number
  defaultValue?: string | number
}) {
  const id = useId()
  const { t } = useTranslation()
  return (
    <label htmlFor={children ? undefined : id} className="grid min-w-0 gap-1.5 text-sm font-medium">
      {t(`adaptive.fields.${name}`, label)}
      {children ?? <Input id={id} name={name} type={type} min={min} max={max} defaultValue={defaultValue} required className="min-h-11" />}
    </label>
  )
}

function Choice({ name, label, options, required = true }: {
  name: string; label: string; options: { value: string; label: string }[]; required?: boolean
}) {
  const { t } = useTranslation()
  return <Field name={name} label={label}>
    <select name={name} required={required} className={selectClass} defaultValue="">
      <option value="">{t('adaptive.choose', 'Choose an option')}</option>
      {options.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
    </select>
  </Field>
}

function Preview({ question }: { question: Question }) {
  return <div className="my-3 rounded-md border bg-muted p-3 text-sm">
    <p className="whitespace-pre-wrap break-words">{question.prompt}</p>
    {question.options && <ul className="mt-2 list-disc ps-5">
      {question.options.map(option => <li key={option.option_uuid}>{option.text}</li>)}
    </ul>}
    {question.unit && <p className="mt-2">{question.unit}</p>}
  </div>
}

function mappingKey(mapping: import('@services/api-sdk/types.gen').CurriculumMappingReference) {
  return JSON.stringify([mapping.concept_uuid, mapping.course_uuid, mapping.activity_uuid, mapping.usage])
}

function programmeValues(fields: FormData) {
  const value = (field: string) => String(fields.get(`programme_${field}`) ?? '').trim()
  const authority = value('authority')
  const syllabus_edition = value('syllabus_edition')
  const effective_cohort = value('effective_cohort')
  const effective_from = value('effective_from')
  const effective_until = value('effective_until')
  if (!(authority || syllabus_edition || effective_cohort || effective_from || effective_until)) return null
  return {
    authority, syllabus_edition, effective_cohort,
    stage: value('stage') || 'other',
    coverage_status: value('coverage_status') || 'unverified',
    source_language: value('source_language') || null,
    effective_from: effective_from || null, effective_until: effective_until || null,
  }
}

function ProgrammeFields({ metadata }: { metadata?: Record<string, unknown> | null }) {
  const value = (key: string, fallback = '') => typeof metadata?.[key] === 'string' ? String(metadata[key]) : fallback
  return <details className="mt-3 rounded-md border p-3 text-sm">
    <summary className="cursor-pointer font-medium">Syllabus edition and cohort</summary>
    <div className={`mt-2 ${grid}`}>
      <Field name="programme_authority" label="Syllabus authority">
        <Input name="programme_authority" defaultValue={value('authority')} maxLength={120} className="min-h-11" />
      </Field>
      <Field name="programme_syllabus_edition" label="Syllabus edition">
        <Input name="programme_syllabus_edition" defaultValue={value('syllabus_edition')} maxLength={64} className="min-h-11" />
      </Field>
      <Field name="programme_effective_cohort" label="Effective cohort">
        <Input name="programme_effective_cohort" defaultValue={value('effective_cohort')} maxLength={64} className="min-h-11" />
      </Field>
      <Field name="programme_effective_from" label="First effective date">
        <Input name="programme_effective_from" type="date" defaultValue={value('effective_from')} className="min-h-11" />
      </Field>
      <Field name="programme_effective_until" label="Last effective date">
        <Input name="programme_effective_until" type="date" defaultValue={value('effective_until')} className="min-h-11" />
      </Field>
      <Field name="programme_stage" label="School stage">
        <select name="programme_stage" defaultValue={value('stage', 'other')} className={selectClass}>
          <option value="other">Other</option>
          <option value="junior_secondary">Junior Secondary (Grades 6–9)</option>
          <option value="gce_ol">G.C.E. O/L (Grades 10–11)</option>
          <option value="gce_al">G.C.E. A/L (Grades 12–13)</option>
        </select>
      </Field>
      <Field name="programme_coverage_status" label="Coverage status">
        <select name="programme_coverage_status" defaultValue={value('coverage_status', 'unverified')} className={selectClass}>
          <option value="unverified">Unverified</option>
          <option value="partial">Partial</option>
          <option value="supplementary_only">Supplementary only</option>
          <option value="verified_complete">Verified complete</option>
        </select>
      </Field>
      <Field name="programme_source_language" label="Source language">
        <Input name="programme_source_language" defaultValue={value('source_language', metadata ? '' : 'en')} maxLength={32} className="min-h-11" />
      </Field>
    </div>
  </details>
}

export function CurriculumReviewDetails({ snapshot, activities }: {
  snapshot: CurriculumReview; activities: Catalog['activities']
}) {
  const { t } = useTranslation()
  const validation = snapshot.mapping_validation
  const staleMappings = new Set(validation?.stale_mappings.map(mappingKey))
  const activityNames = new Map(activities.map(activity => [activity.uuid, activity.name]))
  const programme = snapshot.curriculum.programme_metadata
  return <>
    <dl className="grid gap-2 break-words text-sm">
      <div><dt className="font-medium">{t('adaptive.fields.source_reference', 'Curriculum source reference')}</dt><dd>{snapshot.source_reference}</dd></div>
      <div><dt className="font-medium">{t('adaptive.fields.rights_reference', 'Rights reference')}</dt><dd>{snapshot.rights_reference}</dd></div>
      {programme && <div>
        <dt className="font-medium">Syllabus edition and cohort</dt>
        <dd>{[programme.authority, programme.syllabus_edition, programme.effective_cohort].filter(Boolean).join(' · ')}</dd>
        {typeof programme.effective_from === 'string' && <dd>From <time dateTime={programme.effective_from}>{programme.effective_from}</time></dd>}
        {typeof programme.effective_until === 'string' && <dd>Through <time dateTime={programme.effective_until}>{programme.effective_until}</time></dd>}
      </div>}
    </dl>
    {validation && <div className="space-y-1 rounded-md border p-3 text-sm">
      <h5 className="font-medium">{t('adaptive.mappingCoverage', 'Lesson mapping coverage')}</h5>
      <p>{validation.active_concepts
        ? t('adaptive.mappingCoverageCount', '{{mapped}} of {{total}} concepts have a current lesson mapping.', {
          mapped: validation.concepts_with_current_mappings, total: validation.active_concepts,
        })
        : t('adaptive.mappingCoverageEmpty', 'Add a concept to review lesson mappings.')}</p>
      {!!staleMappings.size && <p role="status">
        {t('adaptive.mappingCoverageStale', 'Update the flagged lesson mappings, then reopen this review.')}
      </p>}
    </div>}
    <ul className="grid gap-2 text-sm">
      {snapshot.concepts.filter(concept => !concept.archived).map(concept => {
        const mappings = snapshot.mappings.filter(mapping => mapping.concept_uuid === concept.uuid && !mapping.archived)
        return <li key={concept.uuid} className="rounded-md bg-muted p-3">
          <p className="font-medium">{concept.title}</p>
          <p className="whitespace-pre-wrap break-words">{concept.objective}</p>
          {mappings.length === 0 && <p>{t('adaptive.mappingMissing', 'No lesson mapping')}</p>}
          {mappings.map(mapping => {
            const key = mappingKey(mapping)
            return <p key={key} className="break-all">
              {activityNames.get(mapping.activity_uuid) ?? mapping.activity_uuid}
              {' · '}{t(`adaptive.${mapping.usage}`, mapping.usage)}
              {staleMappings.has(key) && <span className="ms-2 font-medium">
                {t('adaptive.mappingSourceChanged', 'Lesson changed or unavailable')}
              </span>}
            </p>
          })}
        </li>
      })}
    </ul>
  </>
}

function CurriculumEditor({ snapshot, catalog, courseUuid, busy, save }: {
  snapshot: CurriculumReview; catalog: Catalog; courseUuid: string; busy: boolean
  save: (_path: string, _method: 'PUT', _body: object) => void
}) {
  const { t } = useTranslation()
  const concepts = snapshot.concepts.filter(concept => !concept.archived)
  const [mappingConcept, setMappingConcept] = useState('')
  const mappings = snapshot.mappings.filter(mapping => mapping.concept_uuid === mappingConcept && !mapping.archived)
  const staleMappings = new Set(snapshot.mapping_validation?.stale_mappings.map(mappingKey))
  const revision = snapshot.curriculum
  return <div className="grid gap-4">
    <form key={revision.version} className={card} onSubmit={event => {
      event.preventDefault()
      const values = new FormData(event.currentTarget)
      save(portalApi.apiUpdateCurriculumDraft.adaptive({ revision_uuid: revision.uuid }), 'PUT', {
        expected_version: revision.version,
        subject: values.get('subject'), level: values.get('level'), language: values.get('language'),
        jurisdiction: String(values.get('jurisdiction') ?? '').trim() || null,
        source_reference: values.get('source_reference'), rights_reference: values.get('rights_reference'),
        programme_metadata: programmeValues(values),
      })
    }}>
      <h3 className="font-semibold">Edit curriculum draft details</h3>
      <div className={grid}>
        <Field name="subject" label="Subject" defaultValue={revision.subject} />
        <Field name="level" label="Learner level" defaultValue={revision.level} />
        <Field name="language" label="Language code" defaultValue={revision.language} />
        <Field name="jurisdiction" label="Jurisdiction (optional)">
          <Input name="jurisdiction" defaultValue={revision.jurisdiction ?? ''} className="min-h-11" />
        </Field>
        <Field name="source_reference" label="Curriculum source reference" defaultValue={snapshot.source_reference} />
        <Field name="rights_reference" label="Rights reference" defaultValue={snapshot.rights_reference} />
      </div>
      <ProgrammeFields metadata={revision.programme_metadata} />
      <Button className="mt-4 min-h-11" disabled={busy}>Save draft details</Button>
    </form>
    <form className={card} onSubmit={event => {
      event.preventDefault()
      const values = new FormData(event.currentTarget)
      const code = String(values.get('code')).trim()
      const prior = String(values.get('prerequisite'))
      save(portalApi.apiReplaceCurriculumGraph.adaptive({ revision_uuid: snapshot.curriculum.uuid }), 'PUT', {
        expected_version: snapshot.curriculum.version,
        concepts: [...concepts.map(({ code, title, objective, sequence }) => ({ code, title, objective, sequence })), {
          code, title: values.get('title'), objective: values.get('objective'),
          sequence: Math.max(-1, ...concepts.map(concept => concept.sequence)) + 1,
        }],
        prerequisites: prior ? [...snapshot.prerequisites, { concept_code: code, prerequisite_code: prior }] : snapshot.prerequisites,
      })
    }}>
      <h3 className="font-semibold">{t('adaptive.concepts', 'Concepts and prerequisites')}</h3>
      {concepts.length > 0 && <ul className="mt-2 list-disc ps-5 text-sm">
        {concepts.map(concept => <li key={concept.uuid}>{concept.title}</li>)}
      </ul>}
      <div className={grid}>
        <Field name="code" label="Concept code" />
        <Field name="title" label="Concept title" />
        <Field name="objective" label="Learning objective"><Textarea name="objective" required /></Field>
        <Choice name="prerequisite" label="Prerequisite (optional)" required={false} options={concepts.map(c => ({ value: c.code, label: c.title }))} />
      </div>
      <Button className="mt-4 min-h-11" disabled={busy}>{t('adaptive.addConcept', 'Add concept')}</Button>
    </form>
    <form className={card} onSubmit={event => {
      event.preventDefault()
      const values = new FormData(event.currentTarget)
      const activity = catalog.activities.find(row => row.uuid === values.get('activity'))
      if (!mappingConcept || !activity) return
      const usage = values.get('usage')
      save(portalApi.apiReplaceConceptMappings.adaptive({ concept_uuid: mappingConcept }), 'PUT', {
        expected_version: snapshot.curriculum.version,
        mappings: [
          ...mappings.filter(row => row.activity_uuid !== activity.uuid || row.usage !== usage)
            .map(({ activity_uuid, activity_version, course_uuid, usage }) => ({ activity_uuid, activity_version, course_uuid, usage })),
          { activity_uuid: activity.uuid, activity_version: activity.version, course_uuid: courseUuid, usage },
        ],
      })
    }}>
      <h3 className="font-semibold">{t('adaptive.mappings', 'Lesson mappings')}</h3>
      <div className={grid}>
        <Field name="mappingConcept" label="Concept">
          <select className={selectClass} value={mappingConcept} onChange={event => setMappingConcept(event.target.value)} required>
            <option value="">{t('adaptive.chooseConcept', 'Choose a concept')}</option>
            {concepts.map(c => <option value={c.uuid} key={c.uuid}>{c.title}</option>)}
          </select>
        </Field>
        <Choice name="activity" label="Course activity" options={catalog.activities.map(a => ({ value: a.uuid, label: a.name }))} />
        <Choice name="usage" label="Use" options={[
          { value: 'teach', label: t('adaptive.teach', 'Teach') },
          { value: 'practice', label: t('adaptive.practice', 'Practice') },
          { value: 'review', label: t('adaptive.review', 'Review') },
        ]} />
      </div>
      {mappings.length > 0 && <ul className="my-3 list-disc ps-5 text-sm">
        {mappings.map(mapping => {
          const activity = catalog.activities.find(row => row.uuid === mapping.activity_uuid)
          const stale = staleMappings.has(mappingKey(mapping)) || (activity && activity.version !== mapping.activity_version)
          return <li key={`${mapping.activity_uuid}:${mapping.usage}`}>
            {activity?.name || mapping.activity_uuid} · {t(`adaptive.${mapping.usage}`, mapping.usage)}
            {stale && <span className="ms-2 text-amber-800">{t('adaptive.staleMapping', 'Activity changed. Save a fresh mapping.')}</span>}
          </li>
        })}
      </ul>}
      <Button className="mt-4 min-h-11" disabled={busy || !mappingConcept}>{t('adaptive.saveMapping', 'Save mapping')}</Button>
    </form>
  </div>
}

type ReviewSelection = {
  kind: DefinitionKind; row: Definition; digest: string
  item?: ItemReview; curriculum?: CurriculumReview; diagnostic?: DiagnosticReview
}
type Save = (
  _path: string, _method: 'POST' | 'PUT', _body: object, _message: string,
  _after?: (_result: unknown) => void,
) => void

function ItemEditor({ choices, busy, client, save, reportError }: {
  choices: { value: string; label: string }[]; busy: boolean; client: ReturnType<typeof adaptiveRequest>
  save: Save; reportError: (_error: unknown) => void
}) {
  const { t } = useTranslation()
  const [native, setNative] = useState<{ preview: NativePreview; concept: string; task: string; question: string }>()
  const [loading, setLoading] = useState(false)
  return <section className={card}>
    <h3 className="font-semibold">{t('adaptive.items', 'Reviewed items')}</h3>
    <details className="mt-3">
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium">{t('adaptive.nativeItem', 'Import from an assignment task')}</summary>
      <form onSubmit={async event => {
        event.preventDefault()
        const values = new FormData(event.currentTarget)
        const task = String(values.get('task')).trim()
        const question = String(values.get('question') ?? '').trim()
        setNative(undefined)
        setLoading(true)
        try {
          const preview = await client<NativePreview>(portalApi.apiItemSourcePreview.adaptive(
            { task_uuid: task }, question ? `?question_uuid=${encodeURIComponent(question)}` : '',
          ))
          setNative({ preview, concept: String(values.get('concept')), task, question })
        } catch (error) {
          reportError(error)
        } finally {
          setLoading(false)
        }
      }}>
        <div className={grid}>
          <Choice name="concept" label="Concept" options={choices} />
          <Field name="task" label="Assignment task ID" />
          <Field name="question" label="Question ID (for a quiz task)"><Input name="question" className="min-h-11" /></Field>
        </div>
        <Button type="submit" variant="outline" className="mt-4 min-h-11" disabled={busy || loading}>{t('adaptive.previewTask', 'Preview question')}</Button>
      </form>
      {native && <>
        <Preview question={native.preview.question} />
        <Button onClick={() => save(portalApi.apiCreateItemRevision.adaptive({}), 'POST', {
          concept_uuid: native.concept, source_task_uuid: native.task,
          source_question_uuid: native.question || null, expected_source_digest: native.preview.source_digest,
          difficulty: 1,
        }, t('adaptive.itemSaved', 'Item draft saved.'), () => setNative(undefined))} disabled={busy}>
          {t('adaptive.saveItem', 'Save item draft')}
        </Button>
      </>}
    </details>
    <details className="mt-3 border-t pt-2">
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium">{t('adaptive.originalItem', 'Create an original numeric item')}</summary>
      <form onSubmit={event => {
        event.preventDefault()
        const form = event.currentTarget
        const values = new FormData(form)
        save(portalApi.apiCreateItemRevision.adaptive({}), 'POST', {
          concept_uuid: values.get('concept'), difficulty: Number(values.get('difficulty')),
          original_question: { kind: 'number', prompt: values.get('prompt'), unit: values.get('unit') },
          original_answer: { kind: 'number', expected: values.get('expected'), tolerance: values.get('tolerance') },
          original_rights_reference: values.get('rights_reference'),
        }, t('adaptive.itemSaved', 'Item draft saved.'), () => form.reset())
      }}>
        <div className={grid}>
          <Choice name="concept" label="Concept" options={choices} />
          <Field name="difficulty" label="Difficulty (1–5)" type="number" min={1} max={5} defaultValue={1} />
          <Field name="prompt" label="Question"><Textarea name="prompt" required /></Field>
          <Field name="unit" label="Unit (optional)"><Input name="unit" className="min-h-11" /></Field>
          <Field name="expected" label="Private expected answer" />
          <Field name="tolerance" label="Absolute tolerance" defaultValue="0" />
          <Field name="rights_reference" label="Rights reference" />
        </div>
        <Button disabled={busy} className="mt-4 min-h-11">{t('adaptive.saveItem', 'Save item draft')}</Button>
      </form>
    </details>
  </section>
}

function DiagnosticEditor({ concepts, pool, curriculum, busy, save }: {
  concepts: Catalog['concepts']; pool: Definition[]; curriculum: Definition; busy: boolean; save: Save
}) {
  const { t } = useTranslation()
  return <form className={card} onSubmit={event => {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    save(portalApi.apiCreateDiagnostic.adaptive({}), 'POST', {
      curriculum_uuid: curriculum.uuid, name: values.get('name'),
      required_concepts: values.getAll('required_concepts'), item_uuids: values.getAll('items'),
      selector_version: 'adaptive_coverage_v1', mastery_policy_uuid: values.get('mastery_policy_uuid'),
      limits: {
        total_items: Number(values.get('total_items')), items_per_concept: Number(values.get('items_per_concept')),
        minimum_scored_per_concept: Number(values.get('minimum_scored_per_concept')), expires_after_minutes: Number(values.get('expires_after_minutes')),
      },
      rules: {
        allow_help: false, reveal: values.get('reveal'), max_attempts: Number(values.get('max_attempts')),
        retake_wait_minutes: Number(values.get('retake_wait_minutes')),
      },
    }, t('adaptive.diagnosticSaved', 'Diagnostic draft saved.'))
  }}>
    <h3 className="font-semibold">{t('adaptive.createDiagnostic', 'Create a diagnostic draft')}</h3>
    <div className={grid}>
      <Field name="name" label="Diagnostic name" />
      <Field name="mastery_policy_uuid" label="Approved mastery policy ID" />
      <fieldset className="min-w-0"><legend className="font-medium">{t('adaptive.requiredConcepts', 'Required concepts')}</legend>
        {concepts.map(c => <label key={c.uuid} className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" name="required_concepts" value={c.uuid} />
          {c.title}
        </label>)}
      </fieldset>
      <fieldset className="min-w-0"><legend className="font-medium">{t('adaptive.itemPool', 'Published diagnostic items')}</legend>
        {pool.length === 0 && <p className="text-sm text-muted-foreground">{t('adaptive.emptyPool', 'Publish an original diagnostic item first.')}</p>}
        {pool.map(item => <label key={item.uuid} className="flex min-h-11 items-center gap-2 break-words text-sm">
          <input type="checkbox" name="items" value={item.uuid} />
          {item.label}
        </label>)}
      </fieldset>
      <Field name="total_items" label="Maximum total items" type="number" min={1} />
      <Field name="items_per_concept" label="Maximum items per concept" type="number" min={1} />
      <Field name="minimum_scored_per_concept" label="Minimum scored per concept" type="number" min={1} />
      <Field name="expires_after_minutes" label="Expires after (minutes)" type="number" min={1} />
      <Field name="max_attempts" label="Maximum attempts" type="number" min={1} max={20} />
      <Field name="retake_wait_minutes" label="Retake wait (minutes)" type="number" min={0} max={43200} />
      <Choice name="reveal" label="Score reveal" options={[
        { value: 'never', label: t('adaptive.revealNever', 'Never') },
        { value: 'after_close', label: t('adaptive.revealAfterClose', 'After the attempt closes') },
      ]} />
    </div>
    <Button className="mt-4 min-h-11" disabled={busy || pool.length === 0}>{t('adaptive.saveDiagnostic', 'Save diagnostic draft')}</Button>
  </form>
}

function errorCodeTargets(question: Question) {
  return question.kind === 'single_choice'
    ? (question.options ?? []).map(option => ({ id: option.option_uuid, label: option.text }))
    : [{ id: 'incorrect', label: 'Incorrect numeric response' }]
}

export default function AdaptiveConfiguration({ orgUuid, courseUuid, accessToken, initial }: {
  orgUuid: string; courseUuid: string; accessToken: string; initial: Catalog
}) {
  const { t } = useTranslation()
  const client = useMemo(() => adaptiveRequest(orgUuid, accessToken), [orgUuid, accessToken])
  const [catalog, setCatalog] = useState(initial)
  const [selected, select] = useState('')
  const [snapshot, setSnapshot] = useState<CurriculumReview>()
  const [review, setReview] = useState<ReviewSelection>()
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const mutex = useRef(false)
  const failure = useRef<HTMLDivElement>(null)
  const retry = useRef<{ signature: string; key: string } | null>(null)
  const curriculum = catalog.curricula.find(row => row.uuid === selected) ?? catalog.curricula[0]
  const curriculumUuid = curriculum?.uuid
  const draftVersion = curriculum?.status === 'draft' && curriculum.version
  const concepts = catalog.concepts.filter(concept => concept.curriculum_uuid === curriculumUuid)
  const items = catalog.items.filter(item => item.curriculum_uuid === curriculumUuid)
  const diagnostics = catalog.diagnostics.filter(item => item.curriculum_uuid === curriculumUuid)
  const title = useId()

  function reportError(reason: unknown) {
    setError(reason instanceof Error ? reason.message : t('adaptive.requestFailed', 'The request could not be completed.'))
  }

  useEffect(() => {
    if (error) failure.current?.focus()
  }, [error])

  useEffect(() => {
    if (!curriculumUuid || !draftVersion) return
    const controller = new AbortController()
    client<CurriculumReview>(portalApi.apiCurriculumReviewSnapshot.adaptive({ revision_uuid: curriculumUuid }), 'GET', undefined, undefined, controller.signal)
      .then(value => { if (!controller.signal.aborted) setSnapshot(value) })
      .catch(error => { if (!controller.signal.aborted) setError(error.message) })
    return () => controller.abort()
  }, [client, curriculumUuid, draftVersion])

  const save: Save = async (path, method, body, message, after) => {
    if (mutex.current) return
    mutex.current = true
    setBusy(true)
    setError('')
    setStatus('')
    try {
      const signature = JSON.stringify([path, body])
      if (method === 'POST' && retry.current?.signature !== signature) retry.current = { signature, key: crypto.randomUUID() }
      const result = await client<unknown>(path, method, body, method === 'POST' ? retry.current?.key : undefined)
      retry.current = null
      setReview(undefined)
      setStatus(message)
      setCatalog(await client<Catalog>(portalApi.apiAdaptiveConfiguration.adaptive({ course_uuid: courseUuid })))
      after?.(result)
    } catch (reason) {
      reportError(reason)
    } finally {
      mutex.current = false
      setBusy(false)
    }
  }

  async function openReview(kind: DefinitionKind, row: Definition) {
    if (mutex.current) return
    mutex.current = true
    setBusy(true)
    setError('')
    setReview(undefined)
    try {
      if (kind === 'diagnostic') {
        const diagnostic = await client<DiagnosticReview>(portalApi.apiReadDiagnostic.adaptive({ revision_uuid: row.uuid }))
        setReview({ kind, row, digest: diagnostic.content_digest, diagnostic })
      } else if (kind === 'item' && row.status === 'draft') {
        const preview = await client<ItemReview>(
          (catalog.can_review ? portalApi.apiItemGradingReviewSnapshot : portalApi.apiItemReviewSnapshot)
            .adaptive({ item_uuid: row.uuid }),
        )
        setReview({ kind, row, digest: preview.content_digest, item: preview })
      } else if (kind === 'curriculum' && row.status === 'draft') {
        const preview = await client<CurriculumReview>(portalApi.apiCurriculumReviewSnapshot.adaptive({ revision_uuid: row.uuid }))
        setReview({ kind, row, digest: preview.content_digest, curriculum: preview })
      } else if (row.content_digest) {
        setReview({ kind, row, digest: row.content_digest })
      }
    } catch (reason) {
      reportError(reason)
    } finally {
      mutex.current = false
      setBusy(false)
    }
  }

  function createCurriculum(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const fields = Object.fromEntries(values)
    const programme_metadata = programmeValues(values)
    save(portalApi.apiCreateCurriculumDraft.adaptive({}), 'POST', {
      curriculum_key: fields.curriculum_key,
      revision: Number(fields.revision),
      subject: fields.subject,
      level: fields.level,
      language: fields.language,
      owner_course_uuid: courseUuid,
      jurisdiction: String(fields.jurisdiction ?? '').trim() || null,
      source_reference: fields.source_reference,
      rights_reference: fields.rights_reference,
      ...(programme_metadata ? { programme_metadata } : {}),
    }, t('adaptive.curriculumSaved', 'Curriculum draft saved.'), result => {
      form.reset()
      const createdUuid = (result as { uuid?: string } | null)?.uuid
      if (createdUuid) select(createdUuid)
    })
  }

  const reportWorkspace = catalog.can_review_reports && (
    <StaffReportReview client={client} courseUuid={courseUuid} curricula={catalog.curricula} />
  )
  const masteryWorkspace = catalog.can_view_staff_mastery && (
    <StaffMasteryReview client={client} curricula={catalog.curricula} />
  )
  const staleCurriculum = Boolean(review?.curriculum?.mapping_validation?.stale_mappings.length)
  if (!catalog.can_author && !catalog.can_review) {
    return <section aria-labelledby={title} className="mx-auto grid w-full max-w-6xl gap-4 p-4 sm:p-8">
      <h2 id={title} className="text-xl font-semibold">{t('adaptive.title', 'Adaptive learning')}</h2>
      {catalog.can_view_topic_timeline && <StaffTopicTimeline client={client} courseUuid={courseUuid} />}
      {masteryWorkspace}
      {reportWorkspace}
    </section>
  }

  const rows: readonly (readonly [DefinitionKind, Definition])[] = [
    ...(curriculum ? [['curriculum', curriculum] as const] : []),
    ...items.map(row => ['item', row] as const), ...diagnostics.map(row => ['diagnostic', row] as const),
  ]

  return <section aria-labelledby={title} aria-busy={busy} className="mx-auto grid w-full max-w-6xl gap-4 p-4 sm:p-8">
    <h2 id={title} className="text-xl font-semibold">{t('adaptive.title', 'Adaptive learning')}</h2>
    <p className="sr-only" role="status">{busy ? t('adaptive.working', 'Working…') : status}</p>
    {status && !busy && <p className="text-sm font-medium">{status}</p>}
    {error && <div role="alert" tabIndex={-1} ref={failure} className="rounded-md border border-destructive p-3 text-sm text-destructive">{error}</div>}
    {catalog.can_author && <details className={card}>
      <summary className="flex min-h-11 cursor-pointer items-center font-semibold">{t('adaptive.newCurriculum', 'Create a curriculum draft')}</summary>
      <form onSubmit={createCurriculum}>
        <div className={grid}>
          <Field name="curriculum_key" label="Curriculum key" />
          <Field name="revision" label="Revision number" type="number" min={1} defaultValue={1} />
          <Field name="subject" label="Subject" />
          <Field name="level" label="Learner level" />
          <Field name="language" label="Language code" />
          <Field name="jurisdiction" label="Jurisdiction (optional)"><Input name="jurisdiction" className="min-h-11" /></Field>
          <Field name="source_reference" label="Curriculum source reference" />
          <Field name="rights_reference" label="Rights reference" />
        </div>
        <ProgrammeFields />
        <Button disabled={busy} className="mt-4 min-h-11">{t('adaptive.saveCurriculum', 'Save curriculum draft')}</Button>
      </form>
    </details>}
    {curriculum ? <Field name="curriculum" label="Curriculum revision">
      <select value={curriculum.uuid} onChange={event => { select(event.target.value); setReview(undefined) }} className={selectClass} disabled={busy}>
        {catalog.curricula.map(row => <option key={row.uuid} value={row.uuid}>{row.label} · {t(`adaptive.status.${row.status}`, row.status)}</option>)}
      </select>
    </Field> : <p className="text-sm text-muted-foreground">{t('adaptive.noCurriculum', 'No curriculum revisions for this course.')}</p>}
    {curriculum && <CurriculumCoverage key={`${curriculum.uuid}:${curriculum.version}`} client={client} revisionUuid={curriculum.uuid} />}
    {catalog.can_author && draftVersion && snapshot?.curriculum.uuid === curriculumUuid && snapshot.curriculum.version === draftVersion &&
      <CurriculumEditor key={`curriculum-editor:${curriculumUuid}`} snapshot={snapshot} courseUuid={courseUuid} catalog={catalog} busy={busy}
        save={(path, method, body) => save(path, method, body, t('adaptive.curriculumSaved', 'Curriculum draft saved.'))} />}
    {catalog.can_author && curriculum?.status !== 'retired' && concepts.length > 0 &&
      <ItemEditor key={`item-editor:${curriculumUuid}`} choices={concepts.map(c => ({ value: c.uuid, label: c.title }))} client={client} busy={busy} save={save} reportError={reportError} />}
    {catalog.can_author && curriculum?.status === 'published' && <DiagnosticEditor
      concepts={concepts} curriculum={curriculum} pool={items.filter(item => item.status === 'published' && item.independent)} busy={busy} save={save} />}
    {catalog.can_author && curriculum?.status === 'published' && (
      <ExamPaperBuilder key={`${orgUuid}:${courseUuid}:${curriculum.uuid}`} client={client}
        courseUuid={courseUuid} curriculumUuid={curriculum.uuid} />
    )}
    {rows.length > 0 && <section className={card}>
      <h3 className="font-semibold">{t('adaptive.definitions', 'Definitions and review')}</h3>
      <ul className="mt-3 grid gap-2">
        {rows.map(([kind, row]) => <li key={row.uuid} className="flex flex-wrap items-center justify-between gap-2 border-b pb-2 text-sm">
          <span className="min-w-0 break-words">{row.label} · {t(`adaptive.status.${row.status}`, row.status)}</span>
          {row.status !== 'retired' && <Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => openReview(kind, row)}>
            {t('adaptive.openReview', 'Open review')}<span className="sr-only"> {row.label}</span>
          </Button>}
        </li>)}
      </ul>
      {review && <div className="mt-4 grid gap-3 border-t pt-4">
        <h4 className="font-semibold">{review.row.label}</h4>
        <p className="break-all text-sm"><span className="font-medium">{t('adaptive.reviewDigest', 'Review digest')}</span> <code>{review.digest}</code></p>
        {review.curriculum && <CurriculumReviewDetails snapshot={review.curriculum} activities={catalog.activities} />}
        {review.item && <>
          <Preview question={review.item.item.question} />
          {catalog.can_author && review.row.status === 'draft' && <form key={`${review.row.uuid}:${review.item.item.version}`}
            className="space-y-2 rounded-md border p-3" onSubmit={event => {
              event.preventDefault()
              const item = review.item?.item
              if (!item) return
              const values = new FormData(event.currentTarget)
              const hintLadder = String(values.get('hints') ?? '').split('\n').map(value => value.trim()).filter(Boolean)
              if (hintLadder.length > 5 || hintLadder.some(hint => hint.length > 500)) {
                reportError(new Error('Enter up to five hints, each 500 characters or fewer.'))
                return
              }
              save(portalApi.apiUpdateItemRevision.adaptive({ item_uuid: review.row.uuid }), 'PUT', {
                expected_version: item.version,
                difficulty: Number(values.get('difficulty')),
                hint_ladder: hintLadder,
                error_codes: Object.fromEntries(errorCodeTargets(item.question).flatMap(({ id }) => {
                  const code = String(values.get(`error_code_${id}`) ?? '').trim()
                  return code ? [[id, code]] : []
                })),
              }, 'Item draft updated.')
            }}>
            <h5 className="font-semibold">Edit item draft settings</h5>
            <Field name="difficulty" label="Difficulty (1–5)" type="number" min={1} max={5} defaultValue={review.item.item.difficulty} />
            <Field name="hints" label="Hints (one per line, optional)">
              <Textarea name="hints" defaultValue={review.item.item.hint_ladder.join('\n')} maxLength={2504} />
            </Field>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Error codes for incorrect responses</legend>
              <p className="text-sm text-muted-foreground">Use a short code with lowercase letters, digits or underscores.</p>
              {errorCodeTargets(review.item.item.question).map(({ id, label }) => (
                <label className="grid gap-1 break-words text-sm" key={id}>
                  {label}
                  <Input name={`error_code_${id}`} maxLength={64} pattern="[a-z][a-z0-9_]{0,63}"
                    defaultValue={review.item?.item.error_codes[id] ?? ''} />
                </label>
              ))}
            </fieldset>
            <Button className="min-h-11" disabled={busy}>Save item settings</Button>
          </form>}
          {Object.keys(review.item.item.error_codes).length > 0 && <div className="space-y-1 text-sm">
            <h5 className="font-semibold">Response error codes in this revision</h5>
            <ul className="list-disc space-y-1 break-words ps-5">
              {errorCodeTargets(review.item.item.question).map(({ id, label }) => {
                const code = review.item?.item.error_codes[id]
                return code ? <li key={id}>{label} · <code>{code}</code></li> : null
              })}
            </ul>
          </div>}
          <p className="break-words text-sm">{t('adaptive.fields.rights_reference', 'Rights reference')} · {review.item.rights_reference}</p>
          <p className="text-sm">{review.item.allowed_use === 'practice_only'
            ? t('adaptive.practiceOnly', 'Practice only') : t('adaptive.independent', 'Independent diagnostic')}</p>
          {review.item.private_answer && <div className="space-y-1 rounded-md border border-amber-500/50 bg-amber-50 p-3 text-sm text-amber-950">
            <h5 className="font-semibold">Private grading rule · version {review.item.item_version}</h5>
            <p>Evaluator: <code>{review.item.evaluator_version}</code></p>
            {review.item.private_answer.kind === 'number' ? (
              <p>Expected value: <code>{review.item.private_answer.expected}</code> ± <code>{review.item.private_answer.tolerance}</code>{review.item.item.question.unit ? ` ${review.item.item.question.unit}` : ''}</p>
            ) : review.item.private_answer.correct_option_uuid ? (
              <p>Correct option: {review.item.item.question.options?.find(option => option.option_uuid === review.item?.private_answer?.correct_option_uuid)?.text ?? 'See option reference'} · <code>{review.item.private_answer.correct_option_uuid}</code></p>
            ) : <pre className="whitespace-pre-wrap break-words">{JSON.stringify(review.item.private_answer, null, 2)}</pre>}
            <p className="text-xs">This grading rule is visible only to an assigned reviewer for this draft.</p>
          </div>}
        </>}
        {review.diagnostic && <ul className="list-disc ps-5 text-sm">
          {review.diagnostic.manifest.required_concepts.map(uuid => <li key={uuid}>
            {concepts.find(c => c.uuid === uuid)?.title || uuid} · {t('adaptive.poolCoverage', '{{count}} reviewed items', {
              count: review.diagnostic!.manifest.pool.filter(item => item.concept_uuid === uuid).length,
            })}
          </li>)}
        </ul>}
        {catalog.can_review && <form key={review.row.uuid} onSubmit={event => {
          event.preventDefault()
          if (staleCurriculum) return
          const values = new FormData(event.currentTarget)
          const publish = review.row.status === 'draft'
          const operation = publish ? portalApi.apiPublishDefinition : portalApi.apiRetireDefinition
          save(operation.adaptive({ kind: review.kind, revision_uuid: review.row.uuid }), 'POST', publish ? {
            expected_version: review.curriculum?.curriculum.version ?? review.row.version,
            expected_digest: review.digest, review_evidence: values.get('review_evidence'),
          } : { expected_version: review.row.version, reason: values.get('reason') }, publish
            ? t('adaptive.published', 'Definition published.') : t('adaptive.retired', 'Definition retired.'))
        }}>
          {review.row.status === 'draft' ? <Field name="review_evidence" label="Approved review evidence reference" />
            : <Choice name="reason" label="Reason for retirement" options={[
              { value: 'SUPERSEDED', label: t('adaptive.superseded', 'Superseded') },
              { value: 'CONTENT_WITHDRAWN', label: t('adaptive.withdrawn', 'Content withdrawn') },
              { value: 'REVIEW_REQUIRED', label: t('adaptive.reviewRequired', 'Review required') },
            ]} />}
          <Button className="mt-4 min-h-11" disabled={busy || staleCurriculum}>{review.row.status === 'draft' ? t('adaptive.publish', 'Publish definition') : t('adaptive.retire', 'Retire definition')}</Button>
        </form>}
      </div>}
    </section>}
    {catalog.can_view_topic_timeline && <StaffTopicTimeline client={client} courseUuid={courseUuid} />}
    {reportWorkspace}
    <StaffTutorFeedback client={client} courseUuid={courseUuid} />
    {masteryWorkspace}
  </section>
}
