import { expect, test } from 'bun:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'

import OrgNotFound, { normalizeOrganizationSlug } from '../components/Objects/StyledElements/Error/OrgNotFound'

const i18n = createInstance()
await i18n.use(initReactI18next).init({
  lng: 'en',
  resources: {
    en: {
      translation: {
        common: { continue: 'Continue', organization: 'Organization' },
        errors: {
          org_not_found: {
            title: 'Organization not found',
            description: 'Enter your organization address.',
            placeholder: 'Organization name',
            redirecting: 'Redirecting…',
            help: 'Ask your administrator for the link.',
          },
        },
      },
    },
  },
})

test('organization slug input can shrink beside the tenant domain', () => {
  const markup = renderToStaticMarkup(
    React.createElement(I18nextProvider, { i18n }, React.createElement(OrgNotFound)),
  )
  const inputClass = markup.match(/<input\b[^>]*\bclass="([^"]*)"/)?.[1]

  expect(inputClass?.split(/\s+/)).toContain('min-w-0')
  expect(inputClass?.split(/\s+/)).toContain('flex-1')
  expect(markup).toContain('.localhost</span>')
})

test('organization entry exposes a visible label and persistent instructions', () => {
  const markup = renderToStaticMarkup(
    React.createElement(I18nextProvider, { i18n }, React.createElement(OrgNotFound)),
  )

  expect(markup).toContain('Studytomy Portal')
  expect(markup).not.toContain('<main')
  expect(markup).toContain('<label for="org-slug"')
  expect(markup).toContain('id="org-slug-help"')
  expect(markup).toContain('aria-describedby="org-slug-help"')
  expect(markup).toContain('name="organization_slug"')
  expect(markup).toContain('required=""')
  expect(markup).not.toContain('autofocus=""')
})

test('organization slugs are normalized without silently rewriting invalid names', () => {
  expect(normalizeOrganizationSlug('  My-School-6  ')).toBe('my-school-6')
  expect(normalizeOrganizationSlug('a')).toBe('a')
  expect(normalizeOrganizationSlug('my school')).toBeNull()
  expect(normalizeOrganizationSlug('school.name')).toBeNull()
  expect(normalizeOrganizationSlug('-school')).toBeNull()
  expect(normalizeOrganizationSlug('school-')).toBeNull()
  expect(normalizeOrganizationSlug('a'.repeat(64))).toBeNull()
})
