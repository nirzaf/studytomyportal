import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import { getAPIUrl } from '@services/config/config'
import i18n from '@/lib/i18n'
import {
  RequestBodyFormWithAuthHeader,
  RequestBodyWithAuthHeader,
  getResponseMetadata,
} from '@services/utils/ts/requests'

export async function createActivity(
  data: any,
  chapter_id: any,
  org_id: any,
  access_token: string
) {
  data.content = data.content || {}
  // remove chapter_id from data
  delete data.chapterId

  const result = await portalApi.apiCreateActivity(
    {},
    RequestBodyWithAuthHeader('POST', data, null, access_token),
    `?coursechapter_id=${chapter_id}&org_id=${org_id}`,
  )
  const res = await result.json()
  return res
}

/**
 * Upload a hosted-video activity with real upload progress (XHR, since fetch can't
 * report upload progress). Resolves with the created activity JSON. Used by the
 * background-upload flow so the modal can close immediately.
 */
export function createVideoActivityWithProgress(
  file: File,
  data: any,
  chapter_id: any,
  access_token: string,
  onProgress: (_percent: number) => void
): Promise<any> {
  const formData = new FormData()
  formData.append('chapter_id', chapter_id)
  formData.append('name', data.name)
  formData.append('video_file', file)
  if (data.details) {
    formData.append(
      'details',
      JSON.stringify({
        startTime: data.details.startTime || 0,
        endTime: data.details.endTime || null,
        autoplay: data.details.autoplay || false,
        muted: data.details.muted || false,
      })
    )
  }
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${getAPIUrl()}activities/video`)
    xhr.withCredentials = true
    xhr.setRequestHeader('Authorization', `Bearer ${access_token}`)
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress((e.loaded / e.total) * 100)
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText))
        } catch {
          resolve({})
        }
      } else if (xhr.status === 413) {
        reject(new Error('The file is too large to upload.'))
      } else {
        let detail: string | undefined
        try {
          detail = JSON.parse(xhr.responseText)?.detail
        } catch {
          /* non-JSON error body */
        }
        reject(new Error(detail || `Upload failed (HTTP ${xhr.status})`))
      }
    }
    xhr.onerror = () => reject(new Error('Network error during upload'))
    xhr.onabort = () => reject(new Error('Upload cancelled'))
    xhr.send(formData)
  })
}

export async function createFileActivity(
  file: File,
  type: string,
  data: any,
  chapter_id: any,
  access_token: string
) {
  // Send file thumbnail as form data
  const formData = new FormData()
  formData.append('chapter_id', chapter_id)

  let endpoint = ''

  if (type === 'video') {
    formData.append('name', data.name)
    formData.append('video_file', file)
    // Add video details
    if (data.details) {
      formData.append('details', JSON.stringify({
        startTime: data.details.startTime || 0,
        endTime: data.details.endTime || null,
        autoplay: data.details.autoplay || false,
        muted: data.details.muted || false
      }))
    }
    endpoint = `${getAPIUrl()}activities/video`
  } else if (type === 'documentpdf') {
    formData.append('pdf_file', file)
    formData.append('name', data.name)
    endpoint = `${getAPIUrl()}activities/documentpdf`
  } else {
    // Handle other file types here
  }

  const result: any = await fetch(
    endpoint,
    RequestBodyFormWithAuthHeader('POST', formData, null, access_token)
  )
  if (!result.ok) {
    // A too-large body is rejected by the reverse proxy (nginx) with a 413
    // and an HTML error page (not JSON), so surface a clear error instead of
    // letting `result.json()` blow up with "Unexpected token '<'".
    if (result.status === 413) {
      throw new Error(i18n.t('dashboard.courses.structure.activity.toasts.file_too_large'))
    }
    const detail = await result.json().catch(() => null)
    throw new Error(detail?.detail || i18n.t('dashboard.courses.structure.activity.toasts.upload_failed_http', { status: result.status }))
  }
  const res = await result.json()
  return res
}

export async function createExternalVideoActivity(
  data: any,
  activity: any,
  chapter_id: any,
  access_token: string
) {
  // add coursechapter_id to data
  data.chapter_id = String(chapter_id)
  data.activity_id = activity.id

  // Add video details with null checking
  const defaultDetails = {
    startTime: 0,
    endTime: null,
    autoplay: false,
    muted: false
  }

  const videoDetails = data.details ? {
    startTime: data.details.startTime ?? defaultDetails.startTime,
    endTime: data.details.endTime ?? defaultDetails.endTime,
    autoplay: data.details.autoplay ?? defaultDetails.autoplay,
    muted: data.details.muted ?? defaultDetails.muted
  } : defaultDetails

  data.details = JSON.stringify(videoDetails)

  const result = await portalApi.apiCreateExternalVideoActivity(
    {},
    RequestBodyWithAuthHeader('POST', data, null, access_token),
  )
  const res = await result.json()
  return res
}

export async function getActivity(
  activity_uuid: any,
  next: any,
  access_token: string
) {
  const result = await portalApi.apiGetActivity(
    { activity_uuid },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
  )
  const res = await result.json()
  return res
}

export async function getActivityByID(
  activity_id: any,
  next: any,
  access_token: string
) {
  const result = await portalApi.apiGetActivitybyId(
    { activity_id },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
  )
  const res = await result.json()
  return res
}

export async function deleteActivity(activity_uuid: any, access_token: string) {
  const result = await portalApi.apiDeleteActivity(
    { activity_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await result.json()
  return res
}

export async function getActivityWithAuthHeader(
  activity_uuid: any,
  next: any,
  access_token: string | null | undefined
) {
  const result = await portalApi.apiGetActivity(
    { activity_uuid: `activity_${activity_uuid}` },
    RequestBodyWithAuthHeader('GET', null, next, access_token || undefined),
  )
  if (!result.ok) {
    throw Object.assign(new Error(`Activity request failed with status ${result.status}`), {
      status: result.status,
    })
  }
  const res = await result.json()
  return res
}

export async function updateActivity(
  data: any,
  activity_uuid: string,
  access_token: string
) {
  const result = await portalApi.apiUpdateActivity(
    { activity_uuid },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function getActivityUserGroups(
  activity_uuid: string,
  access_token: string
) {
  const result = await portalApi.apiListActivityUsergroups(
    { activity_uuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  return result.json()
}

export async function addUserGroupToActivity(
  activity_uuid: string,
  usergroup_uuid: string,
  access_token: string
) {
  const result = await portalApi.apiAddActivityUsergroup(
    { activity_uuid, usergroup_uuid },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
  )
  return result.json()
}

export async function removeUserGroupFromActivity(
  activity_uuid: string,
  usergroup_uuid: string,
  access_token: string
) {
  const result = await portalApi.apiRemoveActivityUsergroup(
    { activity_uuid, usergroup_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  return result.json()
}

export async function updateHostedVideoActivity(
  activityUuid: string,
  videoDetails: { startTime: number; endTime: number | null; autoplay: boolean; muted: boolean },
  access_token: string,
  name?: string,
  videoFile?: File | null,
) {
  const formData = new FormData()
  if (name) formData.append('name', name)
  formData.append('start_time', String(videoDetails.startTime))
  if (videoDetails.endTime !== null) formData.append('end_time', String(videoDetails.endTime))
  formData.append('autoplay', String(videoDetails.autoplay))
  formData.append('muted', String(videoDetails.muted))
  if (videoFile) formData.append('video_file', videoFile)
  const result = await portalApi.apiUpdateVideoActivity(
    { activity_uuid: activityUuid },
    RequestBodyFormWithAuthHeader('PUT', formData, null, access_token),
  )
  return getResponseMetadata(result)
}

export type CaptionsConfigPayload = Required<Api.CaptionsConfigIn>

/** Enable/disable AI captions + choose target languages (queues generation). */
export async function updateVideoCaptions(
  activityUuid: string,
  config: CaptionsConfigPayload,
  access_token: string,
) {
  const result = await portalApi.apiConfigureVideoCaptions(
    { activity_uuid: activityUuid },
    RequestBodyWithAuthHeader('POST', config, null, access_token),
  )
  return getResponseMetadata(result)
}

export async function uploadVideoCaptionTrack(
  activityUuid: string,
  track: { file: File; language: string; label: string },
  accessToken: string,
) {
  const formData = new FormData()
  formData.append('caption_file', track.file)
  formData.append('language', track.language)
  formData.append('label', track.label)
  const result = await portalApi.apiUploadVideoCaptions(
    { activity_uuid: activityUuid },
    RequestBodyFormWithAuthHeader('POST', formData, null, accessToken),
  )
  return getResponseMetadata(result)
}

/** Upload a validated, private poster for a hosted video activity. */
export async function uploadVideoThumbnail(
  activityUuid: string,
  file: File,
  accessToken: string,
) {
  const formData = new FormData()
  formData.append('thumbnail_file', file)
  const result = await portalApi.apiUploadVideoThumbnail(
    { activity_uuid: activityUuid },
    RequestBodyFormWithAuthHeader('POST', formData, null, accessToken),
  )
  return getResponseMetadata(result)
}

/** Remove the private poster associated with a hosted video activity. */
export async function removeVideoThumbnail(activityUuid: string, accessToken: string) {
  const result = await portalApi.apiRemoveVideoThumbnail(
    { activity_uuid: activityUuid },
    RequestBodyWithAuthHeader('DELETE', {}, null, accessToken),
  )
  return getResponseMetadata(result)
}

export type VideoChapterPayload = Api.ChapterIn

/** Generate chapters from the video's ready captions (runs in the background). */
export async function generateVideoChapters(activityUuid: string, access_token: string) {
  const result = await portalApi.apiGenerateVideoChapters(
    { activity_uuid: activityUuid },
    RequestBodyWithAuthHeader('POST', {}, null, access_token),
  )
  return getResponseMetadata(result)
}

/** Replace the video's chapters with an edited list (empty clears them). */
export async function saveVideoChapters(
  activityUuid: string,
  items: VideoChapterPayload[],
  access_token: string,
) {
  const result = await portalApi.apiSaveVideoChapters(
    { activity_uuid: activityUuid },
    RequestBodyWithAuthHeader('PUT', { items }, null, access_token),
  )
  return getResponseMetadata(result)
}

export async function updateExternalVideoActivity(
  activityUuid: string,
  youtubeUrl: string,
  videoDetails: { startTime: number; endTime: number | null; autoplay: boolean; muted: boolean },
  access_token: string,
  name?: string,
) {
  const result = await portalApi.apiUpdateExternalVideoActivity(
    { activity_uuid: activityUuid },
    RequestBodyWithAuthHeader(
      'PUT',
      {
        name,
        uri: youtubeUrl,
        startTime: videoDetails.startTime,
        endTime: videoDetails.endTime,
        autoplay: videoDetails.autoplay,
        muted: videoDetails.muted,
      },
      null,
      access_token
    ),
  )
  return getResponseMetadata(result)
}

export async function getUrlPreview(url: string) {
  const result = await portalApi.linkPreview(
    {},
    RequestBodyWithAuthHeader('GET', null, null, undefined),
    `?url=${encodeURIComponent(url)}`,
  )
  const res = await result.json()
  return res
}

// Versioning API functions

export async function getActivityVersions(
  activity_uuid: string,
  access_token: string,
  limit: number = 20,
  offset: number = 0
) {
  const result = await portalApi.apiGetActivityVersions(
    { activity_uuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
    `?limit=${limit}&offset=${offset}`,
  )
  const res = await result.json()
  return res
}

export async function getActivityVersion(
  activity_uuid: string,
  version_number: number,
  access_token: string
) {
  const result = await portalApi.apiGetActivityVersion(
    { activity_uuid, version_number },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  const res = await result.json()
  return res
}

export async function getActivityState(
  activity_uuid: string,
  access_token: string
) {
  const result = await portalApi.apiGetActivityState(
    { activity_uuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  const res = await result.json()
  return res
}

export async function restoreActivityVersion(
  activity_uuid: string,
  version_number: number,
  access_token: string,
  expectedCurrentVersion?: number
) {
  const result = await portalApi.apiRestoreActivityVersion(
    { activity_uuid, version_number },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
    expectedCurrentVersion === undefined
        ? ''
        : `?expected_current_version=${encodeURIComponent(expectedCurrentVersion)}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function updateDocumentActivity(
  activityUuid: string,
  access_token: string,
  name?: string,
  pdfFile?: File | null,
) {
  const formData = new FormData()
  if (name) formData.append('name', name)
  if (pdfFile) formData.append('pdf_file', pdfFile)
  const result = await portalApi.apiUpdateDocumentpdfActivity(
    { activity_uuid: activityUuid },
    RequestBodyFormWithAuthHeader('PUT', formData, null, access_token),
  )
  return getResponseMetadata(result)
}
