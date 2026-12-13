// Shared street furniture. Route runs along +X; the parcel's lane is at z = LANE_Z; the camera lives on the +Z side.
import * as THREE from 'three';
import { paint, matte, glow } from '../kit/materials.js';
import { box, cyl, mesh, roundedBox, strip } from '../kit/primitives.js';

export const LANE_Z = 4.6;
export const ROAD_Z = 6;

const ASPHALT = matte(0x2c2f3a), PAVE = matte(0xb9b4ab), DASH = matte(0xa8a69c), POST = paint(0x2a2f45);
const TRUNK = matte(0x6b4a34), LEAF_A = matte(0x3f8f4a, { flatShading: true }), LEAF_B = matte(0x4fa258, { flatShading: true });

/** Two-lane street from x0 to x1 with pavements and centre dashes. */
export function street(x0, x1, { pavements = true, width = 6 } = {}) {
  const g = new THREE.Group(); g.name = 'street';
  const len = x1 - x0, cx = (x0 + x1) / 2;
  g.add(strip(len, width, ASPHALT, cx, 0.03, ROAD_Z));
  if (pavements) { g.add(strip(len, 1.4, PAVE, cx, 0.07, ROAD_Z - width / 2 - 0.7, 0.14), strip(len, 1.4, PAVE, cx, 0.07, ROAD_Z + width / 2 + 0.7, 0.14)); }
  const n = Math.floor(len / 3), dashes = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 0.02, 0.14), DASH, n), d = new THREE.Object3D();
  for (let i = 0; i < n; i++) { d.position.set(x0 + 1.5 + i * 3, 0.07, ROAD_Z); d.updateMatrix(); dashes.setMatrixAt(i, d.matrix); }
  dashes.receiveShadow = true; g.add(dashes);
  return g;
}
export function tree(x, z, s = 1) {
  const g = new THREE.Group(); g.name = 'tree'; g.position.set(x, 0, z); g.scale.setScalar(s);
  g.add(cyl(0.14, 0.2, 1.3, TRUNK, 0, 0.65, 0, 6));
  g.add(mesh(new THREE.IcosahedronGeometry(1.05, 0), LEAF_A, 0, 2.0, 0), mesh(new THREE.IcosahedronGeometry(0.72, 0), LEAF_B, 0.5, 2.6, 0.2), mesh(new THREE.IcosahedronGeometry(0.6, 0), LEAF_B, -0.45, 2.4, -0.3));
  return g;
}
/** Street lamp on the far pavement with its arm over the road. bulb is a shared glow material. */
export function lamp(x, bulb) {
  const g = new THREE.Group(); g.name = 'lamp'; g.position.set(x, 0, ROAD_Z - 3.6);
  g.add(cyl(0.07, 0.09, 4.4, POST, 0, 2.2, 0, 8), box(0.09, 0.09, 1.5, POST, 0, 4.36, 0.7));
  const b = roundedBox(0.3, 0.1, 0.5, 0.04, bulb, 0, 4.28, 1.3); b.castShadow = false; g.add(b);
  return g;
}
/** A block-shaped building with a lit-window map. */
export function building(x, z, w, h, d, material) {
  const m = roundedBox(w, h, d, 0.12, material, x, h / 2, z); m.name = 'building';
  return m;
}
export function hedge(x, z, len) { return roundedBox(len, 0.7, 0.6, 0.2, LEAF_A, x, 0.35, z); }
export const windowGlow = (color = 0xffc070) => glow(0x9cc9ff, 0.25, { emissive: new THREE.Color(color), roughness: 0.2 });
/** Deterministic pseudo-random numbers, so every build of a scene is identical. */
export function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
