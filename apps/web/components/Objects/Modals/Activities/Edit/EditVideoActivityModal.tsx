'use client'
import React, { useEffect, useRef, useState } from 'react'
import BarLoader from 'react-spinners/BarLoader'
import { PlayCircle, Upload, YoutubeLogo, Sparkle } from '@phosphor-icons/react'
import { constructAcceptValue } from '@/lib/constants'
import CaptionsSettings, {
  type CaptionsValue,
  EMPTY_CAPTIONS,
} from '@components/Objects/Activities/Video/CaptionsSettings'
import ChaptersSettings, { type ChaptersMeta } from '@components/Objects/Activities/Video/ChaptersSettings'
import {
  getActivity,
  updateHostedVideoActivity,
  updateExternalVideoActivity,
  updateVideoCaptions,
  uploadVideoCaptionTrack,
} from '@services/courses/activities'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import toast from 'react-hot-toast'
import { mutate } from 'swr'
import { useTranslation } from 'react-i18next'

const SUPPORTED_FILES = constructAcceptValue(['mp4', 'webm'])

interface StoredCaptionTrack {
  code: string
  label?: string
  status?: string
  source?: string
}

interface VideoDetails {
  startTime: number
  endTime: number | null
  autoplay: boolean
  muted: boolean
}

interface EditVideoActivityModalProps {
  activity: any
  courseUuid?: string
  orgSlug?: string
  onClose: () => void
}

