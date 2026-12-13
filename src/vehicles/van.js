import * as THREE from 'three';
import { lerp } from '../core/math.js';
import { paint, glow, glass, metal } from '../kit/materials.js';
import { roundedBox, wheel, box } from '../kit/primitives.js';
import { detailed, finish, logoBothSides } from './base.js';

/** City delivery van. Cargo body can fade to glass so the parcel is seen inside. Faces +X. */
export function createVan(theme, tier) {
  const g = new THREE.Group(); g.name = 'van';
  const hi = detailed(tier);
  const brand = paint(theme.colors.brand, { roughness: 0.35 }), dark = paint(0x20232e, { roughness: 0.8 }), win = glass();
  const cargoMat = paint(theme.colors.paper, { roughness: 0.3, transparent: true });
  const R = 0.4;
  const wheels = [[1.45, 0.88], [1.45, -0.88], [-1.35, 0.88], [-1.35, -0.88]].map(([x, z]) => { const w = wheel(R, 0.28); w.position.set(x, R, z); g.add(w); return { group: w, radius: R }; });

  g.add(roundedBox(4.5, 0.26, 1.86, 0.08, dark, 0.02, 0.56, 0));                          // chassis
  const cargo = roundedBox(2.95, 1.9, 1.96, 0.14, cargoMat, -0.76, 1.66, 0); cargo.name = 'cargo'; g.add(cargo);
  g.add(roundedBox(2.97, 0.3, 1.98, 0.06, brand, -0.76, 0.9, 0));                         // lower band
  g.add(roundedBox(1.42, 1.42, 1.9, 0.26, brand, 1.42, 1.4, 0));                          // cab
  g.add(roundedBox(0.62, 0.62, 1.84, 0.2, brand, 2.02, 1.0, 0));                          // bonnet
  const ws = roundedBox(0.08, 0.66, 1.56, 0.03, win, 2.06, 1.7, 0); ws.rotation.z = -0.38; g.add(ws);
  for (const z of [-0.96, 0.96]) g.add(roundedBox(0.7, 0.5, 0.03, 0.012, win, 1.5, 1.72, z));
  const headMat = glow(0xfff3c4, 1), tailMat = glow(0xff2a2a, 0.6);
  for (const z of [-0.62, 0.62]) {
    const h = roundedBox(0.07, 0.18, 0.34, 0.03, headMat, 2.33, 1.0, z); h.castShadow = false; g.add(h);
    const t = roundedBox(0.06, 0.34, 0.16, 0.02, tailMat, -2.25, 1.2, z * 1.4); t.castShadow = false; g.add(t);
  }
  g.add(roundedBox(0.12, 0.2, 1.9, 0.05, dark, 2.32, 0.6, 0));                            // front bumper
  const logos = logoBothSides(g, theme, 2.3, 0.62, -0.76, 1.85, 0.98);
  const spot = new THREE.SpotLight(0xfff0c8, 0, 34, 0.5, 0.6, 1.2); spot.position.set(2.35, 1.0, 0); spot.target.position.set(14, 0, 0); g.add(spot, spot.target);

  if (hi) {
    for (const z of [-1.06, 1.06]) {
      g.add(roundedBox(0.08, 0.2, 0.14, 0.03, brand, 1.98, 1.55, z));                     // mirrors
      g.add(roundedBox(0.16, 0.035, 0.03, 0.01, metal(), 1.2, 1.3, z * 0.905));           // door handles
      g.add(roundedBox(0.9, 0.2, 0.06, 0.05, dark, 1.45, 0.82, z * 0.86));                // wheel arches
      g.add(roundedBox(0.9, 0.2, 0.06, 0.05, dark, -1.35, 0.82, z * 0.9));
      g.add(box(0.012, 1.3, 0.012, dark, 0.74, 1.4, z * 0.9));                            // door shut line
    }
    g.add(roundedBox(0.05, 0.3, 1.2, 0.02, dark, 2.335, 0.98, 0));                        // grille
    for (const y of [0.9, 0.98, 1.06]) g.add(box(0.06, 0.02, 1.1, metal(), 2.34, y, 0));
    g.add(roundedBox(0.12, 0.2, 1.9, 0.05, dark, -2.24, 0.6, 0));                         // rear bumper
    g.add(box(0.02, 1.7, 0.02, dark, -2.245, 1.66, 0));                                   // rear door split
    g.add(roundedBox(0.02, 0.14, 0.4, 0.01, paint(0xffffff), 2.39, 0.62, 0));             // plates
    g.add(roundedBox(0.02, 0.14, 0.4, 0.01, paint(0xffffff), -2.31, 0.62, 0));
    g.add(roundedBox(2.6, 0.06, 1.5, 0.03, brand, -0.76, 2.63, 0));                       // roof rib
    const wiper = box(0.02, 0.3, 0.02, dark, 2.12, 1.55, 0.3); wiper.rotation.z = -0.38; g.add(wiper);
  }
  finish(g, { tier, wheels, lights: [[headMat, 1, 3], [tailMat, 0.6, 2.2]], spots: [[spot, 45]], parcelSlot: new THREE.Vector3(-0.76, 1.0, 0) });
  g.userData.setGlass = (a) => {
    cargoMat.opacity = lerp(1, 0.2, a); cargoMat.depthWrite = a < 0.5;
    for (const m of logos) m.opacity = lerp(1, 0.55, a);
  };
  g.userData.carrierBody = cargo;
  return g;
}
