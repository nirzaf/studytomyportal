import { afterEach, expect, mock, test } from 'bun:test'
import { getAPIUrl, getServerAPIUrl } from '@services/config/config'
import { getMediaFileDirectory, getMediaShareFileUrl } from '@services/media/media-resource'
import { listMessages, markRead } from '@services/messaging/messaging'
import { getCourse, searchOrgCourses, updateCourseThumbnail } from '@services/courses/courses'
import { getNewAccessTokenUsingRefreshToken, getUserSession } from '@services/auth/auth'
import { createInviteCode } from '@services/organizations/invites'
import { startActivityAIChatSessionStream } from '@services/ai/ai'
import { apiGetCourse, apiGetCourseByOrgslug, apiResolveDomain } from '@services/api-sdk/operations.gen'
import { fetchCourseDraftThumbnail } from '@services/courses/courseDrafts'

const original = globalThis.fetch
afterEach(() => { globalThis.fetch = original })

test('proxy URL keys and course requests preserve scope and make one request', async () => {
  const key = apiGetCourseByOrgslug.url({ org_slug: 'class/a', page: 1, limit: 100 })
  expect(key).toBe(getAPIUrl() + 'courses/org_slug/class%2Fa/page/1/limit/100')
  expect(() => apiGetCourse.url({ course_uuid: '..' })).toThrow()
  const send = mock(async () => Response.json({ name: 'Test course' }))
  globalThis.fetch = send
  expect(await getCourse('course_123', null, 'test-access')).toEqual({ name: 'Test course' })
  expect(send).toHaveBeenCalledTimes(1)
  const [url, init] = send.mock.calls[0]
  expect(url).toBe(getAPIUrl() + 'courses/course_123')
  expect(init).toMatchObject({ method: 'GET', cache: 'no-store', credentials: 'include' })
  expect(init.headers.get('Authorization')).toBe('Bearer test-access')
  await searchOrgCourses('school', 'a + b', 2, 5, null, 'test-access')
  expect(send.mock.calls[1][0]).toBe(getAPIUrl() + 'courses/org_slug/school/search?query=a%20%2B%20b&page=2&limit=5')
})

test('session and refresh requests retain separate cookie and bearer authentication', async () => {
  const send = mock(async () => Response.json({ ok: true }))
  globalThis.fetch = send
  await getUserSession('only-this-call')
  await getNewAccessTokenUsingRefreshToken()
  expect(send.mock.calls[0][0]).toBe(getAPIUrl() + 'users/session')
  expect(send.mock.calls[0][1].headers.get('Authorization')).toBe('Bearer only-this-call')
  expect(send.mock.calls[1][0]).toBe(getAPIUrl() + 'auth/refresh')
  expect(send.mock.calls[1][1].credentials).toBe('include')
  expect(new Headers(send.mock.calls[1][1].headers).has('Authorization')).toBeFalse()
})

test('POST and multipart wrappers retain method, payload and browser boundary generation', async () => {
  const send = mock(async () => Response.json({ ok: true }))
  globalThis.fetch = send
  await createInviteCode(7, 'test-access', 12)
  expect(send.mock.calls[0][0]).toBe(getAPIUrl() + 'orgs/7/invites?usergroup_id=12')
  expect(send.mock.calls[0][1].method).toBe('POST')
  const body = new FormData()
  body.set('thumbnail', new File(['bytes'], 'sample.png'))
  await updateCourseThumbnail('course_x', body, 'test-access')
  const [url, init] = send.mock.calls[1]
  expect(url).toBe(getAPIUrl() + 'courses/course_x/thumbnail')
  expect(init.body).toBe(body)
  expect(init.headers.has('content-type')).toBeFalse()
  globalThis.fetch = async () => new Response('bytes', { headers: { 'content-type': 'image/png' } })
  expect(await (await fetchCourseDraftThumbnail(7, 'test-access')).text()).toBe('bytes')
})

test('server requests, private downloads and messaging use scoped, encoded paths', async () => {
  expect(apiResolveDomain.serverUrl({ domain: 'school.test' })).toBe(getServerAPIUrl() + 'orgs/resolve/domain/school.test')
  expect(getMediaFileDirectory(undefined, 'media/a', undefined, { download: true }))
    .toBe(getAPIUrl() + 'media/media%2Fa/file?download=true')
  expect(getMediaFileDirectory()).toBe('')
  expect(getMediaShareFileUrl('test/key')).toBe(getAPIUrl() + 'media/shared/test%2Fkey/file')
  const send = mock(async () => Response.json({ ok: true }))
  globalThis.fetch = send
  await listMessages('conversation/a', 'test-access', 3)
  await markRead('conversation/a', 'test-access')
  expect(send).toHaveBeenCalledTimes(2)
  const base = getAPIUrl() + 'messaging/conversations/conversation%2Fa/'
  expect(send.mock.calls[0][0]).toBe(base + 'messages?before_id=3&limit=50')
  expect(send.mock.calls[1][0]).toBe(base + 'read')
  expect(send.mock.calls[1][1]).toMatchObject({ method: 'POST', credentials: 'include' })
  expect(JSON.parse(send.mock.calls[1][1].body)).toEqual({ message_uuid: null })
})

test('AI events can span chunks without buffering the entire stream or losing cancellation', async () => {
  const { signal } = new AbortController()
  const parts = ['data: {"type":"ch', 'unk","content":"hello"}\n\ndata: {"type":"done","aichat_uuid":"chat_x"}\n\n']
  const stream = new ReadableStream({
    start(controller) {
      for (const part of parts) controller.enqueue(new TextEncoder().encode(part))
      controller.close()
    },
  })
  const send = mock(async () => new Response(stream, { headers: { 'Content-Type': 'text/event-stream' } }))
  globalThis.fetch = send
  const seen = []
  await startActivityAIChatSessionStream('prompt', 'activity_test', 'test-access', {
    onChunk: text => seen.push(text), onComplete: data => seen.push(data.aichat_uuid),
    onError: error => seen.push(error),
  }, signal)
  expect(send).toHaveBeenCalledTimes(1)
  expect(send.mock.calls[0][1].signal).toBe(signal)
  expect(seen).toEqual(['hello', 'chat_x'])
})
