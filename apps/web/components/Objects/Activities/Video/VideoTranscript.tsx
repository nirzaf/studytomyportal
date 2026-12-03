'use client'

import { useEffect, useId, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  captionCues,
  matchTranscript,
  MAX_TRANSCRIPT_BYTES,
  transcriptClock,
  transcriptSeekTime,
  type TranscriptCue,
} from './transcriptCues'

export type TranscriptTrack = { code: string; label: string; blob: Blob }
const PAGE_SIZE = 100

export default function VideoTranscript({
  tracks, video, startTime = 0, endTime = null,
}: {
  tracks: TranscriptTrack[] | null
  video: HTMLVideoElement | null
  startTime?: number
  endTime?: number | null
}) {
  const { t, i18n } = useTranslation()
  const panelId = useId()
  const [open, setOpen] = useState(false)
  const [language, setLanguage] = useState('')
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const track = tracks?.find((candidate) => candidate.code === language)
    ?? tracks?.find((candidate) => candidate.code.split('-')[0] === i18n.language?.split('-')[0])
    ?? tracks?.[0]
  const [parsed, setParsed] = useState<{ blob: Blob; cues: TranscriptCue[] | null }>()
  const blob = track?.blob

  useEffect(() => {
    if (!open || !blob || blob.size > MAX_TRANSCRIPT_BYTES) return
    let active = true
    blob.text().then(
      (text) => { if (active) setParsed({ blob, cues: captionCues(text) }) },
      () => { if (active) setParsed({ blob, cues: null }) },
    )
    return () => { active = false }
  }, [open, blob])

  const cues = parsed?.blob === blob ? parsed?.cues : undefined
  const matches = useMemo(
    () => matchTranscript(cues ?? [], query, startTime, endTime),
    [cues, query, startTime, endTime],
  )

  function seek(cue: TranscriptCue) {
    if (!video) return
    const target = transcriptSeekTime(cue, startTime, endTime, video.duration)
    if (target !== null) video.currentTime = target
  }

  return (
    <section className="mt-4 rounded-xl border border-slate-200 bg-white text-slate-900">
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}
        className="w-full rounded-xl px-4 py-3 text-start text-sm font-semibold hover:bg-slate-50">
        {t('activities.video_transcript', 'Transcript')}
      </button>
      <div id={panelId} hidden={!open} className="border-t border-slate-200 p-3">
        {tracks === null || (blob && blob.size <= MAX_TRANSCRIPT_BYTES && cues === undefined) ? (
          <p role="status" className="text-sm text-slate-600">{t('activities.video_transcript_loading', 'Loading transcript…')}</p>
        ) : !track || (blob && blob.size > MAX_TRANSCRIPT_BYTES) || cues === null ? (
          <p role="status" className="text-sm text-slate-600">{t('activities.video_transcript_failed', 'The transcript couldn’t be loaded.')}</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              <input type="search" maxLength={200} value={query}
                onChange={(event) => { setQuery(event.target.value); setLimit(PAGE_SIZE) }}
                aria-label={t('activities.video_transcript_search', 'Search transcript')}
                placeholder={t('activities.video_transcript_search', 'Search transcript')}
                className="min-w-40 flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm" />
              {tracks.length > 1 && (
                <select value={track.code} onChange={(event) => { setLanguage(event.target.value); setLimit(PAGE_SIZE) }}
                  aria-label={t('activities.video_transcript_language', 'Transcript language')}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm">
                  {tracks.map(({ code, label }) => <option key={code} value={code}>{label}</option>)}
                </select>
              )}
            </div>
            {matches.length ? (
              <ol className="mt-2 max-h-72 overflow-y-auto">
                {matches.slice(0, limit).map((cue, index) => (
                  <li key={`${cue.start}-${index}`}>
                    <button type="button" disabled={!video} onClick={() => seek(cue)}
                      className="flex w-full gap-3 rounded-md px-2 py-2 text-start text-sm hover:bg-slate-50 disabled:cursor-default">
                      <span className="min-w-12 font-medium tabular-nums text-slate-600">{transcriptClock(Math.max(cue.start, startTime))}</span>
                      <span>{cue.text}</span>
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p role="status" className="py-3 text-sm text-slate-600">
                {query.trim()
                  ? t('activities.video_transcript_no_matches', 'No matching transcript lines.')
                  : t('activities.video_transcript_empty', 'No transcript lines are available in this clip.')}
              </p>
            )}
            {matches.length > limit && (
              <button type="button" onClick={() => setLimit(limit + PAGE_SIZE)} className="px-2 py-2 text-sm underline">
                {t('activities.video_transcript_more', 'Show more lines')}
              </button>
            )}
          </>
        )}
      </div>
    </section>
  )
}
