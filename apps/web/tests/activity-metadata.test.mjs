import { beforeEach, expect, mock, test } from 'bun:test'

const publicLesson = { activity_uuid: 'activity_public', name: 'Public experiment', published: true, is_locked: false }
const course = {
  course_uuid: 'course_example', org_uuid: 'org_example', name: 'Science',
  public: true, published: true, description: 'Science lessons', learnings: [],
  chapters: [
    { is_locked: false, activities: [
      publicLesson,
      { ...publicLesson, activity_uuid: 'activity_members', name: 'Members experiment', is_locked: true },
      { ...publicLesson, activity_uuid: 'activity_unpaid', name: 'Paid experiment', content: { paid_access: false } },
      { ...publicLesson, activity_uuid: 'activity_draft', name: 'Draft experiment', published: false },
    ] },
    { is_locked: true, drip_reason: 'scheduled', activities: [
      { ...publicLesson, activity_uuid: 'activity_future', name: 'Future experiment' },
    ] },
  ],
}

const getCourseMetadata = mock(async () => course)
const getActivityWithAuthHeader = mock(async (id) => ({ name: `Privileged ${id}` }))
const getServerSession = mock(async () => ({ tokens: { access_token: 'staff-test-token' } }))

mock.module('@services/courses/courses', () => ({ getCourseMetadata }))
mock.module('@services/courses/activities', () => ({ getActivityWithAuthHeader }))
mock.module('@services/organizations/orgs', () => ({
  getOrganizationContextInfo: async () => ({ name: 'Example school', org_uuid: 'org_example' }),
}))
mock.module('@services/media/media', () => ({
  getCourseThumbnailMediaDirectory: () => '/course-image.png',
  getOrgOgImageMediaDirectory: () => '/organization-image.png',
}))
mock.module('@/lib/auth/server', () => ({ getServerSession }))
mock.module('@/lib/seo/utils', () => ({ getOrgSeoConfig: () => ({}) }))
mock.module('@/lib/seo/utils.server', () => ({ getServerCanonicalUrl: async (_org, path) => `https://example.test${path}` }))
mock.module('../app/orgs/[orgslug]/(withmenu)/course/[courseuuid]/activity/[activityid]/activity', () => ({
  default: () => null,
}))

const { generateMetadata } = await import('../app/orgs/[orgslug]/(withmenu)/course/[courseuuid]/activity/[activityid]/page')

const metadata = (activityid, courseuuid = 'example') => generateMetadata({
  params: Promise.resolve({ orgslug: 'example', courseuuid, activityid }),
  searchParams: Promise.resolve({}),
})

beforeEach(() => {
  getCourseMetadata.mockReset()
  getCourseMetadata.mockImplementation(async () => course)
  getActivityWithAuthHeader.mockClear()
  getServerSession.mockClear()
})

test('public lesson metadata is derived from the anonymous outline only', async () => {
  const result = await metadata('public')
  expect(result.title).toBe('Public experiment | Science Course')
  expect(result.robots.index).toBe(true)
  expect(getCourseMetadata).toHaveBeenCalledWith('example', null, null, { slim: true })
  expect(getServerSession).not.toHaveBeenCalled()
  expect(getActivityWithAuthHeader).not.toHaveBeenCalled()
})

test('only an open lesson in this organization and course receives indexable metadata', async () => {
  for (const id of ['members', 'unpaid', 'draft', 'future', 'another-course', 'end']) {
    const result = await metadata(id)
    expect(result.title).toBe('Activity | Example school')
    expect(result.robots).toEqual({ index: false, follow: false })
    expect(result.openGraph).toBeUndefined()
  }
  getCourseMetadata.mockImplementationOnce(async () => ({ ...course, org_uuid: 'org_other' }))
  expect((await metadata('public')).robots.index).toBe(false)
  expect((await metadata('public', 'other')).robots.index).toBe(false)
  getCourseMetadata.mockImplementationOnce(async () => ({ ...course, public: false }))
  expect((await metadata('public')).robots.index).toBe(false)
})
