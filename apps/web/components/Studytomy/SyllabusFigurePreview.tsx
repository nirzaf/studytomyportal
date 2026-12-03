'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ImageIcon } from 'lucide-react'
import { Button } from '@components/ui/button'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

export default function SyllabusFigurePreview({ endpoint, token, label, alt }: {
  endpoint: string
  token: string
  label: string
  alt: string
}) {
  const [preview, setPreview] = useState<{ endpoint: string; token: string; url: string } | null>(null)
  const [message, setMessage] = useState('')
  const request = useRef<AbortController | null>(null)
  const objectUrl = useRef<string>('')
  const current = preview?.endpoint === endpoint && preview.token === token ? preview.url : ''

  useEffect(() => () => {
    request.current?.abort()
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    objectUrl.current = ''
  }, [endpoint, token])

  async function toggle() {
    request.current?.abort()
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    objectUrl.current = ''
    setPreview(null)
    if (current) {
      setMessage('')
      return
    }
    const controller = new AbortController()
    request.current = controller
    setMessage('Loading source image…')
    try {
      const response = await secureFetch(endpoint, {
        ...RequestBodyWithAuthHeader('GET', null, null, token),
        cache: 'no-store', redirect: 'error', signal: controller.signal,
      })
      if (!response.ok || response.headers.get('content-type') !== 'image/jpeg') {
        throw new Error('Source image is unavailable.')
      }
      const image = await response.blob()
      if (controller.signal.aborted) return
      objectUrl.current = URL.createObjectURL(image)
      setPreview({ endpoint, token, url: objectUrl.current })
      setMessage('')
    } catch {
      if (!controller.signal.aborted) setMessage('Source image is unavailable. Try again or return to the source excerpt.')
    }
  }

  return (
    <div className="mt-2">
      <Button type="button" variant="outline" size="sm" aria-expanded={Boolean(current)} onClick={() => void toggle()}>
        <ImageIcon size={14} aria-hidden /> {current ? 'Hide source image' : label}
      </Button>
      {message && <p role="status" className="mt-1 text-xs text-slate-600">{message}</p>}
      {current && (
        <a href={current} target="_blank" rel="noopener noreferrer" className="mt-2 block w-fit rounded-md border border-slate-200">
          <Image unoptimized src={current} width={900} height={1200} alt={alt} className="h-auto max-h-96 w-auto max-w-full rounded-md object-contain" />
          <span className="sr-only"> Open full-size image</span>
        </a>
      )}
    </div>
  )
}
