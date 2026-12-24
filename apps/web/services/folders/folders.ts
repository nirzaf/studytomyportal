import * as portalApi from '@services/api-sdk/operations.gen'
import { getAPIUrl } from '../config/config'
import {
  RequestBodyWithAuthHeader,
  RequestBodyFormWithAuthHeader,
  errorHandling,
} from '@services/utils/ts/requests'

/*
 This file includes only POST, PUT, DELETE requests
 GET requests are called from the frontend using SWR (https://swr.vercel.app/)
 (GET helpers are also exported here for server-side fetching)
*/

/**
 * Strip the `folder_` prefix from a folder uuid.
 * e.g. removeFolderPrefix('folder_abc') => 'abc'
 */
export function removeFolderPrefix(folder_uuid: string) {
  return folder_uuid.replace('folder_', '')
}

export async function getOrgFolders(
  org_id: any,
  access_token?: string,
  next?: any,
  parentFolderUuid?: string
) {
  const query = parentFolderUuid
    ? `?parent_folder_uuid=${parentFolderUuid}`
    : ''
  const result: any = await portalApi.apiGetFoldersBy(
    { org_id, page: `1`, limit: `100` },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
    query,
  )
  const res = await errorHandling(result)
  return res
}

export async function searchLibrary(
  org_id: any,
  q: string,
  access_token?: string,
  next?: any
) {
  const result: any = await portalApi.apiSearchLibrary(
    { org_id },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
    `?q=${encodeURIComponent(q)}`,
  )
  const res = await errorHandling(result)
  return res
}

export async function getFolderById(
  folder_uuid: string,
  access_token?: string,
  next?: any
) {
  const result: any = await portalApi.apiGetFolder(
    { folder_uuid },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function createFolder(folder: any, access_token: any) {
  const result: any = await portalApi.apiCreateFolder(
    {},
    RequestBodyWithAuthHeader('POST', folder, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function updateFolder(
  folder_uuid: string,
  body: any,
  access_token: any
) {
  const result: any = await portalApi.apiUpdateFolder(
    { folder_uuid },
    RequestBodyWithAuthHeader('PUT', body, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function updateFolderThumbnail(
  folder_uuid: string,
  file: File,
  access_token: any
) {
  const formData = new FormData()
  formData.append('thumbnail', file)
  const result: any = await portalApi.apiUploadFolderThumbnail(
    { folder_uuid },
    RequestBodyFormWithAuthHeader('PUT', formData, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function deleteFolder(folder_uuid: string, access_token: any) {
  const result: any = await portalApi.apiDeleteFolder(
    { folder_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function addFolderContent(
  folder_uuid: string,
  resource_uuid: string,
  access_token: any,
  position: number = 0
) {
  const result: any = await portalApi.apiAddFolderContent(
    { folder_uuid },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
    `?resource_uuid=${resource_uuid}&position=${position}`,
  )
  const res = await errorHandling(result)
  return res
}

export async function removeFolderContent(
  folder_uuid: string,
  resource_uuid: string,
  access_token: any
) {
  const result: any = await portalApi.apiRemoveFolderContent(
    { folder_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
    `?resource_uuid=${resource_uuid}`,
  )
  const res = await errorHandling(result)
  return res
}

// ── Library root (Drive-like): content placed directly at the org root ──

export async function getOrgRootItems(
  org_id: any,
  access_token?: string,
  next?: any
) {
  const result: any = await portalApi.apiGetOrgRootItems(
    { org_id },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function addOrgRootContent(
  org_id: any,
  resource_uuid: string,
  access_token: any,
  position: number = 0
) {
  const result: any = await portalApi.apiAddOrgRootContent(
    { org_id },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
    `?resource_uuid=${resource_uuid}&position=${position}`,
  )
  const res = await errorHandling(result)
  return res
}

export async function removeOrgRootContent(
  org_id: any,
  resource_uuid: string,
  access_token: any
) {
  const result: any = await portalApi.apiRemoveOrgRootContent(
    { org_id },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
    `?resource_uuid=${resource_uuid}`,
  )
  const res = await errorHandling(result)
  return res
}

/**
 * Persist a manual folder ordering. Mirrors updateCourseOrderStructure in
 * services/courses/chapters.ts: position is derived from the array index,
 * so we only send the ordered folder ids.
 * Optionally scoped to one subfolder via parentFolderUuid so nested folders
 * reorder independently; when omitted it reorders the org's root folders.
 */
export async function reorderFolders(
  org_id: any,
  folderOrderByIds: { folder_id: number }[],
  access_token: any,
  parentFolderUuid?: string
) {
  const query = parentFolderUuid
    ? `?parent_folder_uuid=${parentFolderUuid}`
    : ''
  const result: any = await portalApi.apiReorderFolders(
    { org_id },
    RequestBodyWithAuthHeader(
      'PUT',
      { folder_order_by_ids: folderOrderByIds },
      null,
      access_token
    ),
    query,
  )
  const res = await errorHandling(result)
  return res
}

/**
 * Persist the manual (admin drag) order of a folder's content items
 * (courses/media). `resourceUuidsOrdered` is the full list in the desired order;
 * position = array index. Admin only (API enforces).
 */
export async function reorderFolderContent(
  folder_uuid: string,
  resourceUuidsOrdered: string[],
  access_token: any
) {
  const result: any = await portalApi.apiReorderFolderContent(
    { folder_uuid },
    RequestBodyWithAuthHeader(
      'PUT',
      { resource_uuids: resourceUuidsOrdered },
      null,
      access_token
    ),
  )
  const res = await errorHandling(result)
  return res
}

export async function moveFolderContent(
  folder_uuid: string,
  target_folder_uuid: string,
  resource_uuid: string,
  access_token: any
) {
  const result: any = await portalApi.apiMoveFolderContent(
    { folder_uuid },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
    `?target_folder_uuid=${target_folder_uuid}&resource_uuid=${resource_uuid}`,
  )
  const res = await errorHandling(result)
  return res
}
