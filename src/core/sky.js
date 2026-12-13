import * as THREE from 'three';
import { lerp, lerpStops } from './math.js';
import { nightAmount } from './timeline.js';

const c = (hex) => new THREE.Color(hex);
// One night, start to finish: golden evening, dusk, night, pre-dawn, first light, sunrise, morning.
const SKY = [[0, c(0xffb877)], [0.12, c(0xe8788a)], [0.22, c(0x0b1030)], [0.50, c(0x0b1030)], [0.57, c(0x27305f)], [0.66, c(0xf08a6b)], [0.76, c(0xffd3a1)], [0.88, c(0xbfe6ff)], [1, c(0xcfeeff)]];
const SUN = [[0, c(0xffd9a0)], [0.12, c(0xff9a6a)], [0.22, c(0x7f90ff)], [0.55, c(0x7f90ff)], [0.66, c(0xffb08a)], [0.8, c(0xfff0d6)], [1, c(0xffffff)]];
const WHITE = c(0xffffff);

/** Drives sky colour, fog, sun and ambient light from journey progress, and fades registered night lights. */
export function createSky(stage) {
  const { scene } = stage;
  const hemi = new THREE.HemisphereLight(0xfff1dc, 0x55604a, 0.9);
  const sun = new THREE.DirectionalLight(0xffd9a0, 2.4);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 34, bottom: -34, near: 1, far: 160 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  scene.add(hemi, sun, sun.target);
  const applyTier = (tier) => {
    sun.castShadow = tier.shadows === 'soft';
    if (tier.shadowMap) { sun.shadow.mapSize.set(tier.shadowMap, tier.shadowMap); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  };
  applyTier(stage.tier); stage.onTier(applyTier);

  const nightTargets = [];
  const sky = {
    night: 0, hemi, sun,
    /** target: a material (emissiveIntensity) or a light (intensity); it reaches max at full night. */
    registerNight(target, max) { nightTargets.push([target, max, target.isLight ? 'intensity' : 'emissiveIntensity']); return target; },
    update(p, focus) {
      const night = (sky.night = nightAmount(p));
      lerpStops(SKY, p, scene.background); scene.fog.color.copy(scene.background);
      lerpStops(SUN, p, sun.color);
      sun.intensity = lerp(2.4, 0.35, night);
      hemi.intensity = lerp(0.9, 0.22, night);
      hemi.color.copy(scene.background).lerp(WHITE, 0.5);
      for (const [target, max, key] of nightTargets) target[key] = night * max;
      if (stage.bloomPass.enabled) stage.bloomPass.strength = stage.tier.bloom * lerp(0.7, 1, night);
      if (focus) { sun.target.position.set(focus.x, 0, focus.z); sun.position.set(focus.x - 24, lerp(18, 28, night), focus.z + 18); }
    },
  };
  return sky;
}
