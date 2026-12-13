import * as THREE from 'three';
import { clamp01, lerp, ss, easeOut, lerpStops, arc } from '../src/core/math.js';

test('clamp01 and lerp', () => { expect(clamp01(-2)).toBe(0); expect(clamp01(3)).toBe(1); expect(lerp(2, 4, 0.5)).toBe(3); });
test('ss is a clamped smoothstep', () => { expect(ss(0, 1, -1)).toBe(0); expect(ss(0, 1, 2)).toBe(1); expect(ss(0, 1, 0.5)).toBe(0.5); expect(ss(2, 4, 3)).toBe(0.5); });
test('easeOut runs 0 to 1 and leads linear', () => { expect(easeOut(0)).toBe(0); expect(easeOut(1)).toBe(1); expect(easeOut(0.5)).toBeGreaterThan(0.5); });
test('arc starts at a, ends at b, lifts in the middle', () => {
  const a = new THREE.Vector3(0, 1, 0), b = new THREE.Vector3(4, 3, 2), out = new THREE.Vector3();
  expect(arc(a, b, 0, 2, out).toArray()).toEqual([0, 1, 0]);
  expect(arc(a, b, 1, 2, out).distanceTo(b)).toBeLessThan(1e-9);
  expect(arc(a, b, 0.5, 2, out).y).toBeCloseTo(4);
});
test('lerpStops blends and clamps', () => {
  const stops = [[0.2, new THREE.Color(0, 0, 0)], [0.6, new THREE.Color(1, 1, 1)]], out = new THREE.Color();
  expect(lerpStops(stops, 0, out).r).toBe(0);
  expect(lerpStops(stops, 0.4, out).r).toBeCloseTo(0.5);
  expect(lerpStops(stops, 0.9, out).r).toBe(1);
});

import { polyline } from '../src/core/math.js';
test('polyline walks a bent path by distance', () => {
  const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -2), new THREE.Vector3(6, 0, -2)], out = new THREE.Vector3();
  expect(polyline(pts, 0, out).toArray()).toEqual([0, 0, 0]);
  expect(polyline(pts, 0.25, out).distanceTo(pts[1])).toBeLessThan(1e-9);
  expect(polyline(pts, 0.625, out).toArray()).toEqual([3, 0, -2]);
  expect(polyline(pts, 1, out).distanceTo(pts[2])).toBeLessThan(1e-9);
  expect(polyline(pts, 5, out).distanceTo(pts[2])).toBeLessThan(1e-9);
});
