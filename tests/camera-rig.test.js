import * as THREE from 'three';
import { sampleKeys, placeCamera } from '../src/core/camera-rig.js';

const keys = [
  { t: 0, offset: [0, 2, 10], look: [1, 0, 0] },
  { t: 0.5, offset: [4, 4, 10], look: [3, 0, 0] },
  { t: 1, offset: [8, 2, 6], look: [3, 2, 0] },
];
test('at a key the sample is that key', () => {
  const s = sampleKeys(keys, 0.5);
  expect(s.offset.toArray()).toEqual([4, 4, 10]); expect(s.look.toArray()).toEqual([3, 0, 0]);
});
test('between keys the blend is smooth-stepped', () => {
  const s = sampleKeys(keys, 0.25);
  expect(s.offset.x).toBeCloseTo(2); expect(s.offset.y).toBeCloseTo(3);
  expect(sampleKeys(keys, 0.125).offset.x).toBeLessThan(1);          // eased, slower than linear near a key
});
test('clamps before the first and after the last key', () => {
  expect(sampleKeys(keys, -1).offset.toArray()).toEqual([0, 2, 10]);
  expect(sampleKeys(keys, 9).offset.toArray()).toEqual([8, 2, 6]);
});
test('portrait centres the subject and pulls back', () => {
  const s = sampleKeys(keys, 0.5, true);
  expect(s.look.x).toBe(0); expect(s.offset.z).toBeCloseTo(12.5);
});
test('placeCamera puts the camera at parcel plus offset, looking at parcel plus look', () => {
  const cam = new THREE.PerspectiveCamera(); const parcel = new THREE.Vector3(100, 1, 5);
  placeCamera(cam, parcel, keys, 0, 0, false);
  expect(cam.position.toArray()).toEqual([100, 3, 15]);
  const dir = cam.getWorldDirection(new THREE.Vector3());
  const want = new THREE.Vector3(101, 1, 5).sub(cam.position).normalize();
  expect(dir.distanceTo(want)).toBeLessThan(1e-6);
});
