'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@components/ui/dialog'
import { getAPIUrl } from '@services/config/config'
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

const fields = [
  { name: 'numerator', min: 1, max: 11, initial: 1 },
  { name: 'denominator', min: 2, max: 12, initial: 2 },
  { name: 'scale', min: 2, max: 6, initial: 2 },
] as const

export default function EquivalentFractionsProject(props: ProjectScope) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">{t('editor.fraction_project.title')}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>{t('editor.fraction_project.title')}</DialogTitle>
        <DialogDescription>{t(props.renderAvailable ? 'editor.fraction_project.render_description' : 'editor.fraction_project.description')}</DialogDescription>
        {open && <ProjectDownloadForm {...props} />}
      </DialogContent>
    </Dialog>
  )
}

function ProjectDownloadForm({ orgUuid, courseUuid, activityUuid, version, token, renderAvailable, narrationAvailable }: ProjectScope) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState<'render' | 'project'>()
  const [error, setError] = useState<string>()
  const [downloaded, setDownloaded] = useState(false)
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
    const render = renderAvailable && (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'render'
    const form = new FormData(event.currentTarget)
    const narrate = render && narrationAvailable && form.get('narrate') === 'on'
    const numerator = Number(form.get('numerator'))
    const denominator = Number(form.get('denominator'))
    const scale = Number(form.get('scale'))
    if (numerator >= denominator || denominator * scale > 24) {
      setError(t('editor.fraction_project.invalid_values'))
      return
    }
    const controller = new AbortController()
    pending.current = controller
    setBusy(render ? 'render' : 'project')

    try {
      const route = `studytomy/orgs/${encodeURIComponent(orgUuid)}/courses/${encodeURIComponent(courseUuid)}/lessons/${encodeURIComponent(activityUuid)}/media-templates/equivalent-fractions`
      const query = render ? (narrate ? '?render=true&narrate=true' : '?render=true') : ''
      const response = await secureFetch(getAPIUrl() + route + query, {
        ...RequestBodyWithAuthHeader('POST', {
          numerator, denominator, scale, expected_current_version: version,
        }, null, token),
        redirect: 'error',
        signal: controller.signal,
      })
      if (response.status === 429) throw new Error(t('editor.fraction_project.render_busy'))
      if (response.status === 409) throw new Error(t('editor.fraction_project.stale'))
      if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== 'application/zip') {
        throw new Error(t('editor.fraction_project.unavailable'))
      }

      const blob = await response.blob()
      if (controller.signal.aborted) return
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = render ? 'equivalent-fractions-render.zip' : 'equivalent-fractions.zip'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setDownloaded(true)
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(error instanceof Error ? error.message : t('editor.fraction_project.unavailable'))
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
      <fieldset disabled={!!busy} className="grid grid-cols-3 gap-3">
        {fields.map(({ name, min, max, initial }) => (
          <label key={name} className="space-y-1 text-sm">
            <span>{t(`editor.fraction_project.${name}`)}</span>
            <input type="number" name={name} defaultValue={initial} min={min} max={max} step={1} required
              className="block w-full rounded-md border bg-background px-3 py-2" />
          </label>
        ))}
      </fieldset>
      {renderAvailable && narrationAvailable && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="narrate" disabled={!!busy} />
          {t('editor.fraction_project.narrate')}
        </label>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {downloaded && <p role="status" className="text-sm">{t('editor.fraction_project.downloaded')}</p>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant={renderAvailable ? 'outline' : 'default'} disabled={!!busy}>
          {t(busy === 'project' ? 'editor.fraction_project.preparing' : 'editor.fraction_project.download')}
        </Button>
        {renderAvailable && (
          <Button type="submit" value="render" disabled={!!busy}>
            {t(busy === 'render' ? 'editor.fraction_project.rendering' : 'editor.fraction_project.render')}
          </Button>
        )}
      </div>
    </form>
  )
}
