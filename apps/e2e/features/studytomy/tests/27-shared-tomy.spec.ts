import { test, expect } from '../../../core/fixtures'
import { blockNonLoopbackRequests } from '../../../core/browser-egress-guard'
import { API_URL, BASE_URL } from '../../../core/instance'
import { STUDENT_STATE } from '../../../core/sharedAuth'

test.use({ storageState: STUDENT_STATE, serviceWorkers: 'block' })
test.skip(
  ![BASE_URL, API_URL].every(value => ['localhost','127.0.0.1','[::1]'].includes(new URL(value).hostname)),
  'Shared Tomy browser proof uses only the isolated synthetic learner fixture.',
)

test('real learner Tomy preserves the shared mascot across mute, keyboard, scrolling and responsive fallback', async ({ page }, testInfo) => {
  test.setTimeout(120_000)
  await blockNonLoopbackRequests(page.context(), [])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(new URL('/courses', BASE_URL).href, { waitUntil: 'domcontentloaded' })
  const dock = page.locator('aside[data-area="portal"]')
  const avatar = dock.locator(':scope > button')
  const figure = dock.locator('.tg-figure')
  const tape = figure.locator('.tg-svg-tape')
  await expect(avatar).toBeVisible()
  await expect(figure.locator('.tg-svg')).toBeVisible()
  await expect(figure).toHaveAttribute('data-muted','true')
  await expect(tape).toHaveCSS('opacity','1')
  await expect(figure.locator('linearGradient[id$=tape] stop').nth(1)).toHaveAttribute('stop-color','#d4d6d9')
  const original = await avatar.elementHandle()
  expect(original).not.toBeNull()
  await page.screenshot({ path: testInfo.outputPath('tomy-portal-muted-390.png') })
  await avatar.click()
  await dock.getByRole('button',{name:'Unmute Tomy'}).click()
  await expect(figure).toHaveAttribute('data-muted','false')
  await expect(tape).toHaveCSS('opacity','0')
  await expect(tape).toHaveCSS('transition-duration','0s')
  await page.screenshot({ path: testInfo.outputPath('tomy-portal-unmuted-390.png') })
  await dock.getByRole('button',{name:'Mute Tomy'}).click()
  await expect(dock).toHaveAttribute('data-speaking','false')
  await page.keyboard.press('Escape')
  for(const width of [320,390,768,1024,1440]) {
    await page.setViewportSize({width,height:844})
    await expect(avatar).toBeInViewport({ratio:0.99})
    await expect(tape).toHaveCSS('opacity','1')
    await page.screenshot({path:testInfo.outputPath(`tomy-portal-${width}.png`)})
  }
  // Exercise actual movement with animation enabled, separate from the stable
  // reduced-motion visual reference. Pinning and scrolling must not remount.
  await page.setViewportSize({ width: 390, height: 520 })
  await page.emulateMedia({reducedMotion:'no-preference'})
  await avatar.press('ArrowUp')
  await expect(dock).toHaveAttribute('data-pinned','true')
  await avatar.evaluate(async element=>{
    const travel=(element.parentElement?.getAnimations({subtree:true})??[]).filter(animation=>animation.id==='tg-travel')
    await Promise.allSettled(travel.map(animation=>animation.finished))
  })
  const positions = await avatar.evaluate(async element=>{
    const points=[]
    const extent=document.documentElement.scrollHeight-window.innerHeight
    for(let i=0;i<16;i++){
      window.scrollTo({top:i%2===0?0:extent,behavior:'instant'})
      await new Promise(requestAnimationFrame)
      const box=element.getBoundingClientRect()
      points.push({x:box.x,y:box.y,left:box.left,right:box.right,top:box.top,bottom:box.bottom,viewportWidth:window.innerWidth,viewportHeight:window.innerHeight,connected:element.isConnected,scroll:window.scrollY})
    }
    return points
  })
  expect(Math.max(...positions.map(p=>p.scroll))).toBeGreaterThan(0)
  expect(positions.every(p=>p.connected&&p.left>=-1&&p.top>=-1&&p.right<=p.viewportWidth+1&&p.bottom<=p.viewportHeight+1)).toBe(true)
  expect(Math.max(...positions.map(p=>p.x))-Math.min(...positions.map(p=>p.x))).toBeLessThanOrEqual(2)
  expect(Math.max(...positions.map(p=>p.y))-Math.min(...positions.map(p=>p.y))).toBeLessThanOrEqual(2)
  expect(await original!.evaluate((element)=>element===document.querySelector('aside[data-area="portal"] > button'))).toBe(true)
  await page.screenshot({path:testInfo.outputPath('tomy-portal-keyboard-scroll.png')})
  await avatar.press('Home')
  await expect(dock).toHaveAttribute('data-pinned','false')
  await page.reload()
  await expect(figure).toHaveAttribute('data-muted','true')
  await page.goto(new URL('/courses?chrome=none',BASE_URL).href,{waitUntil:'domcontentloaded'})
  await expect(dock).toHaveCount(0)
})
