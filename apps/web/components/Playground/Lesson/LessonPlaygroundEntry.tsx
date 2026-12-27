'use client'

import { useCallback } from 'react'
import { useOrg } from '@components/Contexts/OrgContext'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import useGetAIFeatures from '@components/Hooks/useGetAIFeatures'
import { useStudyAssistantHandoff } from '@components/Objects/Activities/AI/AIActivityAsk'
import LessonPlayground, { type LessonPlaygroundActivity } from './LessonPlayground'
import { requestStudyCard } from './aiStudyCards'

/**
 * The lesson page's entry point. Connects the playground to the lesson's
 * study assistant and, where lesson AI is on for this organization and the
 * learner is signed in, to AI study cards.
 */
export default function LessonPlaygroundEntry({ activity, courseName }: { activity: LessonPlaygroundActivity; courseName?: string }) {
  const org = useOrg() as { org_uuid?: string } | null
  const session = useLHSession() as { status?: string; data?: { tokens?: { access_token?: string } } } | null
  const token = session?.status === 'authenticated' ? session.data?.tokens?.access_token : undefined
  const aiEnabled = useGetAIFeatures({ feature: 'activity_ask' })
  const askAssistant = useStudyAssistantHandoff(org?.org_uuid, activity.activity_uuid)
  const activityUuid = activity.activity_uuid
  const askAi = useCallback(
    (question: string, signal: AbortSignal) => requestStudyCard(activityUuid, question, token ?? '', signal),
    [activityUuid, token],
  )
  return <LessonPlayground activity={activity} courseName={courseName} askAssistant={askAssistant} ai={aiEnabled && token ? askAi : null} />
}
