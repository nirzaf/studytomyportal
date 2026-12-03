type PlaybackScope = {
  learnerUuid: unknown
  orgUuid?: string
  courseUuid?: string
  activityUuid: string
} & ({ filename?: string; releaseUuid?: never } | { releaseUuid: string; filename?: never })

type PlaybackPreferences = { position: number | null; rate: number }
type PlaybackStorage = Pick<Storage, 'getItem' | 'setItem'>

export function playbackPreferenceKey(scope: PlaybackScope): string | null {
  const source = scope.releaseUuid === undefined ? scope.filename : scope.releaseUuid
  const parts = [scope.learnerUuid, scope.orgUuid, scope.courseUuid, scope.activityUuid, source]
  if (!parts.every((part) => typeof part === 'string' && part.length > 0)) return null
  const prefix = scope.releaseUuid === undefined ? 'video-playback' : 'managed-video-playback'
  return `studytomy:${prefix}:v1:${JSON.stringify(parts)}`
}

export function videoPlaybackStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function validRate(rate: number) {
  return Number.isFinite(rate) && rate >= 0.25 && rate <= 4
}

export function readPlaybackPreferences(storage: PlaybackStorage | null, key: string | null): PlaybackPreferences | null {
  if (!storage || !key) return null
  try {
    const record = JSON.parse(storage.getItem(key) ?? 'null')
    if (!record || !validRate(record.rate)) return null
    if (record.position !== null && (!Number.isFinite(record.position) || record.position < 0)) return null
    return { position: record.position, rate: record.rate }
  } catch {
    return null
  }
}

export function savePlaybackPreferences(
  storage: PlaybackStorage | null, key: string | null, preferences: PlaybackPreferences,
) {
  if (!storage || !key || !validRate(preferences.rate)) return
  try {
    storage.setItem(key, JSON.stringify(preferences))
  } catch {
    // A blocked or full local store never prevents playback.
  }
}

type PlaybackBounds = { startTime?: number; endTime?: number | null; duration: number }

function effectiveEnd({ duration, endTime }: PlaybackBounds) {
  const mediaEnd = Number.isFinite(duration) && duration > 0 ? duration : Infinity
  return typeof endTime === 'number' && Number.isFinite(endTime) && endTime > 0
    ? Math.min(mediaEnd, endTime)
    : mediaEnd
}

export function resumablePosition(time: number | null | undefined, bounds: PlaybackBounds): number | null {
  const start = bounds.startTime ?? 0
  const end = effectiveEnd(bounds)
  if (typeof time !== 'number' || !Number.isFinite(time) || time <= start || time + 2 >= end) return null
  return time
}

export function resolvePlaybackStart(bounds: PlaybackBounds & {
  savedPosition?: number | null
  fallbackPosition?: number
  linkedStart?: number
}): number {
  const end = effectiveEnd(bounds)
  const start = Math.min(Math.max(bounds.startTime ?? 0, 0), end)
  for (const target of [bounds.fallbackPosition, bounds.linkedStart]) {
    if (typeof target === 'number' && Number.isFinite(target) && target >= start && target < end) return target
  }
  return resumablePosition(bounds.savedPosition, bounds) ?? start
}
