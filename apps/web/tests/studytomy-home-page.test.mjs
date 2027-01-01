import { describe, expect, mock, test } from 'bun:test'
import fs from 'node:fs'
import path from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import i18next from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import {
  checkStaircase,
  joinedSpeed,
  MAX_STEPS,
  MIN_STEPS,
  staircaseChoices,
  staircaseTotal,
  trolleyFrame,
  trolleyTimes,
  TROLLEY_WIDTH,
} from '../components/Landings/Studytomy/miniLessons'
import { getLandingFacts, showsStudytomyLanding } from '../components/Landings/Studytomy/landingFacts'
import { MARK_LEFT, MARK_RIGHT } from '../components/Landings/Studytomy/studytomyMark'

mock.module('@sentry/nextjs', () => ({ captureException() {}, captureMessage() {} }))

const webRoot = path.resolve(import.meta.dirname, '..')
const english = JSON.parse(fs.readFileSync(path.join(webRoot, 'locales/en.json'), 'utf8'))

describe('staircase activity', () => {
  const sizes = Array.from({ length: MAX_STEPS - MIN_STEPS + 1 }, (_, n) => MIN_STEPS + n)

  test('the total is what adding the steps gives', () => {
    for (const steps of sizes) {
      let sum = 0
      for (let step = 1; step <= steps; step += 1) sum += step
      expect(staircaseTotal(steps)).toBe(sum)
    }
  })

  test('offers three different answers, one of them right, not always in the same place', () => {
    const places = new Set()
    for (const steps of sizes) {
      const results = staircaseChoices(steps).map((choice) => checkStaircase(choice, steps))
      expect(new Set(staircaseChoices(steps)).size).toBe(3)
      expect([...results].sort()).toEqual(['both', 'right', 'square'])
      places.add(results.indexOf('right'))
    }
    expect(places.size).toBe(3)
  })
})

describe('trolley activity', () => {
  const setups = []
  for (let massA = 1; massA <= 4; massA += 1) {
    for (let massB = 1; massB <= 4; massB += 1) {
      for (let speed = 1; speed <= 5; speed += 1) setups.push({ massA, massB, speed })
    }
  }

  test('momentum is the same before and after', () => {
    for (const setup of setups) {
      expect((setup.massA + setup.massB) * joinedSpeed(setup)).toBeCloseTo(setup.massA * setup.speed, 10)
    }
  })

  test('trolleys touch when they join, move together, and stay on the track', () => {
    for (const setup of setups) {
      expect(trolleyFrame(setup, 0)).toMatchObject({ joined: false, done: false })
      const end = trolleyFrame(setup, 60)
      expect(end).toMatchObject({ joined: true, done: true })
      expect(end.a + TROLLEY_WIDTH).toBeCloseTo(end.b, 10)
      expect(end.b + TROLLEY_WIDTH).toBeLessThanOrEqual(98 + 1e-9)
    }
  })

  test('the run obeys the laws of motion at every moment', () => {
    for (const setup of setups) {
      const { massA, massB, speed } = setup
      const times = trolleyTimes(setup)
      expect(times.launched).toBeGreaterThan(0)
      expect(times.contact).toBeGreaterThan(times.launched)
      expect(times.joined).toBeGreaterThan(times.contact)
      expect(times.braking).toBeGreaterThan(times.joined)
      const energy = ({ speedA, speedB }) => (massA * speedA ** 2 + massB * speedB ** 2) / 2
      const dt = times.done / 4000
      let last = trolleyFrame(setup, 0)
      expect(last).toMatchObject({ speedA: 0, speedB: 0 })
      for (let seconds = dt; seconds < times.done + 0.2; seconds += dt) {
        const now = trolleyFrame(setup, seconds)
        // 10% of the track is a metre, and position is always the sum of the speeds so far.
        expect(Math.abs((now.a - last.a) / 10 - ((now.speedA + last.speedA) / 2) * dt)).toBeLessThan(1e-4)
        expect(Math.abs((now.b - last.b) / 10 - ((now.speedB + last.speedB) / 2) * dt)).toBeLessThan(1e-4)
        // Neither trolley passes through the other.
        expect(now.b - now.a).toBeGreaterThanOrEqual(TROLLEY_WIDTH - 1e-9)
        if (seconds > times.launched && seconds < times.braking) {
          expect(massA * now.speedA + massB * now.speedB).toBeCloseTo(massA * speed, 9)
          expect(energy(now)).toBeLessThanOrEqual((massA * speed ** 2) / 2 + 1e-9)
        }
        last = now
      }
      expect(last).toMatchObject({ speedA: 0, speedB: 0, done: true })
    }
  })
})

describe('who sees the page', () => {
  const visitor = { sessionStatus: 'unauthenticated', hasCustomLanding: false, isMultiOrg: false, isWhiteLabel: false }

  test('only signed-out visitors, and never over a custom landing page or another organization', () => {
    expect(showsStudytomyLanding(visitor)).toBe(true)
    for (const change of [
      { sessionStatus: 'authenticated' },
      { sessionStatus: 'loading' },
      { hasCustomLanding: true },
      { isMultiOrg: true },
      { isWhiteLabel: true },
    ]) {
      expect(showsStudytomyLanding({ ...visitor, ...change })).toBe(false)
    }
  })
})

