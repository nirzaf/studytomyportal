import React from 'react'
import YouTube from 'react-youtube'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { playbackPreferenceKey, videoPlaybackStorage } from './playbackPreferences'
import { useOrg } from '@components/Contexts/OrgContext'
import { getUriWithOrg } from '@services/config/config'
import { getCourseThumbnailMediaDirectory } from '@services/media/media'
import LearnHousePlayer, { type PlayerNavItem } from './LearnHousePlayer'
import VideoChapters from './VideoChapters'
import VideoTranscript, { type TranscriptTrack } from './VideoTranscript'
import AdaptiveAttemptPanel from '@components/Objects/Activities/AdaptiveAttemptPanel'
import { Button } from '@components/ui/button'
import {
  checkpointAcknowledgementKey,
  firstUnacknowledgedCheckpointAtOrBefore,
  nextCrossedCheckpoint,
  readAcknowledgedCheckpoints,
  readInteractiveVideoCheckpoints,
  saveAcknowledgedCheckpoints,
  type InteractiveVideoCheckpoint,
} from './interactiveCheckpoints'
import { positiveIntParam } from '@/lib/copilot/sources'
import { useVideoProgress } from '@services/analytics/useVideoProgress'
import {
  isActivityHlsReady,
  resolveActivityVideoSource,
  resolveHlsThumbnails,
  resolveRenderedVideoPoster,
  type RenderedVideoMeta,
  resolveActivityCaptions,
  resolveActivityChapters,
  resolveAdjacentActivities,
  spriteFrameStyle,
} from './videoSource'

interface VideoDetails {
  startTime?: number
  endTime?: number | null
  autoplay?: boolean
  muted?: boolean
}

interface NeighborActivity {
  activity_uuid?: string
  name?: string
  published?: boolean
  is_locked?: boolean
  activity_type?: string
  extra_metadata?: VideoActivityProps['activity']['extra_metadata']
}

interface VideoActivityProps {
  activity: {
    name?: string
    activity_sub_type: string
    activity_uuid: string
    content: {
      filename?: string
      uri?: string
      interactive_checkpoints?: unknown
    }
    details?: VideoDetails
    extra_metadata?: (NonNullable<RenderedVideoMeta['extra_metadata']> & {
      hls?: {
        status?: string
        thumbnails?: {
          url?: string
          interval?: number
          width?: number
          height?: number
          columns?: number
          rows?: number
        } | null
      }
      captions?: {
        enabled?: boolean
        languages?: { code?: string; label?: string; status?: string }[]
      } | null
      chapters?: { status?: string; items?: { start?: unknown; title?: unknown }[] } | null
    }) | null
  }
  course: {
    course_uuid: string
    name?: string
    thumbnail_image?: string
    chapters?: { activities?: NeighborActivity[] }[]
  }
  orgUuid?: string
}

const PRACTICE_ONLY = ['practice'] as const

