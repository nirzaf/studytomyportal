import { chromium, firefox, webkit } from '@playwright/test';

// A real browser and its actual output clock: a null sink is an OS audio
// endpoint, not a stubbed AudioContext or a claim that silent UI is playing.
const engine = process.argv[2];
const launch = { chromium, firefox, webkit }[engine];
if (!launch) throw new Error('Expected a known Playwright browser engine');
const browser = await launch.launch({ headless: true });
try {
  const page = await browser.newPage();
  await page.setContent('<button>Start actual audio clock</button>');
  await page.evaluate(() => {
    document.querySelector('button').addEventListener('click', event => {
      const audio = new AudioContext();
      window.audioProbe = { audio, trusted: event.isTrusted, error: null };
      // Quiet, empty test buffer; nothing is played on a person's device.
      const source = audio.createBufferSource();
      source.buffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      source.connect(audio.destination);
      audio.resume().then(() => source.start(), error => {
        window.audioProbe.error = String(error);
      });
    }, { once: true });
  });
  await page.getByRole('button').click();
  await page.waitForFunction(() => window.audioProbe &&
    (window.audioProbe.error || window.audioProbe.audio.state === 'running'), null, { timeout: 5000 }).catch(() => {});
  const first = await page.evaluate(() => ({
    trusted: window.audioProbe?.trusted,
    state: window.audioProbe?.audio.state,
    time: window.audioProbe?.audio.currentTime,
    error: window.audioProbe?.error,
  }));
  await page.waitForTimeout(150);
  const last = await page.evaluate(() => ({
    state: window.audioProbe?.audio.state,
    time: window.audioProbe?.audio.currentTime,
  }));
  console.log(JSON.stringify({ engine, first, last }));
  if (!first.trusted || first.error || first.state !== 'running' ||
      last.state !== 'running' || !(last.time > first.time))
    throw new Error('Real audio output or clock unavailable; repair the test endpoint, do not fake playback');
} finally {
  await browser.close();
}
