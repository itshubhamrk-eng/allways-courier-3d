import * as THREE from 'three';
import port from '../src/scenes/port.js';
import network from '../src/scenes/network.js';
import { standardChecks } from './helpers/build-scene.js';

const scene = standardChecks(network, 'network', port, 0);
const v = new THREE.Vector3();

test('route line draws itself: nothing at t=0.1, complete at t=0.8', () => {
  expect(scene.drawFraction(0.1)).toBe(0); expect(scene.drawFraction(0.8)).toBe(1);
  scene.update(0.45, 0); const half = scene.route.scale.x; scene.update(0.8, 0);
  expect(half).toBeGreaterThan(0); expect(scene.route.scale.x).toBeGreaterThan(half);
});
test('six branch routes with a city marker each', () => { expect(scene.branches).toHaveLength(6); expect(scene.markers).toHaveLength(6); });
test('camera pulls up to about 180 m, and the fog opens so the map can be seen', () => {
  const top = Math.max(...scene.cameraKeys.map((k) => k.offset[1]));
  expect(top).toBeGreaterThanOrEqual(150); expect(top).toBeLessThanOrEqual(200);
  expect(scene.fog(0)).toEqual([40, 190]); expect(scene.fog(1)).toEqual([40, 190]); expect(scene.fog(0.5)[1]).toBeGreaterThan(600);
});
test('parcel rides the route line forwards, never back', () => {
  let last = -Infinity; for (let t = 0; t <= 1.0001; t += 0.02) { const x = scene.parcel(t, v).x; expect(x).toBeGreaterThanOrEqual(last - 1e-9); last = x; }
  expect(scene.parcel(0.5, v).y).toBeGreaterThan(25);
});
