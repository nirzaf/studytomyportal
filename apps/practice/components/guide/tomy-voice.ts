import { useTomyVoice as useSharedVoice } from '@studytomy/game-player/voice';
import { CLIPS } from '@/lib/guide/clips.generated';

export const practiceNarration = {
  recorded: new Set(CLIPS.split(' ')),
  neural: import.meta.env.VITE_TOMY_NEURAL === '1',
};

export function useTomyVoice(on: boolean) {
  return useSharedVoice(on, practiceNarration);
}
