import { expect, type Page } from '@playwright/test';

export async function isolateGameSound(page: Page) {
  // The companion's introduction plays from a separate audio buffer. Use its
  // own mute control before listening for effects from the learner's trials.
  const dock = page.locator('.tg-dock');
  await dock.locator('.tg-avatar').click();
  await dock.getByRole('button', { name: 'Mute Tomy', exact: true }).click();
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  await page.keyboard.press('Escape');
  await expect(dock.locator('.tg-bubble')).toBeHidden();
  await page.evaluate(observeGameAudio);
}

// Observe both the quiet tones and the synthesized impact sounds. Leave the
// actual browser audio graph intact to exercise the normal playback path.
function observeGameAudio() {
  for (const proto of [
    OscillatorNode.prototype,
    AudioBufferSourceNode.prototype,
  ]) {
    proto.start = new Proxy(proto.start, {
      apply(start, node, args) {
        const result = Reflect.apply(start, node, args);
        document.documentElement.dataset.tone = 'played';
        return result;
      },
    });
  }
}
