import { fovFor } from '../src/core/stage.js';

test('portrait screens get the wider field of view', () => {
  expect(fovFor(1280, 800)).toBe(42);
  expect(fovFor(375, 812)).toBe(62);
});
