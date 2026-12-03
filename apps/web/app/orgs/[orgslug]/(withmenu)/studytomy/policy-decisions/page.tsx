import { redirect } from 'next/navigation'
import { getServerSession } from '@/lib/auth/server'
import { getOrganizationContextInfo } from '@services/organizations/orgs'
import PolicyDecisionWorkspace from '@components/Studytomy/PolicyDecisionWorkspace'

export const metadata = {
  title: 'Policy decisions',
  robots: { index: false, follow: false },
}

export default async function PolicyDecisionsPage({ params }: { params: Promise<{ orgslug: string }> }) {
  if (!await getServerSession()) redirect('/login?redirect=/studytomy/policy-decisions')
  const { orgslug } = await params
  const org = await getOrganizationContextInfo(orgslug, { revalidate: 120, tags: ['organizations'] })
  return <main className="mx-auto max-w-4xl space-y-5 p-6">
    <h1 className="text-2xl font-semibold">Policy decisions</h1>
    <PolicyDecisionWorkspace orgUuid={org.org_uuid} />
  </main>
}
