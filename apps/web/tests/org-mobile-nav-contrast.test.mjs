import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { getAccessibleMobileNavAccent } from '../services/utils/ts/colorUtils'

const SURFACE = '#d9d9d9'

function luminance(hex) {
  const [r, g, b] = hex.match(/[\da-f]{2}/gi).map((part) => parseInt(part, 16) / 255)
  const linear = [r, g, b].map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
}

function contrastRatio(foreground, background) {
  const first = luminance(foreground)
  const second = luminance(background)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

test('mobile navigation accent preserves readable tenant colors and darkens pale colors', () => {
  expect(getAccessibleMobileNavAccent('#115e59')).toBe('#115e59')
  expect(getAccessibleMobileNavAccent('#0f172a')).toBe('#0f172a')
  expect(contrastRatio('#525252', SURFACE)).toBeGreaterThanOrEqual(4.5)

  for (const tenantColor of ['#f9df32', '#ffffff', '#aabbcc']) {
    const accent = getAccessibleMobileNavAccent(tenantColor)
    expect(accent).not.toBe(tenantColor)
    expect(contrastRatio(accent, SURFACE)).toBeGreaterThanOrEqual(4.5)
  }
})

test('mobile navigation falls back to the readable default for missing or invalid tenant colors', () => {
  expect(getAccessibleMobileNavAccent('')).toBe('#115e59')
  expect(getAccessibleMobileNavAccent('yellow')).toBe('#115e59')
  expect(getAccessibleMobileNavAccent('#abc')).toBe('#115e59')
})

test('mobile tab bar applies the accessible accent and readable inactive label color', () => {
  const source = readFileSync(new URL('../components/Objects/Menus/MobileNav.tsx', import.meta.url), 'utf8')

  expect(source).toContain('getAccessibleMobileNavAccent(primaryColor)')
  expect(source).toContain("active ? '' : 'text-neutral-600'")
})
