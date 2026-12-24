'use client'

import type * as Api from '@services/api-sdk/types.gen'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { Button } from '@components/ui/button'
import { getAuthenticatedSessionIdentity } from '@/lib/auth/sessionScope'
import { formatDateTime } from '@/lib/format'
import * as portalApi from '@services/api-sdk/operations.gen'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'
import ManualCollection from '@components/Studytomy/ManualCollection'

type Review = Api.FinanceReviewEntry
type PendingAllocation = Api.PendingAllocation
type PendingCollection = Api.PendingCollection
type ReviewPage = Pick<Api.FinanceReviewPage, 'next_cursor'> & {
  cases: (Review | PendingAllocation | PendingCollection)[]
}
type Load = { kind: 'loading' | 'unavailable' | 'error' } | { kind: 'ready'; page: ReviewPage }
type QueueMode = 'reviews' | 'pending-allocations' | 'pending-collections'

const queueCopy = {
  reviews: {
    heading: 'Collection reviews', subject: 'assigned reviews', empty: 'No assigned collection reviews to show.',
  },
  'pending-allocations': {
    heading: 'Confirmed orders awaiting access', subject: 'pending allocations', empty: 'No assigned orders awaiting course access.',
  },
  'pending-collections': {
    heading: 'Orders awaiting payment', subject: 'assigned collections', empty: 'No assigned orders awaiting manual payment.',
  },
}

const reviewReasons: Record<string, string> = {
  amount_or_currency_mismatch: 'Amount or currency mismatch',
  additional_collection: 'Additional collection',
  capacity_or_sale_unavailable: 'Capacity or sale unavailable',
}

export default function CommerceReviewQueue({ orgUuid }: { orgUuid: string }) {
  const session = useLHSession()
  const token = session?.data?.tokens?.access_token
  if (session?.status !== 'authenticated' || !token) {
    return <p role="status">Sign in to view assigned collection reviews.</p>
  }
  const user = session.data?.user
  const identity = getAuthenticatedSessionIdentity(user?.id ?? user?.user_uuid, session.data)
  return <FinanceQueues key={JSON.stringify([identity, orgUuid])} orgUuid={orgUuid} token={token} />
}

function FinanceQueues({ orgUuid, token }: { orgUuid: string; token: string }) {
  const [mode, setMode] = useState<QueueMode | 'manual'>('reviews')
  const [references, setReferences] = useState<{ order: string; attempt: string }>()
  function openCollection(collection: PendingCollection) {
    setReferences({ order: collection.customer_ref, attempt: collection.attempt_reference ?? globalThis.crypto.randomUUID() })
    setMode('manual')
  }
  return <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-6 sm:px-6">
    <div role="group" aria-label="Finance workflows" className="flex flex-wrap gap-2">
      <Button type="button" aria-pressed={mode === 'pending-collections'} variant={mode === 'pending-collections' ? 'default' : 'outline'}
        onClick={() => setMode('pending-collections')}>Assigned collections</Button>
      <Button type="button" aria-pressed={mode === 'reviews'} variant={mode === 'reviews' ? 'default' : 'outline'}
        onClick={() => setMode('reviews')}>Collection exceptions</Button>
      <Button type="button" aria-pressed={mode === 'pending-allocations'} variant={mode === 'pending-allocations' ? 'default' : 'outline'}
        onClick={() => setMode('pending-allocations')}>Pending allocations</Button>
      <Button type="button" aria-pressed={mode === 'manual'} variant={mode === 'manual' ? 'default' : 'outline'}
        onClick={() => { if (mode !== 'manual') setReferences(undefined); setMode('manual') }}>Manual payment</Button>
    </div>
    {mode === 'manual'
      ? <ManualCollection orgUuid={orgUuid} token={token} initialReferences={references} onQueue={setMode} />
      : <Queue key={mode} orgUuid={orgUuid} token={token} mode={mode} onOpenCollection={openCollection} />}
  </div>
}

