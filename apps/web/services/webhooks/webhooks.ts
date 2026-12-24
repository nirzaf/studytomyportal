import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import {
  RequestBodyWithAuthHeader,
  getResponseMetadata,
} from '@services/utils/ts/requests'

export type WebhookEndpoint = Required<Api.WebhookEndpointRead> & { source: 'manual' | 'zapier' }

export type WebhookEndpointCreated = Required<Api.WebhookEndpointCreatedResponse>

export type WebhookCreateRequest = Api.WebhookEndpointCreate

export type WebhookUpdateRequest = Api.WebhookEndpointUpdate

export type WebhookDeliveryLog = Required<Api.WebhookDeliveryLogRead>

export interface WebhookEvent {
  [key: string]: string
}

export async function getWebhookEvents(
  org_id: number,
  access_token: string
) {
  const result = await portalApi.apiListWebhookEvents(
    { org_id },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  return getResponseMetadata(result)
}

export async function getWebhookEndpoints(
  org_id: number,
  access_token: string
) {
  const result = await portalApi.apiListWebhookEndpoints(
    { org_id },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  return getResponseMetadata(result)
}

export async function createWebhookEndpoint(
  org_id: number,
  data: WebhookCreateRequest,
  access_token: string
) {
  const result = await portalApi.apiCreateWebhookEndpoint(
    { org_id },
    RequestBodyWithAuthHeader('POST', data, null, access_token),
  )
  return getResponseMetadata(result)
}

export async function updateWebhookEndpoint(
  org_id: number,
  webhook_uuid: string,
  data: WebhookUpdateRequest,
  access_token: string
) {
  const result = await portalApi.apiUpdateWebhookEndpoint(
    { org_id, webhook_uuid },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
  )
  return getResponseMetadata(result)
}

export async function deleteWebhookEndpoint(
  org_id: number,
  webhook_uuid: string,
  access_token: string
) {
  const result = await portalApi.apiDeleteWebhookEndpoint(
    { org_id, webhook_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  return getResponseMetadata(result)
}

export async function regenerateWebhookSecret(
  org_id: number,
  webhook_uuid: string,
  access_token: string
) {
  const result = await portalApi.apiRegenerateWebhookSecret(
    { org_id, webhook_uuid },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
  )
  return getResponseMetadata(result)
}

export async function sendTestEvent(
  org_id: number,
  webhook_uuid: string,
  access_token: string
) {
  const result = await portalApi.apiSendTestEvent(
    { org_id, webhook_uuid },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
  )
  return getResponseMetadata(result)
}

export async function getWebhookDeliveryLogs(
  org_id: number,
  webhook_uuid: string,
  access_token: string,
  limit: number = 50
) {
  const result = await portalApi.apiGetWebhookDeliveries(
    { org_id, webhook_uuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
    `?limit=${limit}`,
  )
  return getResponseMetadata(result)
}
