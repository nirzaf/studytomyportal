export type InteractiveVideoCheckpoint = {
  id: string
  timestampSeconds: number
  timeLimitSeconds: number | null
}

export type InteractiveVideoCheckpointManifest = {
  version: 1
  checkpoints: InteractiveVideoCheckpoint[]
}

type CheckpointStorage = Pick<Storage, 'getItem' | 'setItem'>

const MAX_CHECKPOINTS = 20
const MAX_VIDEO_SECONDS = 24 * 60 * 60

export function readInteractiveVideoCheckpoints(value: unknown): InteractiveVideoCheckpoint[] | null {
  if (value === undefined || value === null) return []
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const manifest = value as Record<string, unknown>
  if (Object.keys(manifest).some(key => key !== 'version' && key !== 'checkpoints')) return null
  if (manifest.version !== 1 || !Array.isArray(manifest.checkpoints) || manifest.checkpoints.length > MAX_CHECKPOINTS) {
    return null
  }

  const seenIds = new Set<string>()
  const checkpoints: InteractiveVideoCheckpoint[] = []
  for (const value of manifest.checkpoints) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null
    const row = value as Record<string, unknown>
    if (Object.keys(row).some(key => !['id', 'timestampSeconds', 'timeLimitSeconds'].includes(key))) return null
    if (typeof row.id !== 'string' || !/^checkpoint_[a-zA-Z0-9-]{1,64}$/.test(row.id) || seenIds.has(row.id)) {
      return null
    }
    if (!Number.isSafeInteger(row.timestampSeconds) || Number(row.timestampSeconds) < 1 || Number(row.timestampSeconds) > MAX_VIDEO_SECONDS) {
      return null
    }
    const timeLimitSeconds = row.timeLimitSeconds === undefined ? 30 : row.timeLimitSeconds
    if (timeLimitSeconds !== null && (!Number.isSafeInteger(timeLimitSeconds) || Number(timeLimitSeconds) < 5 || Number(timeLimitSeconds) > 300)) {
      return null
    }
    seenIds.add(row.id)
    checkpoints.push({ id: row.id, timestampSeconds: Number(row.timestampSeconds), timeLimitSeconds: timeLimitSeconds as number | null })
  }
  if (checkpoints.some((checkpoint, index) => index > 0 && checkpoint.timestampSeconds <= checkpoints[index - 1].timestampSeconds)) {
    return null
  }
  return checkpoints
}

export function checkpointAcknowledgementKey(playbackKey: string | null): string | null {
  return playbackKey ? `${playbackKey}:checkpoint-ack:v1` : null
}

export function readAcknowledgedCheckpoints(
  storage: CheckpointStorage | null,
  key: string | null,
  validIds: ReadonlySet<string>,
): Set<string> {
  if (!storage || !key) return new Set()
  try {
    const value: unknown = JSON.parse(storage.getItem(key) ?? 'null')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return new Set()
    const record = value as Record<string, unknown>
    if (record.version !== 1 || !Array.isArray(record.ids)) return new Set()
    return new Set(record.ids.filter((id): id is string => typeof id === 'string' && validIds.has(id)))
  } catch {
    return new Set()
  }
}

export function saveAcknowledgedCheckpoints(
  storage: CheckpointStorage | null,
  key: string | null,
  ids: ReadonlySet<string>,
  validIds: ReadonlySet<string>,
): void {
  if (!storage || !key) return
  try {
    storage.setItem(key, JSON.stringify({ version: 1, ids: [...ids].filter(id => validIds.has(id)).slice(0, MAX_CHECKPOINTS) }))
  } catch {
    // Storage is optional; blocked local storage must never block a lesson.
  }
}

export function nextCrossedCheckpoint(
  checkpoints: InteractiveVideoCheckpoint[],
  previousSeconds: number,
  currentSeconds: number,
  seenIds: ReadonlySet<string>,
): InteractiveVideoCheckpoint | null {
  if (!Number.isFinite(previousSeconds) || !Number.isFinite(currentSeconds) || currentSeconds <= previousSeconds) return null
  return checkpoints.find(checkpoint =>
    !seenIds.has(checkpoint.id) && checkpoint.timestampSeconds > previousSeconds && checkpoint.timestampSeconds <= currentSeconds,
  ) ?? null
}

export function firstUnacknowledgedCheckpointAtOrBefore(
  checkpoints: InteractiveVideoCheckpoint[],
  currentSeconds: number,
  acknowledgedIds: ReadonlySet<string>,
): InteractiveVideoCheckpoint | null {
  if (!Number.isFinite(currentSeconds)) return null
  return checkpoints.find(checkpoint =>
    checkpoint.timestampSeconds <= currentSeconds && !acknowledgedIds.has(checkpoint.id),
  ) ?? null
}

export function makeInteractiveVideoManifest(
  checkpoints: InteractiveVideoCheckpoint[],
): InteractiveVideoCheckpointManifest {
  return { version: 1, checkpoints: [...checkpoints].sort((a, b) => a.timestampSeconds - b.timestampSeconds) }
}
