import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './portal';
import { freezeMessageEntry, messageEntryOpacity, compositedMessageOpacity } from '../../../../packages/tomy/message-contrast.test-support';

function companion(page: Page) {
  const dock = page.getByRole('complementary', { name: 'Tomy, study companion' });
  const button = (name: string) => dock.getByRole('button', { name, exact: true });
  return { dock, button, avatar: button('Ask Tomy'), panel: dock.getByRole('region') };
}

test('Tomy starts the current walkthrough and opens the real activities', async ({ portal, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  const { avatar, button, panel } = companion(page);
  await avatar.click();
  await panel.getByRole('button', { name: /^Guide me through/ }).click();
  await expect(page.getByRole('group', { name: /^Guide, step 1 of/ })).toBeVisible();
  await portal.button('Predict, then test').click();
  await expect(page.getByRole('group', { name: /^Guide, step 2 of/ })).toBeVisible();
  await portal.stage.locator('header').getByRole('button', { name: 'Reset' }).click();
  await expect(page.getByRole('group', { name: /^Guide, step 1 of/ })).toBeVisible();
  await avatar.click();
  await button('Stop walkthrough').click();
  await expect(page.getByRole('group', { name: /^Guide,/ })).toHaveCount(0);
  await avatar.click();
  await button('Explore fractions').click();
  await expect(portal.stage.getByRole('slider', { name: 'Shaded parts' })).toBeVisible();
  await avatar.click();
  await button('Clue · Equivalent fractions').click();
  await expect(panel).toContainText('without changing the shaded length');
  await expect(button('Quick challenge')).toHaveCount(0);
  await button('Hide clue').click();
  await button('Open sample assistant').click();
  await expect(portal.stage.getByRole('textbox', { name: 'Your question' })).toBeVisible();
  expect(portal.requests.filter(url => url.hostname === 'lms.studytomy.com')).toEqual([]);
});

test('mini practice gives a visual explanation and reviews missed questions only', async ({ portal, page }) => {
  await page.setViewportSize({ width: 320, height: 560 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  const { avatar, dock, button, panel } = companion(page);
  const storage = () => page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
  const before = await storage();
  await avatar.press('Enter');
  await expect(panel).toBeFocused();
  await expect(dock.locator('canvas')).toHaveCount(0);
  await button('Quick challenge').click();
  await button('Maths').click();
  await button('Give me a clue').click();
  await expect(panel).toContainText('halves and thirds');
  await button('2 over 5').click();
  await expect(panel.getByRole('img', { name: /^Drawing of the answer 2\/5/ })).toBeVisible();
  await expect(button('Next question')).toHaveCount(0);
  await button('Give me a clue').click();
  await expect(panel).toContainText('six squares');
  await button('Hide clue').click();
  await expect(panel.getByRole('img', { name: /^Drawing of the answer 2\/5/ })).toBeVisible();
  await button('5 over 6').press('Enter');
  await expect(button('Next question')).toBeFocused();
  await page.keyboard.press('Enter');
  await button('3 over 4').click();
  await button('Review missed questions').click();
  await expect(panel).toContainText('Try again · 1 of 1');
  await button('5 over 6').click();
  await button('Finish round').click();
  await expect(button('Play again')).toBeVisible();
  await expect(dock).toHaveAttribute('data-clarity-mask', 'true');
  expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= document.documentElement.clientWidth)).toBe(true);
  expect(await storage()).toEqual(before);
  expect(portal.requests.filter(url => /tomy-.*mp3|lms\.studytomy|\/api\//.test(url.href))).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(avatar).toBeFocused();
});

test('Tomy can be dragged, moved by keyboard, reset and minimised', async ({ portal, page }) => {
  await portal.open();
  const { avatar, dock, button, panel } = companion(page);
  await avatar.hover();
  await page.mouse.down();
  await page.mouse.move(430, 420, { steps: 6 });
  await page.mouse.up();
  await expect(dock).toHaveAttribute('data-pinned', 'true');
  await expect(panel).toHaveCount(0);
  await avatar.press('Home');
  await expect(dock).toHaveAttribute('data-pinned', 'false');
  await avatar.press('ArrowUp');
  await expect(dock).toHaveAttribute('data-pinned', 'true');
  await avatar.click();
  await button('Reset position').click();
  await expect(dock).toHaveAttribute('data-pinned', 'false');
  await button('Minimise Tomy').click();
  await button('Show Tomy').click();
  await expect(panel).toBeVisible();
});

test('voice is opt-in, uses grouped files on this site and stops on dismissal', async ({ portal, page }) => {
  await portal.open();
  const { avatar, dock, button } = companion(page);
  await avatar.click();
  expect(portal.requests.some(url => url.pathname.endsWith('.mp3'))).toBe(false);
  const audio = page.waitForResponse(r => r.url().endsWith('/tomy-welcome-v1.mp3'));
  await button('Read to me').click();
  const response = await audio;
  expect(response.ok()).toBe(true);
  expect(new URL(response.url()).origin).toBe(new URL(page.url()).origin);
  await button('Stop').click();
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  await button('Unmute Tomy').click();
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await button('Close help').click();
  await expect(dock).toHaveAttribute('data-speaking', 'false');
});

test('Tomy keeps text and diagrams when graphics and audio are unavailable', async ({ page, portal, browserName }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'AudioContext', { value: undefined });
    Object.defineProperty(window, 'speechSynthesis', { value: undefined });
    Object.defineProperty(navigator, 'connection', { value: { saveData: true } });
  });
  await portal.open();
  const { avatar, dock, button, panel } = companion(page);
  await avatar.click();
  await button('Read to me').click();
  await expect(panel).toContainText('Audio unavailable');
  await expect(dock.locator('.tg-svg')).toBeVisible();
  await expect(dock.locator('canvas')).toHaveCount(0);
  await button('Quick challenge').click();
  await button('English').click();
  await panel.getByRole('group').getByRole('button').first().click();
  await expect(panel.getByRole('status')).toBeVisible();
  if (browserName === 'chromium') {
    const audit = await new AxeBuilder({ page }).include('aside[data-area="website"]').analyze();
    expect(audit.violations).toEqual([]);
  }
});

