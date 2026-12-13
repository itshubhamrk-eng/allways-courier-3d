import * as THREE from 'three';
import doorstep from '../src/scenes/doorstep.js';
import { buildScene, worldPos } from './helpers/build-scene.js';
import { assertPure, assertGrounded, assertSightline, assertCameraKeys } from './helpers/scene-checks.js';

const scene = buildScene(doorstep);
const v = new THREE.Vector3();

test('follows the scene contract', () => {
  expect(doorstep.id).toBe('doorstep');
  expect(scene.group.isGroup).toBe(true);
  expect(() => assertCameraKeys(scene)).not.toThrow();
});
test('is a pure function of t', () => { expect(() => assertPure(scene)).not.toThrow(); });
test('parcel stays above ground', () => { expect(() => assertGrounded(scene)).not.toThrow(); });
test('camera always sees the parcel', () => { expect(() => assertSightline(scene)).not.toThrow(); });
test('parcel starts on the doorstep and ends in the scooter box', () => {
  expect(scene.parcel(0, v).distanceTo(new THREE.Vector3(0.2, 0.47, 1.25))).toBeLessThan(0.05);
  scene.update(1, 0);
  const slot = worldPos(scene.scooter, scene.scooter.userData.parcelSlot);
  expect(scene.parcel(1, v).distanceTo(slot)).toBeLessThan(0.01);
});
test('scooter has arrived before the parcel leaves the door', () => {
  scene.update(0.45, 0);
  expect(Math.abs(scene.scooter.position.x - 0.6)).toBeLessThan(0.05);
  expect(scene.parcel(0.45, v).distanceTo(new THREE.Vector3(0.2, 0.47, 1.25))).toBeLessThan(0.05);
});
test('low tier builds fewer objects', () => {
  const count = (s) => { let n = 0; s.group.traverse((o) => { if (o.isMesh) n++; }); return n; };
  expect(count(buildScene(doorstep, { tier: 'low' }))).toBeLessThan(count(scene));
});
