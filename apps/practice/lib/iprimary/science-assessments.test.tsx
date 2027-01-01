import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import year4 from '../../content/iprimary/year-4-science.json';
import year5 from '../../content/iprimary/year-5-science.json';
import { PractisePanel } from '../../components/learning/practise';
import { decodeProgress, progressFor, recordPractice } from './local-progress';
import { subjectDecoder } from './schema';
import { scorePractice } from './scoring';
import { projectLessonViewer } from './viewer';

const lessons = [year4, year5].flatMap((value) =>
  subjectDecoder({ value, file: value.yearId, field: '$' }).units.flatMap(
    (unit) => unit.lessons.map((lesson) => projectLessonViewer(lesson)),
  ),
);
const questions = lessons.flatMap((lesson) =>
  lesson.practice.flatMap((block) => block.questions),
);
function find(id: string) {
  const question = questions.find((item) => item.id === id);
  assert.ok(question, id);
  return question;
}
function picture(id: string) {
  const html = renderToStaticMarkup(
    <PractisePanel
      blocks={[
        {
          id: 'qa',
          title: 'Practice',
          kind: 'practice',
          questions: [find(id)],
        },
      ]}
      checks={{}}
      onResult={() => {}}
    />,
  );
  const svg = html.match(/<svg[^>]*>[\s\S]*?<\/svg>/)?.[0];
  assert.ok(svg, id);
  return svg;
}

test('The bright lamp needs copper, two cells and a closed circuit, including unchanged defaults', () => {
  const lamp = find('y4e-q2');
  assert.equal(scorePractice(lamp, { cells: '2' }), 'correct');
  assert.equal(
    scorePractice(lamp, {
      cells: '2',
      switchClosed: 'false',
      testMaterial: 'copper',
    }),
    'incorrect',
  );
  for (const cells of ['1', '2'])
    for (const switchClosed of ['true', 'false'])
      for (const testMaterial of [
        'copper',
        'steel',
        'wood',
        'plastic',
        'glass',
        'rubber',
      ]) {
        assert.equal(
          scorePractice(lamp, { cells, switchClosed, testMaterial }),
          cells === '2' && switchClosed === 'true' && testMaterial === 'copper'
            ? 'correct'
            : 'incorrect',
        );
      }
});

test('An upward 10 N drag balances the unchanged weight only with both arrows correctly placed', () => {
  const parachute = find('y5fo-q1');
  assert.equal(scorePractice(parachute, { 'up:mag': '10' }), 'correct');
  assert.equal(scorePractice(parachute, { 'up:mag': '' }), 'incomplete');
  for (const up of ['down', 'up', 'right', 'left'])
    for (const down of ['down', 'up', 'right', 'left'])
      for (const weight of ['0', '9', '10', '11', '50']) {
        const score = scorePractice(parachute, {
          'up:dir': up,
          'down:dir': down,
          'up:mag': '10.0',
          'down:mag': weight,
        });
        assert.equal(
          score,
          up === 'up' && down === 'down' && weight === '10'
            ? 'correct'
            : 'incorrect',
        );
      }
});

test('A first tap of Dissolve counts the visible liquid and never awards a frozen or boiled solution', () => {
  const salt = find('y5rv-q2');
  assert.equal(scorePractice(salt, { dissolved: 'true' }), 'correct');
  assert.equal(
    scorePractice(salt, { state: 'solid', dissolved: 'true' }),
    'incorrect',
  );
  assert.equal(
    scorePractice(salt, { state: 'liquid', dissolved: 'false' }),
    'incorrect',
  );
  for (const tempC of ['-10', '0', '20', '99', '100', '110'])
    assert.equal(
      scorePractice(salt, { state: 'liquid', dissolved: 'true', tempC }),
      Number(tempC) >= 0 && Number(tempC) < 100 ? 'correct' : 'incorrect',
    );
  assert.equal(
    scorePractice(find('y4slg-q2'), { state: 'gas', tempC: '110' }),
    'correct',
  );
  assert.equal(
    scorePractice(find('y4slg-q2'), { state: 'liquid', tempC: '110' }),
    'incorrect',
  );
});

