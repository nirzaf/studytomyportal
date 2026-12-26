'use client'
import React from 'react'
import { useTranslation, Trans } from 'react-i18next'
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

interface AuthBrandingPanelProps {
  org: any
  welcomeText?: string
  // No-org (apex) panel copy. Falls back to the login wording when omitted.
  title?: string
  subtitle?: string
}

export default function AuthBrandingPanel({ org, welcomeText, title, subtitle }: AuthBrandingPanelProps) {
  const { t } = useTranslation()
  const {
    welcome_message,
    background_type,
    text_color,
    unsplash_photographer_name,
    unsplash_photographer_url,
    unsplash_photo_url,
  } = getAuthBranding(org)
  const photoStyle = getAuthPhotoStyle(org)

  // White-label plans use the organization's identity; other plans keep the Studytomy mark.
  const isWhiteLabel = isWhiteLabelPlan(usePlan())
  const noOrg = !org

  // Nothing of the organization's own to show: Studytomy is the identity.
  const isStudytomyPanel = noOrg || (!photoStyle && !isWhiteLabel && !hasOrgLogo(org))

  // The text colour setting is for photos. The default panel is always light.
  const lightText = Boolean(photoStyle) && text_color === 'light'

  if (isStudytomyPanel) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-accent text-accent-foreground">
        <AuthBrandArt className="absolute inset-x-0 bottom-0 h-[46%] w-full" />
        <div className="relative z-10 p-12 xl:p-16">
          <Link prefetch href={noOrg ? '/' : getUriWithOrg(org?.slug, '/')} className="block w-fit rounded-md">
            <Image
              src={studytomyLogo}
              alt="Studytomy"
              width={264}
              loading="eager"
              className="h-auto w-[clamp(168px,26vh,264px)]"
            />
          </Link>
          <p className="mt-[clamp(1.5rem,5vh,3rem)] text-[32px] font-bold leading-tight tracking-tight text-balance">
            {noOrg ? title || t('auth.image_title_login') : org?.name || 'Studytomy Portal'}
          </p>
          <p className="mt-3 max-w-sm text-balance text-lg leading-relaxed text-accent-foreground/80">
            {noOrg
              ? subtitle || t('auth.image_subtitle_login')
              : welcome_message || t('auth.panel_tagline')}
          </p>
        </div>
      </div>
    )
  }

  const displayMessage = welcome_message || welcomeText || ''

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-accent text-accent-foreground"
      style={photoStyle ?? undefined}
    >
      {/* Dark scrim for org photo backgrounds (centered text needs it). */}
      {photoStyle && <div className="absolute inset-0 bg-black/30" />}
      {!photoStyle && !isWhiteLabel && (
        <AuthBrandArt className="absolute inset-x-0 bottom-0 h-[34%] w-full" />
      )}

      <div className="relative z-10 flex flex-col h-full p-10">
        {/* Studytomy mark - hidden for white-label plans */}
        {!isWhiteLabel && (
          <div className="login-topbar">
            <img
              src="/studytomy-mini.png"
              alt="Studytomy"
              width={30}
              height={30}
              // Over a photo the mark is a one-colour silhouette; inverting the
              // full-colour mark would turn the brand orange into teal.
              className={cn(photoStyle && 'opacity-80 brightness-0', lightText && 'invert')}
            />
          </div>
        )}

        <div className="flex-1 flex items-center justify-center">
          <div
            className={cn(
              'flex flex-col items-center text-center gap-6',
              lightText ? 'text-white' : 'text-accent-foreground'
            )}
          >
            {/* Organization logo */}
            <Link prefetch href={getUriWithOrg(org?.slug, '/')}>
              <div className="w-24 h-24 rounded-2xl ring-1 ring-inset ring-white/10 bg-white flex items-center justify-center overflow-hidden">
                <OrgSquareLogo
                  org={org}
                  wideInsetClassName="p-3"
                  fallback={
                    isWhiteLabel ? (
                      <span className="text-4xl font-bold text-primary">
                        {(org?.name || '?').charAt(0).toUpperCase()}
                      </span>
                    ) : (
                      <Image
                        quality={100}
                        width={96}
                        height={96}
                        src={studytomyIcon}
                        alt="Studytomy"
                        className="object-contain"
                      />
                    )
                  }
                />
              </div>
            </Link>

            {/* Text content */}
            <div className="space-y-1">
              <p className="font-bold text-3xl tracking-tight">{org?.name || 'Studytomy'}</p>
              {displayMessage && (
                <p
                  className={cn(
                    'text-lg max-w-sm leading-relaxed',
                    lightText ? 'text-white/80' : 'text-accent-foreground/80'
                  )}
                >
                  {displayMessage}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom spacer for visual balance */}
        <div className="h-10" />

        {/* Unsplash attribution (required by Unsplash API guidelines) */}
        {photoStyle && background_type === 'unsplash' && unsplash_photographer_name && (
          <div
            className={cn(
              'absolute bottom-3 start-4 end-4 z-10 text-[11px] leading-tight',
              lightText ? 'text-white/70' : 'text-gray-700'
            )}
          >
            <Trans
              i18nKey="auth.photo_credit"
              values={{ name: unsplash_photographer_name }}
              components={{
                photographer: (
                  <a
                    href={withUnsplashUtm(unsplash_photographer_url) || withUnsplashUtm(unsplash_photo_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:opacity-100 opacity-90"
                  />
                ),
                unsplash: (
                  <a
                    href={UNSPLASH_HOME_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:opacity-100 opacity-90"
                  />
                ),
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
