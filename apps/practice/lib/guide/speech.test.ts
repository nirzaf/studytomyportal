import { expect, test } from 'bun:test';
import { synthesiser } from '../../packages/tomy/speech';

test('a voice worker is released once on interruption, completion or failure', async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'Worker');
  let released = 0;
  class VoiceWorker {
    onmessage?: (event: { data: { samples: Float32Array } }) => void;
    postMessage(line: string) {
      if (line === 'fail') throw new Error('Could not start');
      if (line === 'ready')
        this.onmessage?.({ data: { samples: new Float32Array([1]) } });
    }
    terminate() {
      released++;
    }
  }
  Object.defineProperty(globalThis, 'Worker', {
    configurable: true,
    value: VoiceWorker,
  });
  try {
    const first = new AbortController();
    const generate = synthesiser(first.signal);
    await expect(generate('ready')).resolves.toEqual(new Float32Array([1]));
    const waiting = generate('waiting');
    first.abort(new Error('New hint'));
    await expect(waiting).rejects.toThrow('New hint');
    expect(released).toBe(1);

    const second = new AbortController();
    await synthesiser(second.signal)('ready');
    second.abort();
    expect(released).toBe(2);

    const third = new AbortController();
    await expect(synthesiser(third.signal)('fail')).rejects.toThrow(
      'Voice unavailable',
    );
    third.abort();
    expect(released).toBe(3);
  } finally {
    if (original) Object.defineProperty(globalThis, 'Worker', original);
    else Reflect.deleteProperty(globalThis, 'Worker');
  }
});
