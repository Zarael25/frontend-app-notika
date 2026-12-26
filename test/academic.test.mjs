import test from 'node:test';
import assert from 'node:assert/strict';
import { readContext } from '../src/modules/dashboard/academic.ts';
import { getTermData } from '../src/modules/dashboard/demo.ts';

const data = {
  institution: { name: 'Ejemplo' }, academicYear: 2026,
  periods: [1, 2, 3].map(ordinal => ({ id: String(ordinal), ordinal, available: ordinal <= 2 })),
  currentPeriodId: '2', selectedPeriodId: '2', enrollments: [],
};

test('empty enrollments and empty classes never create sample subjects', () => {
  assert.deepEqual(readContext(data).subjects, []);
  assert.deepEqual(readContext({ ...data, enrollments: [{ course: {}, classes: [] }] }).subjects, []);
});

test('previous periods are selectable and a future selection is rejected', () => {
  assert.equal(readContext(data).term, 2);
  assert.equal(readContext({ ...data, selectedPeriodId: '1' }).term, 1);
  assert.throws(() => readContext({ ...data, selectedPeriodId: '3' }));
  assert.throws(() => readContext({ ...data, periods: [] }));
});

test('only registered classes appear, with period-specific limits and visibility', () => {
  const classes = [{
    classEnrollmentId: 'seat', subject: { name: 'Diseño' },
    categories: [
      { code: 'practice', maxPoints: 40, averageVisible: false },
      { code: 'exam', maxPoints: 45, averageVisible: true },
    ],
  }];
  const { subjects, term } = readContext({ ...data, enrollments: [{ course: { section: 'B' }, classes }] });
  assert.deepEqual(subjects.map(s => s.name), ['Diseño']);
  assert.equal(subjects[0].course.section, 'B');
  const view = getTermData(term, subjects[0], subjects);
  assert.deepEqual(view.categories.map(c => c.maximum), [40, 45]);
  assert.equal(view.categories[0].points, null);
  assert.equal(view.subtotal, null);
  assert.deepEqual(view.notices.map(n => n.subjectId), ['seat']);
});
