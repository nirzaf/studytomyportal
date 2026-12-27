import React from 'react'
import { expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { PlanComparison, UpgradePreview, safePricingUrl } from '../components/Objects/LearnerPlans/PlanComparison'

test('free preview offers both plans without rendering a learning action', () => {
  const html = renderToStaticMarkup(<UpgradePreview title="Grade 10 English" description="Explore character" pricingUrl="https://example.org/plans" />)
  for (const text of ['Grade 10 English', 'Explore character', 'Free', 'LKR 7,000', 'LKR 12,000', '1,000 AI credits', '3,000 AI credits', 'Virtual Labs', 'Upgrade to start learning', 'href="https://example.org/plans"']) {
    expect(html).toContain(text)
  }
  expect(html).not.toMatch(/\/activity\/|Start course|Continue course/)
})

test('an absent or unsafe payment link never becomes a navigation target', () => {
  for (const url of ['', 'javascript:alert(1)', 'https://user:pass@example.org', '//test.com', 'http://example.org', 'https://']) {
    expect(safePricingUrl(url)).toBeNull()
    expect(renderToStaticMarkup(<PlanComparison current="free" pricingUrl={url} />)).not.toContain('href=')
  }
})

test('paid plan comparison identifies the next upgrade only for Pro', () => {
  const render = (current: 'pro' | 'plus') => renderToStaticMarkup(<PlanComparison current={current} pricingUrl="https://example.org" />)
  expect(render('pro')).toContain('Upgrade to Pro Plus')
  expect(render('plus')).not.toContain('href=')
})
