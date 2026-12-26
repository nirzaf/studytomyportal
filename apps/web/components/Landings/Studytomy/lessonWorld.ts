'use client'

import { createContext, useContext, useEffect, useSyncExternalStore } from 'react'
import type { LessonWorld } from './world/engine'
import type { Hands, Lesson } from './world/scenes'

/** How an activity reaches the 3D world that draws it. */
export interface WorldLink {
  /** The part of the page the scene is kept inside. */
  slot: HTMLElement
  /** Null until the 3D code has loaded. */
  engine: LessonWorld | null
}

export const LessonWorldContext = createContext<WorldLink | null>(null)

/** Shows a lesson in the 3D world. Null means the flat picture is needed. */
export function useLessonWorld(lesson: Lesson, hands: Hands = {}): WorldLink | null {
  const world = useContext(LessonWorldContext)
  const engine = world?.engine
  // Every render, so the scene always has the latest answer and handlers.
  useEffect(() => {
    engine?.show(lesson, hands)
  })
  return world
}

const LESS_MOTION = '(prefers-reduced-motion: reduce)'
let hasWebGL: boolean | null = null

function canRunWorld() {
  if (window.matchMedia(LESS_MOTION).matches) return false
  if (hasWebGL === null) {
    try {
      // Refuses software rendering, which would be too slow to enjoy.
      const context = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
      hasWebGL = context !== null
      context?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      hasWebGL = false
    }
  }
  return hasWebGL
}

function watchMotion(changed: () => void) {
  const query = window.matchMedia(LESS_MOTION)
  query.addEventListener('change', changed)
  return () => query.removeEventListener('change', changed)
}

/** Whether this browser can show the 3D world and its owner is happy with motion. */
export function useCanRunWorld() {
  return useSyncExternalStore(watchMotion, canRunWorld, () => false)
}
