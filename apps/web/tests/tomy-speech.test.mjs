import { expect, mock, test } from 'bun:test'
import { Window } from 'happy-dom'
import React, { act } from 'react'
import { AUDIO_START_LIMIT_MS, useNarrator } from '@studytomy/tomy/narration'

const clip = [{ path: '/tomy-welcome-v1.mp3' }]

async function withNarrator(run) {
  const dom = new Window({ url: 'http://localhost/' })
  const suspension = Promise.withResolvers()
  const response = Promise.withResolvers()
  const sources = []
  const makeNode = () => ({
    connect(target) { return target }, disconnect: mock(), stop: mock(), start: mock(),
    playbackRate: {}, getByteTimeDomainData: data => data.fill(128),
    frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
    gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} },
  })
  const stateListeners = new Set()
  const output = {
    currentTime: 0, state: 'running',
    addEventListener(_type, listener) { stateListeners.add(listener) },
    removeEventListener(_type, listener) { stateListeners.delete(listener) },
    async resume() { this.state = 'running'; for (const listener of stateListeners) listener() },
    suspend() { this.state = 'suspended'; for (const listener of stateListeners) listener(); return suspension.promise },
    close: mock(async () => {}),
    decodeAudioData: mock(async () => ({ duration: 3 })),
    createAnalyser: makeNode, createGain: makeNode,
    createBufferSource() { const node = makeNode(); sources.push(node); return node },
    createOscillator() { const node = makeNode(); sources.push(node); return node },
  }
  const contexts = mock()
  const globals = {
    window: dom, document: dom.document, CustomEvent: dom.CustomEvent, IS_REACT_ACT_ENVIRONMENT: true,
    AudioContext: class { constructor() { contexts(); return output } },
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text } },
    fetch: () => response.promise,
  }
  const previous = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  const { createRoot } = await import('react-dom/client')
  const root = createRoot(dom.document.body)
  let voice
  function Reader() {
    voice = useNarrator(false)
    return null
  }
  const read = async () => act(async () => { void voice.say('A recording', clip) })
  const deliver = async () => act(async () => {
    response.resolve({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) })
  })
  try {
    await act(async () => root.render(React.createElement(Reader)))
    await run({ read, deliver, voice: () => voice, sources, suspension, output, contexts, dom })
  } finally {
    await act(async () => root.unmount())
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
  }
}

test('an old suspension failure cannot stop a replacement reading', () =>
  withNarrator(async ({ read, deliver, voice, sources, suspension }) => {
    await deliver()
    await read()
    await act(async () => voice().pause())
    expect(voice().paused).toBe(true)
    await read()
    expect(sources[0].stop).toHaveBeenCalledTimes(1)
    await act(async () => suspension.reject(Error('interrupted')))
    expect(voice().speaking).toBe(true)
    expect(sources[1].stop).not.toHaveBeenCalled()
    await act(async () => document.dispatchEvent(new window.Event('play')))
    expect(voice().speaking).toBe(false)
    expect(sources[1].stop).toHaveBeenCalledTimes(1)
  }))

test('page hide cancels downloads before decode and keeps the mouth still while waiting', () =>
  withNarrator(async ({ read, deliver, voice, output, dom }) => {
    await read()
    expect(voice().mouth()).toBe(0)
    await act(async () => dom.dispatchEvent(new dom.Event('pagehide')))
    await deliver()
    expect(output.decodeAudioData).not.toHaveBeenCalled()
    expect(voice().speaking).toBe(false)
    expect(voice().failed).toBe(false)
  }))

test('stop silences a reaction, even when no reading is playing', () =>
  withNarrator(async ({ voice, sources }) => {
    await act(async () => voice().react('spring'))
    expect(sources.length).toBeGreaterThan(0)
    await act(async () => voice().stop())
    expect(sources.every(s => s.stop.mock.calls.length === 2)).toBe(true)
  }))

