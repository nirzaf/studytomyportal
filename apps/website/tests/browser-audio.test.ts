import { describe, expect, it } from 'vitest';
import { browserAudioLaunchOptions } from './e2e/browser-audio.mjs';

const privateSink = {
  STUDYTOMY_CI_AUDIO: '1',
  PULSE_RUNTIME_PATH: '/tmp/ci-pulse',
  PULSE_SERVER: 'unix:/tmp/ci-pulse/native',
  PULSE_SINK: 'studytomy_ci',
};

describe('isolated browser audio launch', () => {
  it('does not enable real headless Chromium audio on a developer device', () => {
    expect(browserAudioLaunchOptions('chromium', {})).toEqual({});
    expect(browserAudioLaunchOptions('chromium', { ...privateSink, STUDYTOMY_CI_AUDIO: '0' })).toEqual({});
  });

  it('only removes the Chromium mute default with the private CI sink', () => {
    expect(browserAudioLaunchOptions('chromium', privateSink)).toEqual({ ignoreDefaultArgs: ['--mute-audio'] });
    expect(browserAudioLaunchOptions('webkit', privateSink)).toEqual({});
    expect(browserAudioLaunchOptions('firefox', privateSink)).toEqual({});
  });

  it('fails closed on missing or mismatched audio output identity', () => {
    for (const env of [
      { STUDYTOMY_CI_AUDIO: '1' },
      { ...privateSink, PULSE_SINK: 'system-speakers' },
      { ...privateSink, PULSE_RUNTIME_PATH: '/tmp/other-session' },
      { ...privateSink, PULSE_SERVER: 'tcp:remote.example' },
    ]) expect(() => browserAudioLaunchOptions('chromium', env)).toThrow('verified private Studytomy null sink');
  });
});
