'use client'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { getAuthenticatedSessionIdentity } from '@/lib/auth/sessionScope'
import TomyPanel, { type TomyProps } from '@studytomy/tomy/panel'
export type { TomyProps, TomyAction } from '@studytomy/tomy/panel'
export default function Tomy(props: TomyProps) {
  // A lesson can outlive its account during session revalidation. Discard
  // pending audio, the decoded cache and conversation together at that boundary.
  const session = useLHSession()
  const user = session?.data?.user
  const scope = session?.status === 'authenticated'
    ? getAuthenticatedSessionIdentity(user?.id ?? user?.user_uuid, session.data)
    : session?.status
  return <TomyPanel key={scope} {...props} voiceWorker={process.env.NEXT_PUBLIC_TOMY_NEURAL === '1'} />
}
