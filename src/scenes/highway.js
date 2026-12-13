// Scene 4: surface transport. Deep night on the highway: a convoy of trucks, the last one carrying the parcel.
import * as THREE from 'three';
import { ss } from '../core/math.js';
import { LANE_Z, ROAD_Z, street, seeded } from './scenery.js';
import { HUB_END_X } from './hub.js';

const CRUISE = 220, BOOST = 300;                                  // speed in world units per unit t: 220 at both ends, 520 mid-scene
const run = (t) => CRUISE * t + BOOST * (t / 2 - Math.sin(2 * Math.PI * t) / (4 * Math.PI));
export const HIGHWAY_LENGTH = run(1);
export const HIGHWAY_END_X = HUB_END_X + HIGHWAY_LENGTH;
const FAR_Z = -5;                                                 // opposing carriageway, behind the median

export default {
  id: 'highway',
  build({ theme, tier, sky, kit, vehicles }) {
    const { paint, matte, glow, metal } = kit.materials, { box, mesh, strip } = kit.primitives;
    const group = new THREE.Group(), rnd = seeded(404);
    const x0 = HUB_END_X + 6, x1 = HIGHWAY_END_X + 6, len = x1 - x0, FAR_END = HIGHWAY_END_X - 60;

    group.add(street(x0, x1, { pavements: false }));
    const far = street(x0 - 20, FAR_END, { pavements: false }); far.position.z = FAR_Z - ROAD_Z; group.add(far);

    // crash barriers: near edge, median, and posts with reflectors
    const steel = metal(0xaab0bb, { roughness: 0.45 });
    for (const z of [ROAD_Z + 3.3, 0.5]) group.add(box(len, 0.3, 0.08, steel, (x0 + x1) / 2, 0.62, z));
    const reflect = sky.registerNight(glow(0xff7a3d, 0.4), 2.2);
    const n = Math.floor(len / 6), posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.8, 0.1), steel, n * 2), caps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.16, 0.12), reflect, n * 2), d = new THREE.Object3D();
    for (let i = 0; i < n; i++) [ROAD_Z + 3.3, 0.5].forEach((z, k) => {
      d.position.set(x0 + i * 6, 0.4, z); d.updateMatrix(); posts.setMatrixAt(i * 2 + k, d.matrix);
      d.position.y = 0.86; d.updateMatrix(); caps.setMatrixAt(i * 2 + k, d.matrix);
    });
    group.add(posts, caps);

    // hills on the far side; the last one swallows the end of the opposing road
    const hillMat = [matte(0x3c6b45, { flatShading: true }), matte(0x356040, { flatShading: true }), matte(0x44734a, { flatShading: true })];
    const hills = Math.round(26 * tier.density);
    for (let i = 0; i < hills; i++) {
      const r = 14 + rnd() * 22, h = mesh(new THREE.IcosahedronGeometry(r, 1), hillMat[i % 3], x0 + (i + rnd()) * (len / hills), -r * 0.45, -26 - r - rnd() * 50);
      h.scale.y = 0.55 + rnd() * 0.3; h.castShadow = false; group.add(h);
    }
    const portal = mesh(new THREE.IcosahedronGeometry(6.5, 1), hillMat[1], FAR_END + 4, -1.5, FAR_Z - 1); portal.castShadow = false; group.add(portal);

    // distance boards on the far verge
    const boards = [['AIRPORT 40', 0.3], ['RAIL YARD 12', 0.72], ['PORT 180', 0.5]];
    const boardGlow = [];
    boards.forEach(([text, at]) => {
      const map = kit.textTexture(text, { w: 512, h: 160, bg: '#1d6b45', fg: '#ffffff', font: 84 });
      const m = sky.registerNight(new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 }), 0.55); boardGlow.push(m);
      const x = x0 + len * at, sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2), m); sign.position.set(x, 5.2, -9.4); group.add(sign);
      group.add(box(6.7, 2.3, 0.12, paint(0x145236), x, 5.2, -9.5), box(0.2, 4.2, 0.2, steel, x - 2.6, 2.1, -9.5), box(0.2, 4.2, 0.2, steel, x + 2.6, 2.1, -9.5));
    });

    // moonlight that travels with the convoy, so the road never goes black
    const moon = new THREE.PointLight(0x7f96ff, 0, 60, 1.2); group.add(moon);

    const truck = vehicles.createTruck(theme, tier); truck.position.z = LANE_Z; group.add(truck);
    const convoy = [vehicles.createTruck(theme, tier), vehicles.createTruck(theme, tier)];
    convoy.forEach((c) => { c.position.z = LANE_Z; group.add(c); });
    // far ahead at first, closed up mid-scene, then pulling on to queue beyond the rail yard
    const gap = [(t) => 17 + 70 * (1 - ss(0, 0.3, t)) + 13 * ss(0.8, 1, t), (t) => 34 + 110 * (1 - ss(0, 0.35, t)) + 13 * ss(0.8, 1, t)];
    const oncoming = Array.from({ length: Math.round(5 * tier.density) + 1 }, (_, i) => { const v = i % 2 ? vehicles.createVan(theme, tier) : vehicles.createTruck(theme, tier); v.rotation.y = Math.PI; v.position.z = FAR_Z - 1.4; group.add(v); return v; });
    const LOOP = FAR_END - x0 - 30;

    const slot = new THREE.Vector3();
    return {
      group, truck, convoy, carriers: [truck],
      cameraKeys: [
        { t: 0, offset: [-9, 4.2, 13], look: [-2.5, 0.6, 0] },
        { t: 0.22, offset: [10, 1.7, 7.5], look: [-3, 0.6, 0] },
        { t: 0.5, offset: [14, 2.4, 9], look: [4, 0.8, 0] },
        { t: 0.78, offset: [-10, 6.5, 17], look: [3, 0.5, 0] },
        { t: 1, offset: [-8, 4.6, 14], look: [-1, 0.6, 0] },
      ],
      update(t, time) {
        const night = sky.night, x = HUB_END_X + run(t);
        truck.position.x = x; truck.userData.roll(x); truck.userData.setNight(night); truck.userData.setGlass(1);
        convoy.forEach((c, i) => { c.position.x = x + gap[i](t); c.userData.roll(c.position.x); c.userData.setNight(night); });
        oncoming.forEach((v, i) => {
          const along = (((i * LOOP / oncoming.length - time * 16 - t * 260) % LOOP) + LOOP) % LOOP;
          v.position.x = x0 + along; v.userData.roll(-v.position.x); v.userData.setNight(night);
        });
        moon.position.set(x + 4, 11, LANE_Z + 7); moon.intensity = night * 34;
      },
      parcel(t, out) { slot.copy(truck.userData.parcelSlot); slot.x += HUB_END_X + run(t); slot.z += LANE_Z; return out.copy(slot); },
    };
  },
};
