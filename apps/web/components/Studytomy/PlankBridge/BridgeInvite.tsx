'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import { getUriWithOrg } from '@services/config/config'
import { CONTAINER, OUTLINE_BUTTON, SOLID_BUTTON } from '@components/Landings/Studytomy/ActivityParts'
import Pip from './Pip'

// The home page includes only the invitation. Game code loads on navigation.
export default function BridgeInvite({ orgslug }: { orgslug: string }) {
  const { t } = useTranslation()
  return (
    <div className={CONTAINER}>
      <section className="my-8 flex flex-wrap items-center gap-5 rounded-2xl bg-secondary p-5 text-primary sm:p-8">
        <svg aria-hidden="true" viewBox="-47 -73 94 81" className="hidden w-24 sm:block">
          <ellipse cy="0" rx="41" ry="6" fill="currentColor" opacity=".12" />
          <Pip />
        </svg>
        <div className="min-w-0 flex-auto sm:flex-1">
          <h2 className="text-2xl font-extrabold">{t('landing.home.bridge.title')}</h2>
          <p className="mt-1 max-w-xl leading-relaxed">{t('landing.home.bridge.text')}</p>
        </div>
        <Link className={SOLID_BUTTON} prefetch={false} href={getUriWithOrg(orgslug, '/games')}>
          {t('landing.home.bridge.browse')} <ArrowRight aria-hidden="true" className="size-5 rtl:rotate-180" />
        </Link>
        <Link className={OUTLINE_BUTTON} prefetch={false} href={getUriWithOrg(orgslug, '/games/plank-bridge')}>
          {t('landing.home.bridge.play')} <ArrowRight aria-hidden="true" className="size-5 rtl:rotate-180" />
        </Link>
      </section>
    </div>
  )
}
