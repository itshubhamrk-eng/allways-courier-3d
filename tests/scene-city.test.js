import * as THREE from 'three';
import doorstep from '../src/scenes/doorstep.js';
import city from '../src/scenes/city.js';
import { buildScene, worldPos } from './helpers/build-scene.js';
import { assertPure, assertGrounded, assertSightline, assertCameraKeys, assertJoins } from './helpers/scene-checks.js';

const scene = buildScene(city);
const v = new THREE.Vector3();

test('follows the scene contract', () => { expect(city.id).toBe('city'); expect(() => assertCameraKeys(scene)).not.toThrow(); });
test('is a pure function of t', () => { expect(() => assertPure(scene)).not.toThrow(); });
test('parcel stays above ground', () => { expect(() => assertGrounded(scene)).not.toThrow(); });
test('camera always sees the parcel', () => { expect(() => assertSightline(scene)).not.toThrow(); });
test('joins the doorstep scene without a jump, in parcel and in camera', () => {
  const prev = buildScene(doorstep);
  expect(() => assertJoins(prev, scene)).not.toThrow();
  expect(scene.cameraKeys[0].offset).toEqual(prev.cameraKeys.at(-1).offset);
  expect(scene.cameraKeys[0].look).toEqual(prev.cameraKeys.at(-1).look);
});
test('van cargo turns to glass only after the parcel is inside', () => {
  const opacity = () => scene.van.userData.carrierBody.material.opacity;
  scene.update(0.2, 0); expect(opacity()).toBe(1);
  scene.update(0.6, 0); expect(opacity()).toBeCloseTo(0.2);
});
test('parcel ends inside the moving van', () => {
  scene.update(1, 0);
  expect(scene.parcel(1, v).distanceTo(worldPos(scene.van, scene.van.userData.parcelSlot))).toBeLessThan(0.01);
  scene.update(0.9, 0); const x1 = scene.van.position.x; scene.update(1, 0);
  expect(scene.van.position.x).toBeGreaterThan(x1 + 3);
});