test('a device-only reading uses no Web Audio context and ignores stale utterance callbacks', () =>
  withNarrator(async ({ voice, contexts, dom }) => {
    const utterances = []
    dom.speechSynthesis = {
      getVoices: () => [{ localService: true, lang: 'en-GB' }],
      speak: utterance => utterances.push(utterance), cancel: mock(),
    }
    await act(async () => voice().say('First'))
    const onError = utterances[0].onerror
    await act(async () => voice().say('Second'))
    await act(async () => onError())
    expect(voice().speaking).toBe(true)
    expect(voice().failed).toBe(false)
    expect(dom.speechSynthesis.cancel).toHaveBeenCalledTimes(1)
    expect(contexts).not.toHaveBeenCalled()
  }))

test('pausing while a clip loads suspends word following until Resume', () =>
  withNarrator(async ({ read, deliver, voice, sources, suspension }) => {
    await act(async () => voice().follow(true))
    await read()
    await act(async () => voice().pause())
    await deliver()
    expect(voice().word).toBe(-1)
    await act(async () => voice().pause())
    expect(voice().word).toBe(0)
    await act(async () => suspension.reject(Error('obsolete pause')))
    expect(voice().speaking).toBe(true)
    await act(async () => sources[0].onended())
    expect(voice().word).toBe(-1)
    expect(voice().speaking).toBe(false)
    expect(sources[0].disconnect).toHaveBeenCalledTimes(1)
  }))

test('a completed reaction releases its nodes and ignores later stop requests', () =>
  withNarrator(async ({ voice, sources }) => {
    await act(async () => voice().react('wink'))
    await act(async () => sources.at(-1).onended())
    await act(async () => voice().stop())
    expect(sources.every(s => s.disconnect.mock.calls.length === 1)).toBe(true)
    expect(sources.every(s => s.stop.mock.calls.length === 1)).toBe(true)
  }))

test('a suspended audio device gives up honestly rather than displaying endless Stop controls', () =>
  withNarrator(async ({ read, deliver, voice, output, sources }) => {
    output.state = 'suspended'
    output.resume = () => new Promise(() => {})
    await deliver()
    await read()
    expect(voice().speaking).toBe(true)
    expect(voice().talking).toBe(false)
    await act(async () => new Promise(resolve => setTimeout(resolve, AUDIO_START_LIMIT_MS + 50)))
    expect(voice().speaking).toBe(false)
    expect(voice().talking).toBe(false)
    expect(voice().failed).toBe(true)
    expect(voice().word).toBe(-1)
    expect(sources[0].stop).toHaveBeenCalledTimes(1)
    expect(sources[0].disconnect).toHaveBeenCalledTimes(1)
  }))

test('voice stays silent until requested and yields immediately to a microphone', async () => {
  await withNarrator(async ({ voice, dom, sources, output, read, deliver }) => {
    expect(sources).toHaveLength(0)
    const gain = output.createGain()
    output.createGain = () => gain
    await act(async () => voice().adjustVolume(0.5))
    await read()
    await deliver()
    expect(gain.gain.value).toBe(0.5)
    const capture = detail => act(async () => {
      dom.dispatchEvent(new dom.CustomEvent('studytomy:microphone', { detail }))
    })
    await capture(true)
    expect(sources[0].stop).toHaveBeenCalled()
    await read()
    expect(voice().speaking).toBe(false)
    await capture(false)
    await read()
    expect(voice().speaking).toBe(true)
  })
})

test('a silent analyser uses the correct decoded line and speed, including pauses', async () => {
  await withNarrator(async ({ voice, deliver, output }) => {
    const pcm = new Float32Array(3000)
    pcm.fill(0.25, 1500, 1550)
    output.decodeAudioData = async () => ({ duration: 3, sampleRate: 1000, getChannelData: () => pcm })
    await act(async () => voice().speed(0.75))
    await act(async () => { void voice().say('An excerpt', [{ ...clip[0], start: 0.75, seconds: 1.5 }]) })
    await deliver()
    expect(voice().mouth()).toBe(0)
    output.currentTime = 1
    expect(voice().mouth()).toBeGreaterThan(0.5)
    output.currentTime = 1.25
    expect(voice().mouth()).toBe(0)
    await act(async () => voice().stop())
    expect(voice().mouth()).toBe(0)
  })
})
