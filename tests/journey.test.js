import * as THREE from 'three';
import { createJourney } from '../src/core/journey.js';
import { theme } from '../src/theme.js';
import { TIERS } from '../src/core/quality.js';

function fakeScene(id, x0) {
  const built = { count: 0 };
  return {
    built, id,
    build() {
      built.count++;
      const group = new THREE.Group(); const calls = [];
      return { group, calls, cameraKeys: [{ t: 0, offset: [0, 2, 10], look: [0, 0, 0] }, { t: 1, offset: [0, 2, 10], look: [0, 0, 0] }], carriers: [],
        update(t) { calls.push(t); }, parcel(t, out) { return out.set(x0 + t * 10, 1, 0); } };
    },
  };
}
function setup() {
  const scenes = ['doorstep', 'city', 'hub', 'highway', 'rail', 'airport', 'port', 'network', 'delivered'].map((id, i) => fakeScene(id, i * 10));
  const stage = { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), tier: TIERS.high, portrait: false, onTier() {} };
  const sky = { update() {}, registerNight() {} };
  return { scenes, journey: createJourney({ stage, sky, theme, scenes }) };
}
test('builds only the scenes near the camera', () => {
  const { scenes, journey } = setup();
  journey.setProgress(0); journey.frame(0);
  expect(scenes.map((s) => s.built.count)).toEqual([1, 1, 0, 0, 0, 0, 0, 0, 0]);
  journey.setProgress(0.5); journey.frame(0);
  expect(scenes.map((s) => s.built.count)).toEqual([1, 1, 0, 1, 1, 1, 0, 0, 0]);
});
test('only active scenes are visible; neighbours rest in their boundary pose', () => {
  const { journey } = setup();
  journey.setProgress(0); journey.frame(0); journey.setProgress(0.29); journey.frame(0);
  expect(journey.instances[0].group.visible).toBe(false);
  expect(journey.instances[2].group.visible).toBe(true);
  expect(journey.instances[1].calls.at(-1)).toBe(1);
  expect(journey.instances[3].calls.at(-1)).toBe(0);
  expect(journey.instances[2].calls.at(-1)).toBeCloseTo(0.5);
});
test('parcel sits where the current scene says', () => {
  const { journey } = setup();
  journey.setProgress(0.29); journey.frame(0);
  expect(journey.parcel.group.position.x).toBeCloseTo(25);
});
test('with no scenes the parcel rests at the origin without errors', () => {
  const stage = { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), tier: TIERS.high, portrait: false, onTier() {} };
  const journey = createJourney({ stage, sky: { update() {}, registerNight() {} }, theme, scenes: [] });
  journey.setProgress(0.4); expect(() => journey.frame(1)).not.toThrow();
  expect(journey.parcel.group.position.y).toBeGreaterThan(0);
});
