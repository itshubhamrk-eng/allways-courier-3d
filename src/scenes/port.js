// Scene 7: sea freight. The parcel comes down from the flight to the quay, a gantry crane sets its container on a ship,
// and the ship sails for the sunrise.
import * as THREE from 'three';
import { arc, clamp01, ss } from '../core/math.js';
import { seeded } from './scenery.js';
import { AIRPORT_END_X, FLIGHT } from './airport.js';
import { CONTAINER } from '../vehicles/index.js';

const SPEED = FLIGHT.speedPerP * 0.11;                              // plane keeps its cruise speed across the scene join
const LEAVE = 0.05, LAND = 0.3, SET = 0.7, SAIL = 90, DRAFT = 1.4;
const QX = AIRPORT_END_X + 190, QUAY_TOP = 1.2, QUAY_EDGE = 6;
export const PORT_QUAY_X = QX;

const sailed = (t) => SAIL * Math.pow(clamp01((t - SET) / (1 - SET)), 2);

export default {
  id: 'port',
  build({ theme, tier, sky, kit, vehicles }) {
    const { paint, matte, glow, metal } = kit.materials, { box, mesh, strip, roundedBox } = kit.primitives;
    const group = new THREE.Group(), rnd = seeded(707), hi = tier.density > 0.5;
    const brand = paint(theme.colors.brand), ink = paint(theme.colors.ink), steel = metal(0x8b919c, { roughness: 0.5 }), yellow = paint(0xf2c230);

    // sea, and the quay standing in it
    const sea = mesh(new THREE.PlaneGeometry(530, 1200), new THREE.MeshStandardMaterial({ color: 0x1f6fa8, roughness: 0.3, metalness: 0 }), QX + 155, 0.3, 0); sea.rotation.x = -Math.PI / 2; sea.castShadow = false; group.add(sea);
    group.add(box(150, QUAY_TOP, 140, matte(0x9a9ca3), QX - 5, QUAY_TOP / 2, QUAY_EDGE - 70));
    group.add(box(150, 0.3, 0.6, yellow, QX - 5, QUAY_TOP + 0.15, QUAY_EDGE - 0.5));
    for (let x = QX - 70; x <= QX + 60; x += 13) group.add(roundedBox(0.7, 0.6, 0.7, 0.2, ink, x, QUAY_TOP + 0.3, QUAY_EDGE - 1.6));     // bollards

    const plane = vehicles.createPlane(theme, tier); group.add(plane);
    const ship = vehicles.createShip(theme, tier); group.add(ship);
    const SLOT = ship.userData.parcelSlot, SZ = QUAY_EDGE + ship.userData.width / 2 + 1.2, SHIP_X = QX - SLOT.x;
    ship.position.set(SHIP_X, -DRAFT, SZ);

    // two ship-to-shore gantry cranes
    const TOP = 30, cranes = [QX, QX + 2 * (CONTAINER.length + 0.5)].map((x) => {
      const g = new THREE.Group(); g.userData.seeThrough = true; g.position.x = x; group.add(g);
      for (const dx of [-6, 6]) { g.add(box(1, TOP, 1, brand, dx, QUAY_TOP + TOP / 2, QUAY_EDGE - 3), box(1, TOP, 1, brand, dx, QUAY_TOP + TOP / 2, QUAY_EDGE - 19), box(0.8, 0.8, 16, brand, dx, QUAY_TOP + 12, QUAY_EDGE - 11)); }
      g.add(box(13, 1.2, 1.2, brand, 0, QUAY_TOP + TOP, QUAY_EDGE - 3), box(13, 1.2, 1.2, brand, 0, QUAY_TOP + TOP, QUAY_EDGE - 19));
      g.add(box(1.6, 1.4, 62, ink, 0, QUAY_TOP + TOP + 1.2, QUAY_EDGE + 6), box(4, 3, 4, paint(0xe8ebf2), 3, QUAY_TOP + TOP + 3.2, QUAY_EDGE - 14));
      const trolley = new THREE.Group(); g.add(trolley);
      const cab = box(3, 1.2, 3, yellow, 0, QUAY_TOP + TOP - 0.2, 0), cable = box(0.1, 1, 0.1, steel, 0, 0, 0), spreader = box(CONTAINER.length, 0.25, CONTAINER.width, yellow, 0, 0, 0);
      trolley.add(cab, cable, spreader);
      const lamp = sky.registerNight(glow(0xfff4d6, 0.3), 2); const f = box(1.2, 0.3, 1.2, lamp, 0, QUAY_TOP + TOP + 0.3, QUAY_EDGE + 30); f.castShadow = false; g.add(f);
      return { trolley, cable, spreader, set(z, y) { trolley.position.z = z; spreader.position.y = y; const top = QUAY_TOP + TOP - 0.8; cable.scale.y = Math.max(0.1, top - y); cable.position.y = (top + y) / 2; } };
    });

    // container yard and sheds behind the cranes
    const cols = [theme.colors.ink, '#2f7f86', '#b9552f', '#d9a441', theme.colors.brand, '#7a8794'];
    const lists = cols.map(() => []);
    for (let bx = 0; bx < Math.round(16 * tier.density); bx++) for (let bz = 0; bz < 4; bz++) {
      const high = 1 + Math.floor(rnd() * 4);
      for (let k = 0; k < high; k++) lists[Math.floor(rnd() * cols.length)].push([QX - 66 + bx * (CONTAINER.length + 0.6) + (bx > 7 ? 14 : 0), QUAY_TOP + CONTAINER.height * (k + 0.5), QUAY_EDGE - 30 - bz * (CONTAINER.width + 2.2)]);
    }
    const geo = new THREE.BoxGeometry(CONTAINER.length, CONTAINER.height - 0.06, CONTAINER.width), dm = new THREE.Object3D();
    lists.forEach((list, i) => { if (!list.length) return; const inst = new THREE.InstancedMesh(geo, paint(cols[i], { roughness: 0.7 }), list.length); list.forEach((p, k) => { dm.position.set(...p); dm.updateMatrix(); inst.setMatrixAt(k, dm.matrix); }); inst.castShadow = inst.receiveShadow = true; inst.computeBoundingSphere(); group.add(inst); });
    if (hi) { group.add(roundedBox(60, 12, 26, 0.3, paint(0xdfe3ea, { roughness: 0.8 }), QX - 20, QUAY_TOP + 6, QUAY_EDGE - 90), box(60.6, 1.2, 26.6, brand, QX - 20, QUAY_TOP + 12.4, QUAY_EDGE - 90)); }

    // the container being loaded, a second one looping on the other crane, and the wake
    const Q = new THREE.Vector3(QX, QUAY_TOP + CONTAINER.height / 2, QUAY_EDGE - 8);
    const quayBox = box(CONTAINER.length, CONTAINER.height, CONTAINER.width, new THREE.MeshStandardMaterial({ color: theme.colors.brand, transparent: true, opacity: 0.3, depthWrite: false }), 0, 0, 0);
    quayBox.castShadow = false; quayBox.userData.seeThrough = true; group.add(quayBox);
    const other = box(CONTAINER.length, CONTAINER.height, CONTAINER.width, paint('#2f7f86', { roughness: 0.7 }), 0, 0, 0); other.userData.seeThrough = true; group.add(other);
    const wake = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    wake.rotation.x = -Math.PI / 2; wake.position.y = 0.36; group.add(wake);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(26, 40), new THREE.MeshBasicMaterial({ color: 0xffc27a, fog: false, transparent: true, opacity: 0 })); sun.rotation.y = -Math.PI / 2 + 0.5; group.add(sun);
    const quayLight = new THREE.PointLight(0xfff0d0, 0, 90, 1.1); quayLight.position.set(QX, 24, QUAY_EDGE + 14); group.add(quayLight);

    const A = new THREE.Vector3(AIRPORT_END_X + SPEED * LEAVE + plane.userData.parcelSlot.x, FLIGHT.altitude + plane.userData.parcelSlot.y, FLIGHT.z);
    const onShip = new THREE.Vector3(), S0 = new THREE.Vector3(SHIP_X + SLOT.x, SLOT.y - DRAFT, SZ + SLOT.z), probe = new THREE.Vector3();
    function parcel(t, out) {
      if (t <= LEAVE) return out.set(AIRPORT_END_X + SPEED * t + plane.userData.parcelSlot.x, A.y, A.z);
      if (t <= LAND) return out.lerpVectors(A, Q, ss(LEAVE, LAND, t));
      if (t < SET) return arc(Q, S0, ss(LAND + 0.04, SET, t), 13, out);
      return out.copy(onShip.copy(S0).setX(S0.x + sailed(t)));
    }
    return {
      group, ship, plane, wake, liftBox: quayBox, carriers: [ship, plane],
      cameraKeys: [
        { t: 0, offset: [-20, 5, 30], look: [-2, -2, 0] },
        { t: 0.06, offset: [-20, 6, 32], look: [0, -3, 0] },
        { t: 0.3, offset: [-18, 9, 44], look: [2, 4, 0] },
        { t: 0.5, offset: [-14, 4, 52], look: [0, -3, 0] },
        { t: 0.7, offset: [-26, 6, 50], look: [4, -4, 0] },
        { t: 1, offset: [-52, 9, 48], look: [16, -4, 0] },
      ],
      update(t, time) {
        const night = sky.night, x = SHIP_X + sailed(t);
        plane.position.set(AIRPORT_END_X + SPEED * t, FLIGHT.altitude, FLIGHT.z); plane.userData.setGear(0); plane.userData.setDoor(0); plane.userData.setGlass(1 - ss(0.04, 0.1, t)); plane.userData.setNight(Math.max(night, 0.35));
        ship.position.x = x; ship.position.y = -DRAFT + Math.sin(time * 0.8) * 0.08; ship.userData.roll(x - SHIP_X + time * 3 * clamp01((t - SET) * 20)); ship.userData.setNight(Math.max(night, 0.25));
        parcel(t, probe);
        const hold = t < LAND + 0.04 ? Q : probe;                 // the container waits on the quay for the parcel
        quayBox.visible = t < SET; quayBox.position.copy(hold);
        cranes[0].set(t < SET ? hold.z : S0.z, (t < SET ? hold.y : 20) + CONTAINER.height / 2 + (t < LAND ? 10 * (1 - ss(LAND - 0.06, LAND + 0.03, t)) : 0) + 0.15);
        const loop = (time * 0.12) % 1, up = Math.sin(Math.PI * loop), oz = QUAY_EDGE - 8 + (SZ - QUAY_EDGE + 8) * ss(0.15, 0.85, loop);
        other.position.set(QX + 2 * (CONTAINER.length + 0.5), QUAY_TOP + CONTAINER.height / 2 + 4 + up * 14, oz); cranes[1].set(oz, other.position.y + CONTAINER.height / 2 + 0.15);
        const moving = ss(SET, SET + 0.1, t);
        wake.material.opacity = 0.5 * moving; wake.position.set(x - ship.userData.length / 2 - 16 * moving, 0.36, SZ); wake.scale.set(8 + 44 * moving, ship.userData.width * (0.8 + 0.5 * moving), 1);
        sun.material.opacity = ss(0.55, 0.85, t) * (1 - ss(0.92, 1, t)) * (1 - night);   // gone by the end, so the map view above never sees it sun.position.set(x + 330, 10, SZ - 40);
        quayLight.intensity = night * 80;
      },
      parcel,
    };
  },
};
