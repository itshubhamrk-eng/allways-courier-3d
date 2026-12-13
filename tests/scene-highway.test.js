import * as THREE from 'three';
import city from '../src/scenes/city.js';
import hub from '../src/scenes/hub.js';
import highway from '../src/scenes/highway.js';
import { buildScene, standardChecks, speedX, worldPos } from './helpers/build-scene.js';

const scene = standardChecks(highway, 'highway', hub, 1);
const v = new THREE.Vector3();

test('long haul is at least twice as fast as the city van at its fastest', () => {
  const van = buildScene(city);
  expect(speedX(scene, 0.5)).toBeGreaterThanOrEqual(2 * speedX(van, 0.998));
});
test('parcel rides in the truck the whole way, cargo shown as glass', () => {
  for (const t of [0, 0.3, 0.7, 1]) {
    scene.update(t, 0);
    expect(scene.parcel(t, v).distanceTo(worldPos(scene.truck, scene.truck.userData.parcelSlot))).toBeLessThan(0.01);
    expect(scene.truck.userData.carrierBody.material.opacity).toBeCloseTo(0.2);
  }
});
test('convoy: two more trucks ahead in the same lane, never touching', () => {
  expect(scene.convoy).toHaveLength(2);
  for (const t of [0, 0.25, 0.5, 1]) { scene.update(t, 0); let last = scene.truck.position.x; for (const c of scene.convoy) { expect(c.position.x - last).toBeGreaterThan(12); last = c.position.x; } }
  scene.update(0.5, 0); expect(scene.convoy[1].position.x - scene.truck.position.x).toBeLessThan(45);
});
