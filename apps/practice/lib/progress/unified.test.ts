import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { createEmptyProgressState } from './migrate';
import {
  createCrossBoardMasteryStore,
  createEmptyMasteryState,
  exportUnifiedProgressJson,
  getCanonicalTopicMastery,
  importUnifiedProgressJson,
  recordLearningMastery,
} from './unified';

test('completing a canonical topic in Cambridge Stage 5 reflects shared concept mastery in Edexcel Year 5', () => {
  let state = createEmptyMasteryState();
  state = recordLearningMastery(state, {
    lessonId: 's5-cambridge-dissolving-separating',
    board: 'cambridge-primary',
    gradeLevel: 5,
    subjectId: 'science',
    strand: 'chemistry',
    canonicalTopicId: 'dissolving-solutions-separating-mixtures',
    objectiveCodes: ['5Cc.02', '5Cc.03'],
    state: 'completed',
  });

  const edexcelSummary = getCanonicalTopicMastery(
    state,
    'dissolving-solutions-separating-mixtures',
    'edexcel-iprimary',
    ['C5.1A', 'C5.1B', 'C5.1C'],
  );

  assert.equal(edexcelSummary.sharedConceptMastered, true);
  assert.deepEqual(edexcelSummary.completedBoards, ['cambridge-primary']);
  assert.deepEqual(edexcelSummary.completedObjectiveCodes, []);
  assert.deepEqual(edexcelSummary.pendingObjectiveCodes, [
    'C5.1A',
    'C5.1B',
    'C5.1C',
  ]);

  state = recordLearningMastery(state, {
    lessonId: 'y5-edexcel-mixing-separating',
    board: 'edexcel-iprimary',
    gradeLevel: 5,
    subjectId: 'science',
    strand: 'chemistry',
    canonicalTopicId: 'dissolving-solutions-separating-mixtures',
    objectiveCodes: ['C5.1A', 'C5.1B'],
    state: 'completed',
  });

  const updatedSummary = getCanonicalTopicMastery(
    state,
    'dissolving-solutions-separating-mixtures',
    'edexcel-iprimary',
    ['C5.1A', 'C5.1B', 'C5.1C'],
  );
  assert.deepEqual(updatedSummary.completedBoards, [
    'edexcel-iprimary',
    'cambridge-primary',
  ]);
  assert.deepEqual(updatedSummary.pendingObjectiveCodes, ['C5.1C']);
});

test('unified JSON export/import preserves Maths v2 schema compatibility and cross-board mastery', () => {
  const storage = new Map<string, string>();
  const store = createCrossBoardMasteryStore(() => ({
    getItem: (k) => storage.get(k) ?? null,
    setItem: (k, v) => {
      storage.set(k, v);
    },
    removeItem: (k) => {
      storage.delete(k);
    },
  }));

  const mastery = store.record({
    lessonId: 'y4-water-states',
    board: 'edexcel-iprimary',
    gradeLevel: 4,
    subjectId: 'science',
    strand: 'chemistry',
    canonicalTopicId: 'states-of-matter-water-changes',
    objectiveCodes: ['C4.1A', 'C4.1B'],
    state: 'completed',
  });

  const maths = createEmptyProgressState({
    resetEpoch: 'epoch-1',
    deviceId: 'device-1',
  });
  const exported = exportUnifiedProgressJson(maths, mastery);
  const imported = importUnifiedProgressJson(exported, null);

  assert.equal(imported.ok, true);
  if (!imported.ok) return;
  assert.equal(imported.state.resetEpoch, 'epoch-1');
  assert.equal(
    imported.crossBoardMastery?.records['y4-water-states']?.state,
    'completed',
  );
});
