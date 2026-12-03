'use client'

import React from 'react'
import Link from 'next/link'
import { getUriWithOrg } from '@services/config/config'
import {
  createServiceOwner,
  createStudyOfferDraft,
  getCourseOfferReadiness,
  getStudyOfferDraft,
  grantServiceOwnerScope,
  listCollectionAssignmentCandidates,
  listServiceOwnerScopes,
  listServiceOwners,
  reviseStudyOfferDraft,
  revokeServiceOwnerScope,
  setFinancialDelegation,
  type CollectionAssignmentPage,
} from '@services/studytomy/readiness'
import type {
  StudyCourseReadiness,
  StudyOfferDraftRead,
  StudyOfferKind,
  StudyOwnerFunction,
  StudyOwnerAssignmentRead,
  StudyStaffScopeRead,
} from '@/types/studytomy'

interface ReadinessPanelProps {
  orgUuid: string
  orgSlug?: string
  courseUuid: string
  accessToken: string
  offerKind?: StudyOfferKind
  adminMode?: boolean
}

const ownerFunctions: StudyOwnerFunction[] = [
  'business', 'education', 'safeguarding', 'family_services', 'support', 'commercial', 'service', 'privacy',
]
const capabilities = [
  'family_authority_review', 'learner_dossier_read', 'safeguarding_case_review',
  'financial_reconciliation', 'refund_approval', 'offer_publication', 'adaptive_curriculum_author',
  'content_release_review', 'assessment_moderation', 'progress_report_review', 'privacy_retention_review',
  'support_operating_report',
] as const
const scopeKinds = ['course', 'learner', 'case', 'offer', 'order', 'collection', 'function'] as const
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

