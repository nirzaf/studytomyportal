import { useEffect } from 'react';
import type { Trick } from '@studytomy/tomy/reaction';
import { CLIPS } from '@/lib/guide/clips.generated';
import { clipName, clipUrl, spokenForm } from '@studytomy/tomy/voice';
import { useNarrator } from '@studytomy/tomy/narration';
import { busyReading, localVoice } from '@studytomy/tomy/speech';

const recorded = new Set(CLIPS.split(' '));
const hasClips = (lines: readonly string[]) =>
  lines.length > 0 && lines.every((line) => recorded.has(clipName(line)));
export function useTomyVoice(on: boolean) {
  const voice = useNarrator(import.meta.env.VITE_TOMY_NEURAL === '1');
  const { unlock, silence } = voice;
  useEffect(() => {
    if (!on) {
      silence();
      return;
    }
    const enable = () => {
      unlock();
    };
    document.addEventListener('click', enable, { once: true, capture: true });
    return () => document.removeEventListener('click', enable, true);
  }, [on, unlock, silence]);
  function say(lines: readonly string[]) {
    const clips = hasClips(lines)
      ? lines.map((line) => ({ line, path: clipUrl(line) }))
      : [];
    void voice.say(lines.map(spokenForm).join('. '), clips);
  }
  return {
    ...voice,
    available: (lines: readonly string[]) =>
      voice.neural ||
      (typeof AudioContext === 'function' && hasClips(lines)) ||
      !!localVoice(window.speechSynthesis?.getVoices() ?? []),
    react: (trick: Trick) => {
      if (on && !busyReading()) voice.react(trick);
    },
    say,
    sayUnprompted: (lines: readonly string[]) => {
      if (
        !on ||
        navigator.userActivation?.hasBeenActive === false ||
        busyReading()
      )
        return;
      say(lines);
    },
  };
}
