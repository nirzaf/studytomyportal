import { expect, mock, test } from 'bun:test'
import { Window } from 'happy-dom'
import React, { act } from 'react'

// Deterministic frames let us check the moment a resize clears the drawing
// buffer, which would be missed by a screenshot taken on the following frame.
async function withFigure(run) {
  const dom = new Window({ url: 'http://localhost/' })
  const frames = new Map()
  let frame = 0
  let resize
  let hidden = false
  const disconnect = mock()
  const globals = {
    window: dom, document: dom.document, IS_REACT_ACT_ENVIRONMENT: true,
    ResizeObserver: class {
      constructor(callback) { resize = callback }
      observe() {}
      disconnect = disconnect
    },
    requestAnimationFrame(callback) {
      frames.set(frame, callback)
      return frame++
    },
    cancelAnimationFrame(id) { frames.delete(id) },
  }
  const previous = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  Object.defineProperty(document, 'hidden', { get: () => hidden })
  let width = 200
  const gl = { draw: mock(), resize: mock(), destroy: mock() }
  const create = mock(canvas => {
    canvas.width = width
    gl.resize = mock(() => {
      const changed = canvas.width !== width
      if (changed) canvas.width = width
      return changed
    })
    return gl
  })
  mock.module('../../../packages/tomy/tomy-gl', () => ({ createTomyRenderer: create }))
  const { TomyFigure } = await import('@studytomy/tomy/tomy-figure')
  const { createRoot } = await import('react-dom/client')
  const root = createRoot(document.body)
  const props = { still: false, mood: 'listen', dir: 1, speaking: false, mouth: () => 0.7, reaction: null }
  let now = performance.now() + 10
  try {
    await run({
      gl, create, frames, disconnect,
      render: changes => act(async () => {
        Object.assign(props, changes)
        root.render(React.createElement(React.StrictMode, null, React.createElement(TomyFigure, { ...props })))
      }),
      resize: value => { width = value; resize([{ contentRect: { width, height: width } }]) },
      visibility: value => {
        hidden = value
        document.dispatchEvent(new dom.Event('visibilitychange'))
      },
      tick: ms => {
        now += ms
        const batch = [...frames.values()]
        frames.clear()
        batch.forEach(callback => callback(now))
      },
    })
  } finally {
    await act(async () => root.unmount())
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
  }
  expect(frames.size).toBe(0)
  expect(gl.destroy).toHaveBeenCalledTimes(1)
  expect(disconnect).toHaveBeenCalledTimes(1)
}

test('mood and mouth updates keep one renderer and RAF without measuring layout', () =>
  withFigure(async ({ gl, create, frames, render, tick }) => {
    await render({})
    await render({ mood: 'talk', speaking: true })
    await render({ mouth: () => 0.3 })
    expect(create).toHaveBeenCalledTimes(1)
    expect(gl.resize).toHaveBeenCalledTimes(1)
    expect(frames.size).toBe(1)
    tick(16)
    expect(gl.draw.mock.calls.at(-1)[0].mouth).toBe(0.3)
    expect(frames.size).toBe(1)
  }))

test('context loss drops pending frames and stays on SVG through repeated updates', () =>
  withFigure(async ({ create, frames, render, visibility }) => {
    await render({})
    const canvas = document.querySelector('canvas')
    await act(async () => {
      canvas.dispatchEvent(new window.Event('webglcontextlost', { cancelable: true }))
    })
    const fallback = document.querySelector('.tg-svg')
    expect(fallback).toBeTruthy()
    visibility(true)
    visibility(false)
    await render({ mood: 'move' })
    await render({ mood: 'point' })
    expect(document.querySelector('.tg-svg')).toBe(fallback)
    expect(frames.size).toBe(0)
    expect(create).toHaveBeenCalledTimes(1)
  }))

test('resize repaints a cleared buffer before the browser paints, without another loop', () =>
  withFigure(async ({ gl, frames, render, resize, visibility }) => {
    await render({})
    expect(gl.draw).toHaveBeenCalledTimes(1)
    resize(160)
    expect(gl.draw).toHaveBeenCalledTimes(2)
    expect(frames.size).toBe(1)
    visibility(true)
    expect(frames.size).toBe(0)
    resize(144)
    await render({ mood: 'point' })
    expect(gl.draw).toHaveBeenCalledTimes(2)
    visibility(false)
    expect(gl.draw).toHaveBeenCalledTimes(3)
    expect(frames.size).toBe(1)
  }))

test('still and fallback modes leave no frame or listener work behind', () =>
  withFigure(async ({ gl, frames, render, visibility, tick }) => {
    await render({ still: true })
    expect(gl.draw).toHaveBeenCalledTimes(1)
    expect(frames.size).toBe(0)
    await render({ still: false })
    await act(async () => {
      for (let i = 0; i < 30; i++) tick(100)
    })
    expect(document.querySelector('.tg-svg')).toBeTruthy()
    expect(document.querySelector('canvas')).toBeNull()
    visibility(false)
    expect(frames.size).toBe(0)
  }))