function VideoActivity({ activity, course, orgUuid }: VideoActivityProps) {
  const org = useOrg() as any
  const session = useLHSession()
  const router = useRouter()
  const { t } = useTranslation()
  const [videoEl, setVideoEl] = React.useState<HTMLVideoElement | null>(null)
  const checkpoints = React.useMemo(() => {
    const configured = readInteractiveVideoCheckpoints(activity.content?.interactive_checkpoints) ?? []
    const startTime = Math.max(0, activity.details?.startTime ?? 0)
    const endTime = activity.details?.endTime
    return configured.filter(checkpoint => checkpoint.timestampSeconds >= startTime
      && (typeof endTime !== 'number' || checkpoint.timestampSeconds <= endTime))
  }, [activity.content?.interactive_checkpoints, activity.details?.startTime, activity.details?.endTime])
  const pendingCheckpointRef = React.useRef<InteractiveVideoCheckpoint | null>(null)
  const seenCheckpointsRef = React.useRef<Set<string>>(new Set())
  const lastCheckpointTimeRef = React.useRef<number | null>(null)
  const checkpointHeadingRef = React.useRef<HTMLHeadingElement | null>(null)
  const youtubePlayerRef = React.useRef<any>(null)
  const chapters = React.useMemo(() => resolveActivityChapters(activity), [activity])
  const resolvedOrgUuid = orgUuid || org?.org_uuid
  const [videoId, setVideoId] = React.useState('')
  // `?t=<seconds>` opens the video at a moment, e.g. from a copilot citation.
  // The player reads its start time when it initializes on the client; no
  // markup depends on it, so reading the URL during render is hydration-safe.
  const linkedStart = typeof window !== 'undefined' ? positiveIntParam(window.location.search, 't') : null
  const preferenceKey = playbackPreferenceKey({
    learnerUuid: session?.status === 'authenticated' ? session.data?.user?.user_uuid : undefined,
    orgUuid: resolvedOrgUuid,
    courseUuid: course.course_uuid,
    activityUuid: activity.activity_uuid,
    filename: activity.content?.filename,
  })
  const checkpointStateKey = JSON.stringify([activity.activity_uuid, preferenceKey, checkpoints])
  const [checkpointState, setCheckpointState] = React.useState<{
    key: string
    pending: InteractiveVideoCheckpoint | null
    practiceComplete: boolean
  } | null>(null)
  const pendingCheckpoint = checkpointState?.key === checkpointStateKey ? checkpointState.pending : null
  const checkpointPracticeComplete = checkpointState?.key === checkpointStateKey && checkpointState.practiceComplete
  const checkpointStorageKey = checkpointAcknowledgementKey(preferenceKey)
  const checkpointIds = React.useMemo(() => new Set(checkpoints.map(checkpoint => checkpoint.id)), [checkpoints])

  React.useEffect(() => {
    seenCheckpointsRef.current = readAcknowledgedCheckpoints(
      videoPlaybackStorage(), checkpointStorageKey, checkpointIds,
    )
    lastCheckpointTimeRef.current = null
    pendingCheckpointRef.current = null
  }, [activity.activity_uuid, checkpointStorageKey, checkpointIds])

  React.useEffect(() => {
    if (pendingCheckpoint) checkpointHeadingRef.current?.focus()
  }, [pendingCheckpoint])

  const showCheckpoint = React.useCallback((checkpoint: InteractiveVideoCheckpoint, pause: () => void) => {
    if (pendingCheckpointRef.current || seenCheckpointsRef.current.has(checkpoint.id)) return
    seenCheckpointsRef.current.add(checkpoint.id)
    pendingCheckpointRef.current = checkpoint
    lastCheckpointTimeRef.current = checkpoint.timestampSeconds
    setCheckpointState({ key: checkpointStateKey, pending: checkpoint, practiceComplete: false })
    pause()
  }, [checkpointStateKey])

  const primeCheckpointTime = React.useCallback((currentTime: number, pause: () => void) => {
    if (!checkpoints.length || pendingCheckpointRef.current || !Number.isFinite(currentTime)) return
    lastCheckpointTimeRef.current = currentTime
    const missed = firstUnacknowledgedCheckpointAtOrBefore(
      checkpoints, currentTime, seenCheckpointsRef.current,
    )
    if (missed) showCheckpoint(missed, pause)
  }, [checkpoints, showCheckpoint])

  const checkCheckpointTime = React.useCallback((currentTime: number, pause: () => void) => {
    if (!checkpoints.length || pendingCheckpointRef.current || !Number.isFinite(currentTime)) return
    const previous = lastCheckpointTimeRef.current
    if (previous === null) {
      primeCheckpointTime(currentTime, pause)
      return
    }
    if (currentTime < previous) {
      lastCheckpointTimeRef.current = currentTime
      return
    }
    const next = nextCrossedCheckpoint(checkpoints, previous, currentTime, seenCheckpointsRef.current)
    if (!next) {
      lastCheckpointTimeRef.current = currentTime
      return
    }
    showCheckpoint(next, pause)
  }, [checkpoints, primeCheckpointTime, showCheckpoint])

  const continueVideo = React.useCallback(() => {
    saveAcknowledgedCheckpoints(
      videoPlaybackStorage(), checkpointStorageKey, seenCheckpointsRef.current, checkpointIds,
    )
    pendingCheckpointRef.current = null
    setCheckpointState({ key: checkpointStateKey, pending: null, practiceComplete: false })
    if (videoEl) {
      void videoEl.play().catch(() => undefined)
    } else {
      youtubePlayerRef.current?.playVideo?.()
    }
  }, [checkpointIds, checkpointStateKey, checkpointStorageKey, videoEl])

  // Org analytics: video_progress at 25/50/75/100%.
  const { report: reportProgress, complete: completeProgress } = useVideoProgress(
    course?.course_uuid,
    activity?.activity_uuid,
  )
  React.useEffect(() => {
    if (!videoEl) return
    const onTimeUpdate = () => reportProgress(videoEl.currentTime, videoEl.duration)
    videoEl.addEventListener('timeupdate', onTimeUpdate)
    videoEl.addEventListener('ended', completeProgress)
    return () => {
      videoEl.removeEventListener('timeupdate', onTimeUpdate)
      videoEl.removeEventListener('ended', completeProgress)
    }
  }, [videoEl, reportProgress, completeProgress])

  React.useEffect(() => {
    if (!videoEl || !checkpoints.length) return
    const setInitialTime = () => primeCheckpointTime(videoEl.currentTime, () => videoEl.pause())
    const onCheckpointTime = () => checkCheckpointTime(videoEl.currentTime, () => videoEl.pause())
    videoEl.addEventListener('loadedmetadata', setInitialTime)
    videoEl.addEventListener('timeupdate', onCheckpointTime)
    videoEl.addEventListener('seeked', onCheckpointTime)
    if (videoEl.readyState >= 1) setInitialTime()
    return () => {
      videoEl.removeEventListener('loadedmetadata', setInitialTime)
      videoEl.removeEventListener('timeupdate', onCheckpointTime)
      videoEl.removeEventListener('seeked', onCheckpointTime)
    }
  }, [videoEl, checkpoints.length, checkCheckpointTime, primeCheckpointTime])

  // The YouTube iframe has no timeupdate event: sample its position while it
  // plays.
  const youtubePoll = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const stopYoutubePoll = React.useCallback(() => {
    if (youtubePoll.current) clearInterval(youtubePoll.current)
    youtubePoll.current = null
  }, [])
  React.useEffect(() => stopYoutubePoll, [stopYoutubePoll])
  const onYoutubeStateChange = (event: { data: number; target: any }) => {
    stopYoutubePoll()
    if (event.data === 0) {
      completeProgress()
      return
    }
    if (event.data !== 1) return
    const player = event.target
    youtubePlayerRef.current = player
    const sample = () => {
      Promise.all([player?.getCurrentTime?.(), player?.getDuration?.()])
        .then(([time, duration]) => {
          const currentTime = Number(time)
          reportProgress(currentTime, Number(duration))
          checkCheckpointTime(currentTime, () => {
            player?.pauseVideo?.()
            stopYoutubePoll()
          })
        })
        .catch(() => {})
    }
    sample()
    youtubePoll.current = setInterval(sample, checkpoints.length ? 500 : 2000)
  }

  React.useEffect(() => {
    if (activity?.content?.uri) {
      var getYouTubeID = require('get-youtube-id')
      setVideoId(getYouTubeID(activity.content.uri))
    }
  }, [activity, org])

  // Prefer adaptive HLS once transcoding is ready; otherwise fall back to the
  // (optimized) progressive MP4 so playback always works.
  const hlsReady = isActivityHlsReady(activity)

  const captions = resolveActivityCaptions(activity, {
    orgUuid: resolvedOrgUuid,
    courseUuid: course.course_uuid,
    activityUuid: activity.activity_uuid,
  })
  const transcriptKey = JSON.stringify([
    activity.activity_uuid, activity.content?.filename, preferenceKey,
    hlsReady, linkedStart, captions.map(({ url }) => url),
  ])
  const [transcript, setTranscript] = React.useState<{ key: string; tracks: TranscriptTrack[] }>()
  const publishTranscript = React.useCallback((tracks: TranscriptTrack[]) => {
    setTranscript({ key: transcriptKey, tracks })
  }, [transcriptKey])

  // Previous / next activities for the paused screen. Video neighbours show a
  // frame from their storyboard; anything else falls back to the course
  // thumbnail.
  const { prevItem, nextItem } = React.useMemo(() => {
    const cleanCourse = course?.course_uuid?.replace('course_', '')
    const base = getUriWithOrg(org?.slug, '') + `/course/${cleanCourse}/activity/`
    const courseThumb = course?.thumbnail_image
      ? getCourseThumbnailMediaDirectory(resolvedOrgUuid, course.course_uuid, course.thumbnail_image)
      : null
    const toItem = (a: NeighborActivity, label: string): PlayerNavItem => {
      const sprite = isActivityHlsReady(a)
        ? resolveHlsThumbnails(a, {
            orgUuid: resolvedOrgUuid,
            courseUuid: course?.course_uuid,
            activityUuid: a.activity_uuid || '',
          })
        : null
      return {
        label,
        title: a.name || '',
        previewStyle: sprite ? spriteFrameStyle(sprite) : null,
        imageUrl: a.published === true && a.is_locked === false
          ? resolveRenderedVideoPoster(a, {
              orgUuid: resolvedOrgUuid,
              courseUuid: course?.course_uuid || '',
              activityUuid: a.activity_uuid || '',
            }) || courseThumb
          : courseThumb,
        onSelect: () => router.push(base + (a.activity_uuid || '').replace('activity_', '')),
      }
    }
    const { prev, next } = resolveAdjacentActivities(course, activity.activity_uuid)
    return {
      prevItem: prev ? toItem(prev, t('common.previous')) : null,
      nextItem: next
        ? toItem(next, t('common.next'))
        : {
            label: t('course.finish_course', 'Finish course'),
            title: course?.name || '',
            imageUrl: courseThumb,
            onSelect: () => router.push(base + 'end'),
          },
    }
  }, [course, activity.activity_uuid, org?.slug, resolvedOrgUuid, router, t])

  const videoSource = resolveActivityVideoSource({
    hlsReady,
    orgUuid: resolvedOrgUuid,
    courseUuid: course?.course_uuid,
    activityUuid: activity.activity_uuid,
    filename: activity.content?.filename,
  })

  return (
    <div className="w-full max-w-full">
      {activity && (
        <>
          {activity.activity_sub_type === 'SUBTYPE_VIDEO_HOSTED' && (
            // lh-video-bleed: square corners on phones, where the page runs the
            // video edge to edge (player.css).
            <div className="w-full lh-video-bleed">
              <div className="relative w-full aspect-video">
                {(() => {
                  const { src, isHls } = videoSource
                  const thumbnails = isHls
                    ? resolveHlsThumbnails(activity, {
                        orgUuid: resolvedOrgUuid,
                        courseUuid: course?.course_uuid,
                        activityUuid: activity.activity_uuid,
                      })
                    : null
                  // Always compute the progressive MP4 URL so the player can fall
                  // back to it if the HLS source errors (partial/broken transcode).
                  const fallbackSrc = isHls
                    ? resolveActivityVideoSource({
                        hlsReady: false,
                        orgUuid: resolvedOrgUuid,
                        courseUuid: course?.course_uuid,
                        activityUuid: activity.activity_uuid,
                        filename: activity.content?.filename,
                      }).src
                    : undefined
                  return src ? (
                    <LearnHousePlayer
                      key={JSON.stringify([src, preferenceKey, linkedStart])}
                      src={src}
                      title={activity.name}
                      poster={resolveRenderedVideoPoster(activity, {
                        orgUuid: resolvedOrgUuid,
                        courseUuid: course.course_uuid,
                        activityUuid: activity.activity_uuid,
                      })}
                      ambient
                      prevItem={prevItem}
                      nextItem={nextItem}
                      isHls={isHls}
                      fallbackSrc={fallbackSrc}
                      details={activity.details}
                      linkedStart={linkedStart ?? undefined}
                      playbackPreferenceKey={preferenceKey}
                      thumbnails={thumbnails}
                      captions={captions}
                      onTranscriptTracks={publishTranscript}
                      chapters={chapters}
                      onVideoElement={setVideoEl}
                    />
                  ) : null
                })()}
              </div>
              {videoSource.src && captions.length > 0 && (
                <VideoTranscript
                  key={transcriptKey}
                  tracks={transcript?.key === transcriptKey ? transcript.tracks : null}
                  video={videoEl}
                  startTime={activity.details?.startTime}
                  endTime={activity.details?.endTime}
                />
              )}
              {chapters.length > 0 && (
                <VideoChapters
                  chapters={chapters}
                  video={videoEl}
                  heading={t('activities.video_chapters', 'Chapters')}
                  thumbnails={
                    hlsReady
                      ? resolveHlsThumbnails(activity, {
                          orgUuid: resolvedOrgUuid,
                          courseUuid: course?.course_uuid,
                          activityUuid: activity.activity_uuid,
                        })
                      : null
                  }
                />
              )}
            </div>
          )}
          {activity.activity_sub_type === 'SUBTYPE_VIDEO_YOUTUBE' && (
            <div className="w-full">
              <div className="relative w-full aspect-video overflow-hidden rounded-[20px] ring-1 ring-white/10 max-sm:rounded-none max-sm:ring-0">
                <YouTube
                  className="w-full h-full"
                  opts={{
                    width: '100%',
                    height: '100%',
                    playerVars: {
                      autoplay: activity.details?.autoplay ? 1 : 0,
                      mute: activity.details?.muted ? 1 : 0,
                      start: activity.details?.startTime || 0,
                      end: activity.details?.endTime || undefined,
                      controls: 1,
                      modestbranding: 1,
                      rel: 0
                    },
                  }}
                  videoId={videoId}
                  onReady={(event) => {
                    youtubePlayerRef.current = event.target
                    if (activity.details?.startTime) {
                      event.target.seekTo(activity.details.startTime, true)
                    }
                    Promise.resolve(event.target?.getCurrentTime?.()).then((time) => {
                      if (Number.isFinite(Number(time))) {
                        primeCheckpointTime(Number(time), () => event.target?.pauseVideo?.())
                      }
                    }).catch(() => undefined)
                  }}
                  onStateChange={onYoutubeStateChange}
                />
              </div>
            </div>
          )}
        </>
      )}
      {pendingCheckpoint && <section className="my-4 space-y-3 rounded-xl border border-border bg-card p-4 text-card-foreground"
        aria-labelledby="interactive-video-checkpoint-heading">
        <h2 id="interactive-video-checkpoint-heading" ref={checkpointHeadingRef} tabIndex={-1} className="text-base font-semibold outline-none">
          {t('video.checkpoint_heading', 'Checkpoint {{current}} of {{total}}', {
            current: checkpoints.findIndex(checkpoint => checkpoint.id === pendingCheckpoint.id) + 1,
            total: checkpoints.length,
          })}
        </h2>
        <p className="text-sm">
          {t('video.checkpoint_paused', 'The video is paused. Try an approved lesson practice question, or continue without answering.')}
        </p>
        {pendingCheckpoint.timeLimitSeconds !== null && <p className="text-sm text-muted-foreground">
          {t('video.checkpoint_timer_note', 'The {{seconds}}-second timer is a guide. When it ends, your answer is not submitted or marked wrong.', {
            seconds: pendingCheckpoint.timeLimitSeconds,
          })}
        </p>}
        <AdaptiveAttemptPanel
          orgUuid={resolvedOrgUuid}
          activityUuid={activity.activity_uuid}
          purposes={PRACTICE_ONLY}
          presentation="checkpoint"
          timeLimitSeconds={pendingCheckpoint.timeLimitSeconds}
          onCompleted={() => setCheckpointState(current => current?.key === checkpointStateKey
            ? { ...current, practiceComplete: true } : current)}
        />
        {checkpointPracticeComplete && <p role="status" className="text-sm">
          {t('video.checkpoint_practice_saved', 'Your supported practice response was saved.')}
        </p>}
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" className="min-h-11" onClick={continueVideo}>
            {t('video.continue_after_checkpoint', 'Continue video')}
          </Button>
          <p className="text-xs text-muted-foreground">
            {t('video.checkpoint_formative_note', 'Practice is formative and does not change your formal grades or independent mastery.')}
          </p>
        </div>
      </section>}
    </div>
  )
}

export default VideoActivity
