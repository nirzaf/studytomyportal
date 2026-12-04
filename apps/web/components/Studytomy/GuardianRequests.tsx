import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@components/ui/button'
import { guardianRequestClient } from '@services/studytomy/family'
import type { StudyRelationshipRead } from '@/types/studytomy'

const scopeLabels: Record<string, string> = {
  consent_management: 'Manage consent choices',
  adaptive_report_summary: 'Read shared progress-report summaries',
  adaptive_report_email: 'Receive email notices about shared reports',
  adaptive_study_path: 'family_scope_label',
  purchase_allocation: 'Allocate eligible course purchases',
}
const evidencePattern = '(?:ev|case)_[A-Za-z0-9_\\-]{16,80}'
const inputClass = 'min-h-11 rounded-md border bg-background px-3'
type NewRequest = { learner: string; scopes: string[]; evidence: string; key: string }
type Withdrawal = { relationship: StudyRelationshipRead; evidence: string; key: string }

function labelScope(code: string, translate: (_key: string) => string) {
  const label = scopeLabels[code]
  return label === 'family_scope_label' ? translate('account.family_scope_label') : label ?? code
}

export default function GuardianRequests({ org, token }: { org: string; token: string }) {
  const { t } = useTranslation()
  const [requests, setRequests] = useState<StudyRelationshipRead[]>()
  const [options, setOptions] = useState<string[]>()
  const [draft, setDraft] = useState<NewRequest>()
  const [selected, setSelected] = useState<StudyRelationshipRead>()
  const [withdrawal, setWithdrawal] = useState<Withdrawal>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const active = useRef<AbortController | null>(null)
  const request = guardianRequestClient(org, token)

  useEffect(() => {
    function clear() {
      active.current?.abort()
      active.current = null
      setRequests(undefined)
      setOptions(undefined)
      setDraft(undefined)
      setSelected(undefined)
      setWithdrawal(undefined)
      setBusy(false)
      setError('')
      setMessage('')
    }
    window.addEventListener('pagehide', clear)
    return () => {
      window.removeEventListener('pagehide', clear)
      active.current?.abort()
    }
  }, [])

  async function run(operation: (_signal: AbortSignal) => Promise<void>, fallback: string) {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await operation(controller.signal)
    } catch {
      if (!controller.signal.aborted) setError(fallback)
    } finally {
      if (active.current === controller) active.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  function load() {
    setRequests(undefined)
    setOptions(undefined)
    setDraft(undefined)
    setSelected(undefined)
    setWithdrawal(undefined)
    return run(async signal => {
      const saved = await request<StudyRelationshipRead[]>('/my-relationships', signal)
      if (signal.aborted) return
      setRequests(saved)
      try {
        const result = await request<{ scope_codes: string[] }>('/my-relationships/request-options', signal)
        if (!signal.aborted) setOptions(result.scope_codes.filter(code => Object.hasOwn(scopeLabels, code)))
      } catch {
        if (!signal.aborted) setOptions([])
      }
    }, 'Unable to load your guardian requests. Try again.')
  }

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const learner = String(data.get('learner') ?? '').trim()
    const scopes = data.getAll('scope').map(String)
    if (!learner) {
      setError('Enter the exact learner reference supplied by family services.')
      return
    }
    if (!scopes.length) {
      setError('Select at least one permission to request.')
      return
    }
    setError('')
    setMessage('')
    setDraft({
      learner,
      evidence: String(data.get('evidence')).trim(),
      scopes,
      key: crypto.randomUUID(),
    })
  }

  function submit() {
    if (!draft) return
    return run(async signal => {
      const receipt = await request<StudyRelationshipRead>(
        `/learners/${encodeURIComponent(draft.learner)}/relationships`, signal,
        { requested_scopes: draft.scopes, evidence_reference: draft.evidence }, draft.key,
      )
      if (signal.aborted) return
      setRequests(current => [receipt, ...(current ?? []).filter(row => row.relationship_uuid !== receipt.relationship_uuid)])
      setDraft(undefined)
      setMessage('Guardian request submitted for review.')
    }, 'Unable to verify the submission. Check the references or retry this same request.')
  }

  function withdraw(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected) return
    const command = withdrawal ?? {
      relationship: selected,
      evidence: String(new FormData(event.currentTarget).get('evidence')).trim(),
      key: crypto.randomUUID(),
    }
    setWithdrawal(command)
    const record = command.relationship
    return run(async signal => {
      const receipt = await request<StudyRelationshipRead>(
        `/learners/${encodeURIComponent(record.learner_uuid)}/relationships/${encodeURIComponent(record.relationship_uuid)}/withdrawals`,
        signal, { expected_version: record.authority_version, evidence_reference: command.evidence, reason_code: 'REQUEST_WITHDRAWN' },
        command.key,
      )
      if (signal.aborted) return
      setRequests(current => current?.map(row => row.relationship_uuid === receipt.relationship_uuid ? receipt : row))
      setSelected(undefined)
      setWithdrawal(undefined)
      setMessage('Pending request withdrawn.')
    }, 'Unable to verify the withdrawal. Retry this withdrawal or reload the current request.')
  }

  return <section aria-labelledby="guardian-requests-title" className="space-y-4 rounded-lg border bg-background p-5">
    <h2 id="guardian-requests-title" className="font-semibold">Guardian requests</h2>
    <Button type="button" variant="outline" disabled={busy} onClick={() => void load()}>
      {requests ? 'Reload guardian requests' : 'Manage guardian requests'}
    </Button>
    {busy && <p role="status">Checking guardian requests…</p>}
    {error && <p role="alert">{error}</p>}
    {message && <p role="status">{message}</p>}
    {options?.length === 0 && <p>New requests are unavailable under the current family policy.</p>}
    {!!options?.length && !selected && !draft && <form onSubmit={prepare} autoComplete="off" className="grid gap-3">
      <p>Use the learner and case references supplied by the family services team.</p>
      <label className="grid gap-1">Learner reference
        <input name="learner" className={inputClass} maxLength={100} required spellCheck={false} disabled={busy} />
      </label>
      <label className="grid gap-1">Evidence or case reference
        <input name="evidence" className={inputClass} minLength={20} maxLength={85} pattern={evidencePattern} required disabled={busy} />
      </label>
      <fieldset className="space-y-2" disabled={busy}>
        <legend className="font-medium">Permissions to request</legend>
        {options.map(code => <label key={code} className="flex items-start gap-2">
          <input type="checkbox" name="scope" value={code} />{labelScope(code, t)}
        </label>)}
      </fieldset>
      <Button type="submit" className="w-fit" disabled={busy}>Review guardian request</Button>
    </form>}
    {draft && <div className="space-y-2 rounded-md border p-3">
      <h3 className="font-medium">Confirm guardian request</h3>
      <p className="break-all">Learner {draft.learner}</p>
      <p className="break-all">Evidence {draft.evidence}</p>
      <ul className="list-disc ps-5">{draft.scopes.map(code => <li key={code}>{labelScope(code, t)}</li>)}</ul>
      <p>Family services will review this request before any permission takes effect.</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={busy} onClick={() => void submit()}>Submit guardian request</Button>
        <Button type="button" variant="outline" disabled={busy}
          onClick={() => { setDraft(undefined); setError('') }}>Cancel</Button>
      </div>
    </div>}
    {requests && <div className="space-y-2">
      <h3 className="font-medium">Your requests</h3>
      {requests.length === 0 && <p>No guardian requests recorded.</p>}
      <ul className="space-y-2">{requests.map(record => <li key={record.relationship_uuid} className="space-y-2 rounded-md border p-3">
        <p className="break-all">Learner {record.learner_uuid}</p>
        <p><span className="capitalize">{record.status}</span> · {record.requested_scopes.map(code => labelScope(code, t)).join(', ')}</p>
        {record.status === 'accepted' && <p>Approved permissions {record.approved_scopes.map(code => labelScope(code, t)).join(', ')}</p>}
        {record.status === 'pending' && (selected?.relationship_uuid === record.relationship_uuid ? (
          <form onSubmit={withdraw} autoComplete="off" className="space-y-2">
            <label className="grid gap-1">Withdrawal evidence or case reference
              <input name="evidence" className={inputClass} minLength={20} maxLength={85} pattern={evidencePattern} required
                readOnly={!!withdrawal} disabled={busy} />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="destructive" disabled={busy}>Confirm withdrawal</Button>
              <Button type="button" variant="outline" disabled={busy}
                onClick={() => { setSelected(undefined); setWithdrawal(undefined); setError('') }}>Cancel</Button>
            </div>
          </form>
        ) : (
          <Button type="button" variant="outline" disabled={busy || !!draft || !!selected}
            onClick={() => { setSelected(record); setMessage(''); setError('') }}>Withdraw pending request</Button>
        ))}
      </li>)}</ul>
    </div>}
  </section>
}
