import { createServerFn } from '@tanstack/react-start';
import { describe, type HomeLibraryTopic } from './topics.server';
import { learningRepository } from './learning-catalogue.server';
export type { HomeLibraryTopic };
let cache: HomeLibraryTopic[] | undefined;
export const loadHomeTopics = createServerFn({ method: 'GET' }).handler(
  async () => (cache ??= describe(await learningRepository.load())),
);
