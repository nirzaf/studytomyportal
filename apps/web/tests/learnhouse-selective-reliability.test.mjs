import { afterEach, expect, mock, test } from 'bun:test'
import { deleteChapter } from '../services/courses/chapters'
import {
  getCourseThumbnailMediaDirectory,
  getFolderThumbnailMediaDirectory,
  getPathThumbnailMediaDirectory,
} from '../services/media/media'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

for (const [build, resource] of [
  [getCourseThumbnailMediaDirectory, 'courses'],
  [getFolderThumbnailMediaDirectory, 'folders'],
  [getPathThumbnailMediaDirectory, 'paths'],
]) {
  test(`builds ${resource} thumbnails only with complete IDs`, () => {
    expect(build(undefined, 'entity_1', 'thumb.webp')).toBe('')
    expect(build('org_1', null, 'thumb.webp')).toBe('')
    expect(build('org_1', 'entity_1', ' ')).toBe('')
    expect(build('org_1', 'entity_1', 'undefined')).toBe('')
    expect(build('org_1', 'entity_1', 'thumb.webp'))
      .toEndWith(`content/orgs/org_1/${resource}/entity_1/thumbnails/thumb.webp`)
  })
}

test('stale chapter deletion is harmless; other errors stay visible', async () => {
  globalThis.fetch = mock(async () =>
    Response.json({ detail: 'Chapter does not exist' }, { status: 404 }),
  )
  await expect(deleteChapter(12, 'test-token')).resolves.toBeUndefined()

  for (const [status, detail] of [
    [404, 'Course does not exist'],
    [403, 'Forbidden'],
    [500, 'Chapter does not exist'],
  ]) {
    globalThis.fetch = mock(async () => Response.json({ detail }, { status }))
    await expect(deleteChapter(12, 'test-token')).rejects.toMatchObject({ status, message: detail })
  }
})
