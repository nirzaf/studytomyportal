import { expect, test } from 'bun:test';
import {
  loadSavedSyllabuses,
  saveSyllabuses,
  SYLLABUS_STORAGE_KEY,
  toggleSyllabus,
} from './syllabus';

function memoryStorage() {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
}

test('toggleSyllabus adds and removes syllabuses in canonical order', () => {
  const first = toggleSyllabus([], 'sri-lanka-national');
  expect(first).toEqual(['sri-lanka-national']);

  const second = toggleSyllabus(first, 'edexcel-iprimary');
  expect(second).toEqual(['edexcel-iprimary', 'sri-lanka-national']);

  const third = toggleSyllabus(second, 'cambridge-primary');
  expect(third).toEqual([
    'edexcel-iprimary',
    'cambridge-primary',
    'sri-lanka-national',
  ]);

  const removed = toggleSyllabus(third, 'cambridge-primary');
  expect(removed).toEqual(['edexcel-iprimary', 'sri-lanka-national']);
});

test('saveSyllabuses persists selected syllabuses and clears storage when empty', () => {
  const storage = memoryStorage();
  expect(loadSavedSyllabuses(storage)).toEqual([]);
  expect(storage.store.has(SYLLABUS_STORAGE_KEY)).toBe(false);

  saveSyllabuses(['sri-lanka-national', 'cambridge-primary'], storage);
  expect(loadSavedSyllabuses(storage)).toEqual([
    'cambridge-primary',
    'sri-lanka-national',
  ]);

  saveSyllabuses([], storage);
  expect(loadSavedSyllabuses(storage)).toEqual([]);
  expect(storage.store.has(SYLLABUS_STORAGE_KEY)).toBe(false);
});
