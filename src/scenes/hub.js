// Scene 3: sorting hub. The van unloads onto a belt, the parcel rides through an open-fronted hall under a scanner
// and comes out the far end into a long-haul truck.
import * as THREE from 'three';
import { arc, clamp01, polyline, ss } from '../core/math.js';
import { LANE_Z, ROAD_Z, street, lamp, seeded } from './scenery.js';
import { CITY_END_X } from './city.js';

const VAN_STOP = CITY_END_X + 27, TRUCK_X = VAN_STOP + 30.9, PULL_OUT = 14;
export const HUB_END_X = TRUCK_X + PULL_OUT;
const X0 = VAN_STOP - 4.6, X1 = TRUCK_X + 10.5;            // hall from X0 to X1
const FRONT_Z = 1, BELT_Z = -7, BELT_TOP = 1.0, RIDE_Y = BELT_TOP + 0.25;
const IN_X = VAN_STOP + 1.8, OUT_X = TRUCK_X - 3.5, SCAN_X = (IN_X + OUT_X) / 2;
const UNLOAD = [0.2, 0.28], BELT = [0.28, 0.78], LOAD = [0.78, 0.88], LEAVE = 0.9;

const vanX = (t) => CITY_END_X + 27 * (1 - Math.pow(1 - clamp01(t / UNLOAD[0]), 2));
const truckX = (t) => TRUCK_X + PULL_OUT * Math.pow(clamp01((t - LEAVE) / (1 - LEAVE)), 2);
const PATH = [new THREE.Vector3(IN_X, RIDE_Y, 2.2), new THREE.Vector3(IN_X, RIDE_Y, BELT_Z), new THREE.Vector3(OUT_X, RIDE_Y, BELT_Z), new THREE.Vector3(OUT_X, RIDE_Y, 2.2)];

