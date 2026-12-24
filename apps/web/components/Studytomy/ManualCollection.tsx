import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { Button } from '@components/ui/button'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

const statuses = {
  not_started: 'No attempt recorded for this reference.',
  pending: 'Attempt recorded. Add the verified bank evidence.',
  evidence_attested: 'Bank evidence recorded. Check the retained record before confirming.',
  confirmed: 'Payment confirmed.',
  remedy_review: 'This payment requires a collection exception review.',
  resolved: 'The external outcome has been recorded.',
}

type Collection = Required<Api.ManualCollectionStatus>

const uuidPattern = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}'
const inputStyle = 'min-h-11 w-full rounded-md border bg-background px-3'

export default function ManualCollection({ orgUuid, token, initialReferences, onQueue }: {
  orgUuid: string
  token: string
  initialReferences?: { order: string; attempt: string }
  onQueue: (_queue: 'reviews' | 'pending-allocations') => void
}) {
  const [order, setOrder] = useState(initialReferences?.order ?? '')
  const [attempt, setAttempt] = useState(initialReferences?.attempt ?? '')
  const [collection, setCollection] = useState<Collection>()
  const [busy, setBusy] = useState(false)
  const [refreshRequired, setRefreshRequired] = useState(false)
  const [error, setError] = useState<string>()
  const active = useRef<AbortController | null>(null)

  useEffect(() => {
    function clear() {
      active.current?.abort()
      active.current = null
      setOrder('')
      setAttempt('')
      setCollection(undefined)
      setError(undefined)
      setBusy(false)
      setRefreshRequired(false)
    }
    window.addEventListener('pagehide', clear)
    return () => {
      window.removeEventListener('pagehide', clear)
      active.current?.abort()
    }
  }, [])

  function edit(setValue: (_value: string) => void, value: string) {
    setValue(value)
    setCollection(undefined)
    setError(undefined)
    setRefreshRequired(false)
  }

  async function request(action?: '' | '/bank-evidence' | '/confirmation', body?: object) {
    if (active.current) return
    const refs = { order: order.trim().toLowerCase(), attempt: attempt.trim().toLowerCase() }
    const scope = { org_uuid: orgUuid, customer_ref: refs.order, attempt_reference: refs.attempt }
    const controller = new AbortController()
    active.current = controller
    setError(undefined)
    setBusy(true)
    try {
      if (action !== undefined) {
        const operation = {
          '': portalApi.putManualAttempt,
          '/bank-evidence': portalApi.putManualEvidence,
          '/confirmation': portalApi.putManualConfirmation,
        }[action]
        const write = await secureFetch(operation.url(scope), {
          ...RequestBodyWithAuthHeader('PUT', body ?? null, null, token),
          cache: 'no-store', signal: controller.signal,
        })
        if (controller.signal.aborted) return
        if (write.status === 422) {
          setError('Check the bank evidence fields and the settlement time, then try again.')
          return
        }
        if (!write.ok && write.status !== 409) {
          throw new Error('Collection action unavailable')
        }
        if (write.status === 409) {
          setError('The current collection state or policy prevented this action. Check the updated status below.')
        }
      }
      const response = await secureFetch(portalApi.getManualAttempt.url(scope), {
        ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', signal: controller.signal,
      })
      if (controller.signal.aborted) return
      if ([401, 403, 404, 409].includes(response.status)) {
        setCollection(undefined)
        setError('This order is unavailable with your current access or finance policy.')
        return
      }
      if (!response.ok) throw new Error('Collection status unavailable')
      const result: Collection = await response.json()
      if (result.attempt_reference !== refs.attempt || !Object.hasOwn(statuses, result.status) ||
          (result.status === 'evidence_attested' && !result.evidence)) {
        throw new Error('Unexpected collection receipt')
      }
      if (!controller.signal.aborted) {
        setCollection(result)
        setRefreshRequired(false)
      }
    } catch {
      if (!controller.signal.aborted) {
        setRefreshRequired(true)
        setError('Unable to verify the saved status. Load the same attempt before continuing.')
      }
    } finally {
      if (active.current === controller) active.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  function recordEvidence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = new FormData(event.currentTarget)
    const amount = Number(input.get('amount_minor'))
    const settled = new Date(`${input.get('settled_at')}Z`)
    const externalReference = String(input.get('external_reference') ?? '').trim()
    const evidenceReference = String(input.get('evidence_reference') ?? '').trim()
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > 9_000_000_000_000_000 ||
        !Number.isFinite(settled.getTime()) || !externalReference || !evidenceReference) {
      setError('Enter the bank and evidence references, a whole amount in minor units, and a settlement time.')
      return
    }
    void request('/bank-evidence', {
      external_reference: externalReference,
      evidence_reference: evidenceReference,
      record_sha256: input.get('record_sha256'),
      amount_minor: amount,
      currency: input.get('currency'),
      settled_at: settled.toISOString(),
    })
  }

  return <section aria-labelledby="manual-collection-heading" className="space-y-4">
    <h1 id="manual-collection-heading" className="text-2xl font-semibold">Manual payment</h1>
    <form autoComplete="off" onSubmit={event => { event.preventDefault(); void request() }}>
      <fieldset disabled={busy} className="grid gap-3">
        <label className="grid gap-1">
          Order reference
          <input className={inputStyle} required pattern={uuidPattern} value={order} spellCheck={false}
            onChange={event => edit(setOrder, event.target.value.trim())} />
        </label>
        <label className="grid gap-1">
          Attempt reference
          <input className={inputStyle} required pattern={uuidPattern} value={attempt} spellCheck={false}
            onChange={event => edit(setAttempt, event.target.value.trim())} />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={refreshRequired}
            onClick={() => edit(setAttempt, globalThis.crypto.randomUUID())}>Generate attempt reference</Button>
          <Button type="submit">{busy ? 'Checking…' : 'Load attempt'}</Button>
        </div>
      </fieldset>
    </form>
    {error && <p role="alert">{error}</p>}
    {collection && <>
      <p role="status">{statuses[collection.status]}</p>
      <p>Order amount {collection.order_currency} {collection.order_amount_minor} minor units</p>
      {collection.status === 'not_started' && (
        <Button type="button" disabled={busy || refreshRequired} onClick={() => void request('')}>Record attempt</Button>
      )}
      {collection.status === 'pending' && (
        <form autoComplete="off" onSubmit={recordEvidence} className="rounded-lg border p-4">
          <fieldset disabled={busy || refreshRequired} className="grid gap-3">
            <legend className="mb-3 font-semibold">Verified bank evidence</legend>
            <label className="grid gap-1">Bank transaction reference
              <input name="external_reference" required maxLength={150} className={inputStyle} />
            </label>
            <label className="grid gap-1">Evidence reference
              <input name="evidence_reference" required maxLength={150} className={inputStyle} />
            </label>
            <label className="grid gap-1">Evidence SHA-256
              <input name="record_sha256" required pattern="[0-9a-f]{64}" maxLength={64} spellCheck={false}
                className={inputStyle} />
            </label>
            <label className="grid gap-1">Settled amount in minor units
              <input name="amount_minor" required inputMode="numeric" pattern="[0-9]{1,16}" className={inputStyle} />
            </label>
            <label className="grid gap-1">Currency code
              <input name="currency" required pattern="[A-Z]{3}" maxLength={3} className={inputStyle} />
            </label>
            <label className="grid gap-1">Settlement date and time (UTC)
              <input name="settled_at" type="datetime-local" required step="1" className={inputStyle} />
            </label>
            <Button type="submit" className="w-fit">Record bank evidence</Button>
          </fieldset>
        </form>
      )}
      {collection.status === 'evidence_attested' && collection.evidence && (
        <div className="space-y-2 rounded-lg border p-4">
          <p>Settled amount {collection.evidence.currency} {collection.evidence.amount_minor} minor units</p>
          <p>Settled at <time dateTime={collection.evidence.settled_at}>{collection.evidence.settled_at}</time></p>
          <p className="break-all">Evidence SHA-256 {collection.evidence.record_sha256}</p>
          <Button type="button" disabled={busy || refreshRequired} onClick={() => void request('/confirmation')}>
            Confirm payment
          </Button>
        </div>
      )}
      {collection.status === 'confirmed' &&
        <Button type="button" variant="outline" onClick={() => onQueue('pending-allocations')}>Open pending allocations</Button>}
      {collection.status === 'remedy_review' &&
        <Button type="button" variant="outline" onClick={() => onQueue('reviews')}>Open collection exceptions</Button>}
    </>}
  </section>
}