test('Tomy respects cookie choices and follows the sample sailing lesson', async ({ page, portal }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open(null);
  const { avatar, panel, button } = companion(page);
  await expect(page.getByRole('button', { name: 'Reject all' })).toBeVisible();
  await expect(avatar).not.toBeVisible();
  await page.getByRole('button', { name: 'Reject all' }).click();
  await page.locator('#lesson').evaluate(el => el.scrollIntoView({ block: 'center' }));
  await avatar.click();
  await button('Clue · Fractions at sea').click();
  await expect(panel).toContainText('stretches of sea');
  await expect(button('Quick challenge')).toHaveCount(0);
  await button('Hide clue').click();
  await button('Guide me through this').click();
  await expect(page.locator('[data-guide-hand="lesson-next"]')).toBeAttached();
});

test('losing the character’s graphics context leaves the controls usable', async ({ page, portal }, testInfo) => {
  await portal.open();
  const { dock, avatar, button } = companion(page);
  // Use the renderer's actual WebGL1 capability, not a browser-name skip.
  const supported = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', {
      alpha: true, premultipliedAlpha: true, antialias: false,
      depth: false, stencil: false, powerPreference: 'low-power',
    });
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  });
  await avatar.click();
  if (supported) {
    await expect(dock.locator('.tg-figure')).toHaveAttribute('data-ready', 'true');
    await dock.locator('canvas').evaluate(element => {
      const canvas = element as HTMLCanvasElement;
      const lose = canvas.getContext('webgl')?.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      else canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
    });
    testInfo.annotations.push({ type: 'graphics', description: 'Actual supported WebGL renderer exercised context-loss recovery.' });
  } else {
    testInfo.annotations.push({ type: 'graphics', description: 'Actual WebGL1 unavailable; exercised the genuine SVG fallback.' });
  }
  await expect(dock.locator('.tg-svg')).toBeVisible();
  await expect(dock.locator('canvas')).toHaveCount(0);
  await button('Quick challenge').click();
  await button('Science').click();
  await button('Give me a clue').click();
  await expect(dock.getByRole('status')).toContainText('change of speed');
});

