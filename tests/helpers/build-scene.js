import { makeContext } from '../../src/scenes/context.js';
import { theme } from '../../src/theme.js';
import { TIERS } from '../../src/core/quality.js';

/** Build a scene module the way the journey does, with a sky that stays at a fixed night level. */
export function buildScene(module, { tier = 'high', night = 0 } = {}) {
  const sky = { night, registerNight(target) { return target; } };
  return module.build(makeContext({ theme, tier: TIERS[tier], sky }));
}
export const worldPos = (object, local) => { object.updateWorldMatrix(true, false); return local.clone().applyMatrix4(object.matrixWorld); };

import * as THREE from 'three';
import { assertPure, assertGrounded, assertSightline, assertCameraKeys, assertJoins } from './scene-checks.js';
/** The checks every scene shares. Returns the built scene for scene-specific assertions. */
export function standardChecks(module, id, prevModule, night = 0) {
  const scene = buildScene(module, { night });
  test(`${id}: follows the scene contract`, () => { expect(module.id).toBe(id); expect(() => assertCameraKeys(scene)).not.toThrow(); });
  test(`${id}: is a pure function of t`, () => { expect(() => assertPure(scene)).not.toThrow(); });
  test(`${id}: parcel stays above ground`, () => { expect(() => assertGrounded(scene)).not.toThrow(); });
  test(`${id}: camera always sees the parcel`, () => { expect(() => assertSightline(scene)).not.toThrow(); });
  if (prevModule) test(`${id}: joins the previous scene without a jump, in parcel and in camera`, () => {
    const prev = buildScene(prevModule, { night });
    expect(() => assertJoins(prev, scene)).not.toThrow();
    expect(scene.cameraKeys[0]).toMatchObject({ offset: prev.cameraKeys.at(-1).offset, look: prev.cameraKeys.at(-1).look });
  });
  return scene;
}
/** Parcel speed along x, in world units per unit of scene t. */
export function speedX(scene, t, h = 0.001) { const a = new THREE.Vector3(), b = new THREE.Vector3(); return (scene.parcel(t + h, b).x - scene.parcel(t - h, a).x) / (2 * h); }
