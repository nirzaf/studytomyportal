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

// Hosted sandbox links carry no learner identifier and never grant course access.
function sandboxCheckout(plan: 'free' | 'pro' | 'plus') {
  if (process.env.NODE_ENV !== 'development' || plan === 'free') return null
  const url = plan === 'pro'
    ? process.env.NEXT_PUBLIC_STUDYTOMY_STRIPE_TEST_PRO
    : process.env.NEXT_PUBLIC_STUDYTOMY_STRIPE_TEST_PLUS
  return url && /^https:\/\/buy\.stripe\.com\/test_[a-zA-Z0-9]+$/.test(url) ? url : null
}

export function PlanComparison({ current, pricingUrl }: { current?: LearnerPlan['plan'], pricingUrl?: string }) {
  const href = safePricingUrl(pricingUrl)
  const pro = sandboxCheckout('pro')
  const plus = sandboxCheckout('plus')
  const sandbox = current === 'free' && pro && plus && pro !== plus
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
            {sandbox && tier.id !== 'free' && (
              <a href={tier.id === 'pro' ? pro : plus} rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg font-semibold underline underline-offset-4">
                Test {tier.name} checkout <ArrowUpRight size={16} aria-hidden />
              </a>
            )}
          </div>
        ))}
      </div>
      {sandbox && <p className="text-sm">Stripe sandbox. Use test details only. This does not change your learner plan.</p>}
      {!sandbox && current && current !== 'plus' && (href ? (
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

function testLink(url?: string | null) {
  return url && /^https:\/\/buy\.stripe\.com\/test_[a-zA-Z0-9]+\?client_reference_id=[a-f0-9]{48}$/.test(url) ? url : null
}

export function SandboxPanel({ membership, refresh }: {
  membership: NonNullable<LearnerPlan['sandbox']>
  refresh: () => void
}) {
  const { plan, status, ends_at } = membership
  const end = ends_at ? new Date(ends_at * 1000).toLocaleDateString('en-GB', {
    timeZone: 'Asia/Colombo', day: 'numeric', month: 'long', year: 'numeric',
  }) : ''
  const label = {
    inactive: 'Choose a test subscription.',
    active: `Active · Paid through ${end}`,
    ending: `Cancelled · Access ends on ${end}`,
    cancelled: 'Subscription cancelled.',
    expired: 'Paid period ended.',
    payment_required: 'Waiting for Stripe to confirm payment and subscription status.',
  }[status]
  const pro = testLink(membership.pro_url)
  const plus = testLink(membership.plus_url)
  return (
    <section aria-label="Stripe sandbox" className="mb-5 rounded-xl border bg-accent p-5 text-accent-foreground">
      <h2 className="text-lg font-bold">Stripe sandbox · {tiers.find(t => t.id === plan)?.name}</h2>
      <p role="status" className="mt-1">{label}</p>
      <p className="mt-2 text-sm">Use test details only. Your course access, roles and AI credits stay unchanged.</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {plan === 'free' && pro && plus && pro !== plus && tiers.slice(1).map(tier => (
          <a key={tier.id} href={tier.id === 'pro' ? pro : plus} rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            Test {tier.name} · LKR {tier.price}/month <ArrowUpRight size={16} aria-hidden />
          </a>
        ))}
        <button type="button" onClick={refresh} className="min-h-11 px-2 text-sm font-semibold underline underline-offset-4">Refresh status</button>
      </div>
    </section>
  )
}
