'use client'
import { Building2, ArrowRight } from 'lucide-react'
import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Image from 'next/image'
import { Button } from '@components/ui/button'
import { getLEARNHOUSE_DOMAIN_VAL } from '@services/config/config'
import { stripPort } from '@services/utils/ts/hostUtils'
import { safeRedirectUrl } from '@services/auth/redirects'

const ORGANIZATION_SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/
const ORGANIZATION_SLUG_HTML_PATTERN = '[A-Za-z0-9](?:[A-Za-z0-9\\-]{0,61}[A-Za-z0-9])?'

export function normalizeOrganizationSlug(value: string): string | null {
  const slug = value.trim().toLowerCase()
  return ORGANIZATION_SLUG_PATTERN.test(slug) ? slug : null
}

function OrgNotFound() {
  const { t } = useTranslation()
  const [orgSlug, setOrgSlug] = useState('')
  const [isNavigating, setIsNavigating] = useState(false)
  const [slugError, setSlugError] = useState('')
  const inputRef = React.useRef<HTMLInputElement>(null)

  const invalidSlugMessage = t('errors.org_not_found.invalid_slug', {
    defaultValue: 'Use letters, numbers, and hyphens. Start and end with a letter or number.',
  })

  const showInvalidSlug = () => setSlugError(invalidSlugMessage)

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!orgSlug.trim()) return

    const domain = getLEARNHOUSE_DOMAIN_VAL()
    const baseDomain = stripPort(domain)
    const cleanSlug = normalizeOrganizationSlug(orgSlug)
    if (!cleanSlug) {
      showInvalidSlug()
      inputRef.current?.focus()
      return
    }

    setSlugError('')
    setIsNavigating(true)
    const protocol = window.location.protocol + '//'
    const port = window.location.port
    const portSuffix = port && port !== '80' && port !== '443' ? `:${port}` : ''

    window.location.href = safeRedirectUrl(`${protocol}${cleanSlug}.${baseDomain}${portSuffix}/login`)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted px-4 py-8">
      <section className="w-full max-w-md rounded-2xl bg-card p-6 shadow-md sm:p-8">
        <div className="mb-7 flex items-center justify-center gap-2">
          <Image src="/studytomy-mini.png" alt="" width={28} height={28} loading="eager" />
          <span className="text-sm font-semibold text-foreground">Studytomy Portal</span>
        </div>

        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <Building2 aria-hidden="true" className="h-8 w-8 text-muted-foreground" />
          </div>
          <h1 id="org-not-found-title" className="mt-6 text-2xl font-bold text-foreground">
            {t('errors.org_not_found.title')}
          </h1>
          <p id="org-slug-help" className="mt-3 text-sm text-muted-foreground">
            {t('errors.org_not_found.description')}
          </p>
        </div>

        <form aria-labelledby="org-not-found-title" onSubmit={handleNavigate} className="mt-8">
          <div className="flex flex-col gap-4">
            <div>
              <label htmlFor="org-slug" className="mb-2 block text-sm font-medium text-foreground">
                {t('common.organization')}
              </label>
              <div className="flex min-h-12 items-center gap-2 rounded-lg border border-input bg-background px-3 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                <input
                  ref={inputRef}
                  id="org-slug"
                  name="organization_slug"
                  type="text"
                  required
                  pattern={ORGANIZATION_SLUG_HTML_PATTERN}
                  title={invalidSlugMessage}
                  value={orgSlug}
                  onChange={(e) => {
                    setOrgSlug(e.target.value)
                    if (slugError) setSlugError('')
                  }}
                  onInvalid={(e) => {
                    if (e.currentTarget.validity.patternMismatch) showInvalidSlug()
                  }}
                  placeholder={t('errors.org_not_found.placeholder')}
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  aria-invalid={slugError ? true : undefined}
                  aria-describedby={slugError ? 'org-slug-help org-slug-error' : 'org-slug-help'}
                  className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
                />
                <span className="shrink-0 text-sm text-muted-foreground">.{stripPort(getLEARNHOUSE_DOMAIN_VAL())}</span>
              </div>
              {slugError && (
                <p id="org-slug-error" role="alert" className="mt-2 text-sm text-destructive">
                  {slugError}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={!orgSlug.trim() || isNavigating}
              className="h-12 w-full rounded-lg"
            >
              {isNavigating ? (
                t('errors.org_not_found.redirecting')
              ) : (
                <>
                  {t('common.continue')}
                  <ArrowRight aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {t('errors.org_not_found.help')}
        </p>
      </section>
    </div>
  )
}

export default OrgNotFound
