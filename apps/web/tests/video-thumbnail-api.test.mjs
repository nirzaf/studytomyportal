import { expect, spyOn, test } from 'bun:test'
import { removeVideoThumbnail, uploadVideoThumbnail } from '../services/courses/activities'

test('video thumbnail management uses the activity-scoped authenticated endpoints', async () => {
  const file = new File(['fake image bytes'], 'poster.png', { type: 'image/png' })
  const request = spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(
    JSON.stringify({ filename: `thumbnail-${'a'.repeat(32)}.jpg` }),
    { status: 201, headers: { 'Content-Type': 'application/json' } },
  )).mockResolvedValueOnce(new Response(
    JSON.stringify({ removed: true }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  ))

  try {
    const uploaded = await uploadVideoThumbnail('activity_test', file, 'fixture-token')
    const [uploadUrl, uploadInit] = request.mock.calls[0]
    expect(uploadUrl).toEndWith('/activities/video/activity_test/thumbnail')
    expect(uploadInit.method).toBe('POST')
    expect(new Headers(uploadInit.headers).get('Authorization')).toBe('Bearer fixture-token')
    expect(new Headers(uploadInit.headers).has('Content-Type')).toBe(false)
    expect(uploadInit.body.get('thumbnail_file').name).toBe(file.name)
    expect(uploaded.success).toBe(true)
    expect(uploaded.data.filename).toMatch(/^thumbnail-[0-9a-f]{32}\.jpg$/)

    const removed = await removeVideoThumbnail('activity_test', 'fixture-token')
    const [removeUrl, removeInit] = request.mock.calls[1]
    expect(removeUrl).toEndWith('/activities/video/activity_test/thumbnail')
    expect(removeInit.method).toBe('DELETE')
    expect(new Headers(removeInit.headers).get('Authorization')).toBe('Bearer fixture-token')
    expect(removed.success).toBe(true)
    expect(removed.data.removed).toBe(true)
  } finally {
    request.mockRestore()
  }
})