function EditVideoActivityModal({ activity, onClose }: EditVideoActivityModalProps) {
  const { t } = useTranslation()
  const session = useLHSession() as any
  const access_token = session?.data?.tokens?.access_token
  const isYouTube = activity.activity_sub_type === 'SUBTYPE_VIDEO_YOUTUBE'

  const [name, setName] = useState(activity.name || '')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoDetails, setVideoDetails] = useState<VideoDetails>({
    startTime: 0,
    endTime: null,
    autoplay: false,
    muted: false,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // --- AI captions state (hosted video only) ---
  const [captions, setCaptions] = useState<CaptionsValue>(EMPTY_CAPTIONS)
  const [capStatus, setCapStatus] = useState<string | null>(null)
  const [isSavingCaptions, setIsSavingCaptions] = useState(false)
  const [chaptersMeta, setChaptersMeta] = useState<ChaptersMeta | null>(null)
  const [hasReadyCaptions, setHasReadyCaptions] = useState(false)
  const [isPublished, setIsPublished] = useState(Boolean(activity.published))
  const [uploadedTracks, setUploadedTracks] = useState<StoredCaptionTrack[]>([])
  const [captionLanguage, setCaptionLanguage] = useState('')
  const [captionLabel, setCaptionLabel] = useState('')
  const [captionFile, setCaptionFile] = useState<File | null>(null)
  const [isUploadingCaption, setIsUploadingCaption] = useState(false)
  const captionInput = useRef<HTMLInputElement>(null)


  useEffect(() => {
    async function loadActivity() {
      const data = await getActivity(activity.activity_uuid, null, access_token)
      if (data?.details) {
        setVideoDetails({
          startTime: data.details.startTime ?? 0,
          endTime: data.details.endTime ?? null,
          autoplay: data.details.autoplay ?? false,
          muted: data.details.muted ?? false,
        })
      }
      if (data?.content?.uri) {
        setYoutubeUrl(data.content.uri)
      }
      setChaptersMeta(data?.extra_metadata?.chapters || null)
      setIsPublished(Boolean(data?.published ?? activity.published))
      const caps = data?.extra_metadata?.captions
      const tracks: StoredCaptionTrack[] = caps?.languages || []
      const generated = tracks.filter((track) => track.source !== 'upload')
      setUploadedTracks(tracks.filter((track) => track.source === 'upload' && track.status === 'ready'))
      setHasReadyCaptions(tracks.some((track) => track.status === 'ready'))
      setCapStatus(generated.length ? caps.status || null : null)
      setCaptions({
        enabled: Boolean(caps?.enabled && generated.length),
        sourceLang: caps?.source_language || 'auto',
        languages: generated.map((track) => ({
          code: track.code,
          label: track.label || track.code,
          status: track.status,
        })),
      })
      setIsLoading(false)
    }
    loadActivity()
  }, [activity.activity_uuid, activity.published, access_token])

  const saveCaptions = async () => {
    setIsSavingCaptions(true)
    const toastId = toast.loading(t('activities.edit_modal.saving_captions'))
    try {
      const res = await updateVideoCaptions(
        activity.activity_uuid,
        {
          enabled: captions.enabled,
          source_language: captions.sourceLang,
          languages: captions.languages.map((l) => ({ code: l.code, label: l.label })),
        },
        access_token
      )
      if (res?.success === false) {
        toast.error(res?.data?.detail || t('activities.edit_modal.save_captions_failed'), { id: toastId })
      } else {
        toast.success(
          res?.data?.status === 'queued' ? t('activities.edit_modal.captions_queued') : t('activities.edit_modal.caption_settings_saved'),
          { id: toastId }
        )
        const tracks: StoredCaptionTrack[] = res?.data?.languages || []
        setHasReadyCaptions(tracks.some((track) => track.status === 'ready'))
        setCapStatus(tracks.some((track) => track.source !== 'upload') ? res?.data?.status || null : null)
      }
    } catch {
      toast.error(t('activities.edit_modal.save_captions_failed'), { id: toastId })
    } finally {
      setIsSavingCaptions(false)
    }
  }

  const uploadCaption = async () => {
    if (!captionFile || !/^[A-Za-z0-9-]{2,20}$/.test(captionLanguage.trim())) return
    setIsUploadingCaption(true)
    try {
      const res = await uploadVideoCaptionTrack(activity.activity_uuid, {
        file: captionFile,
        language: captionLanguage.trim(),
        label: captionLabel.trim(),
      }, access_token)
      if (!res.success) {
        toast.error(typeof res.data?.detail === 'string' ? res.data.detail : t('activities.edit_modal.caption_upload_failed'))
        return
      }
      const tracks: StoredCaptionTrack[] = res.data.languages
      setUploadedTracks(tracks.filter((track) => track.source === 'upload' && track.status === 'ready'))
      setHasReadyCaptions(true)
      setCaptionFile(null)
      if (captionInput.current) captionInput.current.value = ''
      toast.success(t('activities.edit_modal.caption_uploaded'))
      mutate((key: unknown) => typeof key === 'string' && key.includes('/courses/org_slug/'))
    } catch {
      toast.error(t('activities.edit_modal.caption_upload_failed'))
    } finally {
      setIsUploadingCaption(false)
    }
  }

  const convertToSeconds = (minutes: number, seconds: number) => minutes * 60 + seconds
  const convertFromSeconds = (totalSeconds: number) => ({
    minutes: Math.floor(totalSeconds / 60),
    seconds: totalSeconds % 60,
  })

  const startTimeParts = convertFromSeconds(videoDetails.startTime)
  const endTimeParts = videoDetails.endTime ? convertFromSeconds(videoDetails.endTime) : { minutes: 0, seconds: 0 }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    const toastId = toast.loading(t('activities.edit_modal.updating_video'))
    try {
      let res: any
      if (isYouTube) {
        res = await updateExternalVideoActivity(
          activity.activity_uuid,
          youtubeUrl,
          videoDetails,
          access_token,
          name !== activity.name ? name : undefined,
        )
      } else {
        res = await updateHostedVideoActivity(
          activity.activity_uuid,
          videoDetails,
          access_token,
          name !== activity.name ? name : undefined,
          videoFile,
        )
      }

      if (res?.success === false) {
        toast.error(t('activities.edit_modal.update_video_failed'), { id: toastId })
      } else {
        toast.success(t('activities.edit_modal.video_updated'), { id: toastId })
        mutate((key: string) => typeof key === 'string' && key.includes('/courses/org_slug/'))
        onClose()
      }
    } catch {
      toast.error(t('activities.edit_modal.update_video_failed'), { id: toastId })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <BarLoader color="#6b7280" width={120} />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div
        className="relative flex items-center justify-center h-20 rounded-xl overflow-hidden"
        style={{
          backgroundImage:
            'repeating-linear-gradient(-45deg, transparent, transparent 6px, rgba(196,181,253,0.25) 6px, rgba(196,181,253,0.25) 7px)',
        }}
      >
        <span className="flex items-center gap-2 bg-white nice-shadow rounded-full px-4 py-1.5 text-sm font-medium text-gray-600">
          <PlayCircle size={18} weight="duotone" className="text-violet-400" />
          {isYouTube ? t('activities.edit_modal.youtube_video') : t('activities.edit_modal.hosted_video')}
        </span>
      </div>

      <div className="rounded-xl nice-shadow p-4 space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">{t('activities.modal.activity_name')}</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            type="text"
            required
            placeholder={t('activities.modal.enter_name')}
            className="w-full h-9 px-3 text-sm rounded-lg bg-gray-50 border border-gray-200 outline-none focus:border-gray-300 focus:ring-1 focus:ring-gray-200 transition-colors"
          />
        </div>

        {isYouTube ? (
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">{t('activities.modal.youtube_url')}</label>
            <div className="flex items-center gap-2 text-xs text-gray-400 mb-1">
              <YoutubeLogo size={14} weight="duotone" />
              <span>{t('activities.edit_modal.update_youtube_hint')}</span>
            </div>
            <input
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              type="text"
              required
              placeholder="https://youtube.com/watch?v=..."
              className="w-full h-9 px-3 text-sm rounded-lg bg-gray-50 border border-gray-200 outline-none focus:border-gray-300 focus:ring-1 focus:ring-gray-200 transition-colors"
            />
          </div>
        ) : (
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">{t('activities.edit_modal.replace_video')}</label>
            <div className="flex items-center gap-2 text-xs text-gray-400 mb-1">
              <Upload size={14} weight="duotone" />
              <span>{t('activities.edit_modal.keep_current_video')}</span>
            </div>
            <input
              type="file"
              accept={SUPPORTED_FILES}
              onChange={(e) => setVideoFile(e.target.files?.[0] ?? null)}
              className="w-full text-sm text-gray-500 file:me-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-medium file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200 transition-colors"
            />
          </div>
        )}
      </div>

      <div className="rounded-xl nice-shadow p-4 space-y-4">
        <h3 className="text-sm font-medium text-gray-700">{t('activities.modal.video_settings')}</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500">{t('activities.modal.start_time')}</label>
            <div className="flex gap-2">
              <div className="flex-1">
                <input
                  type="number"
                  min="0"
                  value={startTimeParts.minutes}
                  onChange={(e) => {
                    const minutes = Math.max(0, parseInt(e.target.value) || 0)
                    setVideoDetails({ ...videoDetails, startTime: convertToSeconds(minutes, startTimeParts.seconds) })
                  }}
                  placeholder="0"
                  className="w-full h-9 px-3 text-sm rounded-lg bg-gray-50 border border-gray-200 outline-none focus:border-gray-300 focus:ring-1 focus:ring-gray-200 transition-colors"
                />
                <span className="text-[11px] text-gray-400 mt-0.5 block">{t('activities.modal.min')}</span>
              </div>
              <div className="flex-1">
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={startTimeParts.seconds}
                  onChange={(e) => {
                    const seconds = Math.max(0, Math.min(59, parseInt(e.target.value) || 0))
                    setVideoDetails({ ...videoDetails, startTime: convertToSeconds(startTimeParts.minutes, seconds) })
                  }}
                  placeholder="0"
                  className="w-full h-9 px-3 text-sm rounded-lg bg-gray-50 border border-gray-200 outline-none focus:border-gray-300 focus:ring-1 focus:ring-gray-200 transition-colors"
                />
                <span className="text-[11px] text-gray-400 mt-0.5 block">{t('activities.modal.sec')}</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500">{t('activities.modal.end_time_optional')}</label>
            <div className="flex gap-2">
              <div className="flex-1">
                <input
                  type="number"
                  min="0"
                  value={endTimeParts.minutes}
                  onChange={(e) => {
                    const minutes = Math.max(0, parseInt(e.target.value) || 0)
                    const totalSeconds = convertToSeconds(minutes, endTimeParts.seconds)
                    if (totalSeconds > videoDetails.startTime) {
                      setVideoDetails({ ...videoDetails, endTime: totalSeconds })
                    }
                  }}
                  placeholder="0"
                  className="w-full h-9 px-3 text-sm rounded-lg bg-gray-50 border border-gray-200 outline-none focus:border-gray-300 focus:ring-1 focus:ring-gray-200 transition-colors"
                />
                <span className="text-[11px] text-gray-400 mt-0.5 block">{t('activities.modal.min')}</span>
              </div>
              <div className="flex-1">
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={endTimeParts.seconds}
                  onChange={(e) => {
                    const seconds = Math.max(0, Math.min(59, parseInt(e.target.value) || 0))
                    const totalSeconds = convertToSeconds(endTimeParts.minutes, seconds)
                    if (totalSeconds > videoDetails.startTime) {
                      setVideoDetails({ ...videoDetails, endTime: totalSeconds })
                    }
                  }}
                  placeholder="0"
                  className="w-full h-9 px-3 text-sm rounded-lg bg-gray-50 border border-gray-200 outline-none focus:border-gray-300 focus:ring-1 focus:ring-gray-200 transition-colors"
                />
                <span className="text-[11px] text-gray-400 mt-0.5 block">{t('activities.modal.sec')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-5 pt-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={videoDetails.autoplay}
              onChange={(e) => setVideoDetails({ ...videoDetails, autoplay: e.target.checked })}
              className="rounded border-gray-300 text-black focus:ring-black"
            />
            <span className="text-sm text-gray-600">{t('activities.modal.autoplay')}</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={videoDetails.muted}
              onChange={(e) => setVideoDetails({ ...videoDetails, muted: e.target.checked })}
              className="rounded border-gray-300 text-black focus:ring-black"
            />
            <span className="text-sm text-gray-600">{t('activities.modal.start_muted')}</span>
          </label>
        </div>
      </div>

      {!isYouTube && (
        <div className="space-y-2">
          {(!isPublished || uploadedTracks.length > 0) && (
            <fieldset disabled={isUploadingCaption || isSavingCaptions || isSubmitting} className="min-w-0 rounded-xl nice-shadow p-4 space-y-3">
              <legend className="px-1 text-sm font-medium text-gray-700">{t('activities.edit_modal.uploaded_captions')}</legend>
              {uploadedTracks.length > 0 && (
                <ul className="list-disc ps-5 text-sm text-gray-600" aria-live="polite">
                  {uploadedTracks.map((track) => <li key={track.code}>{track.label || track.code} ({track.code})</li>)}
                </ul>
              )}
              {!isPublished && (
                <>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <label className="text-xs font-medium text-gray-600">
                      {t('activities.edit_modal.caption_language_code')}
                      <input value={captionLanguage} maxLength={20} placeholder="en" onChange={(event) => setCaptionLanguage(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-2 py-1.5" />
                    </label>
                    <label className="text-xs font-medium text-gray-600">
                      {t('activities.edit_modal.caption_language_label')}
                      <input value={captionLabel} maxLength={80} placeholder="English" onChange={(event) => setCaptionLabel(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-2 py-1.5" />
                    </label>
                  </div>
                  <label className="block text-xs font-medium text-gray-600">
                    {t('activities.edit_modal.caption_file')}
                    <input ref={captionInput} type="file" accept=".vtt,text/vtt" onChange={(event) => setCaptionFile(event.target.files?.[0] ?? null)} className="mt-1 block w-full text-sm" />
                  </label>
                  {videoFile && <p className="text-xs text-gray-600">{t('activities.edit_modal.save_video_first')}</p>}
                  <button
                    type="button"
                    onClick={uploadCaption}
                    disabled={!!videoFile || !captionFile || !/^[A-Za-z0-9-]{2,20}$/.test(captionLanguage.trim())}
                    className="rounded-lg bg-black px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
                  >
                    {isUploadingCaption ? t('activities.edit_modal.uploading_caption') : t('activities.edit_modal.upload_caption')}
                  </button>
                </>
              )}
            </fieldset>
          )}
          <CaptionsSettings value={captions} onChange={setCaptions} status={capStatus} />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={saveCaptions}
              disabled={isSavingCaptions || isUploadingCaption || isSubmitting}
              className="inline-flex items-center gap-1.5 h-8 px-4 text-xs font-medium text-white bg-violet-600 rounded-lg hover:bg-violet-700 transition-colors disabled:opacity-50"
            >
              {isSavingCaptions ? (
                <BarLoader cssOverride={{ borderRadius: 60 }} width={40} color="#ffffff" />
              ) : (
                <>
                  <Sparkle size={14} weight="duotone" /> {captions.enabled ? t('activities.edit_modal.generate_captions') : t('common.save')}
                </>
              )}
            </button>
          </div>
          <ChaptersSettings
            activityUuid={activity.activity_uuid}
            accessToken={access_token}
            initial={chaptersMeta}
            hasCaptions={hasReadyCaptions}
          />
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || isUploadingCaption || isSavingCaptions}
          className="inline-flex items-center justify-center h-9 px-5 text-sm font-medium text-white bg-black rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50"
        >
          {isSubmitting ? (
            <BarLoader cssOverride={{ borderRadius: 60 }} width={60} color="#ffffff" />
          ) : (
            t('common.save_changes')
          )}
        </button>
      </div>
    </form>
  )
}

export default EditVideoActivityModal
