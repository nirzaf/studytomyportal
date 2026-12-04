'use client'

import React, { Suspense, use } from 'react'
import PageLoading from '@components/Objects/Loaders/PageLoading'
import { loadAdminStrings } from '@/lib/i18n'

function WaitForAdminStrings({ children }: { children: React.ReactNode }) {
  use(loadAdminStrings())
  return <>{children}</>
}

/** Keep the dashboard and editor behind their lazy English string bundle. */
export default function AdminStrings({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <WaitForAdminStrings>{children}</WaitForAdminStrings>
    </Suspense>
  )
}
