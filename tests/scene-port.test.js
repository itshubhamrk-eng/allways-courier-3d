import * as THREE from 'three';
import airport from '../src/scenes/airport.js';
import port from '../src/scenes/port.js';
import { standardChecks, worldPos } from './helpers/build-scene.js';

const scene = standardChecks(port, 'port', airport, 0);
const v = new THREE.Vector3();

test('parcel only ever descends on its way from the plane to the quay', () => {
  let last = Infinity;
  for (let t = 0.05; t <= 0.3001; t += 0.01) { const y = scene.parcel(t, v).y; expect(y).toBeLessThanOrEqual(last + 1e-9); last = y; }
  expect(scene.parcel(0.05, v).y).toBeGreaterThan(40); expect(scene.parcel(0.3, v).y).toBeLessThan(5);
});
test('crane lifts the glowing container from quay to ship', () => {
  scene.update(0.5, 0);
  expect(scene.liftBox.visible).toBe(true); expect(scene.parcel(0.5, v).y).toBeGreaterThan(10);
  scene.update(0.8, 0); expect(scene.liftBox.visible).toBe(false);
});
test('parcel sails with the ship, and the ship leaves a wake only when moving', () => {
  scene.update(0.6, 0); const x0 = scene.ship.position.x; expect(scene.wake.material.opacity).toBe(0);
  for (const t of [0.7, 0.85, 1]) { scene.update(t, 0); expect(scene.parcel(t, v).distanceTo(worldPos(scene.ship, scene.ship.userData.parcelSlot))).toBeLessThan(0.01); }
  expect(scene.ship.position.x - x0).toBeGreaterThan(60); expect(scene.wake.material.opacity).toBeGreaterThan(0.2);
});
