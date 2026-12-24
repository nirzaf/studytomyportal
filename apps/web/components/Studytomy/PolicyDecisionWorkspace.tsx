'use client'

import type * as Api from '@services/api-sdk/types.gen'
import React from 'react'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { getAuthenticatedSessionIdentity } from '@/lib/auth/sessionScope'
import { approveStudyPolicy, getPolicyWorkspace, proposeStudyPolicy } from '@services/studytomy/readiness'
import type { StudyOwnerFunction, StudyPolicyBody, StudyPolicyKey, StudyPolicyWorkspace } from '@/types/studytomy'

const policyKeys: StudyPolicyKey[] = [
  'D-01', 'D-02', 'D-03', 'D-04', 'D-05', 'D-06', 'D-07', 'D-08', 'D-09', 'D-10',
  'D-11', 'D-12', 'D-13', 'D-14', 'D-15', 'D-16', 'D-17', 'D-18', 'D-19', 'D-20',
]
const fieldClass = 'mt-1 block min-h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700'
const smallButton = 'min-h-10 rounded-md bg-teal-800 px-3 py-2 text-sm font-medium text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2'

function localDateTimeNow() {
  const date = new Date()
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm font-medium text-gray-800">{label}{children}</label>
}

export default function PolicyDecisionWorkspace({ orgUuid }: { orgUuid: string }) {
  const session = useLHSession()
  if (session?.status === 'loading') return <p role="status">Loading policy decisions…</p>
  const user = session?.data?.user
  const accessToken = session?.status === 'authenticated' ? session.data?.tokens?.access_token : undefined
  if (!accessToken) return <p role="status">Sign in to view organization policy decisions.</p>
  const identity = getAuthenticatedSessionIdentity(user?.user_uuid ?? user?.id, session?.data)
  return <PolicyDecisions key={JSON.stringify([orgUuid, identity])} orgUuid={orgUuid}
    accessToken={accessToken} actorUuid={user?.user_uuid} />
}

