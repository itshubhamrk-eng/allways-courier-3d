import * as THREE from 'three';
import highway from '../src/scenes/highway.js';
import rail from '../src/scenes/rail.js';
import { standardChecks, worldPos } from './helpers/build-scene.js';

const scene = standardChecks(rail, 'rail', highway, 0.6);
const v = new THREE.Vector3();

test('container is lifted from the truck across to the wagon', () => {
  scene.update(0.2, 0);
  expect(scene.parcel(0.2, v).y).toBeGreaterThan(3);
  expect(scene.liftBox.visible).toBe(true);
  expect(scene.liftBox.position.distanceTo(v)).toBeLessThan(0.8);
  scene.update(0.5, 0); expect(scene.liftBox.visible).toBe(false);
});
test('parcel rides the train once loaded, and the train goes far', () => {
  scene.update(0.31, 0); const x0 = scene.train.position.x;
  for (const t of [0.31, 0.6, 1]) { scene.update(t, 0); expect(scene.parcel(t, v).distanceTo(worldPos(scene.train, scene.train.userData.parcelSlot))).toBeLessThan(0.01); }
  expect(scene.train.position.x - x0).toBeGreaterThan(150);
});
test('train is standing still at both ends of its trip', () => {
  const x = (t) => { scene.update(t, 0); return scene.train.position.x; };
  expect(x(0.3)).toBe(x(0)); expect(x(1)).toBeCloseTo(x(0.97), 5);
});
test('light reflections sit on the river only while the train is over it', () => {
  scene.update(0.1, 0); expect(scene.reflection.material.opacity).toBe(0);
  let best = 0; for (let t = 0.3; t <= 0.95; t += 0.01) { scene.update(t, 0); best = Math.max(best, scene.reflection.material.opacity); }
  expect(best).toBeGreaterThan(0.2);
});
