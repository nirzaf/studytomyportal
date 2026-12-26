'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { TERMS_URL } from '@components/Footers/LegalFooters'
import { getUriWithOrg } from '@services/config/config'
import { cn } from '@/lib/utils'
import { CONTAINER, FOCUS_RING } from './ActivityParts'

export const CONTACT_URL = 'https://www.studytomy.com/contact/'
const ABOUT_URL = 'https://www.studytomy.com/about/'

/** Closes the public home page. `data-page-footer` makes the org layout leave out its own footer. */
export default function LandingFooter({ orgslug, note }: { orgslug: string; note?: string }) {
  const { t } = useTranslation()
  const links = [
    { href: getUriWithOrg(orgslug, '/courses'), label: t('courses.courses') },
    { href: ABOUT_URL, label: t('common.about') },
    { href: CONTACT_URL, label: t('landing.home.parents.contact') },
    { href: TERMS_URL, label: t('auth.terms_of_service') },
  ]

  return (
    <footer data-page-footer className="bg-background text-primary">
      <div className={cn(CONTAINER, 'flex flex-col gap-x-10 gap-y-5 py-8 md:flex-row md:items-center md:justify-between')}>
        <div className="flex items-center gap-4">
          <Image src="/studytomy-logo.png" alt="Studytomy" width={72} height={48} className="h-12 w-auto" />
          <div className="text-sm leading-relaxed text-primary/75">
            <p>{t('common.copyright', { year: new Date().getFullYear() })}</p>
            {note && <p>{note}</p>}
          </div>
        </div>
        <ul className="flex flex-wrap gap-x-7">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className={cn('inline-flex min-h-11 items-center rounded-md text-base font-bold underline-offset-4 hover:underline', FOCUS_RING)}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
