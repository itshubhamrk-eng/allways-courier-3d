import * as THREE from 'three';
import { ss } from './math.js';

const offA = new THREE.Vector3(), offB = new THREE.Vector3(), lookA = new THREE.Vector3(), lookB = new THREE.Vector3();
const target = new THREE.Vector3();

/** Blend camera keyframes ({ t, offset:[x,y,z], look:[x,y,z] }) at local scene progress t. */
export function sampleKeys(keys, t, portrait = false, out = { offset: new THREE.Vector3(), look: new THREE.Vector3() }) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const k = a === b ? 0 : ss(a.t, b.t, t);
  out.offset.copy(offA.fromArray(a.offset)).lerp(offB.fromArray(b.offset), k);
  out.look.copy(lookA.fromArray(a.look)).lerp(lookB.fromArray(b.look), k);
  if (portrait) { out.look.x = 0; out.offset.multiplyScalar(1.25); }
  return out;
}

const sample = { offset: new THREE.Vector3(), look: new THREE.Vector3() };
/** Camera = parcel + keyed offset, looking at parcel + keyed look shift, with a small idle drift. */
export function placeCamera(camera, parcelPos, keys, t, time, portrait) {
  sampleKeys(keys, t, portrait, sample);
  camera.position.copy(parcelPos).add(sample.offset);
  camera.position.x += Math.sin(time * 0.35) * 0.25;
  camera.position.y += Math.sin(time * 0.5) * 0.08;
  camera.lookAt(target.copy(parcelPos).add(sample.look));
  camera.updateMatrixWorld();
}

export function createRig(camera) {
  return { update(parcelPos, keys, t, time, portrait) { placeCamera(camera, parcelPos, keys, t, time, portrait); } };
}
