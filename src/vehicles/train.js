import * as THREE from 'three';
import { lerp } from '../core/math.js';
import { paint, glow, glass, metal } from '../kit/materials.js';
import { roundedBox, box, mesh } from '../kit/primitives.js';
import { detailed, finish, logoBothSides } from './base.js';

const WHEEL_MAT = metal(0x3a3f4b, { roughness: 0.5 });
function railWheel(radius) {
  const w = mesh(new THREE.CylinderGeometry(radius, radius, 0.16, 16), WHEEL_MAT); w.rotation.x = Math.PI / 2;
  const g = new THREE.Group(); g.add(w); return g;
}

/** Freight train: locomotive and three container wagons. The first wagon's container carries the parcel. Faces +X. */
export function createTrain(theme, tier) {
  const g = new THREE.Group(); g.name = 'train';
  const hi = detailed(tier);
  const brand = paint(theme.colors.brand, { roughness: 0.4 }), ink = paint(theme.colors.ink, { roughness: 0.45 }), dark = paint(0x1b1e27, { roughness: 0.85 }), win = glass();
  const R = 0.46, wheels = [];
  const axle = (x) => { for (const z of [-0.78, 0.78]) { const w = railWheel(R); w.position.set(x, R, z); g.add(w); wheels.push({ group: w, radius: R }); } };

  // locomotive, 14 m, centred at x = 16.65
  const L = 16.65;
  g.add(roundedBox(13.6, 0.5, 2.7, 0.1, dark, L, 1.15, 0));
  g.add(roundedBox(13.2, 2.6, 2.8, 0.35, ink, L, 2.7, 0));
  g.add(roundedBox(13.3, 0.5, 2.84, 0.1, brand, L, 1.9, 0));                              // stripe
  g.add(roundedBox(2.6, 1.0, 2.6, 0.3, ink, L + 5.0, 4.0, 0));                            // cab roof block
  const ws = roundedBox(0.1, 0.9, 2.2, 0.04, win, L + 6.5, 3.35, 0); ws.rotation.z = -0.16; g.add(ws);
  for (const z of [-1.41, 1.41]) g.add(roundedBox(1.1, 0.7, 0.04, 0.02, win, L + 5.4, 3.35, z));
  const headMat = glow(0xfff3c4, 1), tailMat = glow(0xff2a2a, 0.5);
  for (const z of [-0.8, 0.8]) { const h = roundedBox(0.08, 0.22, 0.36, 0.03, headMat, L + 6.64, 1.85, z); h.castShadow = false; g.add(h); }
  const top = roundedBox(0.08, 0.2, 0.3, 0.03, headMat, L + 6.3, 4.4, 0); top.castShadow = false; g.add(top);
  for (const x of [L + 5.2, L + 4.0, L + 2.8, L - 2.8, L - 4.0, L - 5.2]) axle(x);
  logoBothSides(g, theme, 4.4, 0.9, L - 1.5, 3.0, 1.4, { bg: theme.colors.ink, fg: theme.colors.paper });
  const spot = new THREE.SpotLight(0xfff0c8, 0, 60, 0.45, 0.6, 1.2); spot.position.set(L + 6.7, 2.0, 0); spot.target.position.set(L + 26, 0, 0); g.add(spot, spot.target);

  // three wagons, 10.5 m each
  const centres = [3.8, -7.3, -18.4];
  const colours = [paint(theme.colors.brand, { roughness: 0.5, transparent: true }), paint(theme.colors.paper, { roughness: 0.5 }), ink];
  let parcelContainer = null;
  centres.forEach((cx, i) => {
    g.add(roundedBox(10.5, 0.3, 2.6, 0.06, dark, cx, 1.08, 0));
    const c = roundedBox(9.8, 2.6, 2.44, 0.06, colours[i], cx, 2.54, 0); c.name = `container-${i}`; g.add(c);
    if (i === 0) parcelContainer = c;
    for (const x of [cx + 3.9, cx + 2.8, cx - 2.8, cx - 3.9]) axle(x);
    g.add(box(0.7, 0.14, 0.2, dark, cx + 5.55, 1.05, 0));                                 // coupling
    if (hi) {
      for (const z of [-1.23, 1.23]) for (let x = cx - 4.4; x <= cx + 4.4; x += 1.1) g.add(box(0.06, 2.4, 0.02, paint(i === 1 ? 0xdfe3ea : 0x000000, { transparent: i !== 1, opacity: i === 1 ? 1 : 0.18 }), x, 2.54, z));
      g.add(box(0.03, 2.4, 0.03, dark, cx - 4.91, 2.54, 0));
      for (const x of [cx + 3.35, cx - 3.35]) g.add(roundedBox(2.2, 0.36, 2.0, 0.08, dark, x, 0.62, 0));   // bogies
    }
  });
  const t = roundedBox(0.06, 0.2, 0.3, 0.02, tailMat, -23.66, 1.3, 0); t.castShadow = false; g.add(t);
  if (hi) {
    for (const x of [L + 4.0, L - 4.0]) g.add(roundedBox(3.4, 0.4, 2.1, 0.08, dark, x, 0.62, 0));
    for (let x = L - 5; x <= L + 2; x += 1.4) g.add(roundedBox(0.9, 0.12, 1.6, 0.04, dark, x, 4.06, 0));  // roof vents
    for (const z of [-1.42, 1.42]) for (let x = L - 5.5; x <= L + 2.5; x += 2) g.add(roundedBox(1.2, 0.5, 0.03, 0.02, dark, x, 3.1 - 0.9, z));  // side grilles
    g.add(roundedBox(0.3, 0.5, 2.6, 0.08, brand, L + 6.75, 0.9, 0));                      // cow-catcher
    g.add(box(0.12, 0.5, 0.12, metal(), L - 3, 4.3, 0.6));                                // horn
  }
  const slot = new THREE.Vector3(centres[0], 2.0, 0);
  finish(g, { tier, wheels, lights: [[headMat, 1, 3.2], [tailMat, 0.5, 2]], spots: [[spot, 90]], parcelSlot: slot.clone() });
  g.userData.containerSlot = new THREE.Vector3(centres[0], 2.54, 0);
  g.userData.setGlass = (a) => { parcelContainer.material.opacity = lerp(1, 0.22, a); parcelContainer.material.depthWrite = a < 0.5; };
  g.userData.carrierBody = parcelContainer;
  return g;
}
