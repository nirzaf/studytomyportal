'use client'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { CornerDownRight } from 'lucide-react'

type AIFollowUpSuggestionsProps = {
  suggestions: string[]
  onSuggestionClick: (_suggestion: string) => void
  disabled?: boolean
}

function AIFollowUpSuggestions({
  suggestions,
  onSuggestionClick,
  disabled = false,
}: AIFollowUpSuggestionsProps) {
  const { t } = useTranslation()
  if (!suggestions || suggestions.length === 0) {
    return null
  }

  return (
    <section aria-label={t('ai.follow_up_suggestions')} className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t('ai.assistant.ask_next', 'Ask next')}
      </p>
      <ul className="flex flex-col items-start gap-1.5">
        {suggestions.map((suggestion, index) => (
          <motion.li
            key={`${suggestion}-${index}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut', delay: index * 0.05 }}
            className="max-w-full"
          >
            <button
              type="button"
              onClick={() => !disabled && onSuggestionClick(suggestion)}
              disabled={disabled}
              className="inline-flex min-h-9 max-w-full items-start gap-2 rounded-xl bg-accent px-3 py-1.5 text-start text-sm text-accent-foreground ring-1 ring-inset ring-border transition-colors hover:bg-secondary hover:ring-primary/30 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CornerDownRight size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
              <span>{suggestion}</span>
            </button>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}

export default AIFollowUpSuggestions
