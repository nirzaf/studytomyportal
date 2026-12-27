import { expect, test } from 'bun:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import DashboardStrings from '../components/Dashboard/DashboardStrings'
import MemberStatus from '../components/Dashboard/Pages/Users/OrgUsers/MemberStatus'
import { formatDateTime } from '../lib/format'

function status(fields, canSend = true) {
  const member = { email: 'member@example.org', email_verified: false, ...fields }
  return renderToStaticMarkup(createElement(DashboardStrings, null,
    createElement(MemberStatus, { member, orgId: 12, canSend })))
}

test('shows actual login time independently of monthly billing and email verification', () => {
  const login = '2026-12-27T10:15:00+00:00'
  const html = status({ last_login_at: login, is_active: false, visit_days: 0 })
  expect(html).toContain(formatDateTime(login, 'en'))
  expect(html).toContain('Email not verified')
  expect(html).toContain('Send verification email')
  expect(html).not.toContain('Inactive')
})

test('an unknown login has no invented date or activity label', () => {
  for (const last_login_at of [null, undefined, 'invalid']) {
    const html = status({ last_login_at })
    expect(html).toContain('No login recorded')
    expect(html).not.toContain('<time')
  }
})

test('verified and redacted accounts and read-only viewers have no send action', () => {
  const verified = status({ email_verified: true })
  expect(verified).toContain('Email verified')
  for (const html of [verified, status({ email: '' }), status({}, false)]) {
    expect(html).not.toContain('<button')
  }
})
