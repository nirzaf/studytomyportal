// Playwright 1.66 injects --mute-audio in Chromium headless by default.
// Only an explicitly isolated CI null sink is permitted to unmute this
// browser process. Ordinary development/test launches remain unchanged.
/** @param {string} engine @param {Record<string, string | undefined>} env */
export function browserAudioLaunchOptions(engine, env = process.env) {
  if (env.STUDYTOMY_CI_AUDIO !== '1') return {};
  if (!env.PULSE_RUNTIME_PATH ||
      env.PULSE_SERVER !== `unix:${env.PULSE_RUNTIME_PATH}/native` ||
      env.PULSE_SINK !== 'studytomy_ci')
    throw new Error('CI audio needs the verified private Studytomy null sink');
  return engine === 'chromium' ? { ignoreDefaultArgs: ['--mute-audio'] } : {};
}
