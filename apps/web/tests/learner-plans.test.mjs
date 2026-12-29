import { expect, test } from 'bun:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { PlanComparison, SandboxPanel, UpgradePreview, safePricingUrl } from '../components/Objects/LearnerPlans/PlanComparison'

test('free preview offers both plans without rendering a learning action', () => {
  const html = renderToStaticMarkup(createElement(UpgradePreview, {
    title: 'Grade 10 English',
    description: 'Explore character',
    pricingUrl: 'https://example.org/plans',
  }))
  for (const text of ['Grade 10 English', 'Explore character', 'Free', 'LKR 7,000', 'LKR 12,000', '1,000 AI credits', 'No AI access', '3,000 AI credits per month in total', 'Virtual Labs with separate approval', 'Upgrade to start learning', 'href="https://example.org/plans"']) {
    expect(html).toContain(text)
  }
  expect(html).not.toMatch(/\/activity\/|Start course|Continue course/)
})

test('an absent or unsafe payment link never becomes a navigation target', () => {
  for (const url of ['', 'javascript:alert(1)', 'https://user:pass@example.org', '//test.com', 'http://example.org', 'https://']) {
    expect(safePricingUrl(url)).toBeNull()
    expect(renderToStaticMarkup(createElement(PlanComparison, { current: 'free', pricingUrl: url }))).not.toContain('href=')
  }
})

test('paid plan comparison identifies the next upgrade only for Pro', () => {
  const render = (current) => renderToStaticMarkup(createElement(PlanComparison, {
    current,
    pricingUrl: 'https://example.org',
  }))
  expect(render('pro')).toContain('Upgrade to Pro Plus')
  expect(render('plus')).not.toContain('href=')
})

test('only free learners in development see distinct Stripe sandbox checkouts', () => {
  const keys = ['NODE_ENV', 'NEXT_PUBLIC_STUDYTOMY_STRIPE_TEST_PRO', 'NEXT_PUBLIC_STUDYTOMY_STRIPE_TEST_PLUS']
  const saved = keys.map(key => process.env[key])
  const render = (current = 'free') => renderToStaticMarkup(createElement(PlanComparison, { current }))
  try {
    process.env.NODE_ENV = 'development'
    process.env.NEXT_PUBLIC_STUDYTOMY_STRIPE_TEST_PRO = 'https://buy.stripe.com/test_demoPro'
    for (const invalid of ['', 'https://buy.stripe.com/live', 'https://buy.stripe.com/test_demoPro', 'https://example.org/test_demo']) {
      process.env.NEXT_PUBLIC_STUDYTOMY_STRIPE_TEST_PLUS = invalid
      expect(render()).not.toContain('href=')
    }
    process.env.NEXT_PUBLIC_STUDYTOMY_STRIPE_TEST_PLUS = 'https://buy.stripe.com/test_demoPlus'
    expect(render()).toContain('href="https://buy.stripe.com/test_demoPro"')
    expect(render()).toContain('href="https://buy.stripe.com/test_demoPlus"')
    expect(render()).toContain('Stripe sandbox')
    for (const tier of ['pro', 'plus', 'staff', 'disabled']) expect(render(tier)).not.toContain('stripe.com')
    process.env.NODE_ENV = 'production'
    expect(render()).not.toContain('stripe.com')
  } finally {
    keys.forEach((key, index) => {
      if (saved[index] === undefined) delete process.env[key]
      else process.env[key] = saved[index]
    })
  }
})

test('sandbox status and checkout stay separate from real membership', () => {
  const link = 'https://buy.stripe.com/test_sample?client_reference_id=' + 'a'.repeat(48)
  const render = membership => renderToStaticMarkup(createElement(SandboxPanel, { membership, refresh() {} }))
  const offer = { plan: 'free', status: 'inactive', pro_url: link, plus_url: link.replace('sample', 'plus') }
  expect(render(offer).match(/href=/g)).toHaveLength(2)
  expect(render({ ...offer, pro_url: 'https://example.org' })).not.toContain('href=')
  const active = render({ ...offer, plan: 'plus', status: 'ending', ends_at: 1800000000 })
  expect(active).toContain('Pro Plus')
  expect(active).toContain('Access ends')
  expect(active).not.toContain('href=')
  expect(render({ ...offer, status: 'cancelled' })).toContain('Subscription cancelled')
})
