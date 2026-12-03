'use client'

import { useState, type ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import i18n from '@/lib/i18n'
import dashboardEnglish from '../../locales/dashboard/en.json'

export function createDashboardI18n() {
  // Keep the exact same English and fallback rules, with a separate store so
  // dashboard navigation does not change translations in shared surfaces.
  const instance = i18n.cloneInstance({ forkResourceStore: true })
  instance.addResourceBundle('en', 'common', dashboardEnglish, true, true)
  return instance
}

export default function DashboardStrings({ children }: { children: ReactNode }) {
  const [instance] = useState(createDashboardI18n)
  return <I18nextProvider i18n={instance}>{children}</I18nextProvider>
}
