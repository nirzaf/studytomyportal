/** Only static same-origin files are fetched. Text never appears in a URL. */
export interface Clip {
  path: string;
  line?: string;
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
  const worker = new Worker('/tomy-worker-v1.mjs', {
    type: 'module',
    credentials: 'omit',
  });
  signal.addEventListener('abort', () => worker.terminate(), { once: true });
  return (line: string) =>
    new Promise<Float32Array>((resolve, reject) => {
      if (signal.aborted) {
        reject(signal.reason);
        return;
      }
      const fail = () => {
        cleanup();
        worker.terminate();
        reject(new Error('Voice unavailable'));
      };
      const timer = setTimeout(fail, 45000);
      function cleanup() {
        clearTimeout(timer);
        worker.onmessage = null;
        worker.onerror = null;
        signal.removeEventListener('abort', fail);
      }
      signal.addEventListener('abort', fail, { once: true });
      worker.onerror = fail;
      worker.onmessage = (event) => {
        const samples = event.data?.samples;
        if (!(samples instanceof Float32Array) || !samples.length)
          return fail();
        cleanup();
        resolve(samples);
      };
      worker.postMessage(line);
    });
}

export function busyReading() {
  return (
    !!window.speechSynthesis?.speaking ||
    Array.from(
      document.querySelectorAll<HTMLMediaElement>('audio, video'),
    ).some((media) => !media.paused)
  );
}
