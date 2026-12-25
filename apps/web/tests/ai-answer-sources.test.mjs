import { expect, mock, spyOn, test } from 'bun:test'
import { answerCitations, isAnswerSourceList, locatedLabel } from '../components/Objects/Activities/AI/answerSources'

const lesson = {
  source_type: 'lesson', title: 'Motion', activity_name: 'Motion', course_name: 'Science',
  course_uuid: 'course_abc', activity_uuid: 'activity_def', context_limited: false,
}
const page = { ...lesson, source_type: 'pdf', locator: { page: 4 }, context_limited: undefined }
const video = { ...lesson, source_type: 'video', locator: { start: 192 }, context_limited: undefined }

test('only page and time mentions the lesson provided become numbered citations', () => {
  const answer = 'Start with the video at 3:12. The worked example is on page 4. Simplify the ratio 2:15, then see page 9.'
  const citations = answerCitations(answer, [lesson, page, video])

  expect(citations.lesson).toBe(lesson)
  expect(citations.cited).toEqual([video, page])
  expect(citations.split('Watch 3:12, then read pages 4–5 and page 9.')).toEqual([
    { kind: 'text', text: 'Watch ' },
    { kind: 'cite', text: '3:12', number: 1, source: video },
    { kind: 'text', text: ', then read ' },
    { kind: 'cite', text: 'pages 4–5', number: 2, source: page },
    { kind: 'text', text: ' and page 9.' },
  ])
})

test('a page mention never matches a video moment and the lesson alone cites nothing', () => {
  expect(answerCitations('See page 192.', [lesson, video]).cited).toEqual([])
  const plain = answerCitations('The answer is 3:12 in ratio form.', [lesson])
  expect(plain.cited).toEqual([])
  expect(plain.split('3:12')).toEqual([{ kind: 'text', text: '3:12' }])
  expect(answerCitations('page 4', undefined)).toMatchObject({ lesson: null, cited: [] })
})

test('labels name the medium and place', () => {
  expect(locatedLabel(page)).toBe('PDF page 4')
  expect(locatedLabel(video)).toBe('Video 03:12')
  expect(locatedLabel({ ...video, source_type: 'audio' })).toBe('Audio 03:12')
  expect(isAnswerSourceList([lesson])).toBe(true)
  expect(isAnswerSourceList({ sources: [] })).toBe(false)
  expect(isAnswerSourceList(['page 4'])).toBe(false)
})

function installDom(Window) {
  const dom = new Window({ url: 'http://localhost/' })
  const globals = {
    window: dom, document: dom.document, IS_REACT_ACT_ENVIRONMENT: true,
    HTMLElement: dom.HTMLElement, Element: dom.Element, Node: dom.Node,
  }
  const previous = Object.fromEntries(Object.keys(globals).map((key) => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  return { dom, restore: () => Object.assign(globalThis, previous) }
}

test('the streamed sources are kept with the saved answer', async () => {
  const { Window } = await import('happy-dom')
  const { dom, restore } = installDom(Window)
  const { default: React, act } = await import('react')
  const { createRoot } = await import('react-dom/client')
  const { default: Provider, useActivityChat, useAIChatBot } =
    await import('../components/Contexts/AI/AIChatBotContext')
  let chat
  let state
  function Panel() {
    chat = useActivityChat('activity', 'token')
    state = useAIChatBot()
    return null
  }
  const frames = [
    { type: 'start', aichat_uuid: 'chat' },
    { type: 'sources', sources: [lesson, page] },
    { type: 'chunk', content: 'See page 4.' },
    { type: 'done', aichat_uuid: 'chat' },
  ].map((frame) => `data: ${JSON.stringify(frame)}\n\n`).join('')
  const fetch = spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response(frames))
    .mockResolvedValueOnce(new Response(
      'data: {"type":"sources","sources":{"not":"a list"}}\n\ndata: {"type":"chunk","content":"No sources."}\n\ndata: {"type":"done","aichat_uuid":"chat"}\n\n'))
  const root = createRoot(dom.document.createElement('div'))
  try {
    await act(async () => root.render(React.createElement(Provider, {}, React.createElement(Panel))))
    await act(async () => chat.sendMessage('Where is the example?'))
    expect(state.messages.at(-1)).toEqual({ sender: 'ai', message: 'See page 4.', type: 'ai', sources: [lesson, page] })
    expect(state.streamingSources).toEqual([])

    await act(async () => chat.sendMessage('And now?'))
    expect(state.messages.at(-1)).toEqual({ sender: 'ai', message: 'No sources.', type: 'ai' })
  } finally {
    fetch.mockRestore()
    await act(async () => root.unmount())
    await dom.happyDOM.close()
    restore()
  }
})

test('an answer shows numbered markers beside cited places and a quiet sources footer', async () => {
  const { Window } = await import('happy-dom')
  const { dom, restore } = installDom(Window)
  const { default: React, act } = await import('react')
  const { createRoot } = await import('react-dom/client')
  const { createInstance } = await import('i18next')
  const { I18nextProvider } = await import('react-i18next')
  const i18n = createInstance()
  await i18n.init({ lng: 'en', resources: { en: { translation: {} } }, interpolation: { escapeValue: false } })
  mock.module('@components/Contexts/OrgContext', () => ({ useOrg: () => ({ slug: 'school' }) }))
  const { default: AIMarkdownRenderer } = await import('../components/Objects/Activities/AI/AIMarkdownRenderer')
  const { default: AIAnswerSources } = await import('../components/Objects/Activities/AI/AIAnswerSources')
  const answer = 'The example is on **page 4**. Watch 3:12 for the graph.\n\n```\npage 4\n```'
  const citations = answerCitations(answer, [{ ...lesson, context_limited: true }, page, video])
  const host = dom.document.createElement('div')
  const root = createRoot(host)
  try {
    await act(async () => root.render(React.createElement(I18nextProvider, { i18n },
      React.createElement(AIMarkdownRenderer, { content: answer, theme: 'light', citations }),
      React.createElement(AIAnswerSources, { citations }))))
    const markers = [...host.querySelectorAll('[aria-label^="Source "]')]
    expect(markers.map((node) => [node.textContent, node.getAttribute('aria-label')])).toEqual([
      ['1', 'Source 1: PDF page 4'],
      ['2', 'Source 2: Video 03:12'],
    ])
    expect(host.querySelector('pre').textContent.trim()).toBe('page 4')
    const footer = host.querySelector('aside')
    expect(footer.getAttribute('aria-label')).toBe('Sources for this answer')
    expect(footer.textContent).toContain('Based on this lesson: Motion · Science')
    expect(footer.textContent).toContain('only its first part was used')
    expect([...footer.querySelectorAll('li')].map((node) => node.textContent)).toEqual(['1PDF page 4', '2Video 03:12'])
    const links = [...footer.querySelectorAll('li a')].map((node) => [node.getAttribute('href'), node.getAttribute('target')])
    expect(links.map(([href]) => href.endsWith('/course/abc/activity/def?page=4') || href.endsWith('/course/abc/activity/def?t=192'))).toEqual([true, true])
    expect(links.every(([, target]) => target === '_blank')).toBe(true)
    expect(markers[0].getAttribute('href')).toBe(links[0][0])
  } finally {
    await act(async () => root.unmount())
    await dom.happyDOM.close()
    restore()
  }
})
