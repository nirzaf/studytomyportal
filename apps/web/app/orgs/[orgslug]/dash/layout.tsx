import { Metadata } from 'next'
import React from 'react'
import ClientAdminLayout from './ClientAdminLayout'
import DashboardStrings from '@components/Dashboard/DashboardStrings'
import AdminStrings from '@components/Contexts/AdminStrings'

export const metadata: Metadata = {
  title: 'Dashboard',
}

async function DashboardLayout(
  props: {
    children: React.ReactNode
    params: Promise<any>
  }
) {
  const params = await props.params;

  const {
    children
  } = props;

  return (
    <AdminStrings>
      <DashboardStrings>
        <ClientAdminLayout
          params={params}>
          {children}
        </ClientAdminLayout>
      </DashboardStrings>
    </AdminStrings>
  )
}

export default DashboardLayout
