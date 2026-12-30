'use client'

import { getAuthenticatedSessionIdentity } from '@/lib/auth/sessionScope'
import { useRouter, usePathname } from 'next/navigation'
import { useOrg } from '@components/Contexts/OrgContext'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { useOrgMenuItems } from '@components/Objects/Menus/OrgMenuLinks'
import { usePlan } from '@components/Hooks/usePlan'
import { isWhiteLabelPlan } from '@components/Hooks/useLearnHouseBranding'
import { getUriWithOrg, isMultiOrgModeEnabled } from '@services/config/config'
import Tomy from './Tomy'
import { isLearnerPage } from './scope'

/** Only use destinations the menu already offers this learner. */
export default function PortalTomy({ orgslug }: { orgslug: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const org = useOrg()
  const session = useLHSession()
  const plan = usePlan()
  const items = useOrgMenuItems(orgslug)
  if (!org || session?.status !== 'authenticated' || isWhiteLabelPlan(plan) ||
      isMultiOrgModeEnabled() || !isLearnerPage(pathname)) return null

  const user = session.data?.user
  const identity = getAuthenticatedSessionIdentity(user?.id ?? user?.user_uuid, session.data)
  const actions = [
    { label: 'My progress', href: getUriWithOrg(orgslug, '/trail') },
    ...items.filter(item => !item.external && ['courses', 'paths', 'library', 'playgrounds'].includes(item.key)),
  ].filter(item => item.href !== pathname).map(({ label, href }) => ({
    label, run: () => router.push(href),
  }))

  return <Tomy key={JSON.stringify([identity, orgslug])} routeKey={pathname} area="portal" topic="Finding a lesson" clue="portal" actions={actions} />
}
