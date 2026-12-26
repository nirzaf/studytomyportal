import type React from 'react'
import { getOrgAuthBackgroundMediaDirectory } from '@services/media/media'

const UNSPLASH_UTM = '?utm_source=Studytomy&utm_medium=referral'

export const UNSPLASH_HOME_URL = `https://unsplash.com/${UNSPLASH_UTM}`

export const withUnsplashUtm = (url: string) => (url ? `${url}${UNSPLASH_UTM}` : '')

/** The organization's sign-in branding, read from either config shape. */
export function getAuthBranding(org: any) {
  const branding =
    org?.config?.config?.customization?.auth_branding ||
    org?.config?.config?.general?.auth_branding ||
    {}
  return {
    welcome_message: '',
    background_type: 'gradient',
    background_image: '',
    text_color: 'light',
    unsplash_photographer_name: '',
    unsplash_photographer_url: '',
    unsplash_photo_url: '',
    ...branding,
  }
}

/** Style for an organization's own background photo; null means the Studytomy default. */
export function getAuthPhotoStyle(org: any): React.CSSProperties | null {
  const { background_type, background_image } = getAuthBranding(org)
  if (!background_image) return null
  if (background_type !== 'custom' && background_type !== 'unsplash') return null
  const url =
    background_type === 'custom'
      ? getOrgAuthBackgroundMediaDirectory(org?.org_uuid, background_image)
      : background_image
  return {
    backgroundImage: `url(${url})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }
}
