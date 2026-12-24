import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine/engine.js';

const close = (actual, expected, tolerance) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);
const codes = (input) => E.solveAll(input).messages.map((m) => m.code);

test('Golden vector: 40 ft at 1/4 in per ft falls 10 in (matches ESRgo dwv lesson)', () => {
  const r = E.solveAll({ lengthFt: 40, slope: 0.25 });
  assert.equal(r.drop, 10);
  close(r.percent, 2.0833, 0.0001);
  assert.deepEqual(codes({ lengthFt: 40, slope: 0.25 }), ['GRADE-OK']);
});

test('Golden vector: 24 ft at 1/4 in per ft falls 6 in', () => {
  assert.equal(E.totalDrop(24, 0.25), 6);
});

test('Grade rule follows pipe size, including the exact limits', () => {
  const status = (sizeIn, slope) => E.checkGrade({ sizeIn, slope }).status;
  assert.equal(status(2, 0.25), 'ok');
  assert.equal(status(3, 0.1875), 'fail');
  assert.equal(status(4, 0.25), 'ok');
  assert.equal(status(4, 0.125), 'approval');
  assert.equal(status(4, 0.0625), 'fail');
  assert.match(E.checkGrade({ sizeIn: 3, slope: 0 }).citation, /708\.1/);
});

test('Golden vector: on a dead level pipe the pool is as deep as the belly', () => {
  close(E.standingWater({ sizeIn: 3, lengthFt: 30, slope: 0, bellyIn: 1.5 }).depth, 1.5, 1e-6);
});

test('Golden vector: 2 in belly at 1/4 in per ft holds 0.910 in', () => {
  // Hand solution: uphill section runs from u = 5.651 ft to u = 9.349 ft of the 10 ft belly.
  const s = E.standingWater({ sizeIn: 3, lengthFt: 30, slope: 0.25, bellyIn: 2 });
  close(s.depth, 0.910, 0.002);
  close(s.atFt, 15.65, 0.02);
});

test('A belly holds water only past the threshold', () => {
  const base = { sizeIn: 3, lengthFt: 30, slope: 0.25 };
  const limit = E.bellyThreshold(30, 0.25);
  close(limit, 0.7958, 0.0001);
  assert.equal(E.standingWater({ ...base, bellyIn: 0 }).depth, 0);
  assert.equal(E.standingWater({ ...base, bellyIn: limit * 0.98 }).depth, 0);
  assert.ok(E.standingWater({ ...base, bellyIn: limit * 1.1 }).depth > 0);
  assert.deepEqual(codes({ ...base, bellyIn: 0.5 }), ['BELLY-UNEVEN']);
  assert.deepEqual(codes({ ...base, bellyIn: 2 }), ['BELLY-POOL']);
  assert.deepEqual(codes({ ...base, sizeIn: 2, bellyIn: 4 }), ['BELLY-BLOCKED']);
});

test('Water surface never drops below the pipe or rises downstream', () => {
  const p = E.profile({ lengthFt: 30, slope: 0.125, bellyIn: 3 }, 0.5);
  for (let i = 0; i < p.x.length; i++) {
    assert.ok(p.level[i] >= p.invert[i] + 0.5 - 1e-12);
    if (i) assert.ok(p.level[i] <= p.level[i - 1]);
  }
});

test('Golden vector: 3 in pipe half full at 1/4 in per ft runs about 2.6 ft/s', () => {
  close(E.manning(1.5, 3, 0.25).fps, 2.60, 0.01);
  // Half-full and full pipes have the same hydraulic radius, so the same velocity.
  close(E.manning(3, 3, 0.25).fps, E.manning(1.5, 3, 0.25).fps, 1e-9);
});

test('Running depth reproduces its flow, and steeper pipe runs shallower', () => {
  const d = E.runningDepth(10, 3.068, 0.25);
  close(E.manning(d, 3.068, 0.25).gpm, 10, 1e-6);
  assert.ok(E.runningDepth(10, 3.068, 0.5) < d);
  close(E.segmentArea(1, 2), Math.PI / 2, 1e-12);
});

test('Practice accepts tape-measure answers and explains common slips', () => {
  const p = { lengthFt: 30, slope: 0.25, answer: 7.5 };
  for (const good of ['7.5', '7 1/2', '7-1/2"', '7.5 in', '15/2']) assert.ok(E.gradeAnswer(p, good).correct, good);
  assert.match(E.gradeAnswer(p, '120').hint, /divided/);
  assert.match(E.gradeAnswer(p, '0.625').hint, /feet/);
  for (const bad of ['', 'abc', '1/0', '7 1/2 1/2']) assert.equal(E.parseInches(bad), null, bad);
  for (const r of [0, 0.5, 0.999999, 1]) {
    const q = E.makeProblem(() => r);
    assert.equal(q.answer, q.lengthFt * q.slope);
    assert.doesNotThrow(() => E.solveAll({ sizeIn: q.sizeIn, lengthFt: q.lengthFt, slope: q.slope }));
  }
});

test('Lengths print as tape-measure fractions', () => {
  assert.equal(E.inches(7.5), '7 1/2"');
  assert.equal(E.inches(0.99), '1"');
  assert.equal(E.inches(0), '0"');
  assert.equal(E.inches(0.0625), '1/16"');
});

test('Invalid inputs are rejected, not silently computed', () => {
  for (const bad of [{ sizeIn: 5 }, { lengthFt: 0 }, { slope: -0.1 }, { slope: NaN }, { bellyIn: 9 }]) {
    assert.throws(() => E.solveAll(bad), RangeError);
  }
});
