import * as THREE from 'three';
import network from '../src/scenes/network.js';
import delivered from '../src/scenes/delivered.js';
import { standardChecks, worldPos } from './helpers/build-scene.js';
import { createJourney } from '../src/core/journey.js';
import { scenes } from '../src/scenes/index.js';
import { theme } from '../src/theme.js';
import { TIERS } from '../src/core/quality.js';

const scene = standardChecks(delivered, 'delivered', network, 0);
const v = new THREE.Vector3();

test('delivered runs 0 to 1 over the last stretch only', () => {
  expect(scene.delivered(0.8)).toBe(0); expect(scene.delivered(0.85)).toBe(0); expect(scene.delivered(1)).toBe(1);
});
test('parcel arrives in the van, then goes to the door', () => {
  scene.update(0.2, 0); expect(scene.parcel(0.2, v).distanceTo(worldPos(scene.van, scene.van.userData.parcelSlot))).toBeLessThan(0.01);
  expect(scene.parcel(0.9, v).distanceTo(scene.door)).toBeLessThan(0.05); expect(scene.parcel(1, v).distanceTo(scene.door)).toBeLessThan(0.05);
});
test('receiver waits with hands out, then waves once it is delivered', () => {
  scene.update(0.6, 0); expect(scene.receiver.visible).toBe(true); expect(scene.waving.visible).toBe(false);
  scene.update(0.95, 0); expect(scene.receiver.visible).toBe(false); expect(scene.waving.visible).toBe(true);
});
test('whole journey: at the very end the parcel has turned the delivered colour', () => {
  const stage = { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), tier: TIERS.high, portrait: false, onTier() {} };
  stage.scene.fog = new THREE.Fog(0xffffff, 40, 190);
  const sky = { night: 0, update() {}, registerNight(m) { return m; } };
  const journey = createJourney({ stage, sky, theme, scenes });
  journey.setProgress(1); journey.frame(0);
  expect(`#${journey.parcel.body.material.emissive.getHexString()}`).toBe(theme.colors.ok);
  journey.setProgress(0.855); journey.frame(0);
  expect(stage.scene.fog.far).toBeGreaterThan(600);
  journey.setProgress(0.95); journey.frame(0);
  expect(stage.scene.fog.far).toBe(190);
});
