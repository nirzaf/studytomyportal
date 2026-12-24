import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import { RequestBodyWithAuthHeader } from '@services/utils/ts/requests'
import { getAIImageMediaDirectory } from '@services/media/media'

// ---------------------------------------------------------------------------
// AI generation clients (image / quiz / assignment) + durable history.
// Non-streaming, structured endpoints: the backend guarantees schema-valid
// output so the UI can preview/insert directly. See src/routers/ai/{images,
// quiz,assignment_gen}.py.
// ---------------------------------------------------------------------------

async function postJSON(send: typeof portalApi.apiGenerateImage, data: unknown, access_token: string) {
  const res = await send(
    {},
    RequestBodyWithAuthHeader('POST', data, null, access_token)
  )
  const json = await res.json().catch(() => ({}))
  return { success: res.status === 200, status: res.status, data: json }
}

async function getJSON(send: typeof portalApi.apiListImageHistory, suffix: string, access_token: string) {
  const res = await send({}, {
    method: 'GET',
    headers: { Authorization: `Bearer ${access_token}` },
    cache: 'no-store',
  }, suffix)
  const json = await res.json().catch(() => ([]))
  return { success: res.status === 200, status: res.status, data: json }
}

async function del(send: typeof portalApi.apiDeleteImageHistory, uuid: string, access_token: string) {
  const res = await send({ ai_generation_uuid: uuid }, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${access_token}` },
    cache: 'no-store',
  })
  return { success: res.status === 200, status: res.status }
}

// --- Types ---

export type AIImageResult = Api.GenerateImageResponse

export type AIImageHistoryItem = Api.AiImageHistoryItem

// --- Image generation ---

export async function generateAIImage(
  params: {
    org_id: number
    prompt: string
    session_uuid?: string
    // Preferred way to refine: the file_id of a prior AI image in this org.
    source_file_id?: string
    source_image_base64?: string
    course_id?: number
    activity_id?: number
  },
  access_token: string
) {
  return postJSON(portalApi.apiGenerateImage, params, access_token)
}

export async function fetchAIImageHistory(
  org_id: number,
  access_token: string,
  limit = 30
) {
  return getJSON(portalApi.apiListImageHistory, `?org_id=${org_id}&limit=${limit}`, access_token)
}

export async function deleteAIImageHistory(uuid: string, access_token: string) {
  return del(portalApi.apiDeleteImageHistory, uuid, access_token)
}

/** Build the absolute URL for a generated image from its file_id (for <img> display). */
export function aiImageUrl(orgUUID: string, fileId: string) {
  return getAIImageMediaDirectory(orgUUID, fileId)
}

/**
 * Fetch a generated AI image's bytes SAME-ORIGIN (via the API, not the public
 * media URL) and return a ready-to-upload File. Upload surfaces use this instead
 * of cross-origin fetching getAIImageMediaDirectory(...), which is CORS-gated and
 * fails on custom domains, leaving the surface stuck "processing".
 */
export async function fetchAIImageFile(
  orgId: number,
  fileId: string,
  access_token: string
): Promise<File> {
  const res = await portalApi.apiGetImageBytes(
    { org_id: orgId, file_id: fileId },
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${access_token}` },
      cache: 'no-store',
    },
  )
  if (!res.ok) throw new Error(`Failed to load AI image (${res.status})`)
  const blob = await res.blob()
  return new File([blob], `ai_generated_${Date.now()}.png`, { type: blob.type || 'image/png' })
}

// --- Quiz generation ---

export async function generateAIQuiz(
  params: {
    org_id: number
    prompt: string
    activity_uuid?: string
    session_uuid?: string
    num_questions?: number
    difficulty?: 'easy' | 'medium' | 'hard'
  },
  access_token: string
) {
  return postJSON(portalApi.apiGenerateQuiz, params, access_token)
}

export async function fetchAIQuizHistory(org_id: number, access_token: string, limit = 30) {
  return getJSON(portalApi.apiListQuizHistory, `?org_id=${org_id}&limit=${limit}`, access_token)
}

export async function deleteAIQuizHistory(uuid: string, access_token: string) {
  return del(portalApi.apiDeleteQuizHistory, uuid, access_token)
}

// --- Scenario generation (editor scenarios block) ---

export async function generateAIScenario(
  params: {
    org_id: number
    prompt: string
    activity_uuid?: string
    session_uuid?: string
    num_scenarios?: number
  },
  access_token: string
) {
  return postJSON(portalApi.apiGenerateScenario, params, access_token)
}

export async function fetchAIScenarioHistory(org_id: number, access_token: string, limit = 30) {
  return getJSON(portalApi.apiListScenarioHistory, `?org_id=${org_id}&limit=${limit}`, access_token)
}

export async function deleteAIScenarioHistory(uuid: string, access_token: string) {
  return del(portalApi.apiDeleteScenarioHistory, uuid, access_token)
}

// --- Assignment generation ---

export async function generateAIAssignment(
  params: {
    org_id: number
    course_uuid: string
    prompt: string
    session_uuid?: string
    num_tasks?: number
    allowed_task_types?: string[]
  },
  access_token: string
) {
  return postJSON(portalApi.apiGenerateAssignment, params, access_token)
}

export async function fetchAIAssignmentHistory(
  orgId: number,
  accessToken: string,
  limit = 30,
  courseUuid?: string
) {
  const params = new URLSearchParams({ org_id: String(orgId), limit: String(limit) })
  if (courseUuid) params.set('course_uuid', courseUuid)
  return getJSON(portalApi.apiListAssignmentHistory, `?${params}`, accessToken)
}

export async function deleteAIAssignmentHistory(uuid: string, access_token: string) {
  return del(portalApi.apiDeleteAssignmentHistory, uuid, access_token)
}
