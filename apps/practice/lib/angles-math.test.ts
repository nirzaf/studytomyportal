import { test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  classifyAngle,
  polarToCartesian,
  describeAngleArc,
  describeAngleSector,
  describeRightAngleSquare,
  calculateReflexAngle,
  determineProtractorScale,
  evaluateDrawnAngle,
  segmentProgress,
} from './angles-math';
import {
  SCENES,
  NARRATION_CUES,
  QUIZ_QUESTIONS,
  ANGLE_TYPES_CATALOG,
  TOTAL_DURATION_SEC,
  getSceneAtTime,
  getCueAtTime,
  getSceneVoiceStyle,
  getUpcomingCues,
  formatTimecode,
} from './lesson-timeline';

test('classifyAngle accurately identifies all 7 Grade 5 angle types and boundaries', () => {
  assert.equal(classifyAngle(0).category, 'zero');
  assert.equal(classifyAngle(1).category, 'acute');
  assert.equal(classifyAngle(45).category, 'acute');
  assert.equal(classifyAngle(89.9).category, 'acute');
  assert.equal(classifyAngle(90).category, 'right');
  assert.equal(classifyAngle(90.1).category, 'obtuse');
  assert.equal(classifyAngle(135).category, 'obtuse');
  assert.equal(classifyAngle(179.9).category, 'obtuse');
  assert.equal(classifyAngle(180).category, 'straight');
  assert.equal(classifyAngle(180.1).category, 'reflex');
  assert.equal(classifyAngle(250).category, 'reflex');
  assert.equal(classifyAngle(359.9).category, 'reflex');
  assert.equal(classifyAngle(360).category, 'full');
});

test('polarToCartesian maps 0°, 90°, 180°, 270° accurately to SVG space', () => {
  const cx = 500;
  const cy = 400;
  const r = 100;

  assert.deepEqual(polarToCartesian(cx, cy, r, 0), { x: 600, y: 400 });
  assert.deepEqual(polarToCartesian(cx, cy, r, 90), { x: 500, y: 300 });
  assert.deepEqual(polarToCartesian(cx, cy, r, 180), { x: 400, y: 400 });
  assert.deepEqual(polarToCartesian(cx, cy, r, 270), { x: 500, y: 500 });

  // 60° check: cos(60) = 0.5, sin(60) ≈ 0.866
  const p60 = polarToCartesian(cx, cy, r, 60);
  assert.equal(p60.x, 550);
  assert.ok(Math.abs(p60.y - (400 - 86.603)) < 0.01);
});

test('SVG path helpers generate valid arcs, sectors, reflex large-arc flags, and right-angle square', () => {
  assert.equal(describeAngleArc(100, 100, 50, 0, 0), '');
  const acuteArc = describeAngleArc(100, 100, 50, 0, 60);
  assert.ok(acuteArc.includes('A 50 50 0 0 0'));

  const reflexSector = describeAngleSector(100, 100, 50, 0, 250);
  assert.ok(reflexSector.includes('A 50 50 0 1 0'));

  const fullCircle = describeAngleSector(100, 100, 50, 0, 360);
  assert.equal((fullCircle.match(/A 50 50/g) ?? []).length, 2);

  const rightSquare = describeRightAngleSquare(100, 100, 20, 0, 1);
  assert.equal(rightSquare, 'M 120 100 L 120 80 L 100 80');
});

test('calculateReflexAngle computes 360° minus smaller angle accurately', () => {
  assert.equal(calculateReflexAngle(110), 250);
  assert.equal(calculateReflexAngle(80), 280);
  assert.equal(calculateReflexAngle(90), 270);
});

test('determineProtractorScale selects inner scale for right-pointing arm and outer for left', () => {
  const rightGuide = determineProtractorScale('right');
  assert.equal(rightGuide.scale, 'inner');
  assert.equal(rightGuide.zeroSide, 'right');

  const leftGuide = determineProtractorScale('left');
  assert.equal(leftGuide.scale, 'outer');
  assert.equal(leftGuide.zeroSide, 'left');
});

test('evaluateDrawnAngle validates exact, within-tolerance, and off-target angles', () => {
  assert.equal(evaluateDrawnAngle(65, 65).isAccurate, true);
  assert.equal(evaluateDrawnAngle(65, 67).isAccurate, true);
  assert.equal(evaluateDrawnAngle(65, 72).isAccurate, false);
  assert.equal(evaluateDrawnAngle(140, 120).errorDeg, 20);
});

test('master timeline covers 9 contiguous scenes from 0 to 390s (6:30) without gaps', () => {
  assert.equal(SCENES.length, 9);
  assert.equal(SCENES[0].startSec, 0);
  assert.equal(SCENES[SCENES.length - 1].endSec, TOTAL_DURATION_SEC);
  assert.equal(TOTAL_DURATION_SEC, 390);
  assert.equal(formatTimecode(TOTAL_DURATION_SEC), '6:30');

  for (let i = 1; i < SCENES.length; i++) {
    assert.equal(
      SCENES[i].startSec,
      SCENES[i - 1].endSec,
      `Scene ${i + 1} must start immediately where Scene ${i} ends`,
    );
  }

  for (const scene of SCENES) {
    const mid = (scene.startSec + scene.endSec) / 2;
    assert.equal(getSceneAtTime(mid).id, scene.id);
    const sceneCues = NARRATION_CUES.filter((c) => c.sceneId === scene.id);
    assert.ok(
      sceneCues.length >= 2,
      `Scene ${scene.id} should have narration cues`,
    );
  }

  assert.equal(getCueAtTime(2)?.id, 's1-1');
  assert.equal(getCueAtTime(385)?.sceneId, 'scene-9');
  assert.equal(ANGLE_TYPES_CATALOG.length, 7);
  assert.equal(QUIZ_QUESTIONS.length, 7);
  assert.equal(segmentProgress(15, 10, 20), 0.5);
});

test('Gemini TTS helpers return expressive scene styles and lookahead cues', () => {
  for (const scene of SCENES) {
    const style = getSceneVoiceStyle(scene.id);
    assert.ok(
      style.length > 30,
      `Scene ${scene.id} should have rich vocal style direction`,
    );
  }
  const upcoming = getUpcomingCues(1, 2);
  assert.equal(upcoming.length, 3);
  assert.equal(upcoming[0].id, 's1-1');
  assert.equal(upcoming[1].id, 's1-2');
  assert.equal(upcoming[2].id, 's1-3');

  const endUpcoming = getUpcomingCues(385, 2);
  assert.equal(endUpcoming.length, 1);
  assert.equal(endUpcoming[0].id, 's9-2');
});
