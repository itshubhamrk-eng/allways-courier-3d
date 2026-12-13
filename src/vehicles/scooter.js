import * as THREE from 'three';
import { paint, glow, metal } from '../kit/materials.js';
import { roundedBox, wheel, cyl } from '../kit/primitives.js';
import { person } from '../kit/people.js';
import { detailed, finish } from './base.js';

/** Delivery scooter with rider and an open-top delivery box. Faces +X. */
export function createScooter(theme, tier) {
  const g = new THREE.Group(); g.name = 'scooter';
  const hi = detailed(tier);
  const body = paint(theme.colors.paper, { roughness: 0.3 }), dark = paint(0x22242c, { roughness: 0.8 }), brand = paint(theme.colors.brand, { roughness: 0.45 });
  const R = 0.27;
  const wheels = [0.66, -0.62].map((x) => { const w = wheel(R, 0.14); w.position.set(x, R, 0); g.add(w); return { group: w, radius: R }; });

  g.add(roundedBox(1.0, 0.13, 0.36, 0.05, body, 0.02, 0.42, 0));                 // deck
  g.add(roundedBox(0.72, 0.44, 0.4, 0.12, body, -0.42, 0.66, 0));                // rear body
  g.add(roundedBox(0.66, 0.1, 0.36, 0.04, dark, -0.38, 0.93, 0));                // seat
  const shield = roundedBox(0.15, 0.86, 0.42, 0.07, body, 0.56, 0.84, 0); shield.rotation.z = -0.24; g.add(shield);
  g.add(roundedBox(0.36, 0.08, 0.2, 0.03, body, 0.66, 0.58, 0));                 // front mudguard
  const bar = cyl(0.025, 0.025, 0.74, dark, 0.68, 1.3, 0, 8); bar.rotation.x = Math.PI / 2; g.add(bar);
  const lampMat = glow(0xfff3c4, 1);
  const lamp = roundedBox(0.07, 0.15, 0.2, 0.03, lampMat, 0.72, 1.08, 0); lamp.castShadow = false; g.add(lamp);
  const tailMat = glow(0xff2a2a, 0.6);
  const tail = roundedBox(0.05, 0.08, 0.22, 0.02, tailMat, -0.79, 0.74, 0); tail.castShadow = false; g.add(tail);

  // delivery box, open on top so the parcel shows
  const bx = -0.86, by = 1.2, bw = 0.6;
  g.add(roundedBox(bw, 0.05, bw, 0.02, brand, bx, by - 0.24, 0));
  for (const [dx, dz, w, d] of [[-bw / 2, 0, 0.05, bw], [bw / 2, 0, 0.05, bw], [0, -bw / 2, bw, 0.05], [0, bw / 2, bw, 0.05]]) g.add(roundedBox(w, 0.5, d, 0.02, brand, bx + dx, by, dz));
  g.add(roundedBox(0.2, 0.12, 0.3, 0.03, dark, bx + 0.3, by - 0.3, 0));           // box bracket

  const rider = person({ pose: 'ride', jacket: theme.colors.brand, helmet: theme.colors.ink, detail: hi });
  rider.position.set(-0.46, 0.5, 0); g.add(rider);
  g.userData.rider = rider;

  if (hi) {
    for (const z of [-0.36, 0.36]) {
      const stalk = cyl(0.012, 0.012, 0.2, dark, 0.66, 1.4, z, 6); g.add(stalk);
      g.add(roundedBox(0.03, 0.09, 0.14, 0.02, metal(), 0.65, 1.5, z));           // mirrors
      const grip = cyl(0.035, 0.035, 0.12, dark, 0.68, 1.3, z * 0.95, 8); grip.rotation.x = Math.PI / 2; g.add(grip);
    }
    g.add(roundedBox(0.5, 0.05, 0.3, 0.02, dark, 0.05, 0.5, 0));                  // floor mat
    g.add(roundedBox(0.3, 0.07, 0.18, 0.03, body, -0.62, 0.58, 0));               // rear mudguard
    g.add(roundedBox(0.04, 0.2, 0.3, 0.015, brand, 0.64, 0.9, 0));                // brand stripe on shield
    const stand = cyl(0.02, 0.02, 0.3, metal(), -0.1, 0.24, 0.1, 6); stand.rotation.z = 0.5; g.add(stand);
    const exhaust = cyl(0.05, 0.05, 0.4, metal(), -0.5, 0.36, -0.22, 8); exhaust.rotation.z = Math.PI / 2; g.add(exhaust);
    g.add(roundedBox(0.02, 0.14, 0.2, 0.01, paint(0xffffff), -0.81, 0.62, 0));    // number plate
    for (const z of [-0.2, 0.2]) { const ind = roundedBox(0.05, 0.05, 0.06, 0.02, glow(0xffb347, 0.5), 0.7, 0.98, z); ind.castShadow = false; g.add(ind); }
    for (const x of [0.66, -0.62]) { const disc = cyl(0.13, 0.13, 0.17, metal(0x8f96a3), x, R, 0, 12); disc.rotation.x = Math.PI / 2; g.add(disc); }
    g.add(roundedBox(0.3, 0.03, 0.3, 0.01, dark, -0.38, 0.99, 0));                // seat stitch pad
  }
  for (const child of g.children) child.position.x += 0.13;                       // balance the vehicle on its origin
  return finish(g, { tier, wheels, lights: [[lampMat, 1, 3], [tailMat, 0.6, 2.2]], parcelSlot: new THREE.Vector3(bx + 0.13, by + 0.02, 0) });
}
