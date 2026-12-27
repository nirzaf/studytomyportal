import { useLHSession } from '@components/Contexts/LHSessionContext'
import {
  AlertTriangle, ArrowUp, BookOpenText, Lightbulb, Maximize2, Minimize2, NotebookTabs,
  PanelRightOpen, PanelTop, Square, X,
} from 'lucide-react'
import { motion, AnimatePresence, MotionConfig } from 'motion/react'
import Image from 'next/image'
import studytomyIcon from 'public/studytomy-mini.png'
import React, { useEffect, useId, useRef } from 'react'
import {
  AIChatBotStateTypes,
  useAIChatBot,
  useAIChatBotDispatch,
  useActivityChat,
} from '@components/Contexts/AI/AIChatBotContext'
import useGetAIFeatures from '../../../Hooks/useGetAIFeatures'
import { useTranslation } from 'react-i18next'
import AIMarkdownRenderer from './AIMarkdownRenderer'
import AIFollowUpSuggestions from './AIFollowUpSuggestions'
import AIAnswerSources from './AIAnswerSources'
import { answerCitations, type AnswerSource } from './answerSources'
import { LessonTutorContent, useLessonTutor } from './LessonTutorPanel'
import { useLHAnalytics, AnalyticsEvent } from '@services/analytics'

// Phones (<768px, the shell's breakpoint) can't spare a 380px column for the
// side panel, so it floats above the bottom bar instead.
const PHONE_QUERY = '(max-width: 767px)'
const subscribePhone = (onChange: () => void) => {
  const mql = window.matchMedia(PHONE_QUERY)
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}
function useIsPhone() {
  return React.useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false
  )
}

type AIActivityAskProps = {
  activity: any
  orgUuid?: string
  guidedOnly?: boolean
}

/**
 * Lets the lesson playground hand a learner's question to the study assistant:
 * it opens the side panel with the question typed in, and sends nothing until
 * the learner presses send. Returns null when lesson Ask AI is unavailable.
 */
export function useStudyAssistantHandoff(orgUuid: string | undefined, activityUuid: string) {
  const available = useGetAIFeatures({ feature: 'activity_ask' })
  // Guided lesson help shows its own panel without the chat box, so a typed
  // question would be lost there. Only the chat assistant takes a hand-off.
  const tutor = useLessonTutor(orgUuid, activityUuid)
  const chatMode = tutor.options?.mode === 'legacy'
  const dispatch = useAIChatBotDispatch() as React.Dispatch<
    { type: 'setSidePanelOpen' } | { type: 'setChatInputValue'; payload: string }
  > | null
  const { setMode } = useAIPanelMode()
  return React.useMemo(() => {
    if (!available || !dispatch || !chatMode) return null
    return (question: string) => {
      setMode('side')
      dispatch({ type: 'setSidePanelOpen' })
      dispatch({ type: 'setChatInputValue', payload: question.slice(0, 500) })
    }
  }, [available, dispatch, setMode, chatMode])
}

/** Open a lesson-scoped practice prompt without sending anything on the learner's behalf. */
export function LessonKnowledgeCheck({ activity, orgUuid }: AIActivityAskProps) {
  const { t } = useTranslation()
  const tutor = useLessonTutor(orgUuid, activity.activity_uuid)
  const available = useGetAIFeatures({ feature: 'activity_ask' })
  const state = useAIChatBot() as AIChatBotStateTypes
  const dispatch = useAIChatBotDispatch() as React.Dispatch<
    { type: 'setSidePanelOpen' } | { type: 'setChatInputValue'; payload: string }
  >
  const { setMode } = useAIPanelMode()

  if (!available || tutor.options?.mode !== 'legacy' || activity.activity_type === 'TYPE_ASSIGNMENT') return null

  return (
    <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary/60 p-4 text-foreground">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-background text-primary ring-1 ring-inset ring-border">
          <Lightbulb size={18} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-sm font-semibold">{t('ai.lesson_check.title', 'Check your understanding')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t('ai.lesson_check.description', 'Practise this lesson with an ungraded question and feedback.')}</p>
        </div>
      </div>
      <button
        type="button"
        disabled={state.isStreaming || state.isWaitingForResponse}
        className="min-h-11 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
        onClick={() => {
          setMode('side')
          dispatch({ type: 'setSidePanelOpen' })
          dispatch({
            type: 'setChatInputValue',
            payload: t('ai.lesson_check.prompt', 'Check my understanding of this lesson. Use only this lesson’s content. Ask one short question at a time and wait for my answer before giving feedback. Explain any mistake and offer a retry. If this lesson does not contain enough information, say so. This is practice only, so do not assign grades.'),
          })
        }}
      >
        {t('ai.lesson_check.open', 'Practise with Ask AI')}
      </button>
    </section>
  )
}

