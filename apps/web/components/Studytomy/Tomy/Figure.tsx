import { memo } from 'react'
import { TomyFigure } from './runtime/react'
import type { GuideMood } from './pose'
import type { Reaction } from './reaction'

type Props = {
  active: boolean
  mood: GuideMood
  reaction: Reaction | null
  mouth: () => number | null
  dir?: -1 | 1
}

// Dragging and narration highlights change the dock more often than the figure.
export default memo(function Figure(props: Props) {
  return <TomyFigure dir={1} still={!props.active} speaking={props.mood === 'talk'} {...props} />
})
