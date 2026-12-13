import * as THREE from 'three';
import city from '../src/scenes/city.js';
import hub from '../src/scenes/hub.js';
import { buildScene, worldPos } from './helpers/build-scene.js';
import { assertPure, assertGrounded, assertSightline, assertCameraKeys, assertJoins } from './helpers/scene-checks.js';

const scene = buildScene(hub, { night: 1 });
const v = new THREE.Vector3(), w = new THREE.Vector3();

test('follows the scene contract', () => { expect(hub.id).toBe('hub'); expect(() => assertCameraKeys(scene)).not.toThrow(); });
test('is a pure function of t', () => { expect(() => assertPure(scene)).not.toThrow(); });
test('parcel stays above ground', () => { expect(() => assertGrounded(scene)).not.toThrow(); });
test('camera always sees the parcel', () => { expect(() => assertSightline(scene)).not.toThrow(); });
test('joins the city scene without a jump, in parcel and in camera', () => {
  const prev = buildScene(city);
  expect(() => assertJoins(prev, scene)).not.toThrow();
  expect(scene.cameraKeys[0]).toMatchObject({ offset: prev.cameraKeys.at(-1).offset, look: prev.cameraKeys.at(-1).look });
});
test('parcel never moves backwards along the belt', () => {
  let last = -Infinity;
  for (let t = 0.25; t <= 0.7501; t += 0.01) { const x = scene.parcel(t, v).x; expect(x).toBeGreaterThanOrEqual(last - 1e-9); last = x; }
  expect(scene.parcel(0.75, v).x - scene.parcel(0.25, w).x).toBeGreaterThan(15);
});
test('parcel moves in small steps: no jumps anywhere in the hub', () => {
  for (let t = 0; t < 1; t += 0.005) expect(scene.parcel(t, v).distanceTo(scene.parcel(t + 0.005, w))).toBeLessThan(1.6)   // van arrives at about 1.35 per step;
});
test('scanner flashes as the parcel passes under it', () => {
  let best = 0, bestT = 0, under = 0, gap = Infinity;
  for (let t = 0; t <= 1; t += 0.002) {
    scene.update(t, 0);
    const glow = scene.scanner.emissiveIntensity; if (glow > best) { best = glow; bestT = t; }
    const d = Math.abs(scene.parcel(t, v).x - scene.scannerX) + Math.abs(v.z - scene.beltZ); if (d < gap) { gap = d; under = t; }
  }
  expect(Math.abs(bestT - under)).toBeLessThan(0.02);
  scene.update(0.05, 0); expect(scene.scanner.emissiveIntensity).toBeLessThan(best / 3);
});
test('parcel ends inside the departing truck', () => {
  scene.update(1, 0);
  expect(scene.parcel(1, v).distanceTo(worldPos(scene.truck, scene.truck.userData.parcelSlot))).toBeLessThan(0.01);
  expect(scene.truck.userData.carrierBody.material.opacity).toBeCloseTo(0.2);
});
