import * as THREE from 'three';
import { assertPure, assertGrounded, assertSightline, assertJoins } from './helpers/scene-checks.js';

const cameraKeys = [{ t: 0, offset: [0, 2, 10], look: [0, 0, 0] }, { t: 1, offset: [0, 2, 10], look: [0, 0, 0] }];
function fake({ stateful = false, wall = false, sink = false, start = 0 } = {}) {
  const group = new THREE.Group();
  const car = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 1), new THREE.MeshBasicMaterial()); group.add(car);
  if (wall) { const w = new THREE.Mesh(new THREE.BoxGeometry(30, 8, 0.3), new THREE.MeshBasicMaterial()); w.position.set(5, 4, 5); group.add(w); }
  let frames = 0;
  return {
    group, cameraKeys, carriers: [car],
    update(t) { frames++; car.position.set(start + t * 10 + (stateful ? frames * 0.01 : 0), 0.5, 0); },
    parcel(t, out) { return out.set(start + t * 10, sink ? -0.2 : 1.2, 0); },
  };
}
test('a clean scene passes every check', () => {
  const s = fake();
  expect(() => { assertPure(s); assertGrounded(s); assertSightline(s); }).not.toThrow();
});
test('assertPure catches state carried between frames', () => { expect(() => assertPure(fake({ stateful: true }))).toThrow(/pure/i); });
test('assertGrounded catches a parcel under the ground', () => { expect(() => assertGrounded(fake({ sink: true }))).toThrow(/ground/i); });
test('assertSightline catches a wall between camera and parcel', () => { expect(() => assertSightline(fake({ wall: true }))).toThrow(/sight/i); });
test('assertSightline ignores see-through objects', () => {
  const s = fake({ wall: true }); s.group.children[1].userData.seeThrough = true;
  expect(() => assertSightline(s)).not.toThrow();
});
test('assertJoins catches a teleport between scenes', () => {
  expect(() => assertJoins(fake(), fake({ start: 10 }))).not.toThrow();
  expect(() => assertJoins(fake(), fake({ start: 12 }))).toThrow(/join/i);
});
