import type * as Api from '@services/api-sdk/types.gen'
export type MagicBlockContext = Api.MagicBlockContext

export interface MagicBlockMessage {
  role: 'user' | 'model'
  content: string
}

export type MagicBlockRevision = Api.MagicBlockRevision

export type MagicBlockSession = Omit<Required<Api.MagicBlockSessionResponse>, 'message_history'> & { message_history: MagicBlockMessage[] }

export interface MagicBlockAttrs {
  blockUuid: string
  sessionUuid: string | null
  htmlContent: string | null
  title: string
}

export interface StreamChunk {
  type: 'chunk' | 'done' | 'error'
  content?: string
  session_uuid?: string
  message?: string
}

// Generations allowed per Magic Block session; mirrors MAX_ITERATIONS in the API.
export const MAGIC_BLOCK_MAX_ITERATIONS = 6
