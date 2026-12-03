'use client'

import { useContext } from 'react'
import { useOrg } from '@components/Contexts/OrgContext'
import { CourseContext } from '@components/Contexts/CourseContext'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { uploadNewImageFile } from '@services/blocks/Image/images'
import { getActivityBlockMediaDirectory } from '@services/media/media'
import { galleryImage, type GalleryImage } from './galleryData'
import type { GalleryOptions } from './LessonGallery'

export function useLessonImageMedia(options: GalleryOptions) {
  const org = useOrg()
  const course = useContext(CourseContext)
  const token = useLHSession()?.data?.tokens?.access_token
  const { activityUuid, orgUuid = org?.org_uuid, courseUuid = course?.courseStructure?.course_uuid } = options

  const imageUrl = (block?: GalleryImage['blockObject']) => {
    if (!orgUuid || !courseUuid || !activityUuid || !block) return
    const { file_id, file_format } = block.content
    return getActivityBlockMediaDirectory(orgUuid, courseUuid, activityUuid, block.block_uuid,
      `${file_id}.${file_format}`, 'imageBlock')
  }

  const uploadImage = async (file: File) => {
    if (!activityUuid || !token) throw new Error('Image upload is unavailable')
    const block = await uploadNewImageFile(file, activityUuid, token)
    const image = galleryImage({ id: block?.block_uuid, blockObject: block })
    if (!image) throw new Error('Invalid image upload receipt')
    return image
  }

  return { imageUrl, uploadImage, canUpload: Boolean(token && activityUuid) }
}