function AIActivityAsk(props: AIActivityAskProps) {
  const { t } = useTranslation()
  const tutor = useLessonTutor(props.orgUuid, props.activity.activity_uuid)
  const guided = tutor.options?.mode === 'guided'
  const is_ai_feature_enabled = useGetAIFeatures({ feature: 'activity_ask' })
  const [isButtonAvailable, setIsButtonAvailable] = React.useState(false)
  const dispatchAIChatBot = useAIChatBotDispatch() as any
  const { mode } = useAIPanelMode()
  const { track } = useLHAnalytics('learner')

  useEffect(() => {
    if (is_ai_feature_enabled) {
      setIsButtonAvailable(true)
    }
  }, [is_ai_feature_enabled])

  const handleOpenAI = () => {
    track(AnalyticsEvent.AiAssistantOpened, { surface: 'activity' })
    if (mode === 'hover') {
      dispatchAIChatBot({ type: 'setIsModalOpen' })
    } else {
      dispatchAIChatBot({ type: 'setSidePanelOpen' })
    }
  }

  return (
    <>
      {(guided || (isButtonAvailable && !props.guidedOnly && tutor.options?.mode !== 'unavailable')) && (
        <div className={guided ? '' : 'hidden sm:block'}>
          <ActivityChatMessageBox activity={props.activity} orgUuid={props.orgUuid} />
          <button
            type="button"
            onClick={handleOpenAI}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-primary py-2 ps-2 pe-4 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="inline-flex size-7 items-center justify-center rounded-full bg-white">
              <Image width={18} src={studytomyIcon} alt="" />
            </span>
            <span>{guided ? t('ai.guided.open', 'Lesson guidance') : t('ai.ask_ai')}</span>
          </button>
        </div>
      )}
    </>
  )
}

export type AIMessage = {
  sender: string
  message: any
  type: 'ai' | 'user'
  /** What the answer was given to read, as the server described it. */
  sources?: AnswerSource[]
}

const iconButton = 'inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring sm:size-9'

/** The panel's title row: the Studytomy mark, what the assistant reads, and window controls. */
function AssistantHeader({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary ring-1 ring-inset ring-border">
          <Image width={22} src={studytomyIcon} alt="" />
          {busy && <span aria-hidden="true" className="absolute -bottom-0.5 -end-0.5 size-2.5 rounded-full bg-ring ring-2 ring-background motion-safe:animate-pulse" />}
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-bold leading-tight text-foreground">{t('ai.assistant.title', 'Study assistant')}</h2>
          <p className="truncate text-xs text-muted-foreground">{t('ai.assistant.subtitle', 'Answers from this lesson')}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-0.5">{children}</div>
    </div>
  )
}

function UserMessage({ text }: { text: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex justify-end">
      <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-ee-md bg-primary px-3.5 py-2 text-[15px] leading-6 text-primary-foreground [overflow-wrap:anywhere]">
        <span className="sr-only">{t('ai.assistant.you_asked', 'You asked:')} </span>
        <bdi>{text}</bdi>
      </p>
    </div>
  )
}

/** An answer reads as plain text on the page, with its sources in a quiet footer. */
function AnswerMessage({ text, sources, isStreaming = false }: { text: string; sources?: AnswerSource[]; isStreaming?: boolean }) {
  const { t } = useTranslation()
  const citations = React.useMemo(() => answerCitations(text, sources), [text, sources])
  return (
    <article className="min-w-0" aria-label={t('ai.assistant.answer_label', 'Answer')}>
      <AIMarkdownRenderer content={text} theme="light" isStreaming={isStreaming} citations={citations} />
      {!isStreaming && <AIAnswerSources citations={citations} />}
    </article>
  )
}

