import * as portalApi from '@services/api-sdk/operations.gen'
import {
  RequestBodyWithAuthHeader,
  errorHandling,
} from '@services/utils/ts/requests'

export async function createBoard(
  orgId: number,
  data: { name: string; description?: string; thumbnail_image?: string },
  access_token: string
) {
  const result = await portalApi.apiCreateBoard(
    {},
    RequestBodyWithAuthHeader('POST', data, null, access_token),
    `?org_id=${orgId}`,
  )
  return errorHandling(result)
}

export async function getBoards(orgId: number, access_token: string) {
  const result = await portalApi.apiGetBoardsByOrg(
    { org_id: orgId },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  return errorHandling(result)
}

export async function getBoard(boardUuid: string, access_token: string) {
  const result = await portalApi.apiGetBoard(
    { board_uuid: boardUuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  return errorHandling(result)
}

export async function updateBoard(
  boardUuid: string,
  data: { name?: string; description?: string; thumbnail_image?: string; public?: boolean },
  access_token: string
) {
  const result = await portalApi.apiUpdateBoard(
    { board_uuid: boardUuid },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
  )
  return errorHandling(result)
}

export async function duplicateBoard(boardUuid: string, access_token: string) {
  const result = await portalApi.apiDuplicateBoard(
    { board_uuid: boardUuid },
    RequestBodyWithAuthHeader('POST', null, null, access_token),
  )
  return errorHandling(result)
}

export async function deleteBoard(boardUuid: string, access_token: string) {
  const result = await portalApi.apiDeleteBoard(
    { board_uuid: boardUuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  return errorHandling(result)
}

export async function addBoardMember(
  boardUuid: string,
  data: { user_id: number; role?: string },
  access_token: string
) {
  const result = await portalApi.apiAddBoardMember(
    { board_uuid: boardUuid },
    RequestBodyWithAuthHeader('POST', data, null, access_token),
  )
  return errorHandling(result)
}

export async function addBoardMembersBatch(
  boardUuid: string,
  members: { user_id: number; role: string }[],
  access_token: string
) {
  const result = await portalApi.apiAddBoardMembersBatch(
    { board_uuid: boardUuid },
    RequestBodyWithAuthHeader('POST', { members }, null, access_token),
  )
  return errorHandling(result)
}

export async function removeBoardMember(
  boardUuid: string,
  userId: number,
  access_token: string
) {
  const result = await portalApi.apiRemoveBoardMember(
    { board_uuid: boardUuid, user_id: userId },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  return errorHandling(result)
}

export async function getBoardMembers(
  boardUuid: string,
  access_token: string
) {
  const result = await portalApi.apiGetBoardMembers(
    { board_uuid: boardUuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  return errorHandling(result)
}

export async function updateBoardThumbnail(
  boardUuid: string,
  file: File,
  access_token: string
) {
  const formData = new FormData()
  formData.append('thumbnail', file)
  const result = await portalApi.apiUpdateBoardThumbnail(
    { board_uuid: boardUuid },
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
      body: formData,
    },
  )
  return errorHandling(result)
}
