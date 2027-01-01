import { placement as place, type Position, type Viewport } from '../position'
export * from '../position'

export function placement(position: Position, viewport: Viewport) {
  return place(position, viewport, 352)
}
