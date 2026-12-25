'use client'
import type { AIMessage } from '@components/Objects/Activities/AI/AIActivityAsk'
import React, { createContext, useContext, useEffect, useReducer, useRef } from 'react'
import {
  sendActivityAIChatMessageStream,
  startActivityAIChatSessionStream,
  type StreamCallbacks,
} from '@services/ai/ai'
import { isAnswerSourceList, type AnswerSource } from '@components/Objects/Activities/AI/answerSources'

type ActivityRequest = {
  controller: AbortController
  question: string
  answer: string
  sessionId?: string
  sources?: AnswerSource[]
  complete: boolean
}
const ActivityRequestContext = createContext<React.RefObject<ActivityRequest | null> | null>(null)

export const AIChatBotContext = createContext(null) as any
type ChatAction = { type: string; payload?: unknown }
export const AIChatBotDispatchContext = createContext<React.Dispatch<ChatAction> | null>(null)

export type AIChatBotStateTypes = {
  messages: AIMessage[]
  isModalOpen: boolean
  aichat_uuid: string | null
  isWaitingForResponse: boolean
  chatInputValue: string
  error: AIError
  // Streaming state
  isStreaming: boolean
  streamingContent: string
  /** What the answer being streamed was given to read. */
  streamingSources: AnswerSource[]
  followUpSuggestions: string[]
  isLoadingFollowUps: boolean
  isFullscreen: boolean
  isSidePanelOpen: boolean
}

type AIError = {
  isError: boolean
  status: number
  error_message: string
}

function AIChatBotProvider({ children }: { children: React.ReactNode }) {
  const [aiChatBotState, dispatchAIChatBot] = useReducer(aiChatBotReducer, {
    messages: [] as AIMessage[],
    isModalOpen: false,
    aichat_uuid: null,
    isWaitingForResponse: false,
    chatInputValue: '',
    error: { isError: false, status: 0, error_message: ' ' } as AIError,
    // Streaming state
    isStreaming: false,
    streamingContent: '',
    streamingSources: [] as AnswerSource[],
    followUpSuggestions: [] as string[],
    isLoadingFollowUps: false,
    isFullscreen: false,
    isSidePanelOpen: false,
  })
  const requestRef = useRef<ActivityRequest | null>(null)
  useEffect(() => () => {
    const request = requestRef.current
    requestRef.current = null
    request?.controller.abort()
  }, [])

  return (
    <AIChatBotContext.Provider value={aiChatBotState}>
      <AIChatBotDispatchContext.Provider value={dispatchAIChatBot}>
        <ActivityRequestContext.Provider value={requestRef}>
          {children}
        </ActivityRequestContext.Provider>
      </AIChatBotDispatchContext.Provider>
    </AIChatBotContext.Provider>
  )
}

export default AIChatBotProvider

export function useAIChatBot() {
  return useContext(AIChatBotContext)
}

export function useAIChatBotDispatch() {
  return useContext(AIChatBotDispatchContext)
}

export function useActivityChat(activityUuid: string, accessToken?: string) {
  const state = useAIChatBot() as AIChatBotStateTypes
  const dispatch = useAIChatBotDispatch()
  const requestRef = useContext(ActivityRequestContext)

  function stopMessage() {
    const request = requestRef?.current
    if (!request || !dispatch) return
    requestRef.current = null
    request.controller.abort()
    if (!request.complete) {
      dispatch({ type: 'finishActivityTurn', payload: request })
    }
    dispatch({ type: 'setIsNotLoadingFollowUps' })
  }

  async function sendMessage(message: string) {
    const question = message.trim()
    if (!question || !accessToken || !dispatch || !requestRef || (requestRef.current && !requestRef.current.complete)) return
    requestRef.current?.controller.abort()

    const request: ActivityRequest = {
      controller: new AbortController(), question, answer: '', complete: false,
    }
    requestRef.current = request
    const isCurrent = () => requestRef.current === request
    dispatch({ type: 'beginActivityTurn', payload: question })

    const callbacks: StreamCallbacks = {
      onStart: ({ aichat_uuid }) => {
        if (isCurrent()) request.sessionId = aichat_uuid
      },
      onSources: ({ sources }) => {
        if (!isCurrent() || request.complete || !isAnswerSourceList(sources)) return
        request.sources = sources
        dispatch({ type: 'setStreamingSources', payload: sources })
      },
      onChunk: (chunk) => {
        if (!isCurrent() || request.complete) return
        request.answer += chunk
        dispatch({ type: 'appendStreamingContent', payload: chunk })
      },
      onComplete: ({ aichat_uuid }) => {
        if (!isCurrent() || request.complete) return
        request.complete = true
        request.sessionId = aichat_uuid
        dispatch({ type: 'finishActivityTurn', payload: request })
        if (request.answer) dispatch({ type: 'setIsLoadingFollowUps' })
      },
      onFollowUps: ({ follow_up_suggestions }) => {
        if (isCurrent() && request.complete) {
          dispatch({ type: 'setFollowUpSuggestions', payload: follow_up_suggestions || [] })
        }
      },
      onError: (error_message) => {
        if (!isCurrent() || request.complete) return
        request.complete = true
        dispatch({ type: 'finishActivityTurn', payload: { question, answer: '' } })
        dispatch({ type: 'setError', payload: { isError: true, status: 500, error_message } })
      },
    }

    try {
      const { signal } = request.controller
      if (state.aichat_uuid) {
        await sendActivityAIChatMessageStream(question, state.aichat_uuid, activityUuid, accessToken, callbacks, signal)
      } else {
        await startActivityAIChatSessionStream(question, activityUuid, accessToken, callbacks, signal)
      }
    } finally {
      if (isCurrent()) {
        requestRef.current = null
        dispatch({ type: 'setIsNotLoadingFollowUps' })
      }
    }
  }

  return { sendMessage, stopMessage }
}

