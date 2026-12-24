import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import {
  RequestBodyWithAuthHeader,
  getResponseMetadata,
} from '@services/utils/ts/requests'

export type PreviewPersona = Api.PreviewPersona & Required<Pick<Api.PreviewPersona,
  'signed_in' | 'usergroup_uuids' | 'locale' | 'enrolled' | 'progress_percent' | 'completed_activity_uuids'
>> & { role: 'admin' | 'maintainer' | 'member' | 'anonymous' }

export type DynamicPreviewResult = Api.DynamicPreviewResponse

// Render a document as `persona` would receive it. Editors only.
export async function getDynamicPreview(
  activity_uuid: string,
  content: any,
  persona: PreviewPersona,
  access_token: string
) {
  const result = await portalApi.apiGetDynamicPreview(
    { activity_uuid },
    RequestBodyWithAuthHeader('POST', { content, persona }, null, access_token),
  )
  return getResponseMetadata(result)
}

export type EditorTemplateKind = Api.EditorTemplateKind

export type EditorTemplate = Required<Api.EditorTemplateRead>

export async function getEditorTemplates(org_id: number, access_token: string) {
  const result = await portalApi.apiListEditorTemplates(
    {},
    RequestBodyWithAuthHeader('GET', null, null, access_token),
    `?org_id=${org_id}`,
  )
  return getResponseMetadata(result)
}

export async function createEditorTemplate(
  body: { org_id: number; name: string; description: string; kind: EditorTemplateKind; content: any },
  access_token: string
) {
  const result = await portalApi.apiCreateEditorTemplate(
    {},
    RequestBodyWithAuthHeader('POST', body, null, access_token),
  )
  return getResponseMetadata(result)
}

export async function deleteEditorTemplate(template_uuid: string, access_token: string) {
  const result = await portalApi.apiDeleteEditorTemplate(
    { template_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  return getResponseMetadata(result)
}

export type DynamicReach = Required<Api.DynamicReachResponse>

// How many enrolled learners see each conditional block, in document order.
export async function getDynamicReach(activity_uuid: string, content: any, access_token: string) {
  const result = await portalApi.apiGetDynamicReach(
    { activity_uuid },
    RequestBodyWithAuthHeader('POST', { content }, null, access_token),
  )
  return getResponseMetadata(result)
}

export type DynamicLearner = Api.DynamicLearner

export async function searchDynamicLearners(activity_uuid: string, query: string, access_token: string) {
  const result = await portalApi.apiListDynamicLearners(
    { activity_uuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
    `?q=${encodeURIComponent(query)}`,
  )
  return getResponseMetadata(result)
}

// The editor permits incomplete rules while drafting. The wire schema only
// describes the serialized rules as an object.
export type EditorVariableVariant = Pick<Api.EditorVariableVariant, 'value'> & {
  rules: import('@components/Objects/Editor/Extensions/Dynamic/dynamicRules').RuleGroup | null
}

export type EditorVariable = Required<Pick<Api.EditorVariableRead,
  'variable_uuid' | 'org_id' | 'key' | 'label' | 'description' | 'default_value'
>> & { variants: EditorVariableVariant[] }

export type EditorVariableInput = Pick<EditorVariable, 'label' | 'description' | 'default_value' | 'variants'>

// Custom variables: org-defined values used as {{ custom.key }}.
export async function getEditorVariables(org_id: number, access_token: string) {
  const result = await portalApi.apiListEditorVariables(
    {},
    RequestBodyWithAuthHeader('GET', null, null, access_token),
    `?org_id=${org_id}`,
  )
  return getResponseMetadata(result)
}

export async function createEditorVariable(
  body: EditorVariableInput & { org_id: number; key: string },
  access_token: string
) {
  const result = await portalApi.apiCreateEditorVariable(
    {},
    RequestBodyWithAuthHeader('POST', body, null, access_token),
  )
  return getResponseMetadata(result)
}

export async function updateEditorVariable(variable_uuid: string, body: EditorVariableInput, access_token: string) {
  const result = await portalApi.apiUpdateEditorVariable(
    { variable_uuid },
    RequestBodyWithAuthHeader('PUT', body, null, access_token),
  )
  return getResponseMetadata(result)
}

export async function deleteEditorVariable(variable_uuid: string, access_token: string) {
  const result = await portalApi.apiDeleteEditorVariable(
    { variable_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  return getResponseMetadata(result)
}

export type DynamicOptions = Api.DynamicOptions

// The course's assignments, for rules about submissions.
export async function getDynamicOptions(activity_uuid: string, access_token: string) {
  const result = await portalApi.apiGetDynamicOptions(
    { activity_uuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  return getResponseMetadata(result)
}
