import * as THREE from 'three';
import { paint, glow, metal } from '../kit/materials.js';
import { roundedBox, box, cyl, mesh } from '../kit/primitives.js';
import { detailed, finish, logoBothSides } from './base.js';

export const CONTAINER = { length: 6.1, height: 2.6, width: 2.45 };

/** Container ship. Origin at the keel (y = 0); scenes sink it about 3 m into the water. Bow faces +X. */
export function createShip(theme, tier) {
  const g = new THREE.Group(); g.name = 'ship';
  const hi = detailed(tier);
  const brand = paint(theme.colors.brand, { roughness: 0.5 }), ink = paint(theme.colors.ink, { roughness: 0.5 }), white = paint(theme.colors.paper, { roughness: 0.5 }), dark = paint(0x1b1e27, { roughness: 0.85 });
  const H = 6.4;                                                                          // hull height

  const outline = [[-35, -5.6], [-35, 5.6], [20, 5.6], [29, 3.4], [35, 0], [29, -3.4], [20, -5.6]].map(([x, z]) => new THREE.Vector2(x, z));
  const hullGeo = new THREE.ExtrudeGeometry(new THREE.Shape(outline), { depth: H, bevelEnabled: false }); hullGeo.rotateX(-Math.PI / 2);
  g.add(mesh(hullGeo, ink, 0, 0, 0));
  const bootGeo = new THREE.ExtrudeGeometry(new THREE.Shape(outline.map((p) => p.clone().multiplyScalar(1.004))), { depth: 2.4, bevelEnabled: false }); bootGeo.rotateX(-Math.PI / 2);
  g.add(mesh(bootGeo, paint(0x8c2f24, { roughness: 0.7 }), 0, 0, 0));                    // red bottom paint
  g.add(box(54, 0.12, 10.6, dark, -7.5, H + 0.06, 0));                                    // deck

  // bridge at the stern
  g.add(roundedBox(7.5, 8.4, 9.6, 0.3, white, -29.5, H + 4.2, 0));
  g.add(roundedBox(8.2, 1.3, 11.6, 0.2, white, -29.3, H + 8.9, 0));                       // wheelhouse wings
  const winMat = glow(0xffe2a8, 0.15);
  const wins = roundedBox(0.1, 0.7, 10.6, 0.03, winMat, -25.2, H + 8.95, 0); wins.castShadow = false; g.add(wins);
  for (const y of [2.2, 4.4, 6.4]) { const w = roundedBox(0.1, 0.5, 8.2, 0.03, winMat, -25.74, H + y, 0); w.castShadow = false; g.add(w); }
  g.add(cyl(1.3, 1.5, 3.6, brand, -31.4, H + 11.3, 0, 16));                               // funnel
  g.add(cyl(1.34, 1.34, 0.7, ink, -31.4, H + 12.4, 0, 16));

  // container stacks: 7 bays, 3 across, up to 3 high; four top slots left empty for the cranes
  const { length: CL, height: CH, width: CW } = CONTAINER;
  const mats = [brand, white, paint(0x2f7f86, { roughness: 0.5 }), paint(theme.colors.ink, { roughness: 0.5 }), paint(0xd9a441, { roughness: 0.5 })];
  const lists = mats.map(() => []);
  const slots = [];
  let n = 0;
  for (let bay = 0; bay < 7; bay++) for (let row = -1; row <= 1; row++) {
    const x = -20 + bay * (CL + 0.5), z = row * (CW + 0.35);
    const open = (bay === 3 || bay === 4) && row >= 0;                                    // crane works these stacks
    const tiers = open ? 2 : 2 + ((bay * 7 + row * 3 + 9) % 2);
    for (let t = 0; t < tiers; t++) lists[(n++ * 7 + bay + t) % mats.length].push([x, H + 0.12 + CH / 2 + t * CH, z]);
    if (open) slots.push(new THREE.Vector3(x, H + 0.12 + CH / 2 + 2 * CH, z));
  }
  const geo = new THREE.BoxGeometry(CL, CH - 0.04, CW), dummy = new THREE.Object3D();
  lists.forEach((list, i) => {
    const inst = new THREE.InstancedMesh(geo, mats[i], list.length); inst.castShadow = inst.receiveShadow = true;
    list.forEach((p, k) => { dummy.position.set(...p); dummy.updateMatrix(); inst.setMatrixAt(k, dummy.matrix); });
    inst.computeBoundingBox(); inst.computeBoundingSphere(); g.add(inst);
  });
  logoBothSides(g, theme, 16, 2.0, -4, H - 1.5, 5.62, { bg: theme.colors.ink, fg: theme.colors.paper });

  const navRed = glow(0xff2a2a, 0.5), navGreen = glow(0x30ff70, 0.5), mastLight = glow(0xffffff, 0.5);
  for (const [m, z] of [[navRed, 5.9], [navGreen, -5.9]]) { const l = box(0.3, 0.3, 0.3, m, -28, H + 9.4, z); l.castShadow = false; g.add(l); }
  const ml = box(0.3, 0.3, 0.3, mastLight, -29.5, H + 13.2, 0); ml.castShadow = false; g.add(ml);

  // propeller: the ship's "wheel"; roll() spins it
  const prop = new THREE.Group(); prop.position.set(-35.2, 1.6, 0); g.add(prop);
  const hub = cyl(0.3, 0.3, 0.6, metal(0xb08d57), 0, 0, 0, 10); hub.rotation.z = Math.PI / 2; prop.add(hub);
  for (let i = 0; i < 4; i++) { const blade = roundedBox(0.12, 1.3, 0.5, 0.05, metal(0xb08d57), 0, 0, 0); blade.geometry.translate(0, 0.75, 0); blade.rotation.x = (i * Math.PI) / 2; prop.add(blade); }
  const spin = { get rotation() { return { set z(v) { prop.rotation.x = v; } }; } };

  if (hi) {
    g.add(cyl(0.12, 0.16, 3.6, metal(), -29.5, H + 11.3, 0, 8));                          // mast
    g.add(box(0.1, 0.1, 3.0, metal(), -29.5, H + 12.4, 0));
    g.add(roundedBox(1.6, 0.2, 0.5, 0.05, white, -27.6, H + 10.0, 0));                    // radar
    for (const z of [-4.4, 4.4]) g.add(roundedBox(3.2, 1.0, 1.3, 0.4, brand, -31.5, H + 2.0, z * 1.18));  // lifeboats
    for (let x = -34; x <= 20; x += 3) for (const z of [-5.5, 5.5]) g.add(box(0.08, 1.0, 0.08, white, x, H + 0.6, z));    // rail posts
    for (const z of [-5.5, 5.5]) g.add(box(54, 0.07, 0.07, white, -7, H + 1.1, z));
    g.add(cyl(0.14, 0.14, 4, metal(), 30.5, H + 2.1, 0, 8));                              // bow mast
    for (const z of [-2.6, 2.6]) g.add(roundedBox(1.4, 0.8, 1.0, 0.2, dark, 27, H + 0.5, z));               // winches
    g.add(roundedBox(0.6, 1.2, 0.3, 0.1, metal(0x55595f), 33.2, H - 1.4, 1.2));           // anchor
    for (let bay = 0; bay < 8; bay++) g.add(box(0.14, 0.14, 10.4, dark, -23.3 + bay * 6.6, H + 0.2, 0));    // hatch coamings
  }
  finish(g, { tier, wheels: [{ group: spin, radius: 1.4 }], lights: [[winMat, 0.15, 2.4], [navRed, 0.5, 3], [navGreen, 0.5, 3], [mastLight, 0.5, 3]], parcelSlot: slots[0].clone() });
  g.userData.containerSlots = slots;
  g.userData.deckY = H + 0.12;
  return g;
}