function PolicyDecisions({ orgUuid, accessToken, actorUuid }: { orgUuid: string; accessToken: string; actorUuid?: string }) {
  const [workspace, setWorkspace] = React.useState<StudyPolicyWorkspace>()
  const [attempt, setAttempt] = React.useState(0)
  const [policyKey, setPolicyKey] = React.useState<StudyPolicyKey>('D-01')
  const [policyBody, setPolicyBody] = React.useState('{"decision_items":{}}')
  const [supersedes, setSupersedes] = React.useState('')
  const [workspaceBusy, setWorkspaceBusy] = React.useState(false)
  const [workspaceError, setWorkspaceError] = React.useState('')
  const [workspaceMessage, setWorkspaceMessage] = React.useState('')
  const policyBodyInput = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    const controller = new AbortController()
    getPolicyWorkspace(orgUuid, accessToken, controller.signal).then(value => {
      if (!controller.signal.aborted) setWorkspace(value)
    }).catch(error => {
      if (!controller.signal.aborted) setWorkspaceError(error instanceof Error ? error.message : 'Unable to load policy decisions.')
    })
    return () => controller.abort()
  }, [orgUuid, accessToken, attempt])

  async function runWorkspaceAction(action: () => Promise<unknown>, success: string) {
    setWorkspaceBusy(true)
    setWorkspaceError('')
    setWorkspaceMessage('')
    try {
      await action()
    } catch (error) {
      setWorkspaceError(error instanceof Error ? error.message : 'The governance request was denied.')
      setWorkspaceBusy(false)
      return false
    }
    setWorkspaceMessage(success)
    try {
      setWorkspace(await getPolicyWorkspace(orgUuid, accessToken))
    } catch {
      setWorkspace(undefined)
      setWorkspaceError('The change was recorded. Reload policy decisions to see the current state.')
    } finally {
      setWorkspaceBusy(false)
    }
    return true
  }

  async function proposePolicy(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const formElement = event.currentTarget
    try {
      const body = JSON.parse(String(form.get('policy_body') ?? '')) as StudyPolicyBody
      const saved = await runWorkspaceAction(() => proposeStudyPolicy(orgUuid, accessToken, {
        policy_key: policyKey,
        body,
        evidence_reference: String(form.get('policy_evidence') ?? '').trim(),
        effective_from: new Date(String(form.get('policy_effective_from'))).toISOString(),
        effective_to: form.get('policy_effective_to')
          ? new Date(String(form.get('policy_effective_to'))).toISOString()
          : null,
        ...(supersedes && { supersedes_policy_uuid: supersedes }),
      }), 'Policy draft saved. It is not approved or active.')
      if (saved) {
        setPolicyBody('{"decision_items":{}}')
        setSupersedes('')
        formElement.reset()
      }
    } catch (reason) {
      setWorkspaceError(reason instanceof Error ? reason.message : 'Policy JSON must be valid.')
    }
}

  function reload() {
    setWorkspace(undefined)
    setWorkspaceError('')
    setAttempt(value => value + 1)
  }

  if (!workspace) return workspaceError ? <div className="space-y-3">
    <p role="alert">{workspaceError}</p>
    <button type="button" className={smallButton} onClick={reload}>Reload policy decisions</button>
  </div> : <p role="status">Loading policy decisions…</p>

  return <section className="space-y-4" aria-label="Policy decisions">
    {workspaceMessage && <p role="status" className="text-sm text-teal-800">{workspaceMessage}</p>}
    {workspaceError && <p role="alert" className="text-sm text-red-700">{workspaceError}</p>}
    <button type="button" className={smallButton} disabled={workspaceBusy} onClick={reload}>Reload policy decisions</button>
    {workspace.policies.length === 0 && <p className="text-sm text-gray-600">No policy versions are available to review.</p>}
    {workspace.can_propose && <form className="mt-3 grid gap-3" onSubmit={proposePolicy}>
      <Field label="Decision key"><select className={fieldClass} name="policy_key" value={policyKey}
        onChange={event => { setPolicyKey(event.target.value as StudyPolicyKey); setSupersedes('') }}>
        {policyKeys.map(key => <option key={key}>{key}</option>)}
      </select></Field>
      <Field label="Policy decision JSON"><textarea className={`${fieldClass} min-h-32 font-mono`} name="policy_body" required
        ref={policyBodyInput} value={policyBody} onChange={event => setPolicyBody(event.target.value)} /></Field>
      <Field label="Approved version to replace (optional)"><select className={fieldClass} value={supersedes}
        onChange={event => setSupersedes(event.target.value)}>
        <option value="">No replacement</option>
        {workspace.policies.filter(policy => policy.policy_key === policyKey && policy.status === 'approved').map(policy =>
          <option key={policy.policy_uuid} value={policy.policy_uuid}>Version {policy.version} · {policy.evidence_reference}</option>)}
      </select></Field>
      <Field label="Evidence reference"><input className={fieldClass} name="policy_evidence" required maxLength={500} /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Effective from"><input className={fieldClass} name="policy_effective_from" type="datetime-local" required defaultValue={localDateTimeNow()} /></Field>
        <Field label="Effective to (optional)"><input className={fieldClass} name="policy_effective_to" type="datetime-local" /></Field>
      </div>
      <button className={smallButton} disabled={workspaceBusy} type="submit">Save policy draft</button>
    </form>}
    <ul className="mt-4 space-y-3">
      {workspace.policies.map(policy => {
        const approvedRoles = new Set(policy.approvals.map(approval => approval.responsibility))
        const missingRoles = policy.created_by_user_uuid === actorUuid ? [] : policy.required_responsibilities.filter(role =>
          workspace.responsibilities.includes(role) && !approvedRoles.has(role))
        return <li key={policy.policy_uuid} className="border-s-2 border-teal-700 ps-3">
          <p className="font-medium text-gray-900">{policy.policy_key} · version {policy.version} · {policy.status}</p>
          <p className="text-xs text-gray-600">Effective {new Date(policy.effective_from).toLocaleString()}{policy.effective_to ? ` to ${new Date(policy.effective_to).toLocaleString()}` : ''} · Evidence {policy.evidence_reference}</p>
          <p className="mt-1 text-xs text-gray-600">Required approvers {policy.required_responsibilities.join(', ') || 'none'} · Recorded {policy.approvals.map(item => item.responsibility).join(', ') || 'none'}.</p>
          {policy.policy_key === 'D-09' && <ManagedPathDecisionPreview body={policy.body} />}
          <details className="mt-2">
            <summary className="cursor-pointer text-sm font-medium">Review decision values</summary>
            <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded bg-gray-50 p-3 text-xs">{JSON.stringify(policy.body, null, 2)}</pre>
          </details>
          {workspace.can_propose && policy.status === 'approved' && <button
            type="button" className="mt-2 text-sm font-medium text-teal-800 underline"
            disabled={workspaceBusy} onClick={() => {
              setPolicyKey(policy.policy_key)
              setPolicyBody(JSON.stringify(policy.body, null, 2))
              setSupersedes(policy.policy_uuid)
              policyBodyInput.current?.focus()
            }}>Start replacement draft from version {policy.version}</button>}
          {policy.status === 'draft' && missingRoles.length > 0 && <ApprovalForm
            roles={missingRoles}
            disabled={workspaceBusy}
            onSubmit={(value) => runWorkspaceAction(
              () => approveStudyPolicy(orgUuid, accessToken, policy.policy_uuid, value),
              `${value.responsibility} approval recorded for ${policy.policy_key} version ${policy.version}.`,
            )}
          />}
        </li>
      })}
    </ul>
  </section>
}

