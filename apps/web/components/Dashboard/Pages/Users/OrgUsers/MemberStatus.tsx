'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Globe, Mail, XCircle } from 'lucide-react'
import { resendVerificationEmail } from '@services/auth/auth'
import { formatDateTime } from '@/lib/format'

type Props = {
  member: {
    email?: string
    email_verified: boolean
    signup_method?: string | null
    last_login_at?: string | null
  }
  orgId: number
  canSend: boolean
}

export default function MemberStatus({ member, orgId, canSend }: Props) {
  const { t, i18n } = useTranslation()
  const [request, setRequest] = useState<'idle' | 'pending' | 'sent' | 'failed'>('idle')
  const login = member.last_login_at
  const byEmail = member.signup_method === 'email'

  async function sendLink() {
    if (!canSend || !member.email || member.email_verified || request === 'pending') return
    setRequest('pending')
    const result = await resendVerificationEmail(member.email, orgId)
    setRequest(result.success ? 'sent' : 'failed')
  }

  return (
    <div className="flex flex-col items-start gap-1 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        {member.email_verified ? (
          <span className="inline-flex items-center gap-1 text-emerald-700">
            <CheckCircle2 size={14} />
            {t('dashboard.users.active_users.table.email_verified')}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-amber-700">
            <XCircle size={14} />
            {t('dashboard.users.active_users.table.email_not_verified')}
          </span>
        )}
        {member.signup_method && (
          <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-medium ${
            byEmail ? 'bg-gray-100 text-gray-600' : 'bg-purple-50 text-purple-600'
          }`}>
            {byEmail ? <Mail size={14} /> : <Globe size={14} />}
            {byEmail ? t('dashboard.users.active_users.table.signup_email')
              : member.signup_method === 'google' ? t('dashboard.users.active_users.table.signup_google')
              : member.signup_method.charAt(0).toUpperCase() + member.signup_method.slice(1)}
          </span>
        )}
      </div>
      <span className="text-gray-600">
        {login && Number.isFinite(Date.parse(login)) ? (
          <time dateTime={login}>
            {t('dashboard.users.active_users.table.last_login', { date: formatDateTime(login, i18n.language) })}
          </time>
        ) : t('dashboard.users.active_users.table.no_login')}
      </span>
      {canSend && member.email && !member.email_verified && (
        <div aria-live="polite">
          {request === 'sent' ? (
            <span className="text-gray-600">{t('dashboard.users.active_users.table.verification_requested')}</span>
          ) : (
            <button
              type="button"
              disabled={request === 'pending'}
              onClick={sendLink}
              className="py-1 text-start font-medium text-primary underline underline-offset-2 disabled:opacity-60"
            >
              {request === 'pending' ? t('dashboard.users.active_users.table.sending_verification')
                : t('dashboard.users.active_users.table.send_verification')}
            </button>
          )}
          {request === 'failed' && (
            <p className="text-red-700">{t('dashboard.users.active_users.table.verification_failed')}</p>
          )}
        </div>
      )}
    </div>
  )
}
