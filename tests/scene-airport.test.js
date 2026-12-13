import * as THREE from 'three';
import rail from '../src/scenes/rail.js';
import airport from '../src/scenes/airport.js';
import { standardChecks, worldPos } from './helpers/build-scene.js';

const scene = standardChecks(airport, 'airport', rail, 0.3);
const v = new THREE.Vector3();

test('stays on the ground until the take-off roll is done, then climbs high', () => {
  for (let t = 0; t <= 0.45; t += 0.05) expect(scene.parcel(t, v).y).toBeLessThan(6);
  expect(scene.parcel(0.8, v).y).toBeGreaterThan(40);
});
test('parcel is in the hold through roll, rotation and climb', () => {
  for (const t of [0.3, 0.45, 0.6, 0.75, 1]) { scene.update(t, 0); expect(scene.parcel(t, v).distanceTo(worldPos(scene.plane, scene.plane.userData.parcelSlot))).toBeLessThan(0.01); }
});
test('plane is level on the apron, nose up in the climb, level again at cruise', () => {
  scene.update(0.2, 0); expect(scene.plane.rotation.z).toBe(0); expect(scene.plane.position.y).toBe(0);
  scene.update(0.66, 0); expect(scene.plane.rotation.z).toBeGreaterThan(0.1);
  scene.update(1, 0); expect(Math.abs(scene.plane.rotation.z)).toBeLessThan(1e-6);
});
test('loader carries the parcel from the train to the cargo door', () => {
  scene.update(0.15, 0);
  expect(Math.hypot(scene.loader.position.x - scene.parcel(0.15, v).x, scene.loader.position.z - v.z)).toBeLessThan(0.05);
  scene.update(0.6, 0); const parked = scene.loader.position.clone(); scene.update(0.9, 0);
  expect(scene.loader.position.distanceTo(parked)).toBe(0);
});
