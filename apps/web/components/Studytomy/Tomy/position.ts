import { placement as place, type Position, type Viewport } from './runtime/position'
export * from './runtime/position'

export function placement(position: Position, viewport: Viewport) {
  return place(position, viewport, 352)
}
