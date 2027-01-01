import { memo } from 'react'
import { TomyFigure } from '../react'
import type { GuideMood } from '../pose'
import type { Reaction } from '../reaction'
import type { TravelClock } from '../tomy-travel'

type Props = {
  active: boolean
  mood: GuideMood
  reaction: Reaction | null
  mouth: () => number | null
  dir?: -1 | 1
  muted?: boolean
  speaking: boolean
  travel?: TravelClock | null
}

// Dragging and narration highlights change the dock more often than the figure.
export default memo(function Figure(props: Props) {
  return <TomyFigure dir={1} still={!props.active} {...props} />
})
