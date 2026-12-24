'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@components/ui/dialog'
import * as portalApi from '@services/api-sdk/operations.gen'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

type ProjectScope = {
  orgUuid: string
  courseUuid: string
  activityUuid: string
  version: number
  token: string
  renderAvailable?: boolean
  narrationAvailable?: boolean
}

export default function TriangleAreaProject(props: ProjectScope) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const attachmentRef = useRef<{ payload: string; key: string } | null>(null)
  function attachmentKey(payload: string) {
    if (attachmentRef.current?.payload !== payload) {
      attachmentRef.current = { payload, key: crypto.randomUUID() }
    }
    return attachmentRef.current.key
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">{t('editor.triangle_area_project.title')}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>{t('editor.triangle_area_project.title')}</DialogTitle>
        <DialogDescription>
          {t(props.renderAvailable ? 'editor.triangle_area_project.render_description' : 'editor.triangle_area_project.description')}
        </DialogDescription>
        {open && <ProjectDownloadForm {...props} attachmentKey={attachmentKey} />}
      </DialogContent>
    </Dialog>
  )
}

function ProjectDownloadForm({
  orgUuid,
  courseUuid,
  activityUuid,
  version,
  token,
  renderAvailable,
  narrationAvailable,
  attachmentKey,
}: ProjectScope & { attachmentKey: (_payload: string) => string }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState<'render' | 'project' | 'attach'>()
  const [error, setError] = useState<string>()
  const [downloaded, setDownloaded] = useState(false)
  const [createdTitle, setCreatedTitle] = useState<string>()
  const pending = useRef<AbortController | null>(null)

  useEffect(() => () => {
    pending.current?.abort()
    pending.current = null
  }, [orgUuid, courseUuid, activityUuid, version, token])

  async function download(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    setError(undefined)
    setDownloaded(false)
    setCreatedTitle(undefined)
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value')
    const attach = renderAvailable && action === 'attach'
    const render = renderAvailable && action === 'render'
    const form = new FormData(event.currentTarget)
    const narrate = Boolean((render || attach) && narrationAvailable && form.get('narrate') === 'on')
    const title = String(form.get('title') ?? '').trim()
    if (attach && !title) {
      setError(t('editor.triangle_area_project.title_required'))
      return
    }
    const base = Number(form.get('base'))
    const perpendicularHeight = Number(form.get('perpendicular_height'))
    if (![base, perpendicularHeight].every((value) => Number.isInteger(value) && value >= 2 && value <= 12)) {
      setError(t('editor.triangle_area_project.invalid_values'))
      return
    }

    const controller = new AbortController()
    pending.current = controller
    setBusy(attach ? 'attach' : render ? 'render' : 'project')

    try {
      const scope = { org_uuid: orgUuid, course_uuid: courseUuid, lesson_uuid: activityUuid }
      const query = render ? (narrate ? '?render=true&narrate=true' : '?render=true') : ''
      const payload = { base, perpendicular_height: perpendicularHeight, expected_current_version: version }
      const request = RequestBodyWithAuthHeader('POST', attach ? { ...payload, title, narrate } : payload, null, token)
      const headers = new Headers(request.headers)
      const endpoint = attach
        ? portalApi.attachTriangleAreaVideoDraft.url(scope)
        : portalApi.downloadTriangleAreaProject.url(scope, query)
      if (attach) headers.set('Idempotency-Key', attachmentKey(endpoint + request.body))
      const response = await secureFetch(endpoint, {
        ...request,
        headers,
        redirect: 'error',
        signal: controller.signal,
      })
      if (response.status === 429) throw new Error(t('editor.triangle_area_project.render_busy'))
      if (response.status === 409) throw new Error(t('editor.triangle_area_project.stale'))
      if (attach && response.ok) {
        const result = await response.json()
        if (typeof result.activity_uuid !== 'string' || typeof result.title !== 'string') {
          throw new Error(t('editor.triangle_area_project.unavailable'))
        }
        if (!controller.signal.aborted) setCreatedTitle(result.title)
        return
      }
      if (attach || !response.ok || response.headers.get('content-type')?.split(';')[0] !== 'application/zip') {
        throw new Error(t('editor.triangle_area_project.unavailable'))
      }

      const blob = await response.blob()
      if (controller.signal.aborted) return
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = render ? 'triangle-area-render.zip' : 'triangle-area.zip'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setDownloaded(true)
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(error instanceof Error ? error.message : t('editor.triangle_area_project.unavailable'))
      }
    } finally {
      if (pending.current === controller) {
        pending.current = null
        setBusy(undefined)
      }
    }
  }

  return (
    <form onSubmit={download} className="space-y-4">
      <fieldset disabled={!!busy} className="grid grid-cols-2 gap-3">
        <label className="space-y-1 text-sm">
          <span>{t('editor.triangle_area_project.base')}</span>
          <input type="number" name="base" defaultValue={6} min={2} max={12} step={1} required
            className="block w-full rounded-md border bg-background px-3 py-2" />
        </label>
        <label className="space-y-1 text-sm">
          <span>{t('editor.triangle_area_project.perpendicular_height')}</span>
          <input type="number" name="perpendicular_height" defaultValue={4} min={2} max={12} step={1} required
            className="block w-full rounded-md border bg-background px-3 py-2" />
        </label>
      </fieldset>
      {renderAvailable && narrationAvailable && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="narrate" disabled={!!busy} />
          {t('editor.triangle_area_project.narrate')}
        </label>
      )}
      {renderAvailable && (
        <label className="block space-y-1 text-sm">
          <span>{t('editor.triangle_area_project.draft_title')}</span>
          <input name="title" maxLength={160} disabled={!!busy}
            defaultValue={t('editor.triangle_area_project.default_draft_title')}
            className="block w-full rounded-md border bg-background px-3 py-2" />
        </label>
      )}
      {createdTitle && <p role="status" className="text-sm">{t('editor.triangle_area_project.attached', { title: createdTitle })}</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {downloaded && <p role="status" className="text-sm">{t('editor.triangle_area_project.downloaded')}</p>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant={renderAvailable ? 'outline' : 'default'} disabled={!!busy}>
          {t(busy === 'project' ? 'editor.triangle_area_project.preparing' : 'editor.triangle_area_project.download')}
        </Button>
        {renderAvailable && (
          <Button type="submit" value="render" disabled={!!busy}>
            {t(busy === 'render' ? 'editor.triangle_area_project.rendering' : 'editor.triangle_area_project.render')}
          </Button>
        )}
        {renderAvailable && (
          <Button type="submit" value="attach" disabled={!!busy || !!createdTitle}>
            {t(busy === 'attach' ? 'editor.triangle_area_project.attaching' : 'editor.triangle_area_project.attach')}
          </Button>
        )}
      </div>
    </form>
  )
}
