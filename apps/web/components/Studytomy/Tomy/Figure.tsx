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

export default function Figure(props: Props) {
  return <TomyFigure dir={1} still={!props.active} speaking={props.mood === 'talk'} {...props} />
}