test('Tomy offers board and plan choices, an anonymous activity and just one tour', async ({portal,page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await portal.open();
  const {avatar,button,panel} = companion(page);
  await avatar.click();
  await panel.getByText('Find my curriculum').click();
  await button('Teacher').click();
  await expect(panel.getByRole('link',{name:'See the sample assignment'})).toHaveAttribute('href','#assignments');
  await button('Cambridge International').click();
  await expect(panel).toContainText('Look for Cambridge International');
  await panel.getByText('Compare plans').click();
  await button('Pro Plus').click();
  await expect(panel).toContainText('separate permission');
  await panel.getByText('Start free practice').click();
  await expect(panel.getByRole('link',{name:'Practise equivalent fractions'})).toHaveAttribute('href','https://practice.studytomy.com/practice/L17');
  await button('Show me around').click();
  await expect(portal.stage.getByRole('textbox',{name:'Your question'})).toBeVisible();
  await expect(page.getByRole('group',{name:/^Guide, step/})).toHaveCount(1);
  await expect(panel).toHaveCount(0);
  expect(portal.requests.filter(u=>/^(lms|practice)\./.test(u.hostname))).toEqual([]);
});

test('voice can pause and resume and hiding Tomy clears speech',async({page,portal})=>{
  await portal.open();
  const {avatar,button,panel,dock}=companion(page);
  await avatar.click();
  await panel.getByText('Voice settings').click();
  await panel.getByLabel('Narration speed').selectOption('0.75');
  await panel.getByLabel(/Follow words/).check();
  await button('Read to me').click();
  await expect(panel.locator('mark')).toBeVisible();
  await button('Pause').click();
  await button('Resume').click();
  await button('Hide for this tab').click();
  await expect(dock).toHaveCount(0);
  await page.getByRole('button',{name:'Enable Tomy'}).click();
  await expect(dock).toHaveAttribute('data-speaking','false');
  expect(portal.requests.filter(u=>/\.onnx|tomy-worker|tomy-style|tomy-wasm/.test(u.href))).toEqual([]);
});

test('the floating guide yields to an answer control and dismisses on keyboard focus outside', async ({portal, page}) => {
  await page.setViewportSize({width:390,height:844});
  await portal.open();
  const { avatar, panel } = companion(page);
  await expect(avatar).toBeVisible();
  await avatar.evaluate(button => {
    const {left,top,width,height} = button.getBoundingClientRect();
    const input = document.createElement('input');
    input.id = 'test-answer';
    Object.assign(input.style, {position:'fixed',top:top+'px',left:left+'px',width:width+'px',height:height+'px'});
    document.body.append(input);
  });
  await expect.poll(() => avatar.evaluate(button => {
    const a = button.getBoundingClientRect(), b = document.getElementById('test-answer')!.getBoundingClientRect();
    return a.left >= b.right || b.left >= a.right || a.top >= b.bottom || b.top >= a.bottom;
  })).toBe(true);
  await avatar.click();
  await expect(panel).toBeVisible();
  await page.locator('#test-answer').focus();
  await expect(panel).toHaveCount(0);
  await expect(page.locator('#test-answer')).toBeFocused();
});

test('loading adjacent demos preserves the phone tap target for the balance walkthrough', async ({page, portal}) => {
  await page.setViewportSize({width:390, height:844});
  await portal.open();
  await expect(companion(page).avatar).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const button = page.locator('#balance [data-guide-button="equation"]');
  const original = await button.evaluate(element => {
    element.scrollIntoView({behavior:'instant',block:'center'});
    return element.getBoundingClientRect().top + scrollY;
  });
  await expect(page.locator('#activities [data-guide-layer]')).toHaveCount(2);
  const loaded = await button.evaluate(element => element.getBoundingClientRect().top + scrollY);
  expect(Math.abs(original - loaded)).toBeLessThan(20);
  await button.click();
  await expect(page.getByRole('group', {name:/^Guide, step 1 of/})).toBeVisible();
});

test('closing the fraction clue keeps the formula, bars and slider labels visible on a phone', async ({ portal, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  const { avatar, button, panel } = companion(page);
  await avatar.click();
  await button('Explore fractions').click();
  await expect(portal.stage.getByRole('slider', { name: 'Cut each part into' })).toBeVisible();
  await avatar.click();
  await button('Clue · Equivalent fractions').click();
  await expect(panel).toContainText('without changing the shaded length');
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(avatar).toBeVisible();
  const unobstructed = () => avatar.evaluate(button => {
    const a = button.getBoundingClientRect();
    const targets = document.querySelectorAll('#try-studytomy :is(.demo-formula, [role="img"], [role="img"] + p, label, output, input[type="range"])');
    return targets.length >= 12 && Array.from(targets).every(target => {
      const b = target.getBoundingClientRect();
      return a.left >= b.right || b.left >= a.right || a.top >= b.bottom || b.top >= a.bottom;
    });
  });
  await expect.poll(unobstructed).toBe(true);
  await portal.stage.getByRole('slider', { name: 'Cut each part into' }).press('ArrowRight');
  await expect(portal.stage.getByText(/The shaded length has not moved/)).toBeVisible();
  await expect.poll(unobstructed).toBe(true);
});

test('shared grey mute tape survives reload and can be removed without reduced-motion animation', async ({ page, portal }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', { value: { saveData: true } });
  });
  await portal.open();
  const { avatar, dock, button } = companion(page);
  const figure = dock.locator('.tg-figure');
  const tape = figure.locator('.tg-svg-tape');
  await expect(figure).toHaveAttribute('data-muted', 'true');
  await expect(tape).toHaveCSS('opacity', '1');
  await page.screenshot({ path: testInfo.outputPath('shared-tomy-muted.png') });
  await expect(figure.locator('linearGradient[id$=tape] stop').nth(1)).toHaveAttribute('stop-color', '#d4d6d9');
  await avatar.click();
  await button('Unmute Tomy').click();
  await expect(figure).toHaveAttribute('data-muted', 'false');
  await expect(tape).toHaveCSS('opacity', '0');
  await expect(tape).toHaveCSS('transition-duration', '0s');
  await page.screenshot({ path: testInfo.outputPath('shared-tomy-unmuted.png') });
  await page.reload();
  await expect(figure).toHaveAttribute('data-muted', 'false');
  await avatar.click();
  await button('Mute Tomy').click();
  await expect(figure).toHaveAttribute('data-muted', 'true');
  await expect(tape).toHaveCSS('opacity', '1');
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  await page.keyboard.press('Escape');
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(avatar).toBeInViewport();
    await expect(tape).toHaveCSS('opacity', '1');
    await page.screenshot({ path: testInfo.outputPath(`tomy-website-${width}.png`) });
  }
});


