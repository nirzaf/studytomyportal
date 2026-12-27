'use client'

import { useStudyAssistantHandoff } from '@components/Objects/Activities/AI/AIActivityAsk'
import LessonPlayground, { type LessonPlaygroundActivity } from './LessonPlayground'

/** The lesson page's entry point: connects the playground to the lesson's study assistant. */
export default function LessonPlaygroundEntry({ activity, courseName }: { activity: LessonPlaygroundActivity; courseName?: string }) {
  const askAssistant = useStudyAssistantHandoff()
  return <LessonPlayground activity={activity} courseName={courseName} askAssistant={askAssistant} />
}
