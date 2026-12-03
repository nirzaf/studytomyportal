import { galleryImage, type GalleryImage } from '../Gallery/galleryData'

export type ComparisonSide = { label: string; alt: string; blockObject?: GalleryImage['blockObject'] }

export function comparisonSide(value: unknown): ComparisonSide {
  const side = value && typeof value === 'object' ? value as Partial<ComparisonSide> : {}
  const image = galleryImage({ id: 'comparison', blockObject: side.blockObject })
  return {
    label: typeof side.label === 'string' ? side.label.slice(0, 120) : '',
    alt: typeof side.alt === 'string' ? side.alt.slice(0, 500) : '',
    ...(image ? { blockObject: image.blockObject } : {}),
  }
}

export function comparisonStart(value: unknown) {
  const number = typeof value === 'number' || (typeof value === 'string' && value.trim()) ? Number(value) : NaN
  return Number.isFinite(number) ? Math.max(0, Math.min(100, Math.round(number))) : 50
}

export function readComparisonSide(element: HTMLElement, side: 'before' | 'after') {
  const raw = element.getAttribute(`data-${side}`)
  if (!raw || raw.length > 8_000) return comparisonSide(null)
  try {
    return comparisonSide(JSON.parse(raw))
  } catch {
    return comparisonSide(null)
  }
}
