import { expect, test } from 'bun:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'

import OrgNotFound from '../components/Objects/StyledElements/Error/OrgNotFound'

const i18n = createInstance()
await i18n.use(initReactI18next).init({
  lng: 'en',
  resources: {
    en: {
      translation: {
        common: { continue: 'Continue' },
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