export default {
  id: 'hub',
  build({ theme, tier, sky, kit, vehicles }) {
    const { paint, matte, glow, metal } = kit.materials, { box, roundedBox, strip, cyl } = kit.primitives;
    const group = new THREE.Group();
    const hi = tier.density > 0.5, rnd = seeded(77);
    const brand = paint(theme.colors.brand, { roughness: 0.5 }), ink = paint(theme.colors.ink, { roughness: 0.6 }), steel = metal(0x8f96a3, { roughness: 0.5 }), wall = paint(0xe9ebf2, { roughness: 0.9 });
    const W = X1 - X0, CX = (X0 + X1) / 2, DEPTH = 18, BACK = FRONT_Z - DEPTH, H = 8;

    group.add(street(CITY_END_X + 6, HUB_END_X + 6));
    group.add(strip(W + 16, DEPTH + 10, matte(0x9a9ca3), CX, 0.012, FRONT_Z - DEPTH / 2 - 3, 0.02));            // yard
    group.add(strip(W, DEPTH, matte(0xc9ccd3), CX, 0.05, FRONT_Z - DEPTH / 2, 0.1));                             // hall floor

    // shell: back wall, side walls, roof, front fascia on pillars. The front is open so the street can see in.
    group.add(box(W, H, 0.4, wall, CX, H / 2, BACK), box(0.4, H, DEPTH, wall, X0, H / 2, FRONT_Z - DEPTH / 2), box(0.4, H, DEPTH, wall, X1, H / 2, FRONT_Z - DEPTH / 2));
    group.add(box(W + 1, 0.4, DEPTH + 1, paint(0xd5d8e0), CX, H + 0.2, FRONT_Z - DEPTH / 2));
    group.add(box(W + 1, 1.5, 0.5, brand, CX, H - 0.55, FRONT_Z + 0.2), box(W + 1, 0.4, 0.6, ink, CX, H - 1.5, FRONT_Z + 0.2));
    for (let x = X0; x <= X1 + 0.1; x += W / 5) { const p = box(0.5, H - 1.3, 0.5, ink, x, (H - 1.3) / 2, FRONT_Z + 0.2); p.userData.seeThrough = true; group.add(p); }
    const signMap = kit.textTexture(`${theme.logoText} HUB`, { w: 1024, h: 160, bg: theme.colors.ink, fg: theme.colors.paper, accent: theme.colors.brand, font: 108 });
    const signGlow = kit.textTexture(`${theme.logoText} HUB`, { w: 1024, h: 160, bg: '#000000', fg: '#ffffff', font: 108 });
    const signMat = sky.registerNight(new THREE.MeshStandardMaterial({ map: signMap, emissive: 0xffffff, emissiveMap: signGlow, emissiveIntensity: 0 }), 1.1);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.2), signMat); sign.position.set(CX, H + 1.75, FRONT_Z + 0.48); group.add(sign);
    group.add(box(14.6, 2.7, 0.4, ink, CX, H + 1.75, FRONT_Z + 0.25));

    // ceiling lights: always on, this is a night shift
    const tube = glow(0xeaf2ff, 1.6);
    for (const x of [X0 + W * 0.2, CX, X1 - W * 0.2]) {
      for (const z of [-4, -11]) { const s = box(6, 0.1, 0.4, tube, x, H - 0.1, z); s.castShadow = false; group.add(s); }
      const l = new THREE.PointLight(0xeaf2ff, 55, 28, 1.5); l.position.set(x, H - 1.2, BELT_Z + 1.5); group.add(l);
    }

    // belts
    const beltMat = matte(0x23262f), rail = brand;
    function belt(x0, x1, z, along = 'x') {
      const len = Math.abs(x1 - x0), mid = (x0 + x1) / 2, g = new THREE.Group();
      const top = box(len, 0.16, 1.2, beltMat, 0, BELT_TOP - 0.08, 0), under = box(len, 0.5, 1.0, steel, 0, BELT_TOP - 0.45, 0);
      g.add(top, under, box(len, 0.12, 0.08, rail, 0, BELT_TOP + 0.06, 0.62), box(len, 0.12, 0.08, rail, 0, BELT_TOP + 0.06, -0.62));
      for (let d = -len / 2 + 0.6; d < len / 2; d += 3) g.add(box(0.14, BELT_TOP - 0.7, 0.9, steel, d, (BELT_TOP - 0.7) / 2, 0));
      if (along === 'z') { g.rotation.y = Math.PI / 2; g.position.set(z, 0, mid); } else g.position.set(mid, 0, z);
      group.add(g); return g;
    }
    belt(IN_X - 0.8, OUT_X + 0.8, BELT_Z);
    belt(2.8, BELT_Z + 0.6, IN_X, 'z'); belt(2.8, BELT_Z + 0.6, OUT_X, 'z');
    const lanes = hi ? [-11.5, -15] : [-11.5];
    lanes.forEach((z) => belt(X0 + 3, X1 - 3, z));

    // boxes riding the background belts
    const cartons = [paint(0xc79a62, { roughness: 0.9 }), paint(0xb88a55, { roughness: 0.9 }), paint(0xd9b27c, { roughness: 0.9 }), brand];
    const riders = [];
    const perLane = Math.round(8 * tier.density);
    lanes.forEach((z, lane) => { for (let i = 0; i < perLane; i++) {
      const s = 0.4 + rnd() * 0.3, m = roundedBox(s * 1.3, s, s, 0.03, cartons[Math.floor(rnd() * cartons.length)], 0, BELT_TOP + s / 2, z + (rnd() - 0.5) * 0.3);
      group.add(m); riders.push({ m, offset: (i / perLane) * (W - 7) + rnd() * 1.5, dir: lane ? -1 : 1 });
    } });

    // scanner arch over the main belt
    const scanner = glow(0x39d98a, 0.3);
    const arch = new THREE.Group(); arch.userData.seeThrough = true; arch.position.set(SCAN_X, 0, BELT_Z); group.add(arch);
    arch.add(box(0.2, 2.6, 0.2, ink, 0, 1.3, 0.9), box(0.2, 2.6, 0.2, ink, 0, 1.3, -0.9), box(0.3, 0.3, 2.1, ink, 0, 2.6, 0));
    const bar = box(0.12, 0.12, 1.7, scanner, 0, 2.4, 0); bar.castShadow = false; arch.add(bar);
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), new THREE.MeshBasicMaterial({ color: 0x39d98a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    beam.rotation.y = Math.PI / 2; beam.position.y = 1.72; arch.add(beam);

    // racking along the back wall
    if (hi) {
      const rackBoxes = [];
      for (let x = X0 + 2.5; x < X1 - 6; x += 4.4) {
        for (const y of [0.1, 2.2, 4.3]) group.add(box(4, 0.12, 1.3, steel, x + 2, y + 0.06, BACK + 1.2));
        for (const dx of [0, 4]) group.add(box(0.12, 6, 0.12, brand, x + dx, 3, BACK + 0.6), box(0.12, 6, 0.12, brand, x + dx, 3, BACK + 1.8));
        for (const y of [0.22, 2.32, 4.42]) for (let k = 0; k < 3; k++) if (rnd() < 0.8) rackBoxes.push([x + 0.8 + k * 1.2, y + 0.45, BACK + 1.2]);
      }
      const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, 0.9, 1.0), cartons[0], rackBoxes.length), d = new THREE.Object3D();
      rackBoxes.forEach((p, i) => { d.position.set(...p); d.updateMatrix(); inst.setMatrixAt(i, d.matrix); }); inst.castShadow = inst.receiveShadow = true; inst.computeBoundingBox(); inst.computeBoundingSphere(); group.add(inst);
    }

    // forklift shuttling at the far end, and two people on the line
    const fork = new THREE.Group(); group.add(fork);
    fork.add(roundedBox(1.9, 0.9, 1.2, 0.15, brand, 0, 0.75, 0), roundedBox(0.8, 0.9, 1.1, 0.1, ink, -0.5, 1.6, 0), box(0.12, 2.6, 0.12, steel, 1.0, 1.5, 0.45), box(0.12, 2.6, 0.12, steel, 1.0, 1.5, -0.45));
    fork.add(box(1.2, 0.07, 0.14, steel, 1.6, 0.5, 0.35), box(1.2, 0.07, 0.14, steel, 1.6, 0.5, -0.35), roundedBox(1.1, 0.9, 1.1, 0.04, cartons[2], 1.7, 1.0, 0));
    for (const [x, z] of [[0.6, 0.6], [0.6, -0.6], [-0.6, 0.6], [-0.6, -0.6]]) { const w = cyl(0.3, 0.3, 0.24, matte(0x15171d), x, 0.3, z, 12); w.rotation.x = Math.PI / 2; fork.add(w); }
    const staff = [kit.person({ pose: 'stand', jacket: theme.colors.brand, skin: '#c68658' }), kit.person({ pose: 'wave', jacket: theme.colors.brand, skin: '#e0a57a' })];
    staff[0].position.set(SCAN_X - 6, 0.1, BELT_Z - 1.5); staff[0].rotation.y = -Math.PI / 2;
    staff[1].position.set(SCAN_X + 7, 0.1, BELT_Z - 1.6); staff[1].rotation.y = -Math.PI / 2 + 0.3;
    group.add(...staff);

    const bulb = sky.registerNight(glow(0xfff0c8, 0), 2.5);
    for (let x = CITY_END_X + 10; x < X0 - 3; x += 8) group.add(lamp(x, bulb));
    group.add(lamp(HUB_END_X - 2, bulb));

    const van = vehicles.createVan(theme, tier); van.position.z = LANE_Z; group.add(van);
    const truck = vehicles.createTruck(theme, tier); truck.position.z = LANE_Z; group.add(truck);

    const inVan = new THREE.Vector3(), inTruck = new THREE.Vector3(), probe = new THREE.Vector3();
    function parcel(t, out) {
      inVan.copy(van.userData.parcelSlot); inVan.x += vanX(t); inVan.z += LANE_Z;
      inTruck.copy(truck.userData.parcelSlot); inTruck.x += truckX(t); inTruck.z += LANE_Z;
      if (t <= UNLOAD[0]) return out.copy(inVan);
      if (t < UNLOAD[1]) return arc(inVan, PATH[0], (t - UNLOAD[0]) / (UNLOAD[1] - UNLOAD[0]), 1.6, out);
      if (t < BELT[1]) return polyline(PATH, (t - BELT[0]) / (BELT[1] - BELT[0]), out);
      if (t < LOAD[1]) return arc(PATH[3], inTruck, (t - LOAD[0]) / (LOAD[1] - LOAD[0]), 2.4, out);
      return out.copy(inTruck);
    }
    return {
      group, van, truck, scanner, scannerX: SCAN_X, beltZ: BELT_Z, carriers: [van, truck],
      cameraKeys: [
        { t: 0, offset: [-6, 4.6, 14], look: [-1, 0.5, 0] },
        { t: 0.2, offset: [-5, 3.6, 12], look: [1.5, 0.4, -1] },
        { t: 0.3, offset: [-4, 3.2, 10.5], look: [1, 0.2, -2] },
        { t: 0.4, offset: [-2.5, 2.4, 7.5], look: [1.5, 0.3, 0] },
        { t: 0.58, offset: [2.5, 2.0, 7], look: [-1.5, 0.3, 0] },
        { t: 0.72, offset: [3, 2.6, 8], look: [-1, 0.3, 0] },
        { t: 0.8, offset: [-3, 3.6, 12], look: [1, 0.5, 0] },
        { t: 0.9, offset: [-6, 3.8, 12.5], look: [-1, 0.5, 0] },
        { t: 1, offset: [-9, 4.2, 13], look: [-2.5, 0.6, 0] },
      ],
      update(t, time) {
        const night = sky.night, vx = vanX(t), tx = truckX(t);
        van.position.x = vx; van.userData.roll(vx); van.userData.setNight(night); van.userData.setGlass(1 - ss(0.36, 0.42, t));
        truck.position.x = tx; truck.userData.roll(tx); truck.userData.setNight(night); truck.userData.setGlass(ss(0.74, 0.8, t));
        parcel(t, probe);
        const near = Math.exp(-Math.pow((Math.abs(probe.x - SCAN_X) + Math.abs(probe.z - BELT_Z)) / 1.1, 2));
        scanner.emissiveIntensity = 0.3 + 3.2 * near; beam.material.opacity = 0.5 * near;
        const span = W - 7;
        for (const r of riders) { const d = (((time * 1.6 * r.dir + r.offset) % span) + span) % span; r.m.position.x = X0 + 3.5 + d; }
        fork.position.set(X1 - 5, 0, -6 - 4 * (0.5 + 0.5 * Math.sin(time * 0.6))); fork.rotation.y = -Math.PI / 2;
        staff.forEach((s) => s.userData.animate(time));
      },
      parcel,
    };
  },
};
