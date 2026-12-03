import { type FormEvent, useEffect, useRef, useState } from 'react'
import { Button } from '@components/ui/button'
import { sharingRequest, SharingError, type SharingChoice, type SharingGrant } from '@services/studytomy/sharing'

const scopeLabels: Record<string, string> = {
  adaptive_report_summary: 'Reviewed progress-report summary',
  adaptive_report_email: 'Email notification when a shared report is available',
}
const inputClass = 'min-h-11 rounded-md border bg-background px-3'

export default function LearnerSharing({ orgUuid, token, ownReference, protectedProfile }: {
  orgUuid: string
  token: string
  ownReference?: string
  protectedProfile: boolean
}) {
  const [options, setOptions] = useState<string[]>()
  const [grants, setGrants] = useState<SharingGrant[]>()
  const [checkedAt, setCheckedAt] = useState(0)
  const [draft, setDraft] = useState<{ body: SharingChoice; key: string }>()
  const [withdrawing, setWithdrawing] = useState<{ grant: SharingGrant; key: string }>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const active = useRef<AbortController | null>(null)

  useEffect(() => {
    function clear() {
      active.current?.abort()
      active.current = null
      setOptions(undefined)
      setGrants(undefined)
      setDraft(undefined)
      setWithdrawing(undefined)
      setBusy(false)
      setMessage('')
      setError('')
    }
    window.addEventListener('pagehide', clear)
    return () => {
      window.removeEventListener('pagehide', clear)
      active.current?.abort()
    }
  }, [])

  async function run(task: (_signal: AbortSignal) => Promise<void>, fallback: string) {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await task(controller.signal)
    } catch (reason) {
      if (controller.signal.aborted) return
      if (reason instanceof SharingError && [401, 403].includes(reason.status)) {
        setGrants(undefined)
        setOptions(undefined)
        setDraft(undefined)
        setWithdrawing(undefined)
        setError('Sharing settings are unavailable with your current access.')
      } else {
        setError(fallback)
      }
    } finally {
      if (active.current === controller) active.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  function load() {
    return run(async signal => {
      const currentGrants = await sharingRequest<SharingGrant[]>(orgUuid, token)('', 'GET', signal)
      if (signal.aborted) return
      setGrants(currentGrants)
      setCheckedAt(Date.now())
      setOptions(undefined)
      setDraft(undefined)
      setWithdrawing(undefined)
      try {
        const current = await sharingRequest<{ scope_codes: string[] }>(orgUuid, token)('/options', 'GET', signal)
        if (!signal.aborted) setOptions(current.scope_codes)
      } catch (reason) {
        if (!(reason instanceof SharingError) || ![404, 409].includes(reason.status)) throw reason
        if (!signal.aborted) setOptions([])
      }
    }, 'Unable to load your sharing settings. Try again.')
  }

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const recipient = String(form.get('recipient') ?? '').trim()
    const end = new Date(String(form.get('end') ?? ''))
    if (!/^user_[A-Za-z0-9_-]{1,96}$/.test(recipient) || recipient === ownReference ||
        !Number.isFinite(end.getTime()) || end.getTime() <= Date.now()) {
      setError('Enter the other person’s sharing reference and a future end time.')
      return
    }
    setError('')
    setMessage('')
    setDraft({
      body: {
        recipient_user_uuid: recipient,
        valid_to: end.toISOString(),
        scope_codes: options?.includes('adaptive_report_email') && form.has('notification')
          ? ['adaptive_report_summary', 'adaptive_report_email'] : ['adaptive_report_summary'],
      },
      key: crypto.randomUUID(),
    })
  }

  function save() {
    if (!draft) return
    return run(async signal => {
      const choice = await sharingRequest<SharingGrant>(orgUuid, token)('', 'POST', signal, draft.body, draft.key)
      if (signal.aborted) return
      setGrants(current => [choice, ...(current ?? []).filter(item => item.grant_uuid !== choice.grant_uuid)])
      setCheckedAt(Date.now())
      setDraft(undefined)
      setMessage('Sharing choice saved.')
    }, 'Unable to confirm sharing. Check the reference and current policy, or retry this same choice.')
  }

  function withdraw() {
    if (!withdrawing) return
    const { grant, key } = withdrawing
    return run(async signal => {
      const choice = await sharingRequest<SharingGrant>(orgUuid, token)(
        `/${encodeURIComponent(grant.grant_uuid)}`, 'DELETE', signal, { expected_version: grant.authority_version }, key,
      )
      if (signal.aborted) return
      setGrants(current => current?.map(item => item.grant_uuid === choice.grant_uuid ? choice : item))
      setWithdrawing(undefined)
      setMessage('Sharing withdrawn.')
    }, 'Unable to verify withdrawal. Retry this withdrawal or reload the saved choices.')
  }

  return <section aria-labelledby="learner-sharing-title" className="space-y-4 rounded-lg border bg-background p-5">
    <h2 id="learner-sharing-title" className="font-semibold">Progress-report sharing</h2>
    {ownReference && <details>
      <summary className="cursor-pointer text-sm font-medium">My sharing reference</summary>
      <p className="mt-2 text-sm">Give this reference directly to the learner who wants to share a report with you.</p>
      <p className="mt-1 select-all break-all font-mono text-sm">{ownReference}</p>
    </details>}
    {protectedProfile && <>
      <Button type="button" variant="outline" disabled={busy} onClick={() => void load()}>
        {grants ? 'Reload sharing choices' : 'Manage sharing choices'}
      </Button>
      {busy && <p role="status">Checking sharing settings…</p>}
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {options?.length === 0 && <p>New sharing choices are unavailable under your current eligibility or policy.</p>}
      {options?.includes('adaptive_report_summary') && !draft && !withdrawing && (
        <form autoComplete="off" onSubmit={prepare} className="grid gap-3">
          <p>Choose who may receive a progress-report summary after educator approval.</p>
          <label className="grid gap-1">Recipient sharing reference
            <input name="recipient" className={inputClass} required maxLength={100} spellCheck={false} disabled={busy} />
          </label>
          <label className="grid gap-1">Sharing ends (local time)
            <input name="end" type="datetime-local" className={inputClass} required disabled={busy} />
          </label>
          {options.includes('adaptive_report_email') && <label className="flex items-start gap-2">
            <input type="checkbox" name="notification" disabled={busy} />
            {scopeLabels.adaptive_report_email}
          </label>}
          <Button type="submit" className="w-fit" disabled={busy}>Review sharing</Button>
        </form>
      )}
      {draft && <div className="space-y-2 rounded-md border p-3">
        <h3 className="font-semibold">Confirm sharing choice</h3>
        <p className="break-all">Recipient {draft.body.recipient_user_uuid}</p>
        <ul className="list-disc ps-5">{draft.body.scope_codes.map(code => <li key={code}>{scopeLabels[code]}</li>)}</ul>
        <p>Ends {new Date(draft.body.valid_to).toLocaleString()}</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={busy} onClick={() => void save()}>Confirm sharing</Button>
          <Button type="button" variant="outline" disabled={busy} onClick={() => { setDraft(undefined); setError('') }}>Cancel</Button>
        </div>
      </div>}
      {grants && <div className="space-y-2">
        <h3 className="font-semibold">Saved sharing choices</h3>
        {!grants.length && <p>No saved sharing choices.</p>}
        <ul className="space-y-2">
          {grants.map(grant => {
            const expired = Date.parse(grant.valid_to) <= checkedAt
            return <li key={grant.grant_uuid} className="space-y-2 rounded-md border p-3">
              <p className="break-all">{grant.recipient_user_uuid}</p>
              <p>{grant.scope_codes.map(code => scopeLabels[code] ?? code).join(' · ')}</p>
              <p>{grant.status === 'withdrawn' ? 'Withdrawn' : expired ? 'Expired' : 'Recorded'} · Ends {new Date(grant.valid_to).toLocaleString()}</p>
              {grant.status === 'active' && !expired && !draft && (withdrawing?.grant.grant_uuid === grant.grant_uuid ? (
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="destructive" disabled={busy} onClick={() => void withdraw()}>Confirm withdrawal</Button>
                  <Button type="button" variant="outline" disabled={busy} onClick={() => { setWithdrawing(undefined); setError('') }}>Cancel</Button>
                </div>
              ) : (
                <Button type="button" variant="outline" disabled={busy || !!withdrawing}
                  onClick={() => { setWithdrawing({ grant, key: crypto.randomUUID() }); setError(''); setMessage('') }}>Withdraw sharing</Button>
              ))}
            </li>
          })}
        </ul>
      </div>}
    </>}
  </section>
}
