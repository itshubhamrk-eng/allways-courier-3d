import * as THREE from 'three';
import { lerp } from '../core/math.js';
import { paint, glow, glass, metal } from '../kit/materials.js';
import { roundedBox, wheel, box, cyl } from '../kit/primitives.js';
import { detailed, finish, logoBothSides } from './base.js';

/** Long-haul truck: tractor cab pulling a box trailer that can fade to glass. Faces +X. */
export function createTruck(theme, tier) {
  const g = new THREE.Group(); g.name = 'truck';
  const hi = detailed(tier);
  const brand = paint(theme.colors.brand, { roughness: 0.35 }), ink = paint(theme.colors.ink, { roughness: 0.5 }), dark = paint(0x1d2029, { roughness: 0.85 }), win = glass();
  const trailerMat = paint(theme.colors.paper, { roughness: 0.35, transparent: true });
  const R = 0.5;
  const wheels = [];
  for (const x of [3.55, 1.75, 0.65, -2.9, -3.95]) for (const z of [-1.05, 1.05]) { const w = wheel(R, 0.34); w.position.set(x, R, z); g.add(w); wheels.push({ group: w, radius: R }); }

  g.add(roundedBox(3.9, 0.3, 1.5, 0.08, dark, 2.4, 0.78, 0));                             // tractor frame
  g.add(roundedBox(6.9, 0.24, 1.9, 0.06, dark, -1.3, 0.98, 0));                           // trailer frame
  const trailer = roundedBox(6.9, 2.7, 2.44, 0.08, trailerMat, -1.3, 2.46, 0); trailer.name = 'trailer'; g.add(trailer);
  g.add(roundedBox(6.92, 0.34, 2.46, 0.05, brand, -1.3, 1.28, 0));                        // trailer skirt band
  g.add(roundedBox(2.05, 2.5, 2.36, 0.3, brand, 3.55, 2.1, 0));                           // cab
  g.add(roundedBox(1.7, 0.5, 2.2, 0.2, brand, 3.3, 3.5, 0));                              // roof fairing
  const ws = roundedBox(0.08, 0.95, 2.0, 0.03, win, 4.56, 2.55, 0); ws.rotation.z = -0.1; g.add(ws);
  for (const z of [-1.19, 1.19]) g.add(roundedBox(0.8, 0.75, 0.03, 0.012, win, 3.9, 2.6, z));
  g.add(roundedBox(0.18, 0.4, 2.4, 0.07, dark, 4.56, 0.8, 0));                            // bumper
  const headMat = glow(0xfff3c4, 1), tailMat = glow(0xff2a2a, 0.6), markerMat = glow(0xffb347, 0.4);
  for (const z of [-0.85, 0.85]) {
    const h = roundedBox(0.07, 0.2, 0.4, 0.03, headMat, 4.6, 1.2, z); h.castShadow = false; g.add(h);
    const t = roundedBox(0.06, 0.2, 0.34, 0.02, tailMat, -4.77, 1.3, z); t.castShadow = false; g.add(t);
  }
  for (const z of [-0.8, -0.4, 0, 0.4, 0.8]) { const m = box(0.06, 0.06, 0.12, markerMat, 4.12, 3.78, z); m.castShadow = false; g.add(m); }
  const logos = logoBothSides(g, theme, 4.6, 1.15, -1.3, 2.7, 1.22);
  const spot = new THREE.SpotLight(0xfff0c8, 0, 46, 0.5, 0.6, 1.2); spot.position.set(4.7, 1.2, 0); spot.target.position.set(20, 0, 0); g.add(spot, spot.target);

  if (hi) {
    for (const z of [-1.23, 1.23]) {
      for (let x = -4.4; x <= 1.9; x += 0.9) g.add(box(0.05, 2.5, 0.02, paint(0xdfe3ea), x, 2.46, z));   // trailer ribs
      g.add(roundedBox(0.1, 0.42, 0.2, 0.04, dark, 4.3, 2.6, z * 1.1));                   // mirrors
      g.add(roundedBox(1.3, 0.3, 0.08, 0.06, dark, 3.55, 1.12, z * 0.94));                // front arches
      g.add(roundedBox(1.6, 0.5, 0.5, 0.08, metal(0x8f96a3), 1.2, 0.9, z * 0.72));        // fuel tanks
      const m = box(6.8, 0.05, 0.03, markerMat, -1.3, 1.07, z); m.castShadow = false; g.add(m);          // side marker strip
    }
    for (const z of [-0.95, 0.95]) g.add(cyl(0.07, 0.07, 1.9, metal(), 2.45, 2.6, z, 10));  // exhaust stacks
    g.add(roundedBox(0.06, 0.7, 1.6, 0.02, dark, 4.6, 1.75, 0));                          // grille
    for (const y of [1.5, 1.66, 1.82, 1.98]) g.add(box(0.07, 0.03, 1.5, metal(), 4.61, y, 0));
    g.add(box(0.03, 2.5, 0.03, dark, -4.76, 2.46, 0));                                    // rear door split
    for (const z of [-0.6, 0.6]) g.add(box(0.04, 2.2, 0.04, metal(), -4.77, 2.46, z));    // door lock bars
    g.add(roundedBox(0.06, 0.5, 2.3, 0.02, dark, -4.74, 0.86, 0));                        // underrun bar
    g.add(roundedBox(0.4, 0.3, 1.5, 0.05, dark, 2.6, 1.1, 0));                            // fifth wheel
  }
  finish(g, { tier, wheels, lights: [[headMat, 1, 3], [tailMat, 0.6, 2.4], [markerMat, 0.4, 2.2]], spots: [[spot, 70]], parcelSlot: new THREE.Vector3(-1.3, 1.36, 0) });
  g.userData.setGlass = (a) => {
    trailerMat.opacity = lerp(1, 0.2, a); trailerMat.depthWrite = a < 0.5;
    for (const m of logos) m.opacity = lerp(1, 0.55, a);
  };
  g.userData.carrierBody = trailer;
  return g;
}
