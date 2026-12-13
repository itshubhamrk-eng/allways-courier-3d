// Scene 5: rail freight. A yard gantry lifts the container from the truck onto a wagon; the train crosses a river at first light.
import * as THREE from 'three';
import { arc, clamp01, ss } from '../core/math.js';
import { LANE_Z, ROAD_Z, street, tree, seeded } from './scenery.js';
import { HIGHWAY_END_X } from './highway.js';
import { CONTAINER } from '../vehicles/index.js';

const STOP_T = 0.12, LIFT = [0.12, 0.3], GO = 0.32, ARRIVE = 0.95;
const YARD_X = HIGHWAY_END_X + 12, TRACK_Z = -3, TRIP = 190;
const RIVER = [YARD_X + 60, YARD_X + 112];
export const RAIL_END_X = YARD_X + TRIP;
export const RAIL_TRACK_Z = TRACK_Z;

const truckX = (t) => HIGHWAY_END_X + 12 * (1 - Math.pow(1 - clamp01(t / STOP_T), 2));
const trip = (t) => { const u = clamp01((t - GO) / (ARRIVE - GO)); return TRIP * u * u * u * (u * (u * 6 - 15) + 10); };

export default {
  id: 'rail',
  build({ theme, tier, sky, kit, vehicles }) {
    const { paint, matte, glow, metal } = kit.materials, { box, mesh, strip } = kit.primitives;
    const group = new THREE.Group(), rnd = seeded(505), hi = tier.density > 0.5;
    const steel = metal(0x8b919c, { roughness: 0.5 }), brand = paint(theme.colors.brand), ink = paint(theme.colors.ink);

    const truck = vehicles.createTruck(theme, tier); truck.position.z = LANE_Z; group.add(truck);
    const train = vehicles.createTrain(theme, tier); train.position.z = TRACK_Z; group.add(train);
    const SLOT = train.userData.parcelSlot, TRUCK_SLOT = truck.userData.parcelSlot;
    const TRAIN_X = YARD_X + TRUCK_SLOT.x - SLOT.x;                   // wagon slot lines up with the stopped truck
    const L = train.userData.length, T0 = TRAIN_X - L / 2 - 12, T1 = TRAIN_X + TRIP + L / 2 + 30;

    // road ends in the yard
    group.add(street(HIGHWAY_END_X + 6, RIVER[0] - 6, { pavements: false }));
    group.add(strip(70, 30, matte(0x8c8e94), YARD_X - 4, 0.012, -2, 0.02));
    group.add(box(0.5, 1.0, 6.4, paint(0xf2c230), RIVER[0] - 5.6, 0.5, ROAD_Z));

    // track: ballast, two rails, sleepers
    group.add(strip(T1 - T0, 3.4, matte(0x6d6a66), (T0 + T1) / 2, 0.05, TRACK_Z, 0.1));
    for (const dz of [-0.75, 0.75]) group.add(box(T1 - T0, 0.14, 0.1, steel, (T0 + T1) / 2, 0.2, TRACK_Z + dz));
    const ns = Math.floor((T1 - T0) / 1.2), sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.1, 2.3), matte(0x4a3b30), ns), d = new THREE.Object3D();
    for (let i = 0; i < ns; i++) { d.position.set(T0 + i * 1.2, 0.12, TRACK_Z); d.updateMatrix(); sleepers.setMatrixAt(i, d.matrix); }
    group.add(sleepers);

    // yard gantry over road lane and track
    const GX = YARD_X + TRUCK_SLOT.x, gantry = new THREE.Group(); gantry.userData.seeThrough = true; gantry.position.x = GX; group.add(gantry);
    for (const dx of [-4.5, 4.5]) {
      gantry.add(box(0.5, 9.5, 0.5, brand, dx, 4.75, 9.4), box(0.5, 9.5, 0.5, brand, dx, 4.75, -6.6), box(0.6, 0.7, 17, brand, dx, 9.6, 1.4));
    }
    const trolley = new THREE.Group(); gantry.add(trolley);
    trolley.add(box(9.6, 0.5, 1.6, ink, 0, 9.3, 0));
    const cable = box(0.08, 1, 0.08, steel, 0, 0, 0), spreader = box(CONTAINER.length, 0.2, CONTAINER.width, paint(0xf2c230), 0, 0, 0); trolley.add(cable, spreader);
    const flood = sky.registerNight(glow(0xfff4d6, 0.2), 1.3); for (const dx of [-4.5, 4.5]) { const f = box(0.5, 0.2, 1.2, flood, dx, 9.2, 4); f.castShadow = false; gantry.add(f); }
    const yardLight = new THREE.PointLight(0xfff0d0, 0, 40, 1.3); yardLight.position.set(GX, 9, 2); group.add(yardLight);
    const liftBox = mesh(new THREE.BoxGeometry(CONTAINER.length, CONTAINER.height, CONTAINER.width), new THREE.MeshStandardMaterial({ color: theme.colors.brand, transparent: true, opacity: 0.25, depthWrite: false, roughness: 0.4 }), 0, 0, 0);
    liftBox.castShadow = false; liftBox.userData.seeThrough = true; group.add(liftBox);

    // stacked containers in the yard, behind the track
    const stackCols = [theme.colors.ink, '#2f7f86', '#b9552f', '#d9a441', theme.colors.brand].map((c) => paint(c, { roughness: 0.7 }));
    for (let i = 0; i < Math.round(14 * tier.density); i++) {
      const col = i % 5, high = 1 + Math.floor(rnd() * 3);
      for (let k = 0; k < high; k++) group.add(box(CONTAINER.length, CONTAINER.height - 0.06, CONTAINER.width, stackCols[Math.floor(rnd() * 5)], YARD_X - 28 + col * 6.6, CONTAINER.height * (k + 0.5), -9.5 - Math.floor(i / 5) * 3));
    }

    // river and truss bridge
    const RW = RIVER[1] - RIVER[0], RC = (RIVER[0] + RIVER[1]) / 2;
    const water = mesh(new THREE.PlaneGeometry(RW, 700), new THREE.MeshStandardMaterial({ color: 0x1d4f86, roughness: 0.35, metalness: 0 }), RC, 0.03, 0); water.rotation.x = -Math.PI / 2; water.castShadow = false; group.add(water);
    for (const x of RIVER) group.add(strip(3, 700, matte(0x6f8f5a), x, 0.06, 0, 0.12));
    const bridge = new THREE.Group(); bridge.userData.seeThrough = true; group.add(bridge);
    const B0 = RIVER[0] - 4, B1 = RIVER[1] + 4, bays = 10, bay = (B1 - B0) / bays, girder = paint(0x8a96b5, { roughness: 0.6 });
    for (const z of [TRACK_Z - 2.3, TRACK_Z + 2.3]) {
      bridge.add(box(B1 - B0, 0.5, 0.4, girder, (B0 + B1) / 2, 6.4, z), box(B1 - B0, 0.6, 0.5, girder, (B0 + B1) / 2, 0.3, z));
      for (let i = 0; i <= bays; i++) bridge.add(box(0.35, 6, 0.35, girder, B0 + i * bay, 3.3, z));
      for (let i = 0; i < bays; i++) { const m = box(Math.hypot(bay, 6), 0.26, 0.26, girder, B0 + (i + 0.5) * bay, 3.3, z); m.rotation.z = (i % 2 ? -1 : 1) * Math.atan2(6, bay); bridge.add(m); }
    }
    for (let i = 0; i <= bays; i++) bridge.add(box(0.3, 0.3, 4.6, girder, B0 + i * bay, 6.5, TRACK_Z));
    for (const x of [RIVER[0] + RW / 3, RIVER[0] + 2 * RW / 3]) group.add(box(3, 1.2, 7, matte(0x8d8f96), x, 0.3, TRACK_Z));
    const reflection = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffc98a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    reflection.rotation.x = -Math.PI / 2; reflection.position.set(0, 0.06, TRACK_Z + 6); group.add(reflection);

    const follow = new THREE.PointLight(0x9fb4ff, 0, 70, 1.1); group.add(follow);      // soft pre-dawn light that rides with the train

    // countryside and the airport siding
    const far = [...Array(Math.round(16 * tier.density))].map(() => [YARD_X + 20 + rnd() * (TRIP - 20), -10 - rnd() * 40, 0.9 + rnd() * 0.9]);
    far.filter(([x]) => x < RIVER[0] - 3 || x > RIVER[1] + 3).forEach(([x, z, s]) => group.add(tree(x, z, s)));
    const PX = TRAIN_X + TRIP + SLOT.x;
    group.add(strip(46, 3, matte(0xb9b4ab), PX, 0.2, TRACK_Z + 3.4, 0.4));
    if (hi) { group.add(box(30, 0.25, 3.4, ink, PX, 4.6, TRACK_Z + 3.4)); for (let x = -13; x <= 13; x += 6.5) { const p = box(0.25, 4.4, 0.25, steel, PX + x, 2.4, TRACK_Z + 4.8); p.userData.seeThrough = true; group.add(p); } }

    const onTruck = new THREE.Vector3(), onTrain = new THREE.Vector3(), probe = new THREE.Vector3();
    function parcel(t, out) {
      onTruck.copy(TRUCK_SLOT); onTruck.x += truckX(t); onTruck.z += LANE_Z;
      onTrain.copy(SLOT); onTrain.x += TRAIN_X + trip(t); onTrain.z += TRACK_Z;
      if (t <= LIFT[0]) return out.copy(onTruck);
      if (t < LIFT[1]) return arc(onTruck, onTrain, ss(0, 1, (t - LIFT[0]) / (LIFT[1] - LIFT[0])), 4.2, out);
      return out.copy(onTrain);
    }
    return {
      group, truck, train, liftBox, reflection, carriers: [truck, train],
      cameraKeys: [
        { t: 0, offset: [-8, 4.6, 14], look: [-1, 0.6, 0] },
        { t: 0.14, offset: [-9, 4.5, 16], look: [0, 2, -3] },
        { t: 0.3, offset: [-7, 4, 19], look: [1, 1.5, 0] },
        { t: 0.5, offset: [10, 2.6, 20], look: [-2, 1, 0] },
        { t: 0.68, offset: [-3, 2.2, 22], look: [0, 0.6, 0] },
        { t: 0.86, offset: [-12, 6, 20], look: [3, 0.6, 0] },
        { t: 1, offset: [-10, 5, 18], look: [4, 1, 0] },
      ],
      update(t, time) {
        const night = sky.night, tx = truckX(t), x = TRAIN_X + trip(t);
        truck.position.x = tx; truck.userData.roll(tx); truck.userData.setNight(night); truck.userData.setGlass(1 - ss(0.3, 0.36, t));
        train.position.x = x; train.userData.roll(x); train.userData.setNight(night); train.userData.setGlass(ss(0.26, 0.32, t));
        parcel(t, probe);
        const lifting = t > LIFT[0] && t < LIFT[1];
        liftBox.visible = lifting; liftBox.position.copy(probe);
        const hookZ = lifting ? probe.z : (t <= LIFT[0] ? LANE_Z : TRACK_Z), hookY = (lifting ? probe.y : 5.5) + CONTAINER.height / 2 + 0.1;
        trolley.position.z = hookZ; spreader.position.y = hookY; cable.scale.y = 9.1 - hookY; cable.position.y = (9.1 + hookY) / 2;
        yardLight.intensity = night * 20;
        follow.position.set(x + SLOT.x, 12, TRACK_Z + 12); follow.intensity = 26 + night * 30;
        const over = ss(RIVER[0] - 8, RIVER[0] + 6, x) * (1 - ss(RIVER[1] - 6, RIVER[1] + 8, x));
        reflection.material.opacity = 0.3 * over * (0.35 + 0.65 * night);
        reflection.position.x = x; reflection.scale.set(Math.min(L, RW) * 0.7, 4 + Math.sin(time * 1.3) * 0.4, 1);
      },
      parcel,
    };
  },
};