test('The orbital question starts at new Moon, checks a visible full Moon and keeps its existing key', () => {
  assert.match(picture('y5sp-q2'), /New Moon/);
  const q = find('y5sp-q2');
  for (let day = 0; day <= 28; day++)
    assert.equal(
      scorePractice(q, { moonDay: String(day) }),
      day === 14 ? 'correct' : 'incorrect',
    );
  assert.equal(
    scorePractice(q, { moonDay: '14', viewMode: 'layers' }),
    'incorrect',
  );
  assert.equal(
    scorePractice(find('y5sp-q4'), { spin: '24h', moon: '28d', earth: '365d' }),
    'correct',
  );
});

test('Three assessment diagrams withhold labels until chosen and the growth chart uses proportional age spacing', () => {
  for (const id of ['y4s-q1', 'y4p-q2', 'y5fl-q1']) {
    const q = find(id);
    assert.equal(q.kind, 'diagram_label');
    const svg = picture(id);
    assert.equal(svg.match(/>\?<\/text>/g)?.length, q.hotspots.length);
    for (const { label } of q.terms)
      assert.ok(!svg.includes('>' + label + '<'));
  }
  const chart = picture('y5ah-q4');
  const x = Array.from(chart.matchAll(/<circle cx="([\d.]+)"/g), (m) =>
    Number(m[1]),
  );
  assert.equal(x.length, 4);
  for (const [i, age] of [0, 2, 8, 14].entries())
    assert.ok(Math.abs((x[i] - x[0]) / (x[3] - x[0]) - age / 14) < 1e-8);
  for (const height of [50, 86, 128, 162])
    assert.ok(chart.includes('>' + height + '</text>'));
});

test('Worked feedback describes the substances and trials actually shown', () => {
  assert.match(find('y5ms-q4').workedSolution, /iron filings from sand/);
  for (const id of ['y5ms-q1', 'y5mm-q4']) assert.match(find(id).prompt, /dry/);
  for (const id of ['y5fl-q2', 'y5fl-q6'])
    assert.match(JSON.stringify(find(id)), /egg cell inside an ovule/);
  const boat = find('y5fo-q2');
  assert.equal(boat.kind, 'data_interpretation');
  assert.match(boat.workedSolution, /flat hull/);
  assert.equal(boat.rows.find((r) => r.id === 'r3')?.label, 'Flat T3');
  for (const row of boat.rows)
    assert.equal(
      scorePractice(boat, { optionId: 'stream', anomalyId: row.id }),
      row.id === 'r3' ? 'correct' : 'incorrect',
    );
  for (const term of ['upthrust', 'buoyant force', 'buoyancy'])
    assert.equal(scorePractice(find('y5fo-q6'), term), 'correct');
  assert.equal(scorePractice(find('y5fo-q6'), 'drag'), 'incorrect');
  for (const term of ['40', '40°', 'forty'])
    assert.equal(scorePractice(find('y5lk-q4'), term), 'correct');
});

test('Existing lesson credits survive revised feedback and a later incorrect attempt', () => {
  for (const id of ['y4e-q2', 'y5fo-q1', 'y5rv-q2', 'y5sp-q2']) {
    const lesson = lessons.find((l) => l.requiredChecks.includes(id));
    assert.ok(lesson);
    const key = {
      lessonId: lesson.id,
      assessmentVersion: lesson.assessmentVersion,
      contentVersion: lesson.contentVersion,
    };
    const original = progressFor(undefined, {
      lessonId: lesson.id,
      assessmentVersion: 1,
      contentVersion: 1,
    });
    const completed = lesson.requiredChecks.reduce(
      (p, q) => recordPractice(p, lesson.requiredChecks, q, 'correct'),
      original,
    );
    const restored = progressFor(
      decodeProgress(JSON.parse(JSON.stringify(completed)), lesson.id),
      key,
    );
    assert.equal(restored.state, 'completed');
    const retried = recordPractice(
      restored,
      lesson.requiredChecks,
      id,
      'incorrect',
    );
    assert.equal(retried.state, 'completed');
    assert.deepEqual(retried.correctRequiredCheckIds, lesson.requiredChecks);
    assert.deepEqual(retried.checks[id], { wrong: 1, last: 'incorrect' });
  }
});
