export const MAX_GALLERY_IMAGES = 40
export const GALLERY_LAYOUTS = ['grid', 'carousel', 'masonry'] as const
const IMAGE_FORMATS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp'])
const STORAGE_SEGMENT = /^[a-zA-Z0-9_-]{1,160}$/

export type GalleryImage = {
  id: string
  alt: string
  caption: string
  blockObject: {
    block_uuid: string
    content: { file_id: string; file_format: string; activity_uuid?: string }
  }
}

export function galleryImage(value: unknown): GalleryImage | null {
  if (!value || typeof value !== 'object') return null
  const { id, alt, caption, blockObject } = value as Partial<GalleryImage>
  const content = blockObject?.content
  if (typeof id !== 'string' || !id || id.length > 80
    || typeof blockObject?.block_uuid !== 'string' || !STORAGE_SEGMENT.test(blockObject.block_uuid)
    || typeof content?.file_id !== 'string' || !STORAGE_SEGMENT.test(content.file_id)
    || !IMAGE_FORMATS.has(content.file_format)) return null
  return {
    id,
    alt: typeof alt === 'string' ? alt.slice(0, 500) : '',
    caption: typeof caption === 'string' ? caption.slice(0, 300) : '',
    blockObject: {
      block_uuid: blockObject.block_uuid,
      content: {
        file_id: content.file_id,
        file_format: content.file_format,
        ...(typeof content.activity_uuid === 'string' ? { activity_uuid: content.activity_uuid } : {}),
      },
    },
  }
}

export function galleryImages(value: unknown): GalleryImage[] {
  if (!Array.isArray(value)) return []
  const images = new Map<string, GalleryImage>()
  for (const item of value.slice(0, MAX_GALLERY_IMAGES)) {
    const image = galleryImage(item)
    if (image && !images.has(image.id)) images.set(image.id, image)
  }
  return [...images.values()]
}

export function readGalleryImages(element: HTMLElement): GalleryImage[] {
  const raw = element.getAttribute('data-images')
  if (!raw || raw.length > 100_000) return []
  try {
    return galleryImages(JSON.parse(raw))
  } catch {
    return []
  }
}
