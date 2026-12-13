// Scene 9: delivered. Bright morning, a different door. Van arrives, a courier walks the parcel up the path, it turns green in the right hands.
import * as THREE from 'three';
import { arc, clamp01, polyline, ss } from '../core/math.js';
import { LANE_Z, street, tree, hedge } from './scenery.js';
import { TOWN_X, VAN_START_X } from './network.js';

const VAN_STOP = TOWN_X - 5, ARRIVE = 0.3, HANDED = 0.45, AT_DOOR = 0.78, GIVEN = 0.85;
const vanX = (t) => VAN_START_X + (VAN_STOP - VAN_START_X) * (1 - Math.pow(1 - clamp01(t / ARRIVE), 2));

export default {
  id: 'delivered',
  build({ theme, tier, sky, kit, vehicles }) {
    const { paint, matte } = kit.materials, { box, roundedBox, mesh } = kit.primitives;
    const group = new THREE.Group(), X = TOWN_X;
    group.add(street(X - 80, X + 60));

    // the house: different from the first one, so it reads as somewhere else
    const house = new THREE.Group(); house.position.set(X, 0, -2); group.add(house);
    house.add(roundedBox(7, 3.6, 5, 0.1, paint(0xdcecf5, { roughness: 0.9 }), 0, 1.8, 0), box(7.6, 0.3, 5.6, paint(0x4b6a8a), 0, 3.75, 0));
    house.add(roundedBox(4.4, 2.6, 4.2, 0.1, paint(0xeaf3f8, { roughness: 0.9 }), -1.2, 5.1, -0.2), box(5, 0.3, 4.8, paint(0x4b6a8a), -1.2, 6.5, -0.2));
    house.add(roundedBox(1.1, 2.1, 0.12, 0.04, paint(theme.colors.brand), 0.2, 1.05, 2.52), roundedBox(0.08, 0.08, 0.08, 0.03, paint(0xffffff, { metalness: 0.8, roughness: 0.2 }), 0.6, 1.05, 2.62));
    const win = kit.materials.glass ? kit.materials.glass() : paint(0x9cc9ff);
    for (const [x, y] of [[-2.2, 1.9], [2.3, 1.9], [-2.2, 5.2], [-0.2, 5.2]]) house.add(roundedBox(1.3, 1.1, 0.1, 0.04, win, x, y, y > 4 ? 1.92 : 2.52), box(1.5, 0.1, 0.2, paint(0xffffff), x, y - 0.6, y > 4 ? 1.96 : 2.56));
    house.add(roundedBox(2.2, 0.22, 1.3, 0.05, matte(0xcfc8bb), 0.2, 0.11, 3.1), box(1.2, 0.04, 1.3, matte(0xcfc8bb), 0.2, 0.03, 3.95));
    const white = paint(0xffffff), posts = [];
    for (let x = -7; x <= 7.01; x += 0.8) if (Math.abs(x - 0.2) > 1.1) posts.push(x);
    const picket = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.6, 0.1), white, posts.length), d = new THREE.Object3D();
    posts.forEach((x, i) => { d.position.set(X + x, 0.3, 1.5); d.updateMatrix(); picket.setMatrixAt(i, d.matrix); }); picket.castShadow = true; group.add(picket);
    const trees = [[-8, -1, 1.2], [6.5, 0, 1.1], [-13, -4, 1.5], [11, -3, 1.3], [17, 0.4, 1], [-19, 0.2, 1.1], [-4, -7, 1.5], [3, -8, 1.3], [24, -3, 1.4], [-27, -2, 1.2]];
    trees.slice(0, Math.ceil(trees.length * tier.density)).forEach(([x, z, s]) => group.add(tree(X + x, z, s)));
    if (tier.density > 0.5) {
      group.add(hedge(X - 4.6, 0.6, 3.4), hedge(X + 4.4, 0.6, 3));
      for (const [x, z, c] of [[-2.4, 0.9, 0xffd36b], [-2.9, 1.0, 0xffffff], [2.6, 0.9, 0xff8fb1], [3.1, 1.0, 0xffd36b]]) group.add(mesh(new THREE.IcosahedronGeometry(0.16, 0), matte(c, { flatShading: true }), X + x, 0.25, z));
    }
    for (const [x, c, r] of [[-15, 0xf3e3c8, 0x9a5b3c], [14, 0xf5e9d9, 0xc8492f], [-28, 0xe6eef2, 0x4b6a8a], [26, 0xf0e4d0, 0x6b7a4a]]) {
      group.add(roundedBox(5.4, 3, 4.4, 0.1, paint(c, { roughness: 0.9 }), X + x, 1.5, -3.2));
      const roof = mesh(new THREE.ConeGeometry(4.5, 1.9, 4), matte(r, { flatShading: true }), X + x, 3.95, -3.2); roof.rotation.y = Math.PI / 4; group.add(roof);
      group.add(roundedBox(1.1, 1.0, 0.1, 0.04, win, X + x - 1.2, 1.7, -0.98), roundedBox(0.9, 1.9, 0.1, 0.04, paint(0x6b4a34), X + x + 1.0, 0.95, -0.98));
    }

    const van = vehicles.createVan(theme, tier); van.position.z = LANE_Z; group.add(van);
    const courier = kit.person({ pose: 'hand', jacket: theme.colors.brand, skin: '#8d5a3b' }); group.add(courier);
    const receiver = kit.person({ pose: 'receive', jacket: '#6a4c93', skin: '#e0a57a' }), waving = kit.person({ pose: 'wave', jacket: '#6a4c93', skin: '#e0a57a' });
    for (const p of [receiver, waving]) { p.position.set(X + 0.2, 0.22, 0.7); p.rotation.y = -Math.PI / 2; group.add(p); }

    const door = new THREE.Vector3(X + 0.2, 1.12, 1.2);
    const WALK = [new THREE.Vector3(X - 3.2, 0.14, 3.0), new THREE.Vector3(X + 0.2, 0.14, 2.95), new THREE.Vector3(X + 0.2, 0.2, 2.0)];
    const HOLD = WALK.map((w, i) => new THREE.Vector3(w.x + (i < 2 ? 0.42 : 0), w.y + 1.05, w.z - (i < 2 ? 0 : 0.42)));
    const inVan = new THREE.Vector3(), feet = new THREE.Vector3();
    return {
      group, van, door, receiver, waving, carriers: [van, courier, receiver, waving],
      delivered: (t) => ss(GIVEN, 1, t),
      cameraKeys: [
        { t: 0, offset: [-9, 4.5, 15], look: [3, 0.5, 0] },
        { t: 0.3, offset: [-3, 3, 11], look: [2.5, 0.4, 0] },
        { t: 0.55, offset: [5, 2.6, 9.5], look: [0, 0.2, 0] },
        { t: 0.85, offset: [3.4, 1.7, 7], look: [-0.9, 0.5, 0] },
        { t: 1, offset: [5.5, 2.6, 9.5], look: [-1.2, 0.9, 0] },
      ],
      update(t, time) {
        const x = vanX(t);
        van.position.x = x; van.userData.roll(x); van.userData.setNight(sky.night); van.userData.setGlass(1 - ss(0.4, 0.5, t));
        const u = ss(HANDED, AT_DOOR, t);
        polyline(WALK, u, feet); courier.position.copy(feet); courier.position.y += Math.abs(Math.sin(u * 40)) * 0.04 * (u > 0 && u < 1 ? 1 : 0);
        courier.rotation.y = (Math.PI / 2) * ss(0.6, 0.78, u);
        const done = t >= GIVEN + 0.03;
        receiver.visible = !done; waving.visible = done;
        courier.userData.animate(time); receiver.userData.animate(time); waving.userData.animate(time);
      },
      parcel(t, out) {
        inVan.copy(van.userData.parcelSlot); inVan.x += vanX(t); inVan.z += LANE_Z;
        if (t <= ARRIVE) return out.copy(inVan);
        if (t < HANDED) return arc(inVan, HOLD[0], ss(ARRIVE, HANDED, t), 1.2, out);
        if (t < AT_DOOR) return polyline(HOLD, ss(HANDED, AT_DOOR, t), out);
        if (t < GIVEN) return arc(HOLD[2], door, ss(AT_DOOR, GIVEN, t), 0.25, out);
        return out.copy(door);
      },
    };
  },
};
