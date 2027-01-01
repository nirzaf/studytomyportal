'use client'
import TomyPanel, { type TomyProps } from '@studytomy/tomy/panel'
export type { TomyProps, TomyAction } from '@studytomy/tomy/panel'
export default function Tomy(props: TomyProps) {
  return <TomyPanel {...props} voiceWorker={process.env.NEXT_PUBLIC_TOMY_NEURAL === '1'} />
}
