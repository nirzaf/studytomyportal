import { expect, mock, test } from 'bun:test'
import i18next from 'i18next'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import en from '../locales/en.json'
import ar from '../locales/ar.json'

mock.module('next/link', () => ({
  default: ({ href, children, ...props }) => createElement('a', { href, ...props }, children),
}))

const { default: ActivityLoadRecovery } = await import('../components/Pages/Activity/ActivityLoadRecovery')
const locale = i18next.createInstance()
await locale.init({ lng: 'en', resources: { en: { translation: en } } })

const render = (state) => renderToStaticMarkup(createElement(
  I18nextProvider,
  { i18n: locale },
  createElement(ActivityLoadRecovery, {
    state,
    courseHref: '/orgs/classroom/course/algebra',
    onRetry: () => {},
    isRetrying: false,
  }),
))

test('a failed lesson load exposes an alert, retry and course recovery link', () => {
  const markup = render('error')

  expect(markup).toContain('role="alert"')
  expect(markup).toContain('aria-labelledby="activity-load-recovery-error-title"')
  expect(markup).toContain('id="activity-load-recovery-error-title"')
  expect(markup).toContain('We couldn&#x27;t load this activity')
  expect(markup).toContain('>Retry</button>')
  expect(markup).toContain('href="/orgs/classroom/course/algebra"')
  expect(markup).toContain('Back to course')
  expect(markup).toContain('min-h-11')
})

test('an unavailable lesson has a useful destination and does not expose response details', () => {
  const markup = render('unavailable')

  expect(markup).toContain('role="status"')
  expect(markup).toContain('This activity isn&#x27;t available')
  expect(markup).not.toContain('detail')
})

test('a refresh failure is announced while retaining the loaded lesson', () => {
  const markup = render('refresh_error')

  expect(markup).toContain('role="status"')
  expect(markup).toContain('The version already loaded is still available.')
  expect(markup).toContain('aria-live="polite"')
})

test('load recovery copy exists in English and Arabic', () => {
  for (const localeData of [en, ar]) {
    expect(localeData.activities.load_failed_title).toBeString()
    expect(localeData.activities.load_failed_description).toBeString()
    expect(localeData.activities.unavailable_title).toBeString()
    expect(localeData.activities.unavailable_description).toBeString()
    expect(localeData.activities.refresh_failed).toBeString()
    expect(localeData.activities.retrying).toBeString()
  }
})