type PathCourseDecision = Required<Api.PathCourseInput>
type PathDecision = {
  path_uuid: string
  title: string
  sequential: boolean
  electives_required: number
  courses: PathCourseDecision[]
}

function isPathCourseDecision(value: unknown): value is PathCourseDecision {
  if (!value || typeof value !== 'object') return false
  const course = value as Partial<PathCourseDecision>
  return typeof course.course_uuid === 'string' && typeof course.required === 'boolean'
}

function isPathDecision(value: unknown): value is PathDecision {
  if (!value || typeof value !== 'object') return false
  const path = value as Partial<PathDecision>
  return typeof path.path_uuid === 'string' && typeof path.title === 'string'
    && typeof path.sequential === 'boolean' && typeof path.electives_required === 'number'
    && Array.isArray(path.courses) && path.courses.every(isPathCourseDecision)
}

function ManagedPathDecisionPreview({ body }: { body: StudyPolicyBody }) {
  const schedule = body.decision_items.release_schedule
  if (schedule?.state !== 'specified' || !schedule.value || typeof schedule.value !== 'object'
    || !('managed_learning_paths' in schedule.value)) return null

  const paths = schedule.value.managed_learning_paths
  if (!Array.isArray(paths) || !paths.every(isPathDecision)) {
    return <p className="mt-2 text-sm text-red-700">Review the managed learning path format in the decision values.</p>
  }
  if (!paths.length) return null
  return <section aria-label="Managed learning path review" className="mt-3 space-y-3 rounded-md border p-3 text-sm">
    <h3 className="font-semibold">Managed learning paths</h3>
    {paths.map((path, position) => <div className="space-y-1" key={position}>
      <h4 className="font-medium">{path.title}</h4>
      <p className="break-all text-xs text-gray-600">{path.path_uuid}</p>
      <p>{path.sequential ? 'Required courses unlock later courses in order.' : 'Courses can be taken in any order.'}
        {' '}Required elective completions: {path.electives_required}.</p>
      <ol className="list-decimal space-y-1 ps-5">
        {path.courses.map((course, slot) => <li key={slot} className="break-words">
          {course.required ? 'Required' : 'Elective'} · <code>{course.course_uuid}</code>
        </li>)}
      </ol>
    </div>)}
  </section>
}

function ApprovalForm({
  roles,
  disabled,
  onSubmit,
}: {
  roles: StudyOwnerFunction[]
  disabled: boolean
  onSubmit: (_value: { responsibility: StudyOwnerFunction; evidence_reference: string; rationale: string }) => Promise<boolean>
}) {
  return <form className="mt-3 grid gap-2 rounded-md border border-gray-200 p-3" onSubmit={event => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    void onSubmit({
      responsibility: String(form.get('approval_responsibility')) as StudyOwnerFunction,
      evidence_reference: String(form.get('approval_evidence') ?? '').trim(),
      rationale: String(form.get('approval_rationale') ?? '').trim(),
    })
  }}>
    <Field label="Approver responsibility"><select className={fieldClass} name="approval_responsibility">{roles.map(role => <option key={role}>{role}</option>)}</select></Field>
    <Field label="Approval evidence"><input className={fieldClass} name="approval_evidence" required maxLength={500} /></Field>
    <Field label="Rationale"><textarea className={fieldClass} name="approval_rationale" required maxLength={2000} /></Field>
    <button className={smallButton} type="submit" disabled={disabled}>Record this named approval</button>
  </form>
}
