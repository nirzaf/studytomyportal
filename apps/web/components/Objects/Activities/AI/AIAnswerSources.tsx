'use client'

import React from 'react'
import { AudioLines, BookOpen, FileText, PlayCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useOrg } from '@components/Contexts/OrgContext'
import { getUriWithOrg } from '@services/config/config'
import { sourcePath, sourceTitle } from '@/lib/copilot/sources'
import { locatedLabel, type AnswerCitations, type AnswerSource } from './answerSources'

function useSourceHref() {
  const org = useOrg() as { slug?: string } | null
  return (source: AnswerSource) => {
    const path = sourcePath(source)
    return path && org?.slug ? getUriWithOrg(org.slug, path) : null
  }
}

function LocatedIcon({ source }: { source: AnswerSource }) {
  const type = (source.source_type || '').toLowerCase()
  const props = { size: 13, 'aria-hidden': true as const, className: 'shrink-0' }
  if (type.includes('audio')) return <AudioLines {...props} />
  if (type.includes('video') || type.includes('transcript')) return <PlayCircle {...props} />
  return <FileText {...props} />
}

/** A small numbered marker placed right after the text that names a source. */
export function CitationMarker({ number, source }: { number: number; source: AnswerSource }) {
  const { t } = useTranslation()
  const href = useSourceHref()(source)
  const label = t('ai.assistant.citation_label', 'Source {{number}}: {{place}}', {
    number, place: locatedLabel(source),
  })
  const className = 'ms-0.5 inline-flex h-[1.1rem] min-w-[1.1rem] items-center justify-center rounded px-1 align-[0.15em] text-[10px] font-bold leading-none no-underline transition-colors bg-secondary text-secondary-foreground ring-1 ring-inset ring-border hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring'
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label} title={label}>
      {number}
    </a>
  ) : (
    <span className={className} role="note" aria-label={label} title={label}>{number}</span>
  )
}

/**
 * The quiet footer under an answer: which lesson it was grounded on and the
 * pages or moments it names, each opening the lesson at that place.
 */
export default function AIAnswerSources({ citations }: { citations: AnswerCitations }) {
  const { t } = useTranslation()
  const href = useSourceHref()
  const { lesson, cited } = citations
  if (!lesson && !cited.length) return null
  const lessonName = lesson ? sourceTitle(lesson) : ''

  return (
    <aside
      aria-label={t('ai.assistant.sources_label', 'Sources for this answer')}
      className="mt-3 border-t border-border pt-2.5 text-xs text-muted-foreground"
    >
      {lesson && (
        <p className="flex items-start gap-1.5">
          <BookOpen size={13} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
          <span className="min-w-0">
            {t('ai.assistant.from_lesson', 'Based on this lesson')}
            {lessonName && <>: <bdi className="font-semibold text-foreground">{lessonName}</bdi></>}
            {lesson.course_name && <> · <bdi>{lesson.course_name}</bdi></>}
            {lesson.context_limited && (
              <span className="block">
                {t('ai.assistant.context_limited', 'This lesson is long, so only its first part was used.')}
              </span>
            )}
          </span>
        </p>
      )}
      {cited.length > 0 && (
        <ol className="mt-2 flex flex-wrap gap-1.5" aria-label={t('ai.assistant.cited_label', 'Places named in this answer')}>
          {cited.map((source, index) => {
            const link = href(source)
            const chip = (
              <>
                <span className="font-bold text-foreground">{index + 1}</span>
                <LocatedIcon source={source} />
                <span>{locatedLabel(source)}</span>
              </>
            )
            const className = 'inline-flex min-h-7 items-center gap-1 rounded-full border border-border bg-background px-2.5 py-0.5'
            return (
              <li key={`${index}-${locatedLabel(source)}`}>
                {link ? (
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${className} no-underline transition-colors hover:border-primary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring`}
                    title={t('ai.assistant.open_source', 'Open the lesson at this place in a new tab')}
                  >
                    {chip}
                  </a>
                ) : (
                  <span className={className}>{chip}</span>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </aside>
  )
}
