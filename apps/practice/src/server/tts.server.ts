import { env } from 'cloudflare:workers';
import { getLesson } from '../../lib/curriculum/registry';
import type { TtsRuntimeBindings } from '../../lib/curriculum/types';
import { handleTts } from './tts-core';

export async function handleTtsRequest(req: Request): Promise<Response> {
  return handleTts(req, {
    bindings: env as unknown as TtsRuntimeBindings,
    fetcher: (input, init) => globalThis.fetch(input, init),
    getLesson,
    now: () => Date.now(),
  });
}
