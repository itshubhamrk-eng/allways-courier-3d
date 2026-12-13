import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { paint, metal } from './materials.js';

/** Wrap a geometry in a mesh that casts and receives shadows. */
export function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}
export const box = (w, h, d, material, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), material, x, y, z);
export const roundedBox = (w, h, d, radius, material, x = 0, y = 0, z = 0) =>
  mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, w / 2, h / 2, d / 2)), material, x, y, z);
/** Cylinder standing on its base along y. */
export const cyl = (rTop, rBottom, h, material, x = 0, y = 0, z = 0, seg = 16) => mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), material, x, y, z);

const TYRE = paint(0x15171d, { roughness: 0.9 });
const HUB = metal();
/** A wheel centred on its axle, axle along local z. Rotate the group about z to roll it. */
export function wheel(radius, width) {
  const g = new THREE.Group();
  const tyre = mesh(new THREE.CylinderGeometry(radius, radius, width, 24), TYRE); tyre.rotation.x = Math.PI / 2;
  const hub = mesh(new THREE.CylinderGeometry(radius * 0.55, radius * 0.55, width * 1.04, 8), HUB); hub.rotation.x = Math.PI / 2;
  g.add(tyre, hub);
  return g;
}
const BLOB = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.26, depthWrite: false });
/** Soft fake shadow for the low tier: a dark ellipse just above the ground. */
export function blobShadow(w, d) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), BLOB);
  m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); m.position.y = 0.045; m.renderOrder = 1;
  return m;
}
/** Thin slab lying on the ground along x: roads, pavements, markings. */
export function strip(length, width, material, x = 0, y = 0.03, z = 0, thickness = 0.06) {
  const m = mesh(new THREE.BoxGeometry(length, thickness, width), material, x, y, z);
  m.castShadow = false;
  return m;
}
/** Add children to a parent and return the parent. */
export function group(parent, ...children) { const g = new THREE.Group(); g.add(...children); parent?.add(g); return g; }
