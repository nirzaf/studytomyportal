import React from 'react'
import AdminStrings from '@components/Contexts/AdminStrings'

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return <AdminStrings>{children}</AdminStrings>
}
