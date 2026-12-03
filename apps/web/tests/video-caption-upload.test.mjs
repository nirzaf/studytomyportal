import { expect, spyOn, test } from 'bun:test'
import { uploadVideoCaptionTrack } from '../services/courses/activities'

test('sends the private caption route a multipart file and reads validation failures', async () => {
  const file = new File(['WEBVTT\n'], 'lesson.vtt', { type: 'text/vtt' })
  const request = spyOn(globalThis, 'fetch').mockResolvedValue(new Response(
    JSON.stringify({ detail: 'The WebVTT track must contain at least one caption' }),
    { status: 422, headers: { 'Content-Type': 'application/json' } },
  ))
  try {
    const result = await uploadVideoCaptionTrack('activity_test', { file, language: 'en', label: 'English' }, 'fixture-token')
    const [url, init] = request.mock.calls[0]
    expect(url).toEndWith('/activities/video/activity_test/captions/upload')
    expect(init.method).toBe('POST')
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer fixture-token')
    expect(new Headers(init.headers).has('Content-Type')).toBe(false)
    const uploaded = init.body.get('caption_file')
    expect(uploaded.name).toBe(file.name)
    expect(await uploaded.text()).toBe(await file.text())
    expect(init.body.get('language')).toBe('en')
    expect(init.body.get('label')).toBe('English')
    expect(result.success).toBe(false)
    expect(result.data.detail).toContain('at least one caption')
  } finally {
    request.mockRestore()
  }
})
