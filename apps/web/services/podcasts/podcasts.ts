import * as portalApi from '@services/api-sdk/operations.gen'
import type * as Api from '@services/api-sdk/types.gen'
import {
  RequestBodyFormWithAuthHeader,
  RequestBodyWithAuthHeader,
  errorHandling,
  getResponseMetadata,
} from '@services/utils/ts/requests'

export type PodcastAuthor = Omit<Api.AuthorWithRole, 'user'> & {
  user: Omit<Api.UserReadAuthor, 'id' | 'avatar_image'> & { id: string; avatar_image: string }
}

export type Podcast = Omit<Required<Api.PodcastRead>, 'authors' | 'seo'> & {
  description: string
  about: string
  tags: string
  thumbnail_image: string
  authors: PodcastAuthor[]
  seo?: Record<string, unknown>
}

export interface PodcastWithEpisodeCount extends Podcast {
  episode_count: number
}

export interface PodcastMeta {
  podcast: Podcast
  episodes: PodcastEpisode[]
}

export type PodcastEpisode = import('./episodes').PodcastEpisode

export async function getOrgPodcasts(
  org_slug: string,
  next: any,
  access_token?: string,
  include_unpublished: boolean = false
) {

  const result: any = await portalApi.apiGetPodcastsOrgslug(
    { org_slug, page: `1`, limit: `100` },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
    include_unpublished ? '?include_unpublished=true' : '',
  )
  const res = await errorHandling(result)
  return res
}

export async function getOrgPodcastsPaginated(
  org_slug: string,
  page: number,
  limit: number,
  next: any,
  access_token?: string,
  include_unpublished: boolean = false
) {

  const result: any = await portalApi.apiGetPodcastsOrgslug(
    { org_slug, page, limit },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
    include_unpublished ? '?include_unpublished=true' : '',
  )
  const res = await errorHandling(result)
  return res
}

export async function getOrgPodcastsCount(
  org_slug: string,
  next: any,
  access_token?: string
) {
  const result: any = await portalApi.apiGetPodcastsCountOrgslug(
    { org_slug },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function getPodcast(
  podcast_uuid: string,
  next: any,
  access_token?: string
) {
  const result: any = await portalApi.apiGetPodcast(
    { podcast_uuid },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function getPodcastMeta(
  podcast_uuid: string,
  next: any,
  access_token?: string
): Promise<PodcastMeta> {
  const result: any = await portalApi.apiGetPodcastMeta(
    { podcast_uuid },
    RequestBodyWithAuthHeader('GET', null, next, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function createPodcast(
  org_id: string,
  podcast_body: {
    name: string
    description?: string
    about?: string
    tags?: string
    public: boolean
  },
  thumbnail: any,
  access_token: string
) {
  const formData = new FormData()
  formData.append('name', podcast_body.name || '')
  formData.append('description', podcast_body.description || '')
  formData.append('about', podcast_body.about || '')
  formData.append('tags', podcast_body.tags || '')
  formData.append('public', String(podcast_body.public))

  if (thumbnail) {
    formData.append('thumbnail', thumbnail)
  }

  const result = await portalApi.apiCreatePodcast(
    {},
    RequestBodyFormWithAuthHeader('POST', formData, null, access_token),
    `?org_id=${org_id}`,
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function updatePodcast(
  podcast_uuid: string,
  data: any,
  access_token: string
) {
  const result: any = await portalApi.apiUpdatePodcast(
    { podcast_uuid },
    RequestBodyWithAuthHeader('PUT', data, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function updatePodcastThumbnail(
  podcast_uuid: string,
  formData: FormData,
  access_token: string
) {
  const result: any = await portalApi.apiUpdatePodcastThumbnail(
    { podcast_uuid },
    RequestBodyFormWithAuthHeader('PUT', formData, null, access_token),
  )
  const res = await getResponseMetadata(result)
  return res
}

export async function deletePodcast(
  podcast_uuid: string,
  access_token: string
) {
  const result: any = await portalApi.apiDeletePodcast(
    { podcast_uuid },
    RequestBodyWithAuthHeader('DELETE', null, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export async function getPodcastRights(
  podcast_uuid: string,
  access_token?: string
) {
  const result: any = await portalApi.apiGetPodcastRights(
    { podcast_uuid },
    RequestBodyWithAuthHeader('GET', null, null, access_token),
  )
  const res = await errorHandling(result)
  return res
}

export const removePodcastPrefix = (podcast_uuid: string) =>
  podcast_uuid.replace('podcast_', '')
