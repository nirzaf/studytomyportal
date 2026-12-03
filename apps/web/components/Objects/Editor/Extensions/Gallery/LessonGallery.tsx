'use client'

import { lhNodeView } from '@components/Objects/Editor/core/nodeView'
import { Node, mergeAttributes } from '@tiptap/core'
import dynamic from 'next/dynamic'
import { galleryImages, GALLERY_LAYOUTS, readGalleryImages } from './galleryData'

const GalleryView = dynamic(() => import('./GalleryView'), { ssr: false })

export type GalleryOptions = {
  authoring: boolean
  activityUuid?: string
  orgUuid?: string
  courseUuid?: string
}

export const LessonGallery = Node.create<GalleryOptions>({
  name: 'gallery',
  group: 'block',
  atom: true,
  draggable: true,
  addOptions: () => ({ authoring: false }),
  addAttributes: () => ({
    blockId: {
      default: '',
      parseHTML: (element: HTMLElement) => element.getAttribute('data-block-id')?.slice(0, 160) || '',
      renderHTML: ({ blockId }) => ({ 'data-block-id': typeof blockId === 'string' ? blockId.slice(0, 160) : '' }),
    },
    layout: {
      default: 'grid',
      parseHTML: (element: HTMLElement) => GALLERY_LAYOUTS.find((value) => value === element.getAttribute('data-layout')) || 'grid',
      renderHTML: ({ layout }) => ({ 'data-layout': GALLERY_LAYOUTS.find((value) => value === layout) || 'grid' }),
    },
    columns: {
      default: 3,
      parseHTML: (element: HTMLElement) => [2, 3, 4].find((value) => String(value) === element.getAttribute('data-columns')) || 3,
      renderHTML: ({ columns }) => ({ 'data-columns': [2, 3, 4].includes(columns) ? columns : 3 }),
    },
    images: {
      default: [],
      parseHTML: readGalleryImages,
      renderHTML: ({ images }) => ({ 'data-images': JSON.stringify(galleryImages(images)) }),
    },
  }),
  parseHTML: () => [{
    tag: 'figure[data-type="gallery"][data-images]',
    getAttrs: (element) => readGalleryImages(element).length || element.getAttribute('data-images') === '[]'
      ? null : false,
  }],
  renderHTML: ({ node, HTMLAttributes }) => [
    'figure',
    mergeAttributes(HTMLAttributes, { 'data-type': 'gallery' }),
    ['figcaption', galleryImages(node.attrs.images).map(({ caption, alt }) => caption || alt).filter(Boolean).join(' · ')],
  ],
  addNodeView: () => lhNodeView(GalleryView),
})
