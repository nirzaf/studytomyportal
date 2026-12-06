/**
 * Color contrast utilities for accessible text on dynamic backgrounds.
 * Uses WCAG 2.1 relative luminance to decide light vs dark foreground.
 */

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return null
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null
  return { r, g, b }
}

/** WCAG 2.1 relative luminance */
function relativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
}

const MOBILE_NAV_SURFACE = '#d9d9d9'
const DEFAULT_MOBILE_NAV_ACCENT = '#115e59'
const MOBILE_NAV_TEXT_CONTRAST = 4.5

function contrastRatio(first: string, second: string): number {
  const firstRgb = hexToRgb(first)
  const secondRgb = hexToRgb(second)
  if (!firstRgb || !secondRgb) return 0

  const firstLuminance = relativeLuminance(firstRgb.r, firstRgb.g, firstRgb.b)
  const secondLuminance = relativeLuminance(secondRgb.r, secondRgb.g, secondRgb.b)
  const lighter = Math.max(firstLuminance, secondLuminance)
  const darker = Math.min(firstLuminance, secondLuminance)
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Keep tenant accents on the mobile tab bar readable over its translucent
 * white surface. The darkest possible backdrop produces #d9d9d9 at 85% white.
 */
export function getAccessibleMobileNavAccent(primaryColor: string): string {
  const candidate = /^#[\da-f]{6}$/i.test(primaryColor)
    ? primaryColor.toLowerCase()
    : DEFAULT_MOBILE_NAV_ACCENT

  if (contrastRatio(candidate, MOBILE_NAV_SURFACE) >= MOBILE_NAV_TEXT_CONTRAST) {
    return candidate
  }

  const rgb = hexToRgb(candidate)!
  let readableScale = 0
  let unreadableScale = 1

  // The contrast increases monotonically as the RGB channels move toward black.
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const scale = (readableScale + unreadableScale) / 2
    const darker = `#${[rgb.r, rgb.g, rgb.b]
      .map((channel) => Math.floor(channel * scale).toString(16).padStart(2, '0'))
      .join('')}`

    if (contrastRatio(darker, MOBILE_NAV_SURFACE) >= MOBILE_NAV_TEXT_CONTRAST) {
      readableScale = scale
    } else {
      unreadableScale = scale
    }
  }

  return `#${[rgb.r, rgb.g, rgb.b]
    .map((channel) => Math.floor(channel * readableScale).toString(16).padStart(2, '0'))
    .join('')}`
}

/** Returns true when the background is light enough to need dark text */
export function isLightColor(hex: string): boolean {
  const rgb = hexToRgb(hex)
  if (!rgb) return false
  return relativeLuminance(rgb.r, rgb.g, rgb.b) > 0.4
}

/**
 * Tailwind class sets for menu elements on a dynamic primary-color background.
 *
 * - No primaryColor → default gray theme
 * - Dark primaryColor → white foreground
 * - Light primaryColor → dark foreground with subtle overlays
 */
export function getMenuColorClasses(primaryColor: string) {
  if (!primaryColor) {
    return {
      text: 'text-gray-700',
      textMuted: 'text-gray-500',
      hoverBg: 'hover:bg-gray-100',
      iconBtn: 'hover:bg-gray-100 text-gray-600',
      searchBg:
        'bg-white text-black placeholder:text-black/40 focus:ring-black/5 focus:border-black/20 nice-shadow',
      searchIcon:
        'text-black/40 group-focus-within:text-black/60',
      signUpBtn: 'bg-black text-white hover:bg-gray-800',
      profileHover: 'hover:bg-gray-50',
      profileName: 'text-gray-900',
      profileMuted: 'text-gray-500',
      logoFilter: 'none',
    }
  }

  const light = isLightColor(primaryColor)

  if (light) {
    return {
      text: 'text-gray-900',
      textMuted: 'text-gray-700',
      hoverBg: 'hover:bg-black/10',
      iconBtn: 'hover:bg-black/10 text-gray-800',
      searchBg:
        'bg-black/10 text-gray-900 placeholder:text-gray-600 focus:ring-black/10 focus:border-black/20',
      searchIcon:
        'text-gray-600 group-focus-within:text-gray-800',
      signUpBtn: 'bg-gray-900 text-white hover:bg-gray-800',
      profileHover: 'hover:bg-black/10',
      profileName: 'text-gray-900',
      profileMuted: 'text-gray-700',
      logoFilter: 'none',
    }
  }

  return {
    text: 'text-white',
    textMuted: 'text-white/70',
    hoverBg: 'hover:bg-white/10',
    iconBtn: 'hover:bg-white/10 text-white',
    searchBg:
      'bg-white/20 text-white placeholder:text-white/60 focus:ring-white/20 focus:border-white/30',
    searchIcon:
      'text-white/60 group-focus-within:text-white/80',
    signUpBtn: 'bg-white text-gray-900 hover:bg-gray-100',
    profileHover: 'hover:bg-white/10',
    profileName: 'text-white',
    profileMuted: 'text-white/70',
    logoFilter: 'brightness(0) invert(1)',
  }
}