function Queue({ orgUuid, token, mode, onOpenCollection }: {
  orgUuid: string; token: string; mode: QueueMode; onOpenCollection: (_collection: PendingCollection) => void
}) {
  const { i18n } = useTranslation()
  const [load, setLoad] = useState<Load>({ kind: 'loading' })
  const [cursor, setCursor] = useState<string>()
  const [selected, setSelected] = useState<string>()
  const [refresh, setRefresh] = useState(0)
  const [resolved, setResolved] = useState(false)
  const isAllocation = mode === 'pending-allocations'
  const copy = queueCopy[mode]

  useEffect(() => {
    let active: AbortController | undefined
    function clear() {
      active?.abort()
      setSelected(undefined)
      setLoad({ kind: 'loading' })
    }
    async function read() {
      clear()
      if (document.visibilityState === 'hidden') return
      const controller = new AbortController()
      active = controller
      const query = new URLSearchParams({ limit: '20', ...(cursor ? { after: cursor } : {}) })
      try {
        const operation = {
          reviews: portalApi.getManualReviews,
          'pending-collections': portalApi.getPendingManualCollections,
          'pending-allocations': portalApi.getPendingManualAllocations,
        }[mode]
        const response = await secureFetch(operation.url({ org_uuid: orgUuid }, `?${query}`), {
          ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', signal: controller.signal,
        })
        if (!response.ok) {
          if (!controller.signal.aborted) {
            setLoad({ kind: [401, 403, 404, 409].includes(response.status) ? 'unavailable' : 'error' })
          }
          return
        }
        const page: ReviewPage = await response.json()
        if (!controller.signal.aborted) setLoad({ kind: 'ready', page })
      } catch {
        if (!controller.signal.aborted) setLoad({ kind: 'error' })
      }
    }
    void read()
    document.addEventListener('visibilitychange', read)
    window.addEventListener('pagehide', clear)
    window.addEventListener('pageshow', read)
    return () => {
      active?.abort()
      document.removeEventListener('visibilitychange', read)
      window.removeEventListener('pagehide', clear)
      window.removeEventListener('pageshow', read)
    }
  }, [orgUuid, cursor, mode, refresh, token])

  const activeReview = load.kind === 'ready' ? load.page.cases.find(
    (item): item is Review | PendingAllocation =>
      ('reason' in item || 'confirmed_at' in item) && item.attempt_reference === selected,
  ) : undefined
  function recorded() {
    setResolved(true)
    setSelected(undefined)
    setRefresh(value => value + 1)
  }
  return (
    <section aria-labelledby="collections-heading" className="space-y-4">
      <h1 id="collections-heading" className="text-2xl font-semibold">
        {copy.heading}
      </h1>
      {load.kind === 'loading' && <p role="status">Loading {copy.subject}…</p>}
      {load.kind === 'unavailable' && <p role="status">Unable to access {copy.subject}.</p>}
      {load.kind === 'error' && (
        <div className="space-y-2">
          <p role="alert">Unable to load {copy.subject}.</p>
          <Button type="button" variant="outline" onClick={() => setRefresh(value => value + 1)}>Try again</Button>
        </div>
      )}
      {resolved && load.kind === 'ready' && <p role="status">{isAllocation ? 'Course access allocated.' : 'External outcome recorded.'}</p>}
      {load.kind === 'ready' && (
        <>
          {load.page.cases.length === 0 ? <p>{copy.empty}</p> : (
            <ul className="divide-y rounded-lg border">
              {load.page.cases.map(item => !('reason' in item || 'confirmed_at' in item) ? (
                <li key={item.customer_ref} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <p className="min-w-0 break-words text-sm text-muted-foreground">Order {item.customer_ref}</p>
                  <Button type="button" variant="outline" onClick={() => onOpenCollection(item)}>
                    {item.attempt_reference ? 'Resume attempt' : 'Start payment'}
                  </Button>
                </li>
              ) : (
                <li key={item.attempt_reference} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="font-medium">{'reason' in item ? reviewReasons[item.reason] ?? 'Collection exception' : 'Payment confirmed'}</p>
                    <p className="break-words text-sm text-muted-foreground">Order {item.customer_ref}</p>
                    <time className="text-sm text-muted-foreground" dateTime={'opened_at' in item ? item.opened_at : item.confirmed_at}>
                      {formatDateTime('opened_at' in item ? item.opened_at : item.confirmed_at, i18n.language)}
                    </time>
                  </div>
                  <Button type="button" variant="outline" aria-expanded={selected === item.attempt_reference}
                    onClick={() => {
                      setResolved(false)
                      setSelected(selected === item.attempt_reference ? undefined : item.attempt_reference)
                    }}>
                    {selected === item.attempt_reference ? 'Close review' : isAllocation ? 'Review allocation' : 'Review'}
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {activeReview && ('reason' in activeReview
            ? <ResolutionForm key={activeReview.attempt_reference} review={activeReview} orgUuid={orgUuid} token={token} onResolved={recorded} />
            : <AllocationForm key={activeReview.attempt_reference} allocation={activeReview} orgUuid={orgUuid} token={token} onAllocated={recorded} />)}
          <div className="flex flex-wrap gap-2">
            {cursor && <Button type="button" variant="outline" onClick={() => setCursor(undefined)}>First page</Button>}
            {load.page.next_cursor && <Button type="button" variant="outline"
              onClick={() => setCursor(load.page.next_cursor ?? undefined)}>Next page</Button>}
          </div>
        </>
      )}
    </section>
  )
}

function AllocationForm({ allocation, orgUuid, token, onAllocated }: {
  allocation: PendingAllocation; orgUuid: string; token: string; onAllocated: () => void
}) {
  const active = useRef<AbortController | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  useEffect(() => () => active.current?.abort(), [token])

  async function allocate() {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setPending(true)
    setError(undefined)
    try {
      const path = portalApi.putManualAllocation.url({
        org_uuid: orgUuid, customer_ref: allocation.customer_ref, attempt_reference: allocation.attempt_reference,
      })
      const response = await secureFetch(path, {
        ...RequestBodyWithAuthHeader('PUT', null, null, token), cache: 'no-store', signal: controller.signal,
      })
      if (controller.signal.aborted) return
      if ([401, 403, 404].includes(response.status)) {
        setError('This allocation is unavailable with your current access.')
        return
      }
      if (response.status === 409) {
        setError('Current order, release or learner eligibility prevented allocation.')
        return
      }
      const receipt = response.ok ? await response.json() : null
      if (controller.signal.aborted) return
      if (receipt?.attempt_reference !== allocation.attempt_reference ||
        !Number.isSafeInteger(receipt.grant_count) || receipt.grant_count < 1) {
        throw new Error('Allocation receipt unavailable')
      }
      onAllocated()
    } catch {
      if (!controller.signal.aborted) setError('Unable to confirm course allocation. Retry this same order to check the result.')
    } finally {
      if (active.current === controller) active.current = null
      if (!controller.signal.aborted) setPending(false)
    }
  }

  return <section aria-label="Allocate course access" className="space-y-3 rounded-lg border bg-background p-4">
    <h2 className="text-lg font-semibold">Allocate course access</h2>
    <p className="break-words text-sm text-muted-foreground">Order {allocation.customer_ref}</p>
    <p className="break-words text-sm text-muted-foreground">Attempt {allocation.attempt_reference}</p>
    <Button type="button" disabled={pending} onClick={() => void allocate()}>
      {pending ? 'Allocating…' : 'Issue course access'}
    </Button>
    {error && <p role="alert">{error}</p>}
  </section>
}

function ResolutionForm({ review, orgUuid, token, onResolved }: {
  review: Review; orgUuid: string; token: string; onResolved: () => void
}) {
  const active = useRef<AbortController | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  useEffect(() => () => active.current?.abort(), [token])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (active.current) return
    const input = new FormData(event.currentTarget)
    const evidenceReference = String(input.get('evidence_reference') ?? '').trim()
    if (!evidenceReference) {
      setError('Enter the verified evidence reference.')
      return
    }
    const controller = new AbortController()
    active.current = controller
    setError(undefined)
    setPending(true)
    try {
      const path = portalApi.putManualResolution.url({
        org_uuid: orgUuid, customer_ref: review.customer_ref, attempt_reference: review.attempt_reference,
      })
      const response = await secureFetch(path, {
        ...RequestBodyWithAuthHeader('PUT', {
          outcome: input.get('outcome'),
          evidence_reference: evidenceReference,
          record_sha256: input.get('record_sha256'),
        }, null, token),
        cache: 'no-store',
        signal: controller.signal,
      })
      if (controller.signal.aborted) return
      if (response.ok) {
        onResolved()
      } else if (response.status === 409) {
        setError('The current policy or review state prevented this outcome from being recorded.')
      } else if ([401, 403, 404].includes(response.status)) {
        setError('You cannot resolve this review with your current access.')
      } else {
        setError('Unable to confirm the saved outcome. Reload the queue before continuing.')
      }
    } catch {
      if (!controller.signal.aborted) setError('Unable to confirm the saved outcome. Reload the queue before continuing.')
    } finally {
      if (active.current === controller) active.current = null
      if (!controller.signal.aborted) setPending(false)
    }
  }

  return (
    <form onSubmit={submit} autoComplete="off" className="space-y-3 rounded-lg border bg-background p-4">
      <h2 className="text-lg font-semibold">Record a verified external outcome</h2>
      <p className="break-words text-sm text-muted-foreground">Attempt {review.attempt_reference}</p>
      <fieldset disabled={pending} className="grid gap-3">
        <label className="grid gap-1">
          Outcome
          <select name="outcome" required defaultValue="" className="min-h-11 rounded-md border bg-background px-3">
            <option value="" disabled>Select an outcome</option>
            <option value="returned_externally">Returned outside Studytomy</option>
            <option value="settlement_not_received">Settlement was not received</option>
          </select>
        </label>
        <label className="grid gap-1">
          Evidence reference
          <input name="evidence_reference" required maxLength={150} className="min-h-11 rounded-md border px-3" />
        </label>
        <label className="grid gap-1">
          Evidence SHA-256
          <input name="record_sha256" required minLength={64} maxLength={64} pattern="[0-9a-f]{64}"
            spellCheck={false} className="min-h-11 rounded-md border px-3" />
        </label>
        <Button type="submit" className="w-fit">{pending ? 'Recording…' : 'Record outcome'}</Button>
      </fieldset>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
