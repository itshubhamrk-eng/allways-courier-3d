import { SCENES, sceneAt, progressOf, nightAmount, activeScenes } from '../src/core/timeline.js';

const ids = ['doorstep', 'city', 'hub', 'highway', 'rail', 'airport', 'port', 'network', 'delivered'];
const bounds = [0, 0.10, 0.22, 0.36, 0.47, 0.57, 0.70, 0.81, 0.90, 1];

test('nine contiguous scenes with fixed bounds', () => {
  expect(SCENES.map((s) => s.id)).toEqual(ids);
  SCENES.forEach((s, i) => { expect(s.from).toBe(bounds[i]); expect(s.to).toBe(bounds[i + 1]); });
});
test('sceneAt maps progress to scene and local t', () => {
  expect(sceneAt(0)).toEqual({ index: 0, id: 'doorstep', t: 0 });
  expect(sceneAt(1)).toEqual({ index: 8, id: 'delivered', t: 1 });
  expect(sceneAt(0.10).index).toBe(1);
  expect(sceneAt(0.29).t).toBeCloseTo(0.5);
});
test('sceneAt clamps out-of-range progress', () => {
  expect(sceneAt(-3).index).toBe(0);
  expect(sceneAt(7).index).toBe(8);
});
test('progressOf inverts sceneAt', () => { expect(progressOf('hub', 0.5)).toBeCloseTo(0.29); });
test('night is full between dusk and pre-dawn, zero in daylight', () => {
  expect(nightAmount(0)).toBe(0); expect(nightAmount(0.3)).toBe(1);
  expect(nightAmount(0.5)).toBe(1); expect(nightAmount(0.75)).toBe(0); expect(nightAmount(1)).toBe(0);
});
test('activeScenes is current plus neighbours', () => {
  expect(activeScenes(0)).toEqual([0, 1]);
  expect(activeScenes(0.3)).toEqual([1, 2, 3]);
  expect(activeScenes(1)).toEqual([7, 8]);
});
