'use client'
import React from 'react'
import { Trans, useTranslation } from 'react-i18next'
import Image from 'next/image'
import Link from 'next/link'
import studytomyIcon from 'public/studytomy-mini.png'
import studytomyLogo from 'public/studytomy-logo.png'
import AuthBrandArt from '@components/Auth/AuthBrandArt'
import {
  UNSPLASH_HOME_URL,
  getAuthBranding,
  getAuthPhotoStyle,
  withUnsplashUtm,
} from '@components/Auth/authBranding'
import OrgSquareLogo, { hasOrgLogo } from '@components/Objects/Org/OrgSquareLogo'
import { getUriWithOrg } from '@services/config/config'
import { cn } from '@/lib/utils'
import { usePlan } from '@components/Hooks/usePlan'
import { isWhiteLabelPlan } from '@components/Hooks/useLearnHouseBranding'

interface AuthMobileHeaderProps {
  org: any
  welcomeText?: string
  // No-org (apex) heading, shared with the desktop panel.
  title?: string
}

// Phones get the desktop branding panel in compact form: same background,
// logo, name and welcome line.
export default function AuthMobileHeader({ org, welcomeText, title }: AuthMobileHeaderProps) {
  const { t } = useTranslation()
  const isWhiteLabel = isWhiteLabelPlan(usePlan())
  const {
    welcome_message,
    background_type,
    unsplash_photographer_name,
    unsplash_photographer_url,
    unsplash_photo_url,
  } = getAuthBranding(org)
  const photoStyle = getAuthPhotoStyle(org)
  const noOrg = !org

  if (noOrg || (!photoStyle && !isWhiteLabel && !hasOrgLogo(org))) {
    return (
      <div className="relative overflow-hidden bg-accent px-6 pb-5 pt-[calc(1.25rem+var(--lh-safe-top))] text-accent-foreground">
        <AuthBrandArt className="absolute -end-24 bottom-0 h-[124px] w-[196px] overflow-visible min-[360px]:-end-16" />
        <div className="relative z-10 max-w-[58%]">
          <Link prefetch href={noOrg ? '/' : getUriWithOrg(org?.slug, '/')} className="block w-fit rounded-md">
            <Image src={studytomyLogo} alt="Studytomy" width={116} loading="eager" className="h-auto w-[116px]" />
          </Link>
          <p className="mt-3 text-sm leading-snug text-accent-foreground/80">
            {noOrg
              ? title || t('auth.image_title_login')
              : welcome_message || t('auth.panel_tagline')}
          </p>
        </div>
      </div>
    )
  }

  const displayMessage = welcome_message || welcomeText || ''

  return (
    <div className="px-3 pt-[calc(0.75rem+var(--lh-safe-top))]">
      <div
        className={cn(
          'relative flex min-h-[176px] flex-col justify-end overflow-hidden rounded-3xl bg-accent px-5 pb-5 pt-6',
          photoStyle ? 'text-white' : 'text-accent-foreground'
        )}
        style={photoStyle ?? undefined}
      >
        {photoStyle && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-black/10" />
        )}

        <Link prefetch href={getUriWithOrg(org?.slug, '/')} className="relative z-10 w-fit">
          <div className="w-14 h-14 rounded-2xl ring-1 ring-inset ring-white/10 bg-white flex items-center justify-center overflow-hidden shrink-0">
            <OrgSquareLogo
              org={org}
              wideInsetClassName="p-2"
              fallback={
                isWhiteLabel ? (
                  <span className="text-2xl font-bold text-primary">
                    {(org?.name || '?').charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <Image
                    quality={100}
                    width={56}
                    height={56}
                    src={studytomyIcon}
                    alt="Studytomy"
                    loading="eager"
                    className="object-contain"
                  />
                )
              }
            />
          </div>
        </Link>

        <div className="relative z-10 mt-4 min-w-0">
          <p className="truncate text-xl font-bold tracking-tight">{org?.name || 'Studytomy'}</p>
          {displayMessage && (
            <p className="mt-0.5 line-clamp-2 text-sm font-medium opacity-80">{displayMessage}</p>
          )}
        </div>

        {/* Unsplash attribution (required by Unsplash API guidelines) */}
        {photoStyle && background_type === 'unsplash' && unsplash_photographer_name && (
          <span className="absolute bottom-2 end-3 z-10 max-w-[55%] truncate text-end text-[10px] leading-tight text-white/70">
            <Trans
              i18nKey="auth.photo_credit"
              values={{ name: unsplash_photographer_name }}
              components={{
                photographer: (
                  <a
                    href={withUnsplashUtm(unsplash_photographer_url) || withUnsplashUtm(unsplash_photo_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  />
                ),
                unsplash: (
                  <a
                    href={UNSPLASH_HOME_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  />
                ),
              }}
            />
          </span>
        )}
      </div>
    </div>
  )
}
