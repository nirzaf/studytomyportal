'use client'

import { useSearchParams } from 'next/navigation'
import { usePlan } from '@components/Hooks/usePlan'
import { isWhiteLabelPlan } from '@components/Hooks/useLearnHouseBranding'
import { isMultiOrgModeEnabled } from '@services/config/config'
import dynamic from 'next/dynamic'
import { useAIChatBot, useAIChatBotDispatch, type AIChatBotStateTypes } from '@components/Contexts/AI/AIChatBotContext'
import { useAIPanelMode } from '@components/Objects/Activities/AI/AIActivityAsk'
import { useLessonTutor } from '@components/Objects/Activities/AI/LessonTutorPanel'
import { policy } from '../../Studytomy/Tomy/policy'
import { indexLesson } from './studyIntents'
import { useCallback } from 'react'
import { useOrg } from '@components/Contexts/OrgContext'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import useGetAIFeatures from '@components/Hooks/useGetAIFeatures'
import { useStudyAssistantHandoff } from '@components/Objects/Activities/AI/AIActivityAsk'
import LessonPlayground, { type LessonPlaygroundActivity } from './LessonPlayground'
import { requestStudyCard } from './aiStudyCards'

const GuidedHelp = dynamic(() => import('../../Studytomy/Tomy/GuidedHelp'), { ssr: false })

/**
 * The lesson page's entry point. Connects the playground to the lesson's
 * study assistant and, where lesson AI is on for this organization and the
 * learner is signed in, to AI study cards.
 */
export default function LessonPlaygroundEntry({ activity, courseName }: { activity: LessonPlaygroundActivity; courseName?: string }) {
  const org = useOrg() as { org_uuid?: string } | null
  const session = useLHSession() as { status?: string; data?: { tokens?: { access_token?: string } } } | null
  const plan = usePlan()
  const embedded = useSearchParams()?.get('chrome') === 'none'
  const tutor = useLessonTutor(org?.org_uuid, activity.activity_uuid)
  const access = policy(tutor.options)
  const chat = useAIChatBot() as AIChatBotStateTypes | null
  const dispatch = useAIChatBotDispatch()
  const { setMode } = useAIPanelMode()
  const showTomy = !!tutor.key && !!access && !chat?.isSidePanelOpen && !chat?.isModalOpen &&
    session?.status === 'authenticated' && !embedded && !isMultiOrgModeEnabled() && !isWhiteLabelPlan(plan)
  const token = session?.status === 'authenticated' ? session.data?.tokens?.access_token : undefined
  const aiEnabled = useGetAIFeatures({ feature: 'activity_ask' })
  const askAssistant = useStudyAssistantHandoff(tutor)
  const activityUuid = activity.activity_uuid
  const askAi = useCallback(
    (question: string, signal: AbortSignal) => requestStudyCard(activityUuid, question, token ?? '', signal),
    [activityUuid, token],
  )
  const legacy = access?.mode === 'legacy'
  return <>
    {showTomy && access?.mode === 'guided' && typeof dispatch === 'function' && (
      <GuidedHelp key={JSON.stringify([tutor.key, access, tutor.options?.practice_attempt_uuid])} access={access}
        reading={indexLesson(activity.content, activity.name ?? '', courseName).passages.map(item => item.text)}
        open={() => {
          setMode('side')
          dispatch({ type: 'setSidePanelOpen' })
        }} />
    )}
    <LessonPlayground key={tutor.key ?? activityUuid} showTomy={showTomy && legacy} activity={activity}
      courseName={courseName} askAssistant={legacy ? askAssistant : null} ai={legacy && aiEnabled && token ? askAi : null} />
  </>
}
