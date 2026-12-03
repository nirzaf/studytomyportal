import { expect, test } from 'bun:test'
import {
  playbackPreferenceKey,
  readPlaybackPreferences,
  resolvePlaybackStart,
  savePlaybackPreferences,
} from '../components/Objects/Activities/Video/playbackPreferences'

const scope = {
  learnerUuid: 'user_one', orgUuid: 'org_one', courseUuid: 'course_one',
  activityUuid: 'activity_one', filename: 'original.mp4',
}

test('shared browser playback state belongs to the learner, activity and file', () => {
  const records = new Map()
  const storage = { getItem: (key) => records.get(key), setItem: (key, value) => records.set(key, value) }
  const key = playbackPreferenceKey(scope)
  savePlaybackPreferences(storage, key, { position: 42, rate: 1.5 })
  expect(readPlaybackPreferences(storage, key)).toEqual({ position: 42, rate: 1.5 })
  for (const replaced of [{ learnerUuid: 'user_two' }, { orgUuid: 'org_two' },
    { activityUuid: 'activity_two' }, { filename: 'replacement.mp4' }]) {
    expect(readPlaybackPreferences(storage, playbackPreferenceKey({ ...scope, ...replaced }))).toBeNull()
  }
  expect(playbackPreferenceKey({ ...scope, learnerUuid: '' })).toBeNull()
})

test('managed video playback belongs to one learner and one immutable release', () => {
  const { filename, ...identity } = scope
  const key = playbackPreferenceKey({ ...identity, releaseUuid: 'release_first' })
  expect(key).not.toBe(playbackPreferenceKey({ ...identity, filename: 'release_first' }))
  expect(key).not.toBe(playbackPreferenceKey({ ...identity, releaseUuid: 'release_second' }))
  expect(key).not.toBe(playbackPreferenceKey({ ...identity, learnerUuid: 'user_two', releaseUuid: 'release_first' }))
  expect(playbackPreferenceKey({ ...identity, filename })).toBe(playbackPreferenceKey(scope))
  expect(playbackPreferenceKey({ ...identity, releaseUuid: '' })).toBeNull()
})

test('citation and fallback positions take precedence while stale resumes are clamped to trim', () => {
  const options = { startTime: 20, endTime: 100, duration: 120, savedPosition: 43 }
  expect(resolvePlaybackStart(options)).toBe(43)
  expect(resolvePlaybackStart({ ...options, linkedStart: 65 })).toBe(65)
  expect(resolvePlaybackStart({ ...options, linkedStart: 65, fallbackPosition: 70 })).toBe(70)
  expect(resolvePlaybackStart({ ...options, savedPosition: 101 })).toBe(20)
  expect(resolvePlaybackStart({ ...options, savedPosition: 99 })).toBe(20)
  expect(resolvePlaybackStart({ ...options, savedPosition: 18 })).toBe(20)
})

test('corrupt and inaccessible storage do not block playback', () => {
  const key = playbackPreferenceKey(scope)
  const blocked = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
  expect(readPlaybackPreferences(blocked, key)).toBeNull()
  expect(() => savePlaybackPreferences(blocked, key, { position: 12, rate: 1 })).not.toThrow()
  expect(readPlaybackPreferences({ getItem: () => '{"position":-5,"rate":100}' }, key)).toBeNull()
})

test('hosted player restores and saves media state, then isolates the next learner', async () => {
  const { mock } = await import('bun:test')
  const { Window } = await import('happy-dom')
  const { default: React, act } = await import('react')
  const dom = new Window({ url: 'http://localhost/' })
  Object.assign(globalThis, {
    window: dom, document: dom.document, HTMLElement: dom.HTMLElement, IS_REACT_ACT_ENVIRONMENT: true,
  })
  const container = dom.document.createElement('div')
  const { createRoot } = await import('react-dom/client')
  const wrapper = ({ children }) => React.createElement('div', null, children)
  mock.module('@videojs/react/video', () => ({
    Video: React.forwardRef(function MockVideo(props, ref) {
      return React.createElement('video', { ...props, ref })
    }),
    VideoPlayer: wrapper, VideoSkin: wrapper, usePlayer: (select) => select({ paused: true }),
  }))
  mock.module('@videojs/react/i18n', () => ({ I18nProvider: wrapper }))
  mock.module('@videojs/react/media/hlsjs-video', () => ({ HlsJsVideo: () => null }))
  mock.module('@components/Hooks/useLearnHouseBranding', () => ({ useShowLearnHouseBranding: () => false }))
  const { default: Player } = await import('../components/Objects/Activities/Video/LearnHousePlayer')
  const root = createRoot(container)
  const first = playbackPreferenceKey(scope)
  const second = playbackPreferenceKey({ ...scope, learnerUuid: 'user_two' })
  savePlaybackPreferences(dom.localStorage, first, { position: 42, rate: 1.5 })

  async function mountPlayer(key, readinessEvent = 'loadedmetadata') {
    await act(async () => root.render(React.createElement(Player, {
      key, src: '/synthetic.mp4', playbackPreferenceKey: key, details: { startTime: 20, endTime: 90 },
    })))
    const video = container.querySelector('video')
    Object.defineProperties(video, {
      duration: { value: 100, configurable: true },
      readyState: { value: 1, configurable: true },
    })
    await act(async () => video.dispatchEvent(new dom.Event(readinessEvent)))
    return video
  }

  try {
    const video = await mountPlayer(first, 'loadeddata')
    expect(video.currentTime).toBe(42)
    expect(video.playbackRate).toBe(1.5)
    await act(async () => {
      video.playbackRate = 2
      video.dispatchEvent(new dom.Event('ratechange'))
    })
    expect(readPlaybackPreferences(dom.localStorage, first)).toEqual({ position: 42, rate: 2 })
    await act(async () => {
      video.dispatchEvent(new dom.Event('play'))
      video.currentTime = 59
      video.dispatchEvent(new dom.Event('pause'))
    })
    expect(readPlaybackPreferences(dom.localStorage, first)).toEqual({ position: 59, rate: 2 })

    const switched = await mountPlayer(second)
    expect(switched.currentTime).toBe(20)
    expect(switched.playbackRate).toBe(1)
    expect(readPlaybackPreferences(dom.localStorage, second)).toBeNull()
  } finally {
    await act(async () => root.unmount())
    await dom.happyDOM.close()
  }
})
