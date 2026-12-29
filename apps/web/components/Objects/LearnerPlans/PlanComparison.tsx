import React from 'react'
import { ArrowUpRight, Check, LockKeyhole } from 'lucide-react'
import type { LearnerPlan } from '@services/api-sdk/types.gen'

const tiers = [
  { id: 'free', name: 'Free', price: '0', features: ['Browse the course catalogue', 'Preview course descriptions', 'No AI access'] },
  { id: 'pro', name: 'Pro', price: '7,000', features: ['Lessons and quizzes', 'AI assistant and Playgrounds', '1,000 AI credits per month'] },
  { id: 'plus', name: 'Pro Plus', price: '12,000', features: ['All Pro features', '3,000 AI credits per month in total', 'Virtual Labs with separate approval'] },
] as const

export function safePricingUrl(value?: string) {
  if (!value || !/^https:\/\//i.test(value) || /[\s\\]/.test(value)) return null
  try {
    const url = new URL(value)
    return url.username || url.password || !url.hostname ? null : url.href
  } catch {
    return null
  }
}

export function PlanComparison({ current, pricingUrl }: { current?: LearnerPlan['plan'], pricingUrl?: string }) {
  const href = safePricingUrl(pricingUrl)
  return (
    <section aria-label="Learner plans" className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
        {tiers.map(tier => (
          <div key={tier.id} className={`rounded-xl border p-5 ${tier.id === 'pro' ? 'bg-primary text-primary-foreground border-primary' : 'bg-white border-border text-foreground'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold">{tier.name}</h3>
              {tier.id === current && <span className="text-xs font-semibold rounded-full border px-2 py-1">Current plan</span>}
            </div>
            <p className="my-3"><strong className="text-2xl tracking-tight">LKR {tier.price}</strong> <span className="text-sm">/ month</span></p>
            <ul className="space-y-2 text-sm">
              {tier.features.map(feature => <li key={feature} className="flex gap-2"><Check size={16} aria-hidden className="mt-0.5 shrink-0" />{feature}</li>)}
            </ul>
          </div>
        ))}
      </div>
      {current && current !== 'plus' && (href ? (
        <a href={href} rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring">
          {current === 'pro' ? 'Upgrade to Pro Plus' : 'Upgrade to start learning'} <ArrowUpRight size={16} aria-hidden />
        </a>
      ) : <p className="text-sm">Contact your Studytomy administrator to upgrade.</p>)}
    </section>
  )
}

export function UpgradePreview({ title, description, image, pricingUrl }: {
  title: string, description?: string, image?: string, pricingUrl?: string
}) {
  return (
    <div className="mx-auto max-w-5xl space-y-6 py-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        {image && <div role="img" aria-label={title} className="aspect-video w-full shrink-0 rounded-xl bg-cover bg-center sm:w-60" style={{ backgroundImage: `url(${JSON.stringify(image)})` }} />}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {description && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>}
        </div>
      </div>
      <div>
        <h2 className="flex items-center gap-2 text-lg font-semibold"><LockKeyhole size={18} aria-hidden />Choose a plan to start learning</h2>
        <p className="mt-1 text-sm text-muted-foreground">Browse for free. Both paid plans include lessons, quizzes and Playgrounds.</p>
      </div>
      <PlanComparison current="free" pricingUrl={pricingUrl} />
    </div>
  )
}