function ThinkingIndicator() {
  const { t } = useTranslation()
  return (
    <div role="status" className="flex items-center gap-2 py-1 text-sm text-muted-foreground">
      <span className="flex items-center gap-1" aria-hidden="true">
        {[0, 0.15, 0.3].map((delay) => (
          <motion.span
            key={delay}
            className="size-1.5 rounded-full bg-primary/60"
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut', delay }}
          />
        ))}
      </span>
      {t('ai.assistant.reading', 'Reading the lesson…')}
    </div>
  )
}

/** Everything between the header and the question box: the turns, or a friendly start. */
function ChatConversation({ sendMessage, wide = false }: { sendMessage: (_message: string) => void; wide?: boolean }) {
  const { t } = useTranslation()
  const state = useAIChatBot() as AIChatBotStateTypes
  const busy = state.isWaitingForResponse || state.isStreaming
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      const node = container.current
      if (node) node.scrollTo({ top: node.scrollHeight - node.clientHeight, behavior: 'smooth' })
    }, 50)
    return () => clearTimeout(timer)
  }, [state.messages, state.streamingContent, state.followUpSuggestions])

  const empty = state.messages.length === 0 && !state.isStreaming && !state.error.isError
  return (
    <div
      ref={container}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-4 pe-1 [scrollbar-width:thin]"
    >
      <div className={`flex min-h-full flex-col ${wide ? 'mx-auto w-full max-w-2xl' : ''}`}>
        {empty ? <ChatEmptyState sendMessage={sendMessage} wide={wide} /> : (
          <div className="space-y-5" role="log" aria-live="polite" aria-busy={busy}
            aria-label={t('ai.assistant.conversation', 'Conversation with the study assistant')}>
            {state.messages.map((message: AIMessage, index: number) => (
              <motion.div
                key={`msg-${index}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                {message.sender === 'ai'
                  ? <AnswerMessage text={message.message} sources={message.sources} />
                  : <UserMessage text={message.message} />}
              </motion.div>
            ))}
            {state.isStreaming && !state.streamingContent && <ThinkingIndicator />}
            {state.isStreaming && state.streamingContent && (
              <AnswerMessage text={state.streamingContent} sources={state.streamingSources} isStreaming />
            )}
            {!state.isStreaming && state.isLoadingFollowUps && state.followUpSuggestions.length === 0 && (
              <p role="status" className="text-xs text-muted-foreground">
                {t('ai.assistant.loading_follow_ups', 'Finding questions to ask next…')}
              </p>
            )}
            {!state.isStreaming && state.followUpSuggestions.length > 0 && (
              <AIFollowUpSuggestions
                suggestions={state.followUpSuggestions}
                onSuggestionClick={sendMessage}
                disabled={busy}
              />
            )}
          </div>
        )}
        {state.error.isError && (
          <div role="alert" className="mt-4 flex gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 text-sm">
            <AlertTriangle size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-destructive" />
            <div className="min-w-0">
              <p className="font-semibold text-foreground">{t('ai.assistant.error_title', 'That answer did not come through')}</p>
              <p className="mt-0.5 text-muted-foreground [overflow-wrap:anywhere]">{state.error.error_message}</p>
              <p className="mt-1 text-muted-foreground">{t('ai.assistant.error_retry', 'Your question is back in the box below, so you can send it again.')}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function ChatEmptyState({ sendMessage, wide }: { sendMessage: (_message: string) => void; wide: boolean }) {
  const { t } = useTranslation()
  const session = useLHSession() as any
  const user = session?.data?.user
  const name = user?.first_name || user?.username
  const prompts = [
    { icon: BookOpenText, text: t('ai.about_question') },
    { icon: NotebookTabs, text: t('ai.flashcards_question') },
    { icon: Lightbulb, text: t('ai.examples_question') },
  ]
  return (
    <div className="my-auto py-2">
      <Image width={44} src={studytomyIcon} alt="" className="rounded-xl" />
      <h3 className="mt-3 text-lg font-bold leading-snug text-foreground">
        {name
          ? t('ai.assistant.greeting_name', 'Hi {{name}}! What would you like to understand?', { name })
          : t('ai.assistant.greeting', 'Hi! What would you like to understand?')}
      </h3>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        {t('ai.assistant.intro', 'Ask anything about this lesson. Each answer shows the lesson it comes from.')}
      </p>
      <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t('ai.assistant.try_asking', 'Try asking')}
      </p>
      <ul className={`mt-2 grid gap-2 ${wide ? 'sm:grid-cols-3' : ''}`}>
        {prompts.map(({ icon: Icon, text }) => (
          <li key={text}>
            <button
              type="button"
              onClick={() => sendMessage(text)}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5 text-start text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
            >
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                <Icon size={16} aria-hidden="true" />
              </span>
              <span>{text}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The question box. Enter sends; while an answer streams, the button stops it. */
function ChatComposer({ sendMessage, stopMessage, wide = false }: {
  sendMessage: (_message: string) => void
  stopMessage: () => void
  wide?: boolean
}) {
  const { t } = useTranslation()
  const fieldId = useId()
  const noteId = useId()
  const state = useAIChatBot() as AIChatBotStateTypes
  const dispatch = useAIChatBotDispatch() as any
  const busy = state.isWaitingForResponse || state.isStreaming
  const value: string = state.chatInputValue ?? ''

  return (
    <form
      className={`border-t border-border pt-3 ${wide ? 'mx-auto w-full max-w-2xl' : ''}`}
      onSubmit={(event) => {
        event.preventDefault()
        if (!busy) void sendMessage(value)
      }}
    >
      <label htmlFor={fieldId} className="sr-only">{t('ai.ask_ai_placeholder')}</label>
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-background p-1.5 ps-4 transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-ring/40">
        <input
          id={fieldId}
          type="text"
          autoComplete="off"
          value={value}
          disabled={busy}
          aria-describedby={noteId}
          placeholder={t('ai.ask_ai_placeholder')}
          onChange={(event) => dispatch({ type: 'setChatInputValue', payload: event.currentTarget.value })}
          className="min-w-0 flex-1 bg-transparent py-2 text-[15px] text-foreground outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:text-muted-foreground"
        />
        {busy ? (
          <button type="button" onClick={stopMessage}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-muted px-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-border focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring">
            <Square size={12} aria-hidden="true" className="fill-current" />
            {t('ai.stop_response', 'Stop')}
          </button>
        ) : (
          <button type="submit" disabled={!value.trim()} aria-label={t('ai.send_message', 'Send message')}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:bg-muted disabled:text-muted-foreground">
            <ArrowUp size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      <p id={noteId} className="mt-1.5 px-1 text-[11px] leading-4 text-muted-foreground">
        {t('ai.assistant.disclaimer', 'The assistant can make mistakes. Check important points against your lesson.')}
      </p>
    </form>
  )
}

type ActivityChatMessageBoxProps = AIActivityAskProps

function ActivityChatMessageBox(props: ActivityChatMessageBoxProps) {
  const { t } = useTranslation()
  const tutor = useLessonTutor(props.orgUuid, props.activity.activity_uuid)
  const session = useLHSession() as any
  const access_token = session?.data?.tokens?.access_token;
  const aiChatBotState = useAIChatBot() as AIChatBotStateTypes
  const dispatchAIChatBot = useAIChatBotDispatch() as any
  const { setMode } = useAIPanelMode()

  const { sendMessage, stopMessage } = useActivityChat(props.activity.activity_uuid, access_token)
  const busy = aiChatBotState.isWaitingForResponse || aiChatBotState.isStreaming

  useEffect(() => {
    if (!aiChatBotState.isModalOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [aiChatBotState.isModalOpen])

  function closeModal() {
    stopMessage()
    dispatchAIChatBot({ type: 'setIsModalClose' })
    dispatchAIChatBot({ type: 'setFullscreen', payload: false })
  }

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {aiChatBotState.isModalOpen && (
          <motion.div
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-0 z-[9999] flex items-end justify-center"
            style={{ pointerEvents: 'none' }}
          >
            <div
              role="dialog"
              aria-label={t('ai.assistant.title', 'Study assistant')}
              style={{ pointerEvents: 'auto' }}
              className={`fixed bottom-4 left-1/2 z-[10000] flex w-[calc(100%-16px)] -translate-x-1/2 flex-col rounded-2xl border border-border bg-background p-4 text-foreground shadow-xl max-md:bottom-[calc(var(--lh-mobile-nav-h)+8px)] ${
                aiChatBotState.isFullscreen ? 'h-[85vh] max-w-5xl' : 'h-[min(70vh,560px)] max-w-3xl'
              }`}
            >
              <AssistantHeader busy={busy}>
                <button
                  type="button"
                  onClick={() => {
                    setMode('side')
                    dispatchAIChatBot({ type: 'switchToSideMode' })
                  }}
                  className={iconButton}
                  aria-label={t('ai.switch_to_side_mode')}
                  title={t('ai.switch_to_side_mode')}
                >
                  <PanelRightOpen size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => dispatchAIChatBot({ type: 'toggleFullscreen' })}
                  className={iconButton}
                  aria-label={aiChatBotState.isFullscreen ? t('ai.exit_fullscreen') : t('ai.fullscreen')}
                  title={aiChatBotState.isFullscreen ? t('ai.exit_fullscreen') : t('ai.fullscreen')}
                >
                  {aiChatBotState.isFullscreen ? <Minimize2 size={18} aria-hidden="true" /> : <Maximize2 size={18} aria-hidden="true" />}
                </button>
                <button type="button" aria-label={t('ai.guided.closePanel', 'Close AI panel')} className={iconButton} onClick={closeModal}>
                  <X size={18} aria-hidden="true" />
                </button>
              </AssistantHeader>
              {tutor.options?.mode === 'legacy' ? <>
                <ChatConversation sendMessage={sendMessage} wide />
                <ChatComposer sendMessage={sendMessage} stopMessage={stopMessage} wide />
              </> : <div className="flex min-h-0 flex-1 flex-col pt-4">
                <LessonTutorContent tutor={tutor} activityUuid={props.activity.activity_uuid} />
              </div>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}

type AISidePanelProps = AIActivityAskProps

// Inline sticky side panel that sits next to content
function AISidePanelInline(props: AISidePanelProps) {
  const { t } = useTranslation()
  const tutor = useLessonTutor(props.orgUuid, props.activity.activity_uuid)
  const session = useLHSession() as any
  const access_token = session?.data?.tokens?.access_token
  const aiChatBotState = useAIChatBot() as AIChatBotStateTypes
  const dispatchAIChatBot = useAIChatBotDispatch() as any
  const { setMode } = useAIPanelMode()
  const isInitialRender = useRef(true)
  const [isSecondaryBarVisible, setIsSecondaryBarVisible] = React.useState(false)
  const isPhone = useIsPhone()

  const { sendMessage, stopMessage } = useActivityChat(props.activity.activity_uuid, access_token)
  const busy = aiChatBotState?.isWaitingForResponse || aiChatBotState?.isStreaming

  // Mark initial render complete after mount
  useEffect(() => {
    const timer = setTimeout(() => {
      isInitialRender.current = false
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  // Track when the secondary bar becomes visible (when activity-info-section scrolls out of view)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSecondaryBarVisible(!entry.isIntersecting)
      },
      {
        threshold: [0, 0.1, 1],
        rootMargin: '-80px 0px 0px 0px'
      }
    )

    const mainActivityInfo = document.querySelector('.activity-info-section')
    if (mainActivityInfo) {
      observer.observe(mainActivityInfo)
    }

    return () => {
      if (mainActivityInfo) {
        observer.unobserve(mainActivityInfo)
      }
    }
  }, [])

  // Don't render if side panel is not open
  if (!aiChatBotState?.isSidePanelOpen) {
    return null
  }

  function closeSidePanel() {
    stopMessage()
    dispatchAIChatBot({ type: 'setSidePanelClose' })
  }

  // Adjust top position based on secondary bar visibility
  const topPosition = isSecondaryBarVisible ? '144px' : '80px'
  const panelHeight = isSecondaryBarVisible ? 'calc(100vh - 220px)' : 'calc(100vh - 160px)'

  return (
    <MotionConfig reducedMotion="user">
      <motion.aside
        aria-label={t('ai.assistant.title', 'Study assistant')}
        initial={isInitialRender.current ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={isInitialRender.current ? { duration: 0 } : { duration: 0.2, ease: 'easeOut' }}
        style={{
          ...(isPhone
            ? { height: 'min(70dvh, 560px)' }
            : { height: panelHeight, top: topPosition }),
        }}
        className={`${
          isPhone
            ? 'fixed inset-x-2 bottom-[calc(var(--lh-mobile-nav-h)+8px)] z-[9998] shadow-xl'
            : 'sticky w-[400px] shrink-0 shadow-sm'
        } flex flex-col rounded-2xl border border-border bg-background p-4 text-foreground transition-[top,height] duration-300`}
      >
        <AssistantHeader busy={busy}>
          <button
            type="button"
            onClick={() => {
              setMode('hover')
              dispatchAIChatBot({ type: 'switchToHoverMode' })
            }}
            className={iconButton}
            aria-label={t('ai.switch_to_hover_mode')}
            title={t('ai.switch_to_hover_mode')}
          >
            <PanelTop size={18} aria-hidden="true" />
          </button>
          <button type="button" aria-label={t('ai.guided.closePanel', 'Close AI panel')} className={iconButton} onClick={closeSidePanel}>
            <X size={18} aria-hidden="true" />
          </button>
        </AssistantHeader>
        {tutor.options?.mode === 'legacy' ? <>
          <ChatConversation sendMessage={sendMessage} />
          <ChatComposer sendMessage={sendMessage} stopMessage={stopMessage} />
        </> : <div className="flex min-h-0 flex-1 flex-col pt-4">
          <LessonTutorContent tutor={tutor} activityUuid={props.activity.activity_uuid} />
        </div>}
      </motion.aside>
    </MotionConfig>
  )
}

// Type for AI panel display mode
export type AIPanelMode = 'side' | 'hover'

// Context for AI panel mode
const AIPanelModeContext = React.createContext<{
  mode: AIPanelMode
  setMode: (mode: AIPanelMode) => void
}>({
  mode: 'side',
  setMode: () => {},
})

export function useAIPanelMode() {
  return React.useContext(AIPanelModeContext)
}

// Hook to manage side panel localStorage persistence
export function useAISidePanelPersistence() {
  const aiChatBotState = useAIChatBot() as AIChatBotStateTypes
  const dispatchAIChatBot = useAIChatBotDispatch() as any
  const isInitialMount = useRef(true)
  const [mode, setModeState] = React.useState<AIPanelMode>('side')

  // Restore state from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && isInitialMount.current) {
      // Restore mode preference first
      const savedMode = localStorage.getItem('aiPanelMode') as AIPanelMode
      const restoredMode = (savedMode === 'side' || savedMode === 'hover') ? savedMode : 'side'
      setModeState(restoredMode)

      // Only restore panel open state if mode is 'side'
      if (restoredMode === 'side') {
        const savedState = localStorage.getItem('aiSidePanelOpen')
        if (savedState === 'true') {
          dispatchAIChatBot({ type: 'setSidePanelOpen' })
        }
      }
      isInitialMount.current = false
    }
  }, [dispatchAIChatBot])

  // Save side panel state to localStorage when it changes (only in side mode)
  useEffect(() => {
    if (typeof window !== 'undefined' && !isInitialMount.current && mode === 'side') {
      localStorage.setItem('aiSidePanelOpen', aiChatBotState?.isSidePanelOpen?.toString() || 'false')
    }
  }, [aiChatBotState?.isSidePanelOpen, mode])

  const setMode = (newMode: AIPanelMode) => {
    setModeState(newMode)
    if (typeof window !== 'undefined') {
      localStorage.setItem('aiPanelMode', newMode)
    }
  }

  return { mode, setMode }
}

// Wrapper component - provides mode context and handles persistence
export function AISidePanelContentWrapper({ children }: { children: React.ReactNode }) {
  const { mode, setMode } = useAISidePanelPersistence()
  return (
    <AIPanelModeContext.Provider value={{ mode, setMode }}>
      {children}
    </AIPanelModeContext.Provider>
  )
}

// Export the inline panel for use in activity.tsx
export { AISidePanelInline }

export default AIActivityAsk
