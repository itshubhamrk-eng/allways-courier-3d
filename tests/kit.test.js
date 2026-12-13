import * as THREE from 'three';
import { roundedBox, wheel, blobShadow, strip } from '../src/kit/primitives.js';
import { paint, glass, glow } from '../src/kit/materials.js';
import { textTexture } from '../src/kit/text-texture.js';
import { createParcel } from '../src/core/parcel.js';
import { theme } from '../src/theme.js';

const size = (o) => new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());

test('roundedBox has the asked outer size and casts shadows', () => {
  const m = roundedBox(2, 1, 1, 0.1, paint(0xffffff));
  const s = size(m);
  expect(s.x).toBeCloseTo(2, 3); expect(s.y).toBeCloseTo(1, 3); expect(s.z).toBeCloseTo(1, 3);
  expect(m.castShadow && m.receiveShadow).toBe(true);
});
test('wheel is 2r tall and turns about z', () => {
  const w = wheel(0.4, 0.3); const s = size(w);
  expect(s.y).toBeCloseTo(0.8, 2); expect(s.x).toBeCloseTo(0.8, 2); expect(s.z).toBeCloseTo(0.3, 1);
});
test('blobShadow lies flat and never writes depth', () => {
  const b = blobShadow(3, 2); const s = size(b);
  expect(s.y).toBeLessThan(0.01); expect(s.x).toBeCloseTo(3, 1); expect(b.material.depthWrite).toBe(false);
});
test('strip is a thin ground slab of the asked length', () => { expect(size(strip(10, 2, paint(0x333333))).x).toBeCloseTo(10, 3); });
test('materials', () => {
  expect(glow('#ff0000', 2).emissiveIntensity).toBe(2);
  expect(glass().roughness).toBeLessThan(0.2);
});
test('textTexture always returns a texture, even with no 2D canvas', () => { expect(textTexture('HI').isTexture).toBe(true); });
test('parcel glows in brand colour and turns to the ok colour when delivered', () => {
  const parcel = createParcel(theme);
  let lights = 0; parcel.group.traverse((o) => { if (o.isPointLight) lights++; });
  expect(lights).toBe(1);
  expect('#' + parcel.body.material.emissive.getHexString()).toBe(theme.colors.brand);
  parcel.setDelivered(1);
  expect('#' + parcel.body.material.emissive.getHexString()).toBe(theme.colors.ok);
  parcel.setDelivered(0);
  expect('#' + parcel.body.material.emissive.getHexString()).toBe(theme.colors.brand);
});