function aiChatBotReducer(state: any, action: any) {
  switch (action.type) {
    case 'beginActivityTurn':
      return {
        ...state,
        messages: [...state.messages, { sender: 'user', message: action.payload, type: 'user' }],
        error: { isError: false, status: 0, error_message: '' },
        isWaitingForResponse: true,
        isStreaming: true,
        streamingContent: '',
        streamingSources: [],
        chatInputValue: '',
        followUpSuggestions: [],
        isLoadingFollowUps: false,
      }
    case 'finishActivityTurn': {
      const { question, answer, sessionId, sources } = action.payload
      return {
        ...state,
        messages: answer
          ? [...state.messages, { sender: 'ai', message: answer, type: 'ai', ...(sources?.length && { sources }) }]
          : state.messages.slice(0, -1),
        aichat_uuid: answer && sessionId ? sessionId : state.aichat_uuid,
        chatInputValue: answer ? state.chatInputValue : question,
        isWaitingForResponse: false,
        isStreaming: false,
        streamingContent: '',
        streamingSources: [],
      }
    }
    case 'setMessages':
      return { ...state, messages: action.payload }
    case 'addMessage':
      return { ...state, messages: [...state.messages, action.payload] }
    case 'setIsModalOpen':
      return { ...state, isModalOpen: action.payload ?? true }
    case 'setIsModalClose':
      return { ...state, isModalOpen: false }
    case 'setAichat_uuid':
      return { ...state, aichat_uuid: action.payload }
    case 'setIsWaitingForResponse':
      return { ...state, isWaitingForResponse: action.payload ?? true }
    case 'setIsNoLongerWaitingForResponse':
      return { ...state, isWaitingForResponse: false }
    case 'setChatInputValue':
      return { ...state, chatInputValue: action.payload }
    case 'setError':
      return { ...state, error: action.payload }
    // Streaming actions
    case 'setIsStreaming':
      return { ...state, isStreaming: true, streamingContent: '' }
    case 'setStreamingComplete':
      return { ...state, isStreaming: false }
    case 'appendStreamingContent':
      return { ...state, streamingContent: state.streamingContent + action.payload }
    case 'setStreamingSources':
      return { ...state, streamingSources: action.payload }
    case 'clearStreamingContent':
      return { ...state, streamingContent: '' }
    case 'setFollowUpSuggestions':
      return { ...state, followUpSuggestions: action.payload, isLoadingFollowUps: false }
    case 'clearFollowUpSuggestions':
      return { ...state, followUpSuggestions: [] }
    case 'setIsLoadingFollowUps':
      return { ...state, isLoadingFollowUps: true }
    case 'setIsNotLoadingFollowUps':
      return { ...state, isLoadingFollowUps: false }
    // Fullscreen
    case 'toggleFullscreen':
      return { ...state, isFullscreen: !state.isFullscreen }
    case 'setFullscreen':
      return { ...state, isFullscreen: action.payload }
    // Side Panel
    case 'setSidePanelOpen':
      return { ...state, isSidePanelOpen: true, isModalOpen: false, isFullscreen: false }
    case 'setSidePanelClose':
      return { ...state, isSidePanelOpen: false }
    // Mode switching - atomic actions
    case 'switchToHoverMode':
      return { ...state, isSidePanelOpen: false, isModalOpen: true }
    case 'switchToSideMode':
      return { ...state, isSidePanelOpen: true, isModalOpen: false, isFullscreen: false }

    default:
      throw new Error(`Unhandled action type: ${action.type}`)
  }
}
