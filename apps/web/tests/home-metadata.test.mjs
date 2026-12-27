import { expect, mock, test } from 'bun:test'

const lookup = mock()
mock.module('@services/organizations/orgs', () => ({ getOrganizationContextInfo: lookup }))
mock.module('@services/media/media', () => ({
  getOrgThumbnailMediaDirectory: () => '/thumb.png',
  getOrgOgImageMediaDirectory: () => '/og.png',
}))
mock.module('@/lib/seo/utils', () => ({
  getOrgSeoConfig: () => ({}),
  buildPageTitle: (page, name) => page + ' | ' + name,
}))
mock.module('@/lib/seo/utils.server', () => ({ getServerCanonicalUrl: async () => 'https://school.example/' }))
mock.module('../app/orgs/[orgslug]/(withmenu)/home-client', () => ({ default: () => null }))
const { generateMetadata } = await import('../app/orgs/[orgslug]/(withmenu)/page.tsx')
const props = { params: Promise.resolve({ orgslug: 'school' }) }

test('home metadata tolerates a failed fetch or unavailable API and recovers', async () => {
  lookup.mockRejectedValueOnce(new TypeError('fetch failed'))
  lookup.mockRejectedValueOnce(Object.assign(new Error(), { status: 503 }))
  lookup.mockRejectedValueOnce(new DOMException('Timed out', 'TimeoutError'))
  expect(await generateMetadata(props)).toEqual({})
  lookup.mockResolvedValueOnce({ name: 'School', description: 'Welcome' })
  expect(await generateMetadata(props)).toEqual({})
  expect(await generateMetadata(props)).toEqual({})
  expect(await generateMetadata(props)).toMatchObject({
    title: 'Home | School', description: 'Welcome', alternates: { canonical: 'https://school.example/' },
  })
})

test('home metadata preserves access, routing and programming errors', async () => {
  for (const error of [Object.assign(new Error(), { status: 403 }), Object.assign(new Error(), { status: 404 }),
    new Error('NEXT_REDIRECT'), new TypeError('invalid parameter')]) {
    lookup.mockRejectedValueOnce(error)
    await expect(generateMetadata(props)).rejects.toBe(error)
  }
})
