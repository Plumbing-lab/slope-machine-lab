import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS } from '../src/engine/engine.js';
import { decodeState, encodeState } from '../src/app/urlConfig.js';

test('State survives a round trip through the URL', () => {
  const state = { sizeIn: 4, lengthFt: 22, slope: 0.125, bellyIn: 1.5 };
  assert.equal(encodeState(state), '?d=4&l=22&s=0.125&b=1.5');
  assert.deepEqual(decodeState(DEFAULTS, encodeState(state)), state);
});

test('Invalid, empty and out-of-range parameters fall back to defaults', () => {
  assert.deepEqual(decodeState(DEFAULTS, '?d=7&l=9999&s=abc&b='), { ...DEFAULTS });
  assert.deepEqual(decodeState(DEFAULTS, '?d=toString&l=-1&s=NaN&b=Infinity'), { ...DEFAULTS });
  assert.deepEqual(decodeState(DEFAULTS, ''), { ...DEFAULTS });
});
