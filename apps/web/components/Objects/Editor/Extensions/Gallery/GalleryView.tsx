'use client'

import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import { useState, type ChangeEvent, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { useOrg } from '@components/Contexts/OrgContext'
import { useCourse } from '@components/Contexts/CourseContext'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { uploadNewImageFile } from '@services/blocks/Image/images'
import { getActivityBlockMediaDirectory } from '@services/media/media'
import { galleryImage, galleryImages, GALLERY_LAYOUTS, MAX_GALLERY_IMAGES, type GalleryImage } from './galleryData'
import type { GalleryOptions } from './LessonGallery'
import './lesson-gallery.css'

export default function GalleryView({ node, editor, extension, getPos, updateAttributes }: ReactNodeViewProps) {
  const { t } = useTranslation()
  const org = useOrg() as { org_uuid?: string } | null
  const course = useCourse() as { courseStructure?: { course_uuid?: string } } | null
  const session = useLHSession()
  const [uploading, setUploading] = useState(false)
  const [failed, setFailed] = useState(false)
  const { activityUuid, orgUuid = org?.org_uuid, courseUuid = course?.courseStructure?.course_uuid } = extension.options as GalleryOptions
  const authoring = extension.options.authoring && editor.isEditable
  const images = galleryImages(node.attrs.images)
  const layout = GALLERY_LAYOUTS.find((value) => value === node.attrs.layout) || 'grid'
  const columns = [2, 3, 4].includes(node.attrs.columns) ? node.attrs.columns : 3

  function changeImages(change: (_current: GalleryImage[]) => GalleryImage[]) {
    const position = getPos()
    if (typeof position !== 'number') return
    const current = editor.state.doc.nodeAt(position)
    if (current?.type.name !== 'gallery') return
    const updated = change(galleryImages(current.attrs.images)).slice(0, MAX_GALLERY_IMAGES)
    editor.view.dispatch(editor.state.tr.setNodeMarkup(position, undefined, { ...current.attrs, images: updated }))
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const token = session?.data?.tokens?.access_token
    const files = Array.from(event.currentTarget.files ?? []).slice(0, MAX_GALLERY_IMAGES - images.length)
    event.currentTarget.value = ''
    if (!token || !activityUuid || !files.length) return
    setUploading(true)
    setFailed(false)
    try {
      for (const file of files) {
        const block = await uploadNewImageFile(file, activityUuid, token)
        const image = galleryImage({ id: block?.block_uuid, blockObject: block })
        if (!image) throw new Error('Invalid image upload receipt')
        changeImages((current) => [...current, image])
      }
    } catch {
      setFailed(true)
    } finally {
      setUploading(false)
    }
  }

  const editImage = (id: string, field: 'alt' | 'caption', value: string) => changeImages(
    (current) => current.map((image) => image.id === id ? { ...image, [field]: value } : image)
  )

  return <NodeViewWrapper as="figure" className="my-4" contentEditable={false}>
    {authoring && (
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 rounded border px-2 py-1 text-sm">
          {t('editor.lesson_gallery.add', 'Add images')}
          <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple onChange={upload}
            disabled={uploading || !activityUuid || images.length >= MAX_GALLERY_IMAGES} className="w-44" />
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          {t('editor.lesson_gallery.layout', 'Layout')}
          <select value={layout} onChange={(event) => updateAttributes({ layout: event.target.value })}>
            <option value="grid">{t('editor.lesson_gallery.grid', 'Grid')}</option>
            <option value="carousel">{t('editor.lesson_gallery.carousel', 'Scrollable row')}</option>
            <option value="masonry">{t('editor.lesson_gallery.masonry', 'Image columns')}</option>
          </select>
        </label>
        {layout !== 'carousel' && (
          <label className="inline-flex items-center gap-2 text-sm">
            {t('editor.lesson_gallery.columns', 'Columns')}
            <select value={columns} onChange={(event) => updateAttributes({ columns: Number(event.target.value) })}>
              {[2, 3, 4].map((count) => <option key={count}>{count}</option>)}
            </select>
          </label>
        )}
        {uploading && <span role="status">{t('editor.lesson_gallery.uploading', 'Uploading images…')}</span>}
        {failed && <span role="alert">{t('editor.lesson_gallery.failed', 'An image could not be uploaded. Try again.')}</span>}
      </div>
    )}
    {!images.length && !authoring && <figcaption>{t('editor.lesson_gallery.empty', 'Gallery images are unavailable.')}</figcaption>}
    <div className="lesson-gallery-items" data-layout={authoring ? 'grid' : layout}
      role={!authoring && layout === 'carousel' ? 'region' : undefined}
      tabIndex={!authoring && layout === 'carousel' ? 0 : undefined}
      aria-label={!authoring && layout === 'carousel' ? t('editor.lesson_gallery.label', 'Image gallery') : undefined}
      style={{ '--lesson-gallery-columns': columns } as CSSProperties}>
      {images.map(({ id, alt, caption, blockObject }, index) => {
        const file = blockObject.content
        const src = orgUuid && courseUuid && activityUuid
          ? getActivityBlockMediaDirectory(orgUuid, courseUuid, activityUuid, blockObject.block_uuid,
            `${file.file_id}.${file.file_format}`, 'imageBlock')
          : undefined
        return <figure key={id} className="lesson-gallery-item">
          {src && <img loading="lazy" src={src} alt={alt} className="block h-auto w-full rounded" />}
          {(caption || (!src && alt)) && <figcaption className="py-1 text-sm text-slate-700">{caption || alt}</figcaption>}
          {authoring && (
            <div className="grid gap-2 py-2 text-sm">
              <label>
                {t('editor.lesson_gallery.alt', 'Alternative text')} {index + 1}
                <input className="block w-full rounded border px-2 py-1" value={alt} maxLength={500}
                  onChange={(event) => editImage(id, 'alt', event.target.value)} />
              </label>
              <label>
                {t('editor.lesson_gallery.caption', 'Caption')} {index + 1}
                <input className="block w-full rounded border px-2 py-1" value={caption} maxLength={300}
                  onChange={(event) => editImage(id, 'caption', event.target.value)} />
              </label>
              <button type="button" className="justify-self-start rounded border px-2 py-1"
                onClick={() => changeImages((current) => current.filter((image) => image.id !== id))}>
                {t('editor.lesson_gallery.remove', 'Remove image')} {index + 1}
              </button>
            </div>
          )}
        </figure>
      })}
    </div>
  </NodeViewWrapper>
}
