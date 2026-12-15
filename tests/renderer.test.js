import test from 'node:test';
import assert from 'node:assert/strict';
import { getCanvasSize } from '../src/core/Renderer.js';

test('renderer reads the rendered canvas stage dimensions', () => {
  const canvas = {
    clientWidth: 330,
    clientHeight: 420,
    getBoundingClientRect: () => ({ width: 330.5, height: 420.25 }),
  };
  assert.deepEqual(getCanvasSize(canvas), { width: 330.5, height: 420.25 });
});

test('renderer size falls back to client dimensions before layout measurement', () => {
  const canvas = { clientWidth: 320, clientHeight: 400, getBoundingClientRect: () => ({ width: 0, height: 0 }) };
  assert.deepEqual(getCanvasSize(canvas), { width: 320, height: 400 });
});
