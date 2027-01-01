import { useCallback, useEffect, useRef, useState } from 'react';
import { chooseLocalEnglishVoice } from '@/lib/iprimary/viewer';

/** Sent when a page starts reading aloud, so Tomy can stop talking. */
export const READING_EVENT = 'studytomy:reading';

export function useLocalSpeech() {
  const [voice, setVoice] = useState<SpeechSynthesisVoice>();
  const [speaking, setSpeaking] = useState(false);
  const current = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') return;
    const refresh = () => setVoice(chooseLocalEnglishVoice(synth.getVoices()));
    refresh();
    synth.addEventListener('voiceschanged', refresh);
    return () => {
      synth.removeEventListener('voiceschanged', refresh);
      if (current.current) {
        current.current = null;
        synth.cancel();
      }
    };
  }, []);

  const stop = useCallback(() => {
    if (current.current) {
      current.current = null;
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  function speak(
    text: string,
    rate: number,
    onEnd: () => void,
    onError: () => void,
  ) {
    if (!voice) {
      onError();
      return;
    }
    stop();
    window.dispatchEvent(new Event(READING_EVENT));
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = rate;
    current.current = utterance;
    const complete = (callback: () => void) => {
      if (current.current !== utterance) return;
      current.current = null;
      setSpeaking(false);
      callback();
    };
    utterance.onend = () => complete(onEnd);
    utterance.onerror = () => complete(onError);
    try {
      window.speechSynthesis.speak(utterance);
      setSpeaking(true);
    } catch {
      complete(onError);
    }
  }
  return { available: !!voice, speaking, speak, stop };
}