describe('what the page says', async () => {
  const i18n = i18next.createInstance()
  await i18n.use(initReactI18next).init({ lng: 'en', resources: { en: { translation: english } }, interpolation: { escapeValue: false } })
  const { default: StudytomyLanding } = await import('../components/Landings/Studytomy/StudytomyLanding')

  const orgWith = ({ ai = false, reports = false, signup = 'open' } = {}) => ({
    config: {
      config: {
        config_version: '2.0',
        admin_toggles: { members: { signup_mode: signup }, studytomy_adaptive_enabled: reports },
        resolved_features: { ai: { enabled: ai } },
      },
    },
  })
  const render = (org) =>
    renderToStaticMarkup(
      createElement(
        I18nextProvider,
        { i18n },
        createElement(StudytomyLanding, {
          org, orgslug: 'default', courses: [], coursesFailed: false, isRetrying: false, onRetry() {},
        })
      )
    ).replaceAll('&#x27;', "'")
  const copy = english.landing.home

  test('mentions the assistant, reports and invitations only when they are on', () => {
    const off = render(orgWith())
    expect(off).not.toContain('study assistant')
    expect(off).not.toContain(copy.parents.progress_a_reports)
    expect(off).not.toContain(copy.hero.parents_text_reports)
    expect(off).toContain(copy.close.create)

    const on = render(orgWith({ ai: true, reports: true, signup: 'inviteOnly' }))
    expect(on).toContain(copy.loop.help_text_ai)
    expect(on).toContain(copy.parents.marking_a_ai)
    expect(on).toContain(copy.parents.progress_a_reports)
    expect(on).toContain(copy.hero.parents_text_reports)
    expect(on).toContain(copy.close.use_invite)
    expect(on).not.toContain(copy.close.create)
  })

  test('has one page heading, no missing strings, and no course section without courses', () => {
    const html = render(orgWith())
    expect(html.match(/<h1\b/g)).toHaveLength(1)
    expect(html).not.toContain('landing.home.')
    expect(html).not.toContain(copy.courses.title)
  })

  test('keeps the hero and logo edge on the same accent surface, independent of chart colours', () => {
    const hero = render(orgWith()).split('</section>')[0]
    expect(hero).toContain('bg-accent')
    expect(hero).toContain('fill-accent stroke-accent')
    expect(hero).not.toContain('bg-chart-2')
  })

  test('shows the real mark, and each purpose beside it opens its own section', () => {
    const html = render(orgWith())
    const hero = html.slice(0, html.indexOf('</section>'))
    expect(hero).toContain(MARK_LEFT)
    expect(hero).toContain(MARK_RIGHT)
    const links = [...hero.matchAll(/<li\b.*?href="#([^"]+)".*?<\/li>/g)]
    expect(links).toHaveLength(3)
    expect(new Set(links.map(([, id]) => id)).size).toBe(3)
    for (const [, id] of links) expect(html).toContain(`<section id="${id}"`)
    for (const purpose of ['teachers', 'practice', 'parents']) {
      expect(hero).toContain(copy.hero[`${purpose}_title`])
      expect(hero).toContain(copy.hero[`${purpose}_text`])
    }
  })

  test('the moving hero can be paused, and nothing is sent before the page is running', () => {
    const html = render(orgWith())
    const hero = html.slice(0, html.indexOf('</section>'))
    expect(hero).toContain(`aria-label="${copy.hero.pause}"`)
    expect(hero.match(/<svg\b(?![^>]*aria-hidden="true")/g)).toBeNull()
    const css = fs.readFileSync(path.join(webRoot, 'components/Landings/Studytomy/StudytomyLanding.module.css'), 'utf8')
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    for (const name of ['.grow', '.stripeIn', '.stripeOut', '.label', '.lean']) expect(reduced).toContain(name)
  })

  test('ends with one footer that keeps the owner\'s own footer text', () => {
    const org = orgWith()
    org.config.config.customization = { general: { footer_text: 'Registered in Colombo' } }
    const html = render(org)
    expect(html.match(/<footer\b/g)).toHaveLength(1)
    const footer = html.slice(html.indexOf('<footer'))
    expect(footer).toContain('data-page-footer')
    expect(footer).toContain(`© ${new Date().getFullYear()} Studytomy`)
    expect(footer).toContain('Registered in Colombo')
    for (const label of [english.courses.courses, english.common.about, copy.parents.contact, english.auth.terms_of_service]) {
      expect(footer).toContain(`${label}</a>`)
    }
  })

  test('activities are complete without the 3D world', () => {
    const html = render(orgWith())
    expect(html).not.toContain('<canvas')
    expect(html).toContain('role="img"')
    expect(html).toContain(copy.maths.title)
    expect(html).not.toContain(copy.maths.hint)
  })

  test('the public landing links to the playground and the bridge shortcut', () => {
    const html = render(orgWith())
    expect(html).toContain('/games"')
    expect(html).toContain(copy.bridge.browse)
    expect(html).toContain('/games/plank-bridge"')
    expect(html).toContain(copy.bridge.play)
  })

  test('missing settings promise nothing extra', () => {
    expect(getLandingFacts(null)).toEqual({ aiEnabled: false, reportsEnabled: false, inviteOnly: false, footerNote: '' })
  })
})

test('sample activities distinguish wrong answers and explain the collision before braking', () => {
  const { english: words, maths, science } = english.landing.home
  for (const answer of [words.although, maths.right]) expect(answer).toStartWith('Correct.')
  for (const answer of [words.because, words.so, maths.both, maths.square]) {
    expect(answer).toStartWith('Incorrect.')
  }
  expect(science.start).toContain('mass times velocity')
  expect(science.result).toContain('before braking')
  for (const field of ['momentum', 'total', 'before', 'after']) {
    expect(science.result).toContain(`{{${field}}}`)
  }
})
