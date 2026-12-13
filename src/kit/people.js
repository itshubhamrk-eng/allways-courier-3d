import * as THREE from 'three';
import { paint } from './materials.js';
import { roundedBox, mesh } from './primitives.js';

const SKIN = ['#e0a57a', '#c68658', '#8d5a3b', '#f0c39f'];
const TROUSERS = paint(0x262b40, { roughness: 0.9 });

/**
 * A simple stylised person, facing +X, feet on y = 0.
 * pose: 'stand' | 'ride' (seated, hands forward) | 'hand' (one arm out, giving) | 'receive' (both arms out) | 'wave'
 * userData.animate(time) adds small life-like motion and is a pure function of time.
 */
export function person({ pose = 'stand', jacket = '#3a7f86', skin = SKIN[0], helmet = null, detail = true } = {}) {
  const g = new THREE.Group(); g.name = `person-${pose}`;
  const jacketMat = paint(jacket, { roughness: 0.8 }), skinMat = paint(skin, { roughness: 0.7 });
  const seated = pose === 'ride';
  const hipY = seated ? 0.48 : 0.85;

  // legs
  if (seated) {
    for (const z of [-0.1, 0.1]) {
      g.add(roundedBox(0.44, 0.15, 0.15, 0.06, TROUSERS, 0.2, hipY + 0.02, z));
      g.add(roundedBox(0.13, 0.5, 0.14, 0.05, TROUSERS, 0.42, 0.27, z));
      if (detail) g.add(roundedBox(0.26, 0.09, 0.13, 0.04, paint(0x15171d), 0.47, 0.045, z));
    }
  } else {
    for (const z of [-0.1, 0.1]) {
      g.add(roundedBox(0.16, hipY, 0.16, 0.06, TROUSERS, 0, hipY / 2, z));
      if (detail) g.add(roundedBox(0.27, 0.09, 0.14, 0.04, paint(0x15171d), 0.05, 0.045, z));
    }
  }
  // torso and head ride on a spine group so breathing moves them together
  const spine = new THREE.Group(); spine.position.y = hipY; g.add(spine);
  if (seated) spine.rotation.z = -0.12;
  spine.add(roundedBox(0.26, 0.6, 0.42, 0.1, jacketMat, 0, 0.32, 0));
  const head = mesh(new THREE.SphereGeometry(0.165, 18, 14), skinMat, 0.01, 0.78, 0); spine.add(head);
  if (helmet) {
    const shell = mesh(new THREE.SphereGeometry(0.2, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), paint(helmet, { roughness: 0.25 }), 0.01, 0.8, 0);
    spine.add(shell); if (detail) spine.add(roundedBox(0.06, 0.1, 0.3, 0.02, paint(0x9cc9ff, { roughness: 0.1 }), 0.17, 0.8, 0));
  } else {
    spine.add(mesh(new THREE.SphereGeometry(0.175, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), paint(0x2a1d16, { roughness: 0.9 }), -0.005, 0.795, 0));
  }
  // arms hang from shoulder pivots; rotation.z swings an arm forward
  const arms = [-1, 1].map((side) => {
    const pivot = new THREE.Group(); pivot.position.set(0, 0.56, side * 0.27); spine.add(pivot);
    pivot.add(roundedBox(0.11, 0.34, 0.11, 0.05, jacketMat, 0, -0.15, 0));
    const fore = new THREE.Group(); fore.position.y = -0.32; pivot.add(fore);
    fore.add(roundedBox(0.1, 0.3, 0.1, 0.045, jacketMat, 0, -0.13, 0)); if (detail) fore.add(mesh(new THREE.SphereGeometry(0.06, 10, 8), skinMat, 0, -0.31, 0));
    return { pivot, fore };
  });
  const [left, right] = arms;
  const base = {
    stand: [[0.06, 0.1], [0.06, 0.1]], ride: [[1.0, 0.5], [1.0, 0.5]], hand: [[0.06, 0.1], [0.95, 0.5]],
    receive: [[0.8, 0.7], [0.8, 0.7]], wave: [[0.06, 0.1], [2.75, 0.35]],
  }[pose];
  g.userData.animate = (time) => {
    const breath = Math.sin(time * 1.6);
    spine.position.y = hipY + breath * 0.006;
    left.pivot.rotation.z = base[0][0] + breath * 0.02; left.fore.rotation.z = base[0][1];
    right.pivot.rotation.z = base[1][0] + (pose === 'wave' ? Math.sin(time * 6) * 0.22 : breath * 0.02); right.fore.rotation.z = base[1][1];
    head.rotation.y = Math.sin(time * 0.7) * 0.12;
  };
  g.userData.animate(0);
  return g;
}
