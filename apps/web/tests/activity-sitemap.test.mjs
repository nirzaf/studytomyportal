import { expect, mock, test } from 'bun:test'
import { NextRequest } from 'next/server'

const activity = (id, fields = {}) => ({
  activity_uuid: `activity_${id}`, published: true, is_locked: false, ...fields,
})
const chapter = (activities, fields = {}) => ({ is_locked: false, activities, ...fields })

mock.module('@services/courses/courses', () => ({
  getOrgCourses: async () => [{ course_uuid: 'course_example' }, { course_uuid: 'course_no-longer-public' }],
  getCourseMetadata: async (id, _next, accessToken) => {
    expect(accessToken).toBeNull()
    if (id === 'no-longer-public') {
      return { public: false, published: true, chapters: [chapter([activity('private-course-lesson')])] }
    }
    return {
      public: true,
      published: true,
      course_uuid: 'course_example',
      org_uuid: 'org_example',
      chapters: [
        chapter([
          activity('public'),
          activity('draft', { published: false }),
          activity('restricted', { is_locked: true }),
          activity('paid', { content: { paid_access: false } }),
        ]),
        chapter([activity('chapter-restricted')], { is_locked: true }),
        chapter([activity('unreleased')], { is_locked: true, drip_reason: 'scheduled' }),
      ],
    }
  },
}))

mock.module('@services/organizations/orgs', () => ({ getOrganizationContextInfo: async () => ({ org_uuid: 'org_example' }) }))

const { GET } = await import('../app/api/sitemap/route')

test('activity sitemap lists only lessons open to anonymous readers', async () => {
  const response = await GET(new NextRequest('http://localhost/api/sitemap?type=activities', {
    headers: { 'X-Sitemap-Orgslug': 'example' },
  }))
  expect(response.status).toBe(200)
  const xml = await response.text()
  expect(xml.match(/<loc>[^<]+<\/loc>/g)).toEqual([
    '<loc>http://localhost/course/example/activity/public</loc>',
  ])
  expect(response.headers.get('Cache-Control')).toBe('no-store')
})
