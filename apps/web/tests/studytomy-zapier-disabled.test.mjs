import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const automationSource = readFileSync(
  new URL('../components/Dashboard/Pages/Org/OrgEditAutomations/OrgEditAutomations.tsx', import.meta.url),
  'utf8',
)
const englishDashboard = JSON.parse(readFileSync(
  new URL('../locales/dashboard/en.json', import.meta.url),
  'utf8',
))

test('existing Zapier rows only expose disabled delivery cleanup', () => {
  const start = automationSource.indexOf('const ZapierRow:')
  const end = automationSource.indexOf('export default OrgEditAutomations')
  const row = automationSource.slice(start, end)

  expect(start).toBeGreaterThanOrEqual(0)
  expect(row).not.toContain('<Switch')
  expect(row).toContain('zap.is_active ?')
  expect(row).toContain("automations.zapier_deactivate")
  expect(row).not.toMatch(/enable/i)
  expect(automationSource).toContain('zapierWebhooks.length > 0')
  expect(automationSource).not.toContain('Zapier hero card')
  expect(englishDashboard.dashboard.organization.automations.zapier_disabled_description)
    .toContain('manual webhooks remain available')
})
