// @ts-nocheck -- bun test file (bun:test and .ts imports are not part of the app tsconfig)
import { expect, test } from 'bun:test'
import * as React from 'react'
import { render } from '@react-email/render'
import { LearnHouseEmail } from '../components/Emails/LearnHouseEmail.tsx'

// Resend renders the shared template with @react-email/render, which loads
// html-to-text -> htmlparser2 -> domutils. These tests guard that chain, including
// the domutils override in package.json.

const props = {
  accentColor: '#7c3aed',
  heading: 'Welcome to Studytomy',
  subtitle: 'Your plan is active',
  body: 'Thanks for joining. Here is what changes for you.',
  bulletPoints: ['Unlimited courses', 'Progress reports for parents'],
  card: { label: 'Plan', title: 'Pro', caption: 'Billed monthly', color: '#7c3aed' },
  transition: {
    fromLabel: 'Before',
    fromValue: 'Free',
    fromColor: '#737373',
    toLabel: 'Now',
    toValue: 'Pro',
    toColor: '#7c3aed',
  },
  cta: { label: 'Open dashboard', href: 'https://example.com/dashboard' },
}

test('the shared email template renders to HTML', async () => {
  const html = await render(React.createElement(LearnHouseEmail, props))
  expect(html).toContain('<!DOCTYPE html')
  expect(html).toContain('Welcome to Studytomy')
  expect(html).toContain('Progress reports for parents')
  expect(html).toContain('https://example.com/dashboard')
})

test('the shared email template renders to plain text through html-to-text', async () => {
  const text = await render(React.createElement(LearnHouseEmail, props), { plainText: true })
  expect(text).not.toContain('<')
  expect(text).toContain('WELCOME TO STUDYTOMY')
  expect(text).toContain('Progress reports for parents')
  expect(text).toContain('Open dashboard')
})
