import { progressFromRect } from '../src/core/scroll.js';

test('progress through the tall journey wrapper', () => {
  expect(progressFromRect({ top: 0, height: 9600 }, 800)).toBe(0);
  expect(progressFromRect({ top: -4400, height: 9600 }, 800)).toBe(0.5);
  expect(progressFromRect({ top: -99999, height: 9600 }, 800)).toBe(1);
  expect(progressFromRect({ top: 300, height: 9600 }, 800)).toBe(0);
});
test('a wrapper no taller than the screen gives 0, not NaN', () => {
  expect(progressFromRect({ top: 0, height: 800 }, 800)).toBe(0);
});