for (const width of [320, 1440]) {
  test(`Tomy's actual animated help retains text contrast and viewport bounds at ${width}px`, async ({ page, portal }) => {
    await page.setViewportSize({ width, height: width < 640 ? 650 : 900 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const selector = 'aside[data-area="website"] [role="region"]';
    await page.addInitScript(freezeMessageEntry, selector);
    await portal.open();
    const { dock, avatar, panel } = companion(page);
    await avatar.click();
    await expect(panel).toHaveAttribute('data-entry-frame-proof', 'paused');
    await expect(panel).toHaveAttribute('data-entry-geometry-proof', /.+/, { timeout: 12_000 });
    const frames = JSON.parse((await panel.getAttribute('data-entry-geometry-proof'))!) as
      Array<{ visible: boolean; fits: boolean; opacity: number; moving: boolean }>;
    expect(frames.length).toBeGreaterThanOrEqual(6);
    expect(frames.every(frame => frame.visible && frame.fits && frame.opacity === 1)).toBe(true);
    expect(await panel.evaluate(messageEntryOpacity)).toEqual([1, 1, 1]);
    const audit = await new AxeBuilder({ page }).include(selector).withRules(['color-contrast']).analyze();
    expect(audit.violations).toEqual([]);

    const handle = dock.locator(':scope > button');
    const box = (await handle.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    try {
      await page.mouse.move(Math.min(width - 60, box.x + 85), Math.max(76, box.y - 100), { steps: 6 });
      await expect(dock).toHaveAttribute('data-dragging', 'true');
      expect(await panel.evaluate(compositedMessageOpacity)).toBe(1);
      await expect(panel).toBeInViewport({ ratio: 1 });
    } finally {
      await page.mouse.up();
    }
    await expect(panel).toBeVisible();
  });
}

test('study tips wait for a request, play local audio and stop on a new tip',async({page,portal})=>{
  await portal.open();
  const {avatar,button,panel,dock}=companion(page);
  await avatar.click();
  await panel.getByText('Voice settings').click();
  await panel.getByLabel('Narration volume').selectOption('0.5');
  await button('Study tips').click();
  await panel.getByLabel('Study tips for').selectOption('10–11');
  await button('Show a tip').click();
  const text=panel.locator('details.tg-reading [role=status]');
  const first=await text.innerText();
  await expect(dock).toHaveAttribute('data-speaking','false');
  const audio=page.waitForResponse(r=>r.url().includes('/tomy-tip-') && r.ok());
  await button('Read this tip').click();
  expect(new URL((await audio).url()).origin).toBe(new URL(page.url()).origin);
  await expect(dock).toHaveAttribute('data-speaking','true');
  await button('Another tip').click();
  await expect(text).not.toHaveText(first);
  await expect(dock).toHaveAttribute('data-speaking','false');
});

test('the SVG mouth follows decoded speech and restores the tape on stop',async({page,portal})=>{
  await page.addInitScript(()=>{
    const gl=HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype,'getContext',{
      value:function(kind:string,...args:unknown[]){
        return kind.includes('webgl') ? null : Reflect.apply(gl,this,[kind,...args]);
      }
    });
  });
  await page.setViewportSize({width:390,height:844});
  await portal.open();
  const {avatar,button,dock}=companion(page);
  await avatar.click();
  await button('Read to me').click();
  const figure=dock.locator('.tg-figure');
  await expect(figure).toHaveAttribute('data-muted','false');
  const lips=figure.locator('.tg-svg-mouth');
  const changes=await lips.evaluate(async element=>{
    const values=new Set<string>();
    // Observe the actual speaking interval. The first frames can all be
    // silent while the output starts. A stopped or motionless mouth fails.
    const start=performance.now();
    while(performance.now()-start<2000 && element.closest('[data-speaking="true"]')){
      await new Promise(requestAnimationFrame);
      const transform=(element as SVGElement).style.transform;
      if(transform && element.closest('[data-speaking="true"]')) values.add(transform);
      if(values.size>1) break;
    }
    return values.size;
  });
  expect(changes).toBeGreaterThan(1);
  await button('Stop').click();
  await expect(figure).toHaveAttribute('data-muted','true');
  await expect(lips).toHaveCSS('transform','none');
});

test('keyboard focus stays inside the guide when study tips load and close', async ({page, portal, browserName}) => {
  // macOS WebKit uses Option-Tab to include buttons in keyboard navigation.
  const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  await portal.open();
  const {avatar, button, panel, dock} = companion(page);
  await avatar.press('Enter');
  await panel.getByText('Voice settings').press('Enter');
  const toggle = button('Study tips');
  await toggle.press('Enter');
  const band = panel.getByLabel('Study tips for');
  await expect(band).toBeVisible();
  await expect(toggle).toBeFocused();
  await page.keyboard.press(tab);
  await expect(band).toBeFocused();
  await page.keyboard.press(tab);
  await expect(button('Show a tip')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(panel.locator('details.tg-reading [role=status]')).not.toBeEmpty();
  await page.keyboard.press(tab);
  await expect(button('Read this tip')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dock).toHaveAttribute('data-speaking','true');
  await toggle.press('Enter');
  await expect(band).toBeHidden();
  await expect(dock).toHaveAttribute('data-speaking','false');
  await page.keyboard.press('Escape');
  await expect(avatar).toBeFocused();
});

test('replay reads the current challenge reaction and explanation without exposing a choice in the URL', async ({page, portal}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    const starts: number[] = [];
    AudioBufferSourceNode.prototype.start = function(when, offset, duration) {
      starts.push(offset ?? 0);
      document.body.dataset.tomyOffsets = JSON.stringify(starts);
      start.call(this, when, offset, duration);
    };
  });
  await portal.open();
  const {avatar, button, panel, dock} = companion(page);
  const offsets = async (): Promise<number[]> => JSON.parse(await page.locator('body').getAttribute('data-tomy-offsets') ?? '[]');
  await avatar.click();
  await button('Quick challenge').click();
  await button('Maths').click();
  await button('2 over 5').click();
  await expect(panel.getByRole('status')).toContainText('Try again.');
  await button('Read to me').click();
  await expect.poll(async () => (await offsets()).length, { timeout: 10000 }).toBe(2);
  const [encouragement, explanation] = await offsets();
  await button('5 over 6').click();
  await expect(dock).toHaveAttribute('data-speaking','false');
  await button('Read to me').click();
  await expect.poll(async () => (await offsets()).length, { timeout: 10000 }).toBe(4);
  const current = await offsets();
  expect(current[2]).not.toBe(encouragement);
  expect(current[3]).not.toBe(explanation);
  await button('Next question').click();
  await expect(dock).toHaveAttribute('data-speaking','false');
  await button('3 over 4').click();
  await button('Review missed questions').click();
  await expect(panel).toContainText('Try again · 1 of 1');
  const files = portal.requests.filter(u => u.pathname.endsWith('.mp3'));
  expect(files.map(u => u.pathname)).toEqual([expect.stringMatching(/^\/tomy-replies-[0-9a-f]{16}-v1\.mp3$/), '/tomy-check-v1.mp3']);
  expect(files.every(u => u.origin === new URL(page.url()).origin && !u.search)).toBe(true);
});

test('recording a local audio stream interrupts playback and holds it until capture ends', async ({page, portal}) => {
  await portal.open();
  const {avatar, button, dock} = companion(page);
  await avatar.click();
  await button('Read to me').click();
  await expect(dock).toHaveAttribute('data-speaking','true');
  // Capture only an in-memory tone. Never request a person's microphone.
  const capture = await page.evaluateHandle(async () => {
    const context = new AudioContext();
    await context.resume();
    const stream = context.createMediaStreamDestination();
    const source = context.createOscillator();
    source.connect(stream);
    // Linux WebKit can capture PCM through Web Audio without exposing MediaRecorder.
    // Keep the capture graph running at zero output volume in every engine.
    const capture = context.createAnalyser();
    const silent = context.createGain();
    silent.gain.value = 0;
    source.connect(capture).connect(silent).connect(context.destination);
    const recorder = typeof MediaRecorder === 'function' ? new MediaRecorder(stream.stream) : null;
    let bytes = 0;
    window.dispatchEvent(new CustomEvent('studytomy:microphone', {detail:true}));
    source.start();
    if (recorder) {
      const active = new Promise<void>(resolve => recorder.onstart = () => resolve());
      recorder.ondataavailable = event => { bytes += event.data.size; };
      recorder.start();
      await active;
    }
    const startTime = context.currentTime;
    return async () => {
      // Ensure enough real input has reached the encoder even on a fast runner.
      while (context.currentTime - startTime < 0.3) {
        await new Promise(requestAnimationFrame);
      }
      const samples = new Float32Array(capture.fftSize);
      capture.getFloatTimeDomainData(samples);
      if (recorder) {
        const done = new Promise<void>(resolve => recorder.onstop = () => resolve());
        recorder.stop();
        await done;
      }
      source.stop();
      stream.stream.getTracks().forEach(track => track.stop());
      await context.close();
      window.dispatchEvent(new CustomEvent('studytomy:microphone', {detail:false}));
      return { peak: Math.max(...samples), encodedBytes: recorder ? bytes : null };
    };
  });
  await expect(dock).toHaveAttribute('data-speaking','false');
  await button('Read to me').click();
  await expect(button('Stop')).toHaveCount(0);
  await expect(dock).toHaveAttribute('data-speaking','false');
  const { peak, encodedBytes } = await capture.evaluate(stop => stop());
  expect(peak).toBeGreaterThan(0.5);
  if (encodedBytes !== null) expect(encodedBytes).toBeGreaterThan(0);
  await capture.dispose();
  await button('Read to me').click();
  await expect(dock).toHaveAttribute('data-speaking','true');
  await button('Stop').click();
});

test('an unavailable reaction never suppresses the original recorded explanation', async ({ page, portal }) => {
  await page.route('**/tomy-replies-*.mp3', route => route.fulfill({status: 503}));
  await portal.open();
  const {avatar, button, dock, panel} = companion(page);
  await avatar.click();
  await button('Quick challenge').click();
  await button('Maths').click();
  await button('2 over 5').click();
  await button('Read to me').click();
  await expect.poll(() => portal.requests.some(url => url.pathname === '/tomy-check-v1.mp3')).toBe(true);
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await expect(panel.getByRole('status')).toContainText('Try again.');
  await button('Stop').click();
  await expect(dock).toHaveAttribute('data-speaking', 'false');
});
