import type * as Api from '@services/api-sdk/types.gen'
import * as portalApi from '@services/api-sdk/operations.gen'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

export type CheckoutOffer = Api.CheckoutOfferChoice

export type CheckoutLearner = Api.CheckoutLearnerChoice

export type CheckoutQuote = Omit<Api.NamedOrderQuote, 'price_per_learner'> & { price_per_learner: Required<Api.StudyOfferPriceTerms> }

export type CheckoutSelection = Api.CheckoutSelection

export class CheckoutRequestError extends Error {
  readonly status: number
  readonly code: string | undefined

  constructor(status: number, code: string | undefined, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function read<T>(response: Response, fallback: string): Promise<T> {
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    const detail = body?.detail
    throw new CheckoutRequestError(
      response.status,
      typeof detail?.code === 'string' ? detail.code : undefined,
      typeof detail === 'string' ? detail : detail?.message || fallback,
    )
  }
  return body as T
}

export async function loadCheckoutOptions(orgUuid: string, token: string, signal?: AbortSignal) {
  const [offersResponse, learnersResponse] = await Promise.all([
    portalApi.getCheckoutOffers(
      { org_uuid: orgUuid },
      {
        ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', signal,
      },
      '', secureFetch,
    ),
    portalApi.getCheckoutLearners(
      { org_uuid: orgUuid },
      {
        ...RequestBodyWithAuthHeader('GET', null, null, token), cache: 'no-store', signal,
      },
      '', secureFetch,
    ),
  ])
  const [offers, learners] = await Promise.all([
    read<CheckoutOffer[]>(offersResponse, 'Checkout offers are unavailable.'),
    read<CheckoutLearner[]>(learnersResponse, 'Eligible learners are unavailable.'),
  ])
  return { offers, learners }
}

export async function getCheckoutQuote(
  orgUuid: string, token: string, selection: CheckoutSelection, signal?: AbortSignal,
) {
  const response = await portalApi.quoteOrder(
    { org_uuid: orgUuid },
    { ...RequestBodyWithAuthHeader('POST', selection, null, token), cache: 'no-store', signal },
    '', secureFetch,
  )
  return read<CheckoutQuote>(response, 'A current checkout quote is unavailable.')
}

export async function createCheckoutDraft(
  orgUuid: string,
  token: string,
  confirmation: Api.CheckoutConfirmation,
  idempotencyKey: string,
  signal?: AbortSignal,
) {
  const options = RequestBodyWithAuthHeader('POST', confirmation, null, token)
  const headers = new Headers(options.headers)
  headers.set('Idempotency-Key', idempotencyKey)
  options.headers = headers
  const response = await portalApi.draftOrder(
    { org_uuid: orgUuid },
    { ...options, cache: 'no-store', signal },
    '', secureFetch,
  )
  return read<Api.CheckoutReceipt>(response, 'The order draft could not be saved.')
}

export async function acceptCheckoutDraft(
  orgUuid: string,
  token: string,
  customerRef: string,
  confirmation: Api.CheckoutConfirmation,
  signal?: AbortSignal,
) {
  const response = await portalApi.acceptOrder(
    { org_uuid: orgUuid, customer_ref: customerRef },
    { ...RequestBodyWithAuthHeader('POST', confirmation, null, token), cache: 'no-store', signal },
    '', secureFetch,
  )
  return read<Api.CheckoutReceipt>(response, 'The order confirmation is unavailable.')
}
