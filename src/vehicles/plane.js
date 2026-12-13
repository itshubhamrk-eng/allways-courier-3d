import * as THREE from 'three';
import { lerp } from '../core/math.js';
import { paint, glow, glass, metal } from '../kit/materials.js';
import { roundedBox, wheel, box, cyl, mesh } from '../kit/primitives.js';
import { detailed, finish, logoBothSides } from './base.js';

function flat(points, depth) {           // top-view outline [x, z] extruded to a slab of the given thickness
  const s = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, z)));
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);              // shape y -> world z, thickness -> down
  return geo;
}

/** Twin-engine cargo plane. Faces +X, wheels on y = 0 with gear down. */
export function createPlane(theme, tier) {
  const g = new THREE.Group(); g.name = 'plane';
  const hi = detailed(tier);
  const brand = paint(theme.colors.brand, { roughness: 0.4 }), ink = paint(theme.colors.ink, { roughness: 0.45 }), dark = paint(0x20232e, { roughness: 0.8 });
  const hullMat = paint(theme.colors.paper, { roughness: 0.3, transparent: true, side: THREE.DoubleSide });
  const CY = 3.3;                         // fuselage centre height

  const profile = [[0.02, -15], [0.35, -14.6], [0.9, -13], [1.55, -10], [1.95, -6], [2.0, 9], [1.85, 11.6], [1.4, 13.4], [0.8, 14.5], [0.02, 15]].map(([r, y]) => new THREE.Vector2(r, y));
  const fuseGeo = new THREE.LatheGeometry(profile, 28); fuseGeo.rotateZ(-Math.PI / 2);
  const fuselage = mesh(fuseGeo, hullMat, 0, CY, 0); fuselage.name = 'fuselage'; g.add(fuselage);
  g.add(roundedBox(1.3, 0.5, 1.7, 0.2, glass(), 12.55, CY + 0.95, 0));                    // cockpit glazing

  for (const s of [1, -1]) {
    g.add(mesh(flat([[3.4, 0], [-2.6, s * 13], [-4.6, s * 13], [-2.8, 0]], 0.3), hullMat, 0, CY - 0.5, 0));          // wing
    g.add(mesh(flat([[-11.2, 0], [-13.6, s * 4.6], [-14.7, s * 4.6], [-14, 0]], 0.2), hullMat, 0, CY + 0.7, 0));     // tailplane
    const eng = cyl(0.95, 0.85, 3.4, hullMat, 1.6, CY - 1.55, s * 5.2, 20); eng.rotation.z = Math.PI / 2; g.add(eng);
    const ring = cyl(1.0, 1.0, 0.5, brand, 3.1, CY - 1.55, s * 5.2, 20); ring.rotation.z = Math.PI / 2; g.add(ring);
    g.add(roundedBox(2.0, 0.7, 0.25, 0.08, hullMat, 1.2, CY - 0.85, s * 5.2));           // pylon
  }
  const finShape = new THREE.Shape([[-10.6, 0], [-14.2, 5.6], [-15.3, 5.6], [-14.2, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.3, bevelEnabled: false }); finGeo.translate(0, 0, -0.15);
  g.add(mesh(finGeo, brand, 0, CY + 1.2, 0));

  // cargo door on the +Z side, hinged at the top
  const hinge = new THREE.Group(); hinge.position.set(5.5, CY + 1.25, 1.9); g.add(hinge);
  hinge.add(roundedBox(3.4, 2.3, 0.1, 0.04, brand, 0, -1.15, 0.06));

  // landing gear
  const gear = new THREE.Group(); g.add(gear);
  const wheels = [];
  for (const [x, z, r] of [[11.2, 0, 0.5], [-1.2, 2.4, 0.62], [-1.2, -2.4, 0.62]]) {
    gear.add(cyl(0.11, 0.11, CY - 1.4 - r, metal(), x, (CY - 1.4 + r) / 2, z, 8));
    for (const dz of [-0.28, 0.28]) { const w = wheel(r, 0.26); w.position.set(x, r, z + dz); gear.add(w); wheels.push({ group: w, radius: r }); }
  }

  const navRed = glow(0xff2a2a, 0.6), navGreen = glow(0x30ff70, 0.6), beacon = glow(0xffffff, 0.6), landing = glow(0xfff3c4, 0.8);
  for (const [m, z] of [[navRed, -13], [navGreen, 13]]) { const n = box(0.3, 0.14, 0.14, m, -3.6, CY - 0.6, z); n.castShadow = false; g.add(n); }
  const b = box(0.2, 0.2, 0.2, beacon, -14.8, CY + 6.9, 0); b.castShadow = false; g.add(b);
  const ll = box(0.12, 0.2, 0.5, landing, 11.3, 1.6, 0); ll.castShadow = false; gear.add(ll);
  const logos = logoBothSides(g, theme, 7.2, 1.3, -4.6, CY + 0.35, 1.99);
  const cheat = [];
  for (const z of [-1, 1]) { const c = roundedBox(22, 0.16, 0.05, 0.02, brand, 0.5, CY - 0.55, z * 1.99); cheat.push(c); g.add(c); }

  if (hi) {
    for (const z of [-1, 1]) {
      for (let x = -9; x <= 10; x += 1.6) g.add(roundedBox(0.34, 0.26, 0.03, 0.012, glass(), x, CY + 0.9, z * 1.86));     // window line
      const winglet = roundedBox(1.5, 1.5, 0.14, 0.05, brand, -3.9, CY + 0.15, z * 13.02); winglet.rotation.x = -z * 0.25; winglet.rotation.z = 0.35; g.add(winglet);
      for (const x of [2.0, 0.6]) g.add(box(0.5, 0.05, 2.2, dark, x - 3.4, CY - 0.66, z * 8));                             // flap tracks
      const cone = cyl(0.02, 0.5, 0.9, dark, 3.5, CY - 1.55, z * 5.2, 12); cone.rotation.z = -Math.PI / 2; g.add(cone);     // spinner
    }
    g.add(roundedBox(1.0, 0.1, 0.8, 0.04, dark, 14.2, CY + 0.2, 0));                      // nose radome line
    g.add(box(0.06, 0.6, 0.06, metal(), 6, CY + 2.25, 0));                                // antenna
    g.add(box(0.06, 0.5, 0.06, metal(), -2, CY + 2.2, 0));
    for (const [x, z] of [[11.2, 0], [-1.2, 2.4], [-1.2, -2.4]]) gear.add(roundedBox(0.9, 0.08, 0.9, 0.03, dark, x, CY - 1.42, z));  // gear doors
  }
  finish(g, { tier, wheels, lights: [[navRed, 0.6, 3], [navGreen, 0.6, 3], [beacon, 0.6, 3], [landing, 0.8, 3.5]], parcelSlot: new THREE.Vector3(5.5, CY - 0.6, 0) });
  g.userData.setGear = (a) => { gear.visible = a > 0.02; gear.scale.y = Math.max(a, 0.02); gear.position.y = (1 - a) * (CY - 1.4); };
  g.userData.setDoor = (a) => { hinge.rotation.x = -a * 1.9; };
  g.userData.setGlass = (a) => { hullMat.opacity = lerp(1, 0.28, a); hullMat.depthWrite = a < 0.5; for (const m of logos) m.opacity = lerp(1, 0.5, a); };
  g.userData.carrierBody = fuselage;
  g.userData.centreY = CY;
  return g;
}
