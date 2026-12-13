// Scene 1: doorstep pickup. A rider arrives, the parcel hops from the door into the delivery box, the scooter rides off.
import * as THREE from 'three';
import { arc, clamp01, easeOut } from '../core/math.js';
import { LANE_Z, street, tree, hedge, windowGlow } from './scenery.js';

export const DOOR = new THREE.Vector3(0.2, 0.47, 1.25);
const ARRIVE = 0.45, LOADED = 0.7, STOP_X = 0.6, LEAVE = 20;
export const DOORSTEP_END_X = STOP_X + LEAVE;

const scooterX = (t) => (t < LOADED ? -18 + (STOP_X + 18) * easeOut(t / ARRIVE) : STOP_X + LEAVE * Math.pow(clamp01((t - LOADED) / (1 - LOADED)), 2));

export default {
  id: 'doorstep',
  build({ theme, tier, sky, kit, vehicles }) {
    const { paint, matte } = kit.materials, { box, roundedBox, mesh } = kit.primitives;
    const group = new THREE.Group();
    group.add(street(-60, DOORSTEP_END_X + 4));

    // house
    const house = new THREE.Group(); house.name = 'house'; house.position.set(0, 0, -2); group.add(house);
    house.add(roundedBox(6.4, 3.4, 5, 0.1, paint(0xfff1dc, { roughness: 0.9 }), 0, 1.7, 0));
    const roof = mesh(new THREE.ConeGeometry(5.2, 2.3, 4), matte(0xc8492f, { flatShading: true }), 0, 4.5, 0); roof.rotation.y = Math.PI / 4; house.add(roof);
    house.add(roundedBox(1.1, 2.1, 0.12, 0.04, paint(theme.colors.ink), 0.2, 1.05, 2.52));
    house.add(roundedBox(0.08, 0.08, 0.08, 0.03, paint(0xffd27a, { metalness: 0.8, roughness: 0.2 }), 0.6, 1.05, 2.62));
    const win = sky.registerNight(windowGlow(), 1.3);
    for (const x of [-1.9, 2.1]) {
      house.add(roundedBox(1.3, 1.1, 0.1, 0.04, win, x, 1.9, 2.52));
      house.add(box(1.5, 0.1, 0.2, paint(0xffffff), x, 1.3, 2.56));
    }
    house.add(roundedBox(2.2, 0.22, 1.3, 0.05, matte(0xcfc8bb), 0.2, 0.11, 3.1));          // doorstep
    house.add(box(1.2, 0.04, 1.3, matte(0xcfc8bb), 0.2, 0.03, 3.95));                       // path to the gate
    house.add(roundedBox(0.9, 0.9, 0.9, 0.1, paint(0xb9552f), 2.0, 4.3, -1.0));             // chimney
    const lantern = sky.registerNight(kit.materials.glow(0xffd9a0, 0), 2.5);
    const lanternMesh = roundedBox(0.16, 0.24, 0.16, 0.04, lantern, 1.0, 2.2, 2.62); lanternMesh.castShadow = false; house.add(lanternMesh);
    const customer = kit.person({ pose: 'receive', jacket: '#2f7f86', skin: '#c68658' });
    customer.position.set(1.25, 0.22, 3.05); customer.rotation.y = -Math.PI / 2 + 0.5; house.add(customer);

    // garden: picket fence with a gate gap in front of the door, hedges, trees on the far side only
    const white = paint(0xffffff);
    const posts = [];
    for (let x = -6; x <= 6.01; x += 0.8) if (Math.abs(x - 0.2) > 1.1) posts.push(x);
    const picket = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.72, 0.1), white, posts.length), d = new THREE.Object3D();
    posts.forEach((x, i) => { d.position.set(x, 0.36, 1.5); d.updateMatrix(); picket.setMatrixAt(i, d.matrix); });
    picket.castShadow = true; group.add(picket);
    group.add(box(5.0, 0.09, 0.07, white, -3.5, 0.52, 1.5), box(4.8, 0.09, 0.07, white, 3.8, 0.52, 1.5));
    group.add(roundedBox(0.3, 0.42, 0.24, 0.06, paint(theme.colors.brand), -1.25, 1.0, 1.5), box(0.08, 0.9, 0.08, white, -1.25, 0.45, 1.5));   // post box
    const trees = [[-7, -1, 1.3], [-11, 1, 1], [5.6, 0.2, 1.1], [9, -3, 1.4], [14, 0.3, 1], [18, -2.5, 1.3], [-15, -3, 1.5], [-20, 0.5, 1.1], [-4.5, -6, 1.6], [3, -7.5, 1.4]];
    trees.slice(0, Math.ceil(trees.length * tier.density)).forEach(([x, z, s]) => group.add(tree(x, z, s)));
    if (tier.density > 0.5) {
      group.add(hedge(-4.2, 0.6, 3), hedge(4.6, 0.6, 2.4));
      for (const [x, z, c] of [[-2.6, 0.9, 0xff8fb1], [-2.2, 1.0, 0xffd36b], [3.2, 0.9, 0xff8fb1], [3.7, 1.0, 0xffffff]]) group.add(mesh(new THREE.IcosahedronGeometry(0.16, 0), matte(c, { flatShading: true }), x, 0.25, z));
      group.add(roundedBox(1.6, 0.08, 0.5, 0.03, paint(0x8a5a3b), -4.4, 0.5, 2.0 - 2), box(0.1, 0.5, 0.4, paint(0x8a5a3b), -5.0, 0.25, 0), box(0.1, 0.5, 0.4, paint(0x8a5a3b), -3.8, 0.25, 0));   // bench
    }
    // neighbours further down the street, so the ride-off is not through empty land
    for (const [x, c] of [[13.5, 0xf3e3c8], [22.5, 0xe6eef2]]) {
      group.add(roundedBox(5, 3, 4.4, 0.1, paint(c, { roughness: 0.9 }), x, 1.5, -3.2));
      const r = mesh(new THREE.ConeGeometry(4.2, 1.9, 4), matte(x > 20 ? 0x4b6a8a : 0x9a5b3c, { flatShading: true }), x, 3.95, -3.2); r.rotation.y = Math.PI / 4; group.add(r);
      group.add(roundedBox(1.1, 1.0, 0.1, 0.04, win, x - 1.2, 1.7, -0.98), roundedBox(0.9, 1.9, 0.1, 0.04, paint(0x6b4a34), x + 1.0, 0.95, -0.98));
    }

    const scooter = vehicles.createScooter(theme, tier); scooter.position.z = LANE_Z; group.add(scooter);
    const slot = new THREE.Vector3();

    return {
      group, scooter, carriers: [scooter],
      cameraKeys: [
        { t: 0, offset: [7.5, 2.6, 9.5], look: [-1.2, 0.5, 0] },
        { t: ARRIVE, offset: [5.6, 2.3, 7.6], look: [-1.0, 0.4, 0] },
        { t: LOADED, offset: [4.6, 1.6, 8.4], look: [-1.2, 0.1, 0] },
        { t: 1, offset: [-1.5, 2.4, 10.5], look: [-1.5, 0, 0] },
      ],
      update(t, time) {
        const x = scooterX(t);
        scooter.position.x = x;
        scooter.userData.roll(x + 18);
        scooter.userData.setNight(sky.night);
        scooter.rotation.z = 0; scooter.position.y = 0;
        customer.userData.animate(time); scooter.userData.rider.userData.animate(time);
      },
      parcel(t, out) {
        slot.copy(scooter.userData.parcelSlot); slot.x += scooterX(t); slot.z += LANE_Z;
        if (t <= ARRIVE) return out.copy(DOOR);
        if (t < LOADED) return arc(DOOR, slot, (t - ARRIVE) / (LOADED - ARRIVE), 1.5, out);
        return out.copy(slot);
      },
    };
  },
};
