'use client'

import { lhNodeView } from '@components/Objects/Editor/core/nodeView'
import { Node, mergeAttributes } from '@tiptap/core'
import dynamic from 'next/dynamic'
import type { GalleryOptions } from '../Gallery/LessonGallery'
import { comparisonSide, comparisonStart, readComparisonSide } from './compareData'

const ComparisonView = dynamic(() => import('./ComparisonView'), { ssr: false })

export const ImageComparison = Node.create<GalleryOptions>({
  name: 'imageCompare',
  group: 'block',
  atom: true,
  draggable: true,
  addOptions: () => ({ authoring: false }),
  addAttributes: () => ({
    ...Object.fromEntries((['before', 'after'] as const).map((key) => [key, {
      default: comparisonSide(null),
      parseHTML: (element: HTMLElement) => readComparisonSide(element, key),
      renderHTML: (attrs: Record<string, unknown>) => ({ [`data-${key}`]: JSON.stringify(comparisonSide(attrs[key])) }),
    }])),
    start: {
      default: 50,
      parseHTML: (element: HTMLElement) => comparisonStart(element.getAttribute('data-start')),
      renderHTML: ({ start }) => ({ 'data-start': String(comparisonStart(start)) }),
    },
    orientation: {
      default: 'horizontal',
      parseHTML: (element: HTMLElement) => element.getAttribute('data-orientation') === 'vertical' ? 'vertical' : 'horizontal',
      renderHTML: ({ orientation }) => ({ 'data-orientation': orientation === 'vertical' ? 'vertical' : 'horizontal' }),
    },
  }),
  parseHTML: () => [{ tag: 'figure[data-type="image-compare"][data-before][data-after]' }],
  renderHTML: ({ node, HTMLAttributes }) => [
    'figure', mergeAttributes(HTMLAttributes, { 'data-type': 'image-compare' }),
    ['figcaption', (['before', 'after'] as const).map((key) => {
      const side = comparisonSide(node.attrs[key])
      return side.label || side.alt
    }).filter(Boolean).join(' · ')],
  ],
  addNodeView: () => lhNodeView(ComparisonView),
})