function CollectionAssignmentPicker({ org, course, owner, token, onAssigned }: {
  org: string; course: string; owner: string; token: string; onAssigned: () => Promise<void>
}) {
  const [page, setPage] = React.useState<CollectionAssignmentPage>()
  const [selected, setSelected] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState('')
  const [assigned, setAssigned] = React.useState(false)
  const active = React.useRef<AbortController | null>(null)
  React.useEffect(() => () => active.current?.abort(), [])

  async function load(after?: string) {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setError('')
    setSelected('')
    setPage(undefined)
    try {
      const result = await listCollectionAssignmentCandidates(org, token, course, owner, after, controller.signal)
      if (!controller.signal.aborted) setPage(result)
    } catch (reason) {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Unable to load eligible orders.')
    } finally {
      active.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  async function assign(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (active.current || !page?.orders.some(order => order.customer_ref === selected)) return
    const evidence = String(new FormData(event.currentTarget).get('assignment_evidence') ?? '').trim()
    if (!evidence) {
      setError('Enter the evidence reference for this assignment.')
      return
    }
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setError('')
    setAssigned(false)
    try {
      await grantServiceOwnerScope(org, token, owner, {
        capability: 'financial_reconciliation', scope_kind: 'collection',
        scope_uuid: selected, evidence_reference: evidence,
      })
      if (controller.signal.aborted) return
      setAssigned(true)
      await onAssigned()
    } catch {
      if (!controller.signal.aborted) setError('Unable to verify the assignment. Reload eligible orders before trying again.')
    } finally {
      active.current = null
      if (!controller.signal.aborted) {
        setBusy(false)
        setSelected('')
        setPage(undefined)
      }
    }
  }

  return <section aria-label="Assign a collection" className="mt-4 space-y-3 rounded-md border p-3">
    <h4 className="font-semibold">Assign a collection</h4>
    <button className={smallButton} type="button" disabled={busy} onClick={() => void load()}>Load eligible orders</button>
    {error && <p role="alert">{error}</p>}
    {assigned && <p role="status">Collection assigned to the selected service owner.</p>}
    {page && (page.orders.length === 0 ? <p>No eligible orders for this course and owner.</p> : (
      <form className="grid gap-3" onSubmit={assign}>
        <Field label="Accepted order"><select className={fieldClass} required value={selected} disabled={busy}
          onChange={event => setSelected(event.target.value)}>
          <option value="">Choose an order</option>
          {page.orders.map(order => <option value={order.customer_ref} key={order.customer_ref}>
            {order.customer_ref} · {order.currency} {order.total_minor} minor units
          </option>)}
        </select></Field>
        <Field label="Assignment evidence"><input className={fieldClass} name="assignment_evidence" required maxLength={500} disabled={busy} /></Field>
        <button className={smallButton} type="submit" disabled={busy || !selected}>Assign collection</button>
      </form>
    ))}
    {page?.next_cursor && <button className={smallButton} type="button" disabled={busy}
      onClick={() => void load(page.next_cursor ?? undefined)}>Next orders</button>}
  </section>
}

export default function ReadinessPanel({
  orgUuid,
  orgSlug = '',
  courseUuid,
  accessToken,
  offerKind = 'course',
  adminMode = false,
}: ReadinessPanelProps) {
  const [readiness, setReadiness] = React.useState<StudyCourseReadiness | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [workspaceBusy, setWorkspaceBusy] = React.useState(false)
  const [workspaceMessage, setWorkspaceMessage] = React.useState('')
  const [workspaceError, setWorkspaceError] = React.useState('')
  const [owners, setOwners] = React.useState<StudyOwnerAssignmentRead[]>([])
  const [scopes, setScopes] = React.useState<StudyStaffScopeRead[]>([])
  const [scopeOwnerUuid, setScopeOwnerUuid] = React.useState('')
  const [loadedOffer, setLoadedOffer] = React.useState<StudyOfferDraftRead | null>(null)
  const [offerMessage, setOfferMessage] = React.useState('')
  const [newOfferUuid, setNewOfferUuid] = React.useState('')

  const refreshReadiness = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      if (!adminMode) return
      setReadiness(await getCourseOfferReadiness(orgUuid, courseUuid, accessToken, offerKind))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load course readiness.')
      setReadiness(null)
    } finally {
      setLoading(false)
    }
  }, [orgUuid, courseUuid, accessToken, offerKind, adminMode])

  React.useEffect(() => { void refreshReadiness() }, [refreshReadiness])

  async function refreshGovernance(showMessage = true) {
    setWorkspaceBusy(true)
    setWorkspaceError('')
    try {
      if (adminMode) setOwners(await listServiceOwners(orgUuid, accessToken))
      if (showMessage) setWorkspaceMessage('Governance records refreshed from the organization API.')
    } catch (reason) {
      setWorkspaceError(reason instanceof Error ? reason.message : 'Unable to load governance records.')
    } finally {
      setWorkspaceBusy(false)
    }
  }

  async function runWorkspaceAction(action: () => Promise<unknown>, success: string) {
    setWorkspaceBusy(true)
    setWorkspaceError('')
    setWorkspaceMessage('')
    try {
      await action()
      setWorkspaceMessage(success)
      await refreshGovernance(false)
      await refreshReadiness()
      setWorkspaceMessage(success)
    } catch (reason) {
      setWorkspaceError(reason instanceof Error ? reason.message : 'The governance request was denied.')
    } finally {
      setWorkspaceBusy(false)
    }
  }

  async function createOwner(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const formElement = event.currentTarget
    await runWorkspaceAction(() => createServiceOwner(orgUuid, accessToken, {
      user_uuid: String(form.get('owner_user_uuid') ?? '').trim(),
      responsibility: String(form.get('owner_responsibility')) as StudyOwnerFunction,
      evidence_reference: String(form.get('owner_evidence') ?? '').trim(),
      effective_from: new Date(String(form.get('owner_effective_from'))).toISOString(),
    }), 'Service-owner assignment recorded.')
    formElement.reset()
  }

  async function loadScopes(ownerUuid: string) {
    setScopeOwnerUuid(ownerUuid)
    if (!ownerUuid) { setScopes([]); return }
    setWorkspaceBusy(true)
    setWorkspaceError('')
    try { setScopes(await listServiceOwnerScopes(orgUuid, accessToken, ownerUuid)) }
    catch (reason) { setWorkspaceError(reason instanceof Error ? reason.message : 'Unable to load staff scopes.') }
    finally { setWorkspaceBusy(false) }
  }

  async function grantScope(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    if (!scopeOwnerUuid) return
    const form = new FormData(event.currentTarget)
    const scopeUuid = String(form.get('scope_uuid') ?? '').trim()
    await runWorkspaceAction(() => grantServiceOwnerScope(orgUuid, accessToken, scopeOwnerUuid, {
      capability: String(form.get('scope_capability')) as typeof capabilities[number],
      scope_kind: String(form.get('scope_kind')) as typeof scopeKinds[number],
      scope_uuid: scopeUuid,
      evidence_reference: String(form.get('scope_evidence') ?? '').trim(),
    }), 'Staff scope recorded. The API will enforce its exact target and capability.')
    await loadScopes(scopeOwnerUuid)
    formElement.reset()
  }

  async function createOffer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      const terms = JSON.parse(String(form.get('offer_terms') ?? '')) as Record<string, unknown>
      const offerUuid = String(form.get('offer_uuid') ?? '').trim()
      if (!offerUuid) throw new Error('Generate an offer UUID before creating a draft. Grant its offer scope first if required.')
      const result = await createStudyOfferDraft(orgUuid, accessToken, {
        offer_uuid: offerUuid,
        offer_kind: String(form.get('offer_kind')) as StudyOfferKind,
        terms,
      })
      setLoadedOffer(result)
      setOfferMessage(`Private draft ${result.offer_uuid} saved as version ${result.version_no}. It cannot be purchased.`)
      event.currentTarget.reset()
      await refreshReadiness()
    } catch (reason) {
      setWorkspaceError(reason instanceof Error ? reason.message : 'Offer terms must be valid JSON and pass server validation.')
    }
  }

  async function loadOffer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const offerUuid = String(new FormData(event.currentTarget).get('offer_uuid_lookup') ?? '').trim()
    if (!offerUuid) return
    setWorkspaceBusy(true)
    setWorkspaceError('')
    try {
      const result = await getStudyOfferDraft(orgUuid, accessToken, offerUuid)
      setLoadedOffer(result)
      setOfferMessage(`Loaded private draft version ${result.version_no}.`)
    } catch (reason) { setWorkspaceError(reason instanceof Error ? reason.message : 'Unable to load this offer draft.') }
    finally { setWorkspaceBusy(false) }
  }

  async function reviseOffer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!loadedOffer) return
    const form = new FormData(event.currentTarget)
    try {
      const terms = JSON.parse(String(form.get('offer_revision_terms') ?? '')) as Record<string, unknown>
      const result = await reviseStudyOfferDraft(
        orgUuid, accessToken, loadedOffer.offer_uuid, loadedOffer.current_version, terms,
      )
      setLoadedOffer(result)
      setOfferMessage(`Private offer draft saved as version ${result.version_no}.`)
      await refreshReadiness()
    } catch (reason) { setWorkspaceError(reason instanceof Error ? reason.message : 'Unable to revise this offer draft.') }
  }

  return (
    <section aria-labelledby="studytomy-readiness-title" aria-live="polite" className="rounded-lg border border-gray-200 bg-white p-5">
      <h2 id="studytomy-readiness-title" className="text-lg font-semibold text-gray-900">Course offer readiness</h2>
      {adminMode && (loading ? <p className="mt-3 text-sm text-gray-600">Checking current approvals and evidence…</p>
        : error ? <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>
          : readiness ? <>
            <p className={`mt-3 text-sm font-medium ${readiness.ready_to_sell ? 'text-green-700' : 'text-amber-800'}`}>
              {readiness.ready_to_sell ? 'Ready for sale review' : 'Not ready for sale'}
            </p>
            {readiness.blockers.length > 0 && <ul className="mt-4 space-y-3">
              {readiness.blockers.map((blocker, index) => <li key={`${blocker.code}-${blocker.policy_key ?? 'general'}-${index}`} className="rounded-md bg-gray-50 p-3">
                <p className="text-sm font-medium text-gray-900">{blocker.message}</p>
                <p className="mt-1 text-sm text-gray-700">{blocker.next_step}</p>
                <p className="mt-1 text-xs text-gray-500">{blocker.code}{blocker.policy_key ? ` · ${blocker.policy_key}` : ''}</p>
              </li>)}
            </ul>}
          </> : null)}

      <details className="mt-5 border-t border-gray-200 pt-4">
        <summary className="cursor-pointer text-sm font-semibold text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700">
          Governance and private offer drafts
        </summary>
        <p className="mt-2 max-w-3xl text-sm text-gray-600">
          The API checks organization roles, current owner assignments, scoped capabilities, policy completeness and approvals for every change. Drafts never activate sales. No policy review date is stored by the current policy contract.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {adminMode && <button className={smallButton} type="button" disabled={workspaceBusy} onClick={() => void refreshGovernance()}>
            {workspaceBusy ? 'Loading…' : 'Load governance records'}
          </button>}
          {adminMode && <button className="min-h-10 rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800" type="button" onClick={() => void refreshReadiness()}>
            Refresh readiness
          </button>}
        </div>
        {workspaceMessage && <p role="status" className="mt-3 text-sm text-teal-800">{workspaceMessage}</p>}
        {workspaceError && <p role="alert" className="mt-3 text-sm text-red-700">{workspaceError}</p>}

        <div className="mt-5 grid gap-6 xl:grid-cols-2">
          <div className="space-y-5">
            <Link href={getUriWithOrg(orgSlug, '/studytomy/policy-decisions')} className="text-sm font-medium text-teal-800 underline">
              Open policy decisions
            </Link>

            {adminMode && <section aria-labelledby="owners-title" className="border-t border-gray-100 pt-4">
              <h3 id="owners-title" className="font-semibold text-gray-900">Service owners</h3>
              <form className="mt-3 grid gap-3" onSubmit={createOwner}>
                <Field label="Organization user UUID"><input className={fieldClass} name="owner_user_uuid" required /></Field>
                <Field label="Responsibility"><select className={fieldClass} name="owner_responsibility">{ownerFunctions.map(role => <option key={role}>{role}</option>)}</select></Field>
                <Field label="Assignment evidence"><input className={fieldClass} name="owner_evidence" required maxLength={500} /></Field>
                <Field label="Effective from"><input className={fieldClass} name="owner_effective_from" type="datetime-local" required defaultValue={localDateTimeNow()} /></Field>
                <button className={smallButton} type="submit" disabled={workspaceBusy}>Assign service owner</button>
              </form>
              <ul className="mt-4 space-y-2 text-sm text-gray-700">
                {owners.map(owner => <li key={owner.owner_uuid} className="rounded bg-gray-50 p-2">
                  <span className="font-medium">{owner.responsibility}</span> · {owner.user_uuid} · {owner.status} · {owner.owner_uuid}
                </li>)}
              </ul>
            </section>}
          </div>

          <div className="space-y-5">
            {adminMode && <section aria-labelledby="scopes-title" className="border-t border-gray-100 pt-4">
              <h3 id="scopes-title" className="font-semibold text-gray-900">Staff scopes and financial delegation</h3>
              <Field label="Service owner"><select className={fieldClass} value={scopeOwnerUuid} onChange={event => void loadScopes(event.target.value)}>
                <option value="">Choose an owner</option>{owners.map(owner => <option key={owner.owner_uuid} value={owner.owner_uuid}>{owner.responsibility} · {owner.user_uuid}</option>)}
              </select></Field>
              {scopeOwnerUuid && <>
                {owners.some(owner => owner.owner_uuid === scopeOwnerUuid && owner.responsibility === 'commercial' && owner.status === 'active') &&
                  <CollectionAssignmentPicker key={JSON.stringify([orgUuid, courseUuid, scopeOwnerUuid])}
                    org={orgUuid} course={courseUuid} owner={scopeOwnerUuid} token={accessToken}
                    onAssigned={() => loadScopes(scopeOwnerUuid)} />}
                <form className="mt-3 grid gap-3" onSubmit={grantScope}>
                  <Field label="Capability"><select className={fieldClass} name="scope_capability">{capabilities.map(capability => <option key={capability}>{capability}</option>)}</select></Field>
                  <Field label="Resource type"><select className={fieldClass} name="scope_kind">{scopeKinds.map(kind => <option key={kind}>{kind}</option>)}</select></Field>
                <Field label="Exact resource UUID"><input className={fieldClass} name="scope_uuid" required placeholder="Course, learner, case, offer, or function identifier" /></Field>
                  <Field label="Scope evidence"><input className={fieldClass} name="scope_evidence" required maxLength={500} /></Field>
                  <button className={smallButton} type="submit" disabled={workspaceBusy}>Grant staff scope</button>
                </form>
                <ul className="mt-3 space-y-2 text-sm">
                  {scopes.map(scope => <li key={scope.scope_record_uuid} className="rounded bg-gray-50 p-2">
                    <span>{scope.capability} · {scope.scope_kind}:{scope.scope_uuid ?? 'all'} · {scope.status}</span>
                    {scope.status === 'active' && <button className="ms-2 underline" type="button" disabled={workspaceBusy} onClick={() => {
                      const evidence = window.prompt('Enter the evidence reference for revoking this scope.')
                      if (evidence?.trim()) void runWorkspaceAction(
                        () => revokeServiceOwnerScope(orgUuid, accessToken, scope.scope_record_uuid, evidence.trim()),
                        'Staff scope revoked.',
                      ).then(() => loadScopes(scopeOwnerUuid))
                    }}>Revoke</button>}
                  </li>)}
                </ul>
                <form className="mt-4 grid gap-3 border-t border-gray-100 pt-4" onSubmit={async event => {
                  event.preventDefault()
                  const form = new FormData(event.currentTarget)
                  const result = await runWorkspaceAction(() => setFinancialDelegation(orgUuid, accessToken, scopeOwnerUuid, {
                    policy_uuid: String(form.get('delegation_policy_uuid') ?? '').trim(),
                    currency: String(form.get('delegation_currency') ?? '').trim(),
                    max_amount_minor: Number(form.get('delegation_limit')),
                    evidence_reference: String(form.get('delegation_evidence') ?? '').trim(),
                  }), 'Financial delegation recorded under the active D-19 policy.')
                  void result
                }}>
                  <p className="text-sm text-gray-600">Requires an active, complete, approved D-19 decision. Values are not activated if the server rejects the policy or owner.</p>
                  <Field label="Approved D-19 policy UUID"><input className={fieldClass} name="delegation_policy_uuid" required /></Field>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Currency"><input className={fieldClass} name="delegation_currency" minLength={3} maxLength={3} required /></Field>
                    <Field label="Limit (minor units)"><input className={fieldClass} name="delegation_limit" type="number" min={0} step={1} required /></Field>
                  </div>
                  <Field label="Delegation evidence"><input className={fieldClass} name="delegation_evidence" required maxLength={500} /></Field>
                  <button className={smallButton} type="submit" disabled={workspaceBusy}>Set financial delegation</button>
                </form>
              </>}
            </section>}

            <section aria-labelledby="offer-drafts-title" className="border-t border-gray-100 pt-4">
              <h3 id="offer-drafts-title" className="font-semibold text-gray-900">Private offer drafts</h3>
              <p className="mt-1 text-sm text-gray-600">Draft terms stay private and non-purchasable until separate policy, evidence and release gates pass.</p>
              <form className="mt-3 grid gap-3" onSubmit={createOffer}>
                <Field label="Offer UUID"><input className={fieldClass} name="offer_uuid" required value={newOfferUuid} onChange={event => setNewOfferUuid(event.target.value)} /></Field>
                <button className="min-h-10 justify-self-start rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800" type="button" onClick={() => setNewOfferUuid(crypto.randomUUID())}>Generate offer UUID</button>
                <Field label="Offer kind"><select className={fieldClass} name="offer_kind"><option value="course">Course</option><option value="membership">Membership</option></select></Field>
                <Field label="Terms JSON"><textarea className={`${fieldClass} min-h-32 font-mono`} name="offer_terms" required defaultValue={'{"title":"","goals":[],"audience":"","formats":[],"resources":[]}'} /></Field>
                <button className={smallButton} type="submit" disabled={workspaceBusy}>Save private offer draft</button>
              </form>
              <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={loadOffer}>
                <Field label="Load existing offer UUID"><input className={fieldClass} name="offer_uuid_lookup" required /></Field>
                <button className={smallButton} type="submit" disabled={workspaceBusy}>Load draft</button>
              </form>
              {loadedOffer && <form className="mt-3 grid gap-3" onSubmit={reviseOffer}>
                <p role="status" className="text-sm text-gray-700">{offerMessage} Current blockers: {loadedOffer.validation_blockers.join(', ') || 'none reported'}.</p>
                <Field label={`New terms JSON · expected version ${loadedOffer.current_version}`}><textarea className={`${fieldClass} min-h-32 font-mono`} name="offer_revision_terms" required defaultValue={JSON.stringify(loadedOffer.terms, null, 2)} /></Field>
                <button className={smallButton} type="submit" disabled={workspaceBusy}>Save next draft version</button>
              </form>}
              {offerMessage && !loadedOffer && <p role="status" className="mt-2 text-sm text-teal-800">{offerMessage}</p>}
            </section>
          </div>
        </div>
      </details>
    </section>
  )
}
