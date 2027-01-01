/** Only static same-origin files are fetched. Text never appears in a URL. */
export interface Clip {
  path: string;
  line?: string;
  /** A short introduction can be skipped if the explanation is still available. */
  optional?: boolean;
  start?: number;
  seconds?: number;
}

export function sentences(text: string) {
  return text
    .trim()
    .split(/(?<=[.!?])\s+/u)
    .flatMap((line) => {
      const result: string[] = [];
      let chunk = '';
      for (const word of line.split(/\s+/u)) {
        if (word.length >= 190) {
          if (chunk) result.push(chunk);
          chunk = '';
          const letters = Array.from(word);
          while (letters.length) result.push(letters.splice(0, 90).join(''));
          continue;
        }
        if (chunk.length + word.length + 1 >= 190 && chunk) {
          result.push(chunk);
          chunk = '';
        }
        chunk = chunk ? chunk + ' ' + word : word;
      }
      if (chunk) result.push(chunk);
      return result;
    });
}

export function localVoice(voices: SpeechSynthesisVoice[]) {
  const local = voices.filter(
    (v) => v.localService && /^en(-|$)/i.test(v.lang),
  );
  return local.find((v) => /^en-GB$/i.test(v.lang)) ?? local[0];
}

export function supportsNeural() {
  return (
    typeof window !== 'undefined' &&
    window.isSecureContext &&
    typeof Worker !== 'undefined' &&
    typeof WebAssembly !== 'undefined' &&
    typeof AudioContext !== 'undefined' &&
    !!globalThis.crypto?.subtle
  );
}

/** A worker exists only for one explicitly enabled reading. Termination also cancels inference. */
export function synthesiser(signal: AbortSignal) {
  signal.throwIfAborted();
  const worker = new Worker('/tomy-worker-v1.mjs', {
    type: 'module',
    credentials: 'omit',
  });
  // Only one line is generated at a time. Keep one cancellation handler for
  // the worker, including the gaps between successive lines.
  let pending: (() => void) | undefined;
  const terminate = () => {
    signal.removeEventListener('abort', terminate);
    worker.terminate();
    pending?.();
  };
  signal.addEventListener('abort', terminate, { once: true });
  return (line: string) =>
    new Promise<Float32Array>((resolve, reject) => {
      if (signal.aborted) {
        reject(signal.reason);
        return;
      }
      pending = () => {
        cleanup();
        reject(signal.reason ?? new Error('Voice unavailable'));
      };
      const timer = setTimeout(terminate, 45000);
      function cleanup() {
        clearTimeout(timer);
        worker.onmessage = null;
        worker.onerror = null;
        worker.onmessageerror = null;
        pending = undefined;
      }
      worker.onerror = terminate;
      worker.onmessageerror = terminate;
      worker.onmessage = (event) => {
        const samples = event.data?.samples;
        if (!(samples instanceof Float32Array) || !samples.length)
          return terminate();
        cleanup();
        resolve(samples);
      };
      try {
        worker.postMessage(line);
      } catch {
        terminate();
      }
    });
}

export function busyReading() {
  return (
    !!window.speechSynthesis?.speaking ||
    !!window.speechSynthesis?.pending ||
    Array.from(
      document.querySelectorAll<HTMLMediaElement>('audio, video'),
    ).some((media) => !media.paused)
  );
}
