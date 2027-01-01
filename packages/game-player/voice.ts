import { createContext, useContext, useEffect } from 'react';
import type { Trick } from '@studytomy/tomy/reaction';
import { clipName, clipUrl, spokenForm } from '@studytomy/tomy/voice';
import { useNarrator } from '@studytomy/tomy/narration';
import { busyReading, localVoice } from '@studytomy/tomy/speech';

// Each host chooses its own recording set. Without one, use only device speech.
export const SceneNarration = createContext({
  recorded: new Set<string>(),
  neural: false,
});

export function useTomyVoice(
  on: boolean,
  options?: { recorded: Set<string>; neural: boolean },
) {
  const defaults = useContext(SceneNarration);
  const { recorded, neural } = options ?? defaults;
  const hasClips = (lines: readonly string[]) =>
    lines.length > 0 && lines.every((line) => recorded.has(clipName(line)));
  const voice = useNarrator(neural);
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
