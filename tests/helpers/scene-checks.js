// Checks every scene must pass. Each throws an Error naming what went wrong.
import * as THREE from 'three';
import { placeCamera } from '../../src/core/camera-rig.js';

const SAMPLES = Array.from({ length: 21 }, (_, i) => i / 20);

function snapshot(group) {
  group.updateMatrixWorld(true);
  const out = [];
  group.traverse((o) => { out.push(...o.matrixWorld.elements, o.visible ? 1 : 0); if (o.material && !Array.isArray(o.material) && 'opacity' in o.material) out.push(o.material.opacity); });
  return out;
}
/** Same (t, time) must always give the same picture, whatever was shown before. */
export function assertPure(instance) {
  instance.update(0.7, 0); const a = snapshot(instance.group);
  instance.update(0.1, 0); instance.update(0.95, 0); instance.update(0.7, 0);
  const b = snapshot(instance.group);
  if (a.length !== b.length) throw new Error('not pure: object count changed between updates');
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 1e-6) throw new Error(`not pure: scene state at t=0.7 depends on earlier frames (value ${i}: ${a[i]} vs ${b[i]})`);
}
export function assertGrounded(instance) {
  const v = new THREE.Vector3();
  for (const t of SAMPLES) { instance.update(t, 0); if (instance.parcel(t, v).y <= 0) throw new Error(`parcel under the ground at t=${t} (y=${v.y})`); }
}
function exempt(object, carriers) {
  for (let o = object; o; o = o.parent) if (o.userData.seeThrough || carriers.includes(o)) return true;
  return false;
}
/** Nothing but the parcel's carrier may sit between camera and parcel. */
export function assertSightline(instance, camera = new THREE.PerspectiveCamera(42, 16 / 10, 0.1, 900), samples = SAMPLES) {
  const parcel = new THREE.Vector3(), dir = new THREE.Vector3(), ray = new THREE.Raycaster();
  ray.camera = camera;
  for (const t of samples) {
    instance.update(t, 0); instance.group.updateMatrixWorld(true);
    instance.parcel(t, parcel);
    placeCamera(camera, parcel, instance.cameraKeys, t, 0, false);
    const dist = camera.position.distanceTo(parcel);
    ray.set(camera.position, dir.copy(parcel).sub(camera.position).normalize()); ray.far = dist - 1.5;
    const hit = ray.intersectObject(instance.group, true).find((h) => h.object.isMesh && h.object.visible && !exempt(h.object, instance.carriers ?? []));
    if (hit) throw new Error(`sightline blocked at t=${t} by "${hit.object.name || hit.object.parent?.name || hit.object.type}" ${hit.distance.toFixed(1)} m from camera (parcel at ${dist.toFixed(1)} m)`);
  }
}
/** The parcel must not teleport across a scene boundary. */
export function assertJoins(a, b) {
  a.update(1, 0); b.update(0, 0);
  const end = a.parcel(1, new THREE.Vector3()), start = b.parcel(0, new THREE.Vector3());
  const gap = end.distanceTo(start);
  if (gap > 0.01) throw new Error(`scenes do not join: parcel jumps ${gap.toFixed(3)} m (${end.toArray().map((n) => n.toFixed(2))} to ${start.toArray().map((n) => n.toFixed(2))})`);
}
/** Camera keys must be sorted and span the whole scene. */
export function assertCameraKeys(instance) {
  const k = instance.cameraKeys;
  if (k[0].t !== 0 || k[k.length - 1].t !== 1) throw new Error('camera keys must start at t=0 and end at t=1');
  for (let i = 1; i < k.length; i++) if (k[i].t <= k[i - 1].t) throw new Error('camera keys must be sorted by t');
}
