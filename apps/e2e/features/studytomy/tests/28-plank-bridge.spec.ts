import type { Page } from '@playwright/test'
import { expect, test } from '../../../core/fixtures'
import { blockNonLoopbackRequests } from '../../../core/browser-egress-guard'
import { BASE_URL } from '../../../core/instance'
import { STUDENT_STATE } from '../../../core/sharedAuth'

test.use({ serviceWorkers: 'block' })

async function openGame(page: Page) {
  await blockNonLoopbackRequests(page.context(), [])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(new URL('/', BASE_URL).href, { waitUntil: 'domcontentloaded' })
  await page.getByRole('link', { name: 'Play Plank Bridge Builders' }).click()
  await expect(page).toHaveURL(/\/games\/plank-bridge$/)
  await expect(page.getByRole('heading', { name: 'Pip’s first plank' })).toBeVisible()
}

async function setRange(page: Page, name: string, value: number) {
  const slider = page.getByRole('slider', { name })
  await slider.press('Home')
  const min = Number(await slider.getAttribute('min'))
  for (let i = min; i < value; i++) await slider.press('ArrowRight')
  await expect(slider).toHaveValue(String(value))
}

test('guest bridge feedback, keyboard play and progress are local to the page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await openGame(page)
  const check = page.getByRole('button', { name: 'Test the bridge' })
  await check.click()
  await expect(page.getByText(/Those pieces are a different size/)).toBeVisible()
  await check.click()
  await expect(page.getByText(/Change the bridge/)).toBeVisible()
  await page.getByRole('button', { name: 'Hint', exact: true }).click()
  await expect(page.getByText(/The bottom number tells you how many/)).toBeVisible()
  await setRange(page, 'Equal pieces to cut', 4)
  await setRange(page, 'Pieces to lay', 3)
  await check.click()
  await expect(page.getByText('25 XP this game')).toBeVisible()
  await expect(page.getByRole('slider').first()).toBeDisabled()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Next level' }).click()
  await expect(page.getByRole('heading', { name: 'The rabbit crossing' })).toBeFocused()
  await page.reload()
  await expect(page.getByText('0 XP this game')).toBeVisible()
  await expect(page.getByRole('slider', { name: 'Equal pieces to cut' })).toHaveValue('2')
})

test.describe('signed-in learner', () => {
  test.use({ storageState: STUDENT_STATE })

  test('complete eight bridges, unlock one bonus and replay without sending assessment data', async ({ page }) => {
    const writes: string[] = []
    page.on('request', request => {
      const path = new URL(request.url()).pathname
      if (!['GET', 'OPTIONS', 'HEAD'].includes(request.method()) && /\/(progress|attempts?|grades?|assignments?|practice|games)(\/|$)/.test(path)) {
        writes.push(path)
      }
    })
    await openGame(page)
    const check = async (last = false) => {
      await page.getByRole('button', { name: 'Test the bridge' }).click()
      await page.getByRole('button', { name: last ? 'See results' : 'Next level' }).click()
    }
    async function build(cut: number, take: number, last = false) {
      await setRange(page, 'Equal pieces to cut', cut)
      await setRange(page, 'Pieces to lay', take)
      await check(last)
    }
    async function order(numerators: number[]) {
      for (const [index, n] of numerators.entries())
        await page.getByRole('combobox').nth(index).selectOption(String(n))
      await check()
    }
    await build(4, 3)
    await build(8, 4)
    await build(6, 5)
    await order([1, 4, 7])
    await page.getByRole('combobox', { name: 'Board' }).selectOption('long')
    await setRange(page, 'Quarters to lay', 3)
    await expect(page.getByText('60 cm', { exact: true })).toBeVisible()
    await check()
    await build(10, 7)
    await order([8, 6, 5, 2])
    await page.getByRole('combobox', { name: 'Board' }).selectOption('long')
    await setRange(page, 'Quarters to lay', 2)
    await check(true)
    await expect(page.getByText(/8 bridges · 240 XP/)).toBeVisible()
    await page.getByRole('button', { name: 'Play bonus level' }).click()
    await build(12, 6, true)
    await expect(page.getByText(/9 bridges · 270 XP/)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Play bonus level' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Play again' }).click()
    await expect(page.getByText('0 XP this game')).toBeVisible()
    expect(writes).toEqual([])
  })
})
