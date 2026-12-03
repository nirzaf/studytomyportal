import { expect, test } from 'bun:test'
import publicI18n from '../lib/i18n'
import { createDashboardI18n } from '../components/Dashboard/DashboardStrings'
import dashboardEnglish from '../locales/dashboard/en.json'

test('dashboard-only translations are supplied without mutating the shared bundle', () => {
  const dashboard = createDashboardI18n()
  const key = 'dashboard.users.settings.tabs.users'
  expect(publicI18n.exists(key)).toBe(false)
  expect(dashboard.t(key)).toBe(dashboardEnglish.dashboard.users.settings.tabs.users)
  expect(dashboard.t('dashboard.organization.features.toggles.paths.description')).toBe(
    publicI18n.t('dashboard.organization.features.toggles.paths.description'),
  )
  expect(dashboard.t('dashboard.unrecognized', 'Fallback label')).toBe('Fallback label')
  expect(publicI18n.exists(key)).toBe(false)
})
