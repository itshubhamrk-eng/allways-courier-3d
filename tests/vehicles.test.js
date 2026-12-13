import * as THREE from 'three';
import { createScooter, createVan, createTruck, createTrain, createPlane, createShip } from '../src/vehicles/index.js';
import { theme } from '../src/theme.js';
import { TIERS } from '../src/core/quality.js';

const fleet = [['scooter', createScooter, 1.9], ['van', createVan, 4.8], ['truck', createTruck, 9.5], ['train', createTrain, 48], ['plane', createPlane, 30], ['ship', createShip, 70]];
const meshCount = (o) => { let n = 0; o.traverse((c) => { if (c.isMesh) n++; }); return n; };
const snapshot = (o) => { o.updateMatrixWorld(true); const out = []; o.traverse((c) => out.push(...c.matrixWorld.elements.map((e) => +e.toFixed(6)))); return out; };

describe.each(fleet)('%s', (name, create, metres) => {
  const v = create(theme, TIERS.high);
  const box = new THREE.Box3().setFromObject(v), size = box.getSize(new THREE.Vector3());
  test('sits on the ground with its long axis on X', () => {
    expect(Math.abs(box.min.y)).toBeLessThan(0.03);
    expect(size.x).toBeGreaterThan(size.z);
  });
  test(`is about ${metres} m long and reports its length`, () => {
    expect(size.x).toBeGreaterThan(metres * 0.85); expect(size.x).toBeLessThan(metres * 1.15);
    expect(Math.abs(size.x - v.userData.length)).toBeLessThan(0.5);
  });
  test('is centred on its origin', () => { expect(Math.abs((box.min.x + box.max.x) / 2)).toBeLessThan(metres * 0.06); });
  test('has a parcel slot inside its body', () => { expect(box.containsPoint(v.userData.parcelSlot)).toBe(true); });
  test('roll is absolute, not additive', () => {
    v.userData.roll(1); const a = snapshot(v); v.userData.roll(1);
    expect(snapshot(v)).toEqual(a);
    v.userData.roll(2); expect(snapshot(v)).not.toEqual(a);
  });
  test('setNight raises light output', () => {
    const lit = () => { let s = 0; v.traverse((c) => { if (c.isMesh) s += c.material.emissiveIntensity || 0; if (c.isLight) s += c.intensity; }); return s; };
    v.userData.setNight(0); const day = lit(); v.userData.setNight(1);
    expect(lit()).toBeGreaterThan(day);
  });
  test('low tier is at most 60% of the high tier mesh count', () => {
    expect(meshCount(create(theme, TIERS.low))).toBeLessThanOrEqual(meshCount(v) * 0.6);
  });
});
test('van and truck cargo can turn to glass', () => {
  for (const create of [createVan, createTruck]) {
    const v = create(theme, TIERS.high);
    const faint = () => { let n = 0; v.traverse((c) => { if (c.isMesh && c.material.transparent && c.material.opacity < 0.3) n++; }); return n; };
    v.userData.setGlass(0); expect(faint()).toBe(0);
    v.userData.setGlass(1); expect(faint()).toBeGreaterThan(0);
  }
});
test('train, plane and ship expose their extra handles', () => {
  expect(createTrain(theme, TIERS.high).userData.containerSlot.isVector3).toBe(true);
  const plane = createPlane(theme, TIERS.high);
  expect(typeof plane.userData.setGear).toBe('function'); expect(typeof plane.userData.setDoor).toBe('function');
  expect(createShip(theme, TIERS.high).userData.containerSlots.length).toBeGreaterThanOrEqual(3);
});
