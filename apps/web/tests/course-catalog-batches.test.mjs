import { expect, mock, test } from 'bun:test'

const list = mock()
mock.module('@services/api-sdk/operations.gen', () => ({ apiGetCourseByOrgslug: list }))
const { getCourseCatalog } = await import('../services/courses/courses')

function courses(first, count) {
  return Array.from({ length: count }, (_, i) => ({ course_uuid: 'course_' + (first + i) }))
}

test('the 77-course grid loads in a single request', async () => {
  list.mockClear()
  list.mockResolvedValueOnce(Response.json(courses(1, 77)))
  expect(await getCourseCatalog('school')).toEqual(courses(1, 77))
  expect(list).toHaveBeenCalledTimes(1)
})

test('loads beyond the API limit in order without repeating overlapping cards', async () => {
  const signal = new AbortController().signal
  list.mockClear()
  list.mockResolvedValueOnce(Response.json(courses(1, 100)))
  list.mockResolvedValueOnce(Response.json(courses(100, 4)))
  expect(await getCourseCatalog('school', undefined, signal)).toEqual(courses(1, 103))
  expect(list).toHaveBeenCalledTimes(2)
  for (const [index, [params, request, query]] of list.mock.calls.entries()) {
    expect(params).toEqual({ org_slug: 'school', limit: '100', page: String(index + 1) })
    expect(request.signal).toBe(signal)
    expect(query).toBe('')
  }
})

test('stops if a server repeats the same full page', async () => {
  list.mockClear()
  list.mockResolvedValueOnce(Response.json(courses(1, 100)))
  list.mockResolvedValueOnce(Response.json(courses(1, 100)))
  expect(await getCourseCatalog('school')).toEqual(courses(1, 100))
  expect(list).toHaveBeenCalledTimes(2)
})

test('a later request failure does not silently truncate the catalogue', async () => {
  list.mockClear()
  list.mockResolvedValueOnce(Response.json(courses(1, 100)))
  list.mockResolvedValueOnce(Response.json({ detail: 'Unavailable' }, { status: 503 }))
  await expect(getCourseCatalog('school')).rejects.toThrow('Unavailable')
})
