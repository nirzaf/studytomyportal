import { expect, test } from 'bun:test'
import {
  captionCues,
  matchTranscript,
  transcriptSeekTime,
} from '../components/Objects/Activities/Video/transcriptCues'

test('transcript search handles VTT metadata, overlapping cues and multilingual plain text', () => {
  const vtt = `\uFEFFWEBVTT

NOTE do not index
private note

cue-1
00:00:01.000 --> 00:00:02.800 position:50%
<v Teacher>Velocity &amp; displacement</v>

00:00:02.500 --> 00:00:05.000
චලනය
<span>Speed</span>

00:00:05.000 --> 00:00:04.000
Malformed

01:03:04.000 --> 01:03:05.000
Later
`
  const cues = captionCues(vtt)
  expect(cues).toEqual([
    { start: 1, end: 2.8, text: 'Velocity & displacement' },
    { start: 2.5, end: 5, text: 'චලනය Speed' },
    { start: 3784, end: 3785, text: 'Later' },
  ])
  expect(matchTranscript(cues, '  VELOCITY displacement ')).toEqual([cues[0]])
  expect(matchTranscript(cues, 'චලනය')).toEqual([cues[1]])
  expect(captionCues('not a VTT')).toEqual([])
})

test('timestamp navigation and search respect the configured trim', () => {
  const cues = [
    { start: 5, end: 9, text: 'Earlier' },
    { start: 9, end: 13, text: 'Beginning' },
    { start: 20, end: 25, text: 'Later' },
  ]
  expect(matchTranscript(cues, '', 10, 20)).toEqual([cues[1]])
  expect(transcriptSeekTime(cues[1], 10, 20, 30)).toBe(10)
  expect(transcriptSeekTime(cues[2], 10, 20, 30)).toBeNull()
  expect(transcriptSeekTime(cues[1], 10, 20, 10)).toBeNull()
})

test('transcript opens, filters local captions and seeks without a network fetch', async () => {
  const { spyOn } = await import('bun:test')
  const { Window } = await import('happy-dom')
  const { default: React, act } = await import('react')
  const { createInstance } = await import('i18next')
  const { I18nextProvider } = await import('react-i18next')
  const dom = new Window({ url: 'http://localhost/' })
  Object.assign(globalThis, {
    window: dom, document: dom.document, HTMLElement: dom.HTMLElement, IS_REACT_ACT_ENVIRONMENT: true,
  })
  const { createRoot } = await import('react-dom/client')
  const { default: VideoTranscript } = await import('../components/Objects/Activities/Video/VideoTranscript')
  const i18n = createInstance()
  await i18n.init({ lng: 'en', resources: { en: { translation: {} } } })
  const video = { currentTime: 0, duration: 60 }
  const tracks = [{
    code: 'en', label: 'English', blob: new Blob([
      'WEBVTT\n\n00:02.000 --> 00:04.000\nOutside trim\n\n00:12.000 --> 00:14.000\nAcceleration\n\n00:28.000 --> 00:30.000\nVelocity\n',
    ]),
  }]
  const fetch = spyOn(globalThis, 'fetch')
  const container = dom.document.createElement('div')
  dom.document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(React.createElement(I18nextProvider, { i18n },
      React.createElement(VideoTranscript, { tracks, video, startTime: 10, endTime: 40 }))))
    await act(async () => container.querySelector('button').click())
    expect(container.textContent).toContain('Acceleration')
    expect(container.textContent).not.toContain('Outside trim')
    const input = container.querySelector('input')
    const setValue = Object.getOwnPropertyDescriptor(dom.HTMLInputElement.prototype, 'value').set
    await act(async () => {
      setValue.call(input, 'veloc')
      input.dispatchEvent(new dom.Event('input', { bubbles: true }))
    })
    expect(container.textContent).not.toContain('Acceleration')
    await act(async () => container.querySelector('ol button').click())
    expect(video.currentTime).toBe(28)
    expect(fetch).not.toHaveBeenCalled()
  } finally {
    fetch.mockRestore()
    await act(async () => root.unmount())
    await dom.happyDOM.close()
  }
})
