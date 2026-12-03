import { expect, spyOn, test } from 'bun:test'
import {
  sendActivityAIChatMessageStream,
  startActivityAIChatSessionStream,
} from '../services/ai/ai'

for (const [name, call] of [
  ['start', (callbacks, signal) => startActivityAIChatSessionStream('Why?', 'activity', 'token', callbacks, signal)],
  ['follow-up', (callbacks, signal) => sendActivityAIChatMessageStream('Why?', 'chat', 'activity', 'token', callbacks, signal)],
]) {
  test(`${name} propagates cancellation and retains only the received chunk`, async () => {
    const controller = new AbortController()
    const received = []
    const errors = []
    const encoder = new TextEncoder()
    const fetch = spyOn(globalThis, 'fetch').mockImplementation(async (_url, request) => {
      expect(request.signal).toBe(controller.signal)
      return new Response(new ReadableStream({
        start(stream) {
          request.signal.addEventListener('abort', () => stream.error(request.signal.reason), { once: true })
          stream.enqueue(encoder.encode('data: {"type":"chunk","content":"Partial"}\n\n'))
        },
      }))
    })
    try {
      await call({
        onChunk(chunk) { received.push(chunk); controller.abort() },
        onComplete() { throw new Error('Unexpected completion') },
        onError(error) { errors.push(error) },
      }, controller.signal)
      expect(received).toEqual(['Partial'])
      expect(errors).toEqual([])
    } finally {
      controller.abort()
      fetch.mockRestore()
    }
  })
}

test('normal EOF before done reports an interrupted response', async () => {
  const errors = []
  const fetch = spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response('data: {"type":"chunk","content":"Partial"}\n\n')
  )
  try {
    await startActivityAIChatSessionStream('Why?', 'activity', 'token', {
      onChunk() {},
      onComplete() { throw new Error('Unexpected completion') },
      onError(error) { errors.push(error) },
    })
    expect(errors).toHaveLength(1)
  } finally {
    fetch.mockRestore()
  }
})

test('both chat layouts share one turn and can stop or retry without duplicating it', async () => {
  const { Window } = await import('happy-dom')
  const dom = new Window({ url: 'http://localhost/' })
  Object.assign(globalThis, {
    IS_REACT_ACT_ENVIRONMENT: true,
    window: dom, document: dom.document, HTMLElement: dom.HTMLElement,
  })
  const { default: React, act } = await import('react')
  const { createRoot } = await import('react-dom/client')
  const { default: Provider, useActivityChat, useAIChatBot } =
    await import('../components/Contexts/AI/AIChatBotContext')
  const controller = {}
  let state
  function Panel({ name }) {
    controller[name] = useActivityChat('activity', 'token')
    state = useAIChatBot()
    return null
  }

  function streaming(request, frames) {
    return new Response(new ReadableStream({
      start(stream) {
        request.signal.addEventListener('abort', () => stream.error(request.signal.reason), { once: true })
        stream.enqueue(new TextEncoder().encode(frames))
      },
    }))
  }

  const fetch = spyOn(globalThis, 'fetch')
    .mockImplementationOnce(async (_url, request) => streaming(request,
      'data: {"type":"start","aichat_uuid":"chat"}\n\ndata: {"type":"chunk","content":"Partial"}\n\n'))
    .mockImplementationOnce(async (_url, request) => streaming(request,
      'data: {"type":"start","aichat_uuid":"chat"}\n\n'))
    .mockResolvedValueOnce(new Response(
      'data: {"type":"chunk","content":"Complete"}\n\ndata: {"type":"done","aichat_uuid":"chat"}\n\n'))
  const root = createRoot(dom.document.createElement('div'))
  try {
    await act(async () => root.render(React.createElement(Provider, {},
      React.createElement(Panel, { name: 'modal' }), React.createElement(Panel, { name: 'sidebar' }))))
    await act(async () => {
      void controller.modal.sendMessage('First question')
      void controller.sidebar.sendMessage('Blocked concurrent question')
    })
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(state.streamingContent).toBe('Partial')

    await act(async () => controller.sidebar.stopMessage())
    expect(state.messages.map(({ message }) => message)).toEqual(['First question', 'Partial'])
    expect(state.aichat_uuid).toBe('chat')

    await act(async () => { void controller.modal.sendMessage('Next question') })
    await act(async () => controller.sidebar.stopMessage())
    expect(state.chatInputValue).toBe('Next question')
    expect(state.messages.map(({ message }) => message)).toEqual(['First question', 'Partial'])

    await act(async () => controller.modal.sendMessage(state.chatInputValue))
    expect(state.messages.map(({ message }) => message)).toEqual([
      'First question', 'Partial', 'Next question', 'Complete',
    ])
    expect(String(fetch.mock.calls[2][0])).toContain('/send/activity_chat_message')
    expect(state.isLoadingFollowUps).toBe(false)
  } finally {
    fetch.mockRestore()
    await act(async () => root.unmount())
    await dom.happyDOM.close()
  }
})
