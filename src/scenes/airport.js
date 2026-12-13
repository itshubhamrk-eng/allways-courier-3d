// Scene 6: air cargo. A loader takes the parcel from the train to the cargo door; take-off into first light, above the clouds.
import * as THREE from 'three';
import { arc, clamp01, ss } from '../core/math.js';
import { seeded } from './scenery.js';
import { RAIL_END_X, RAIL_TRACK_Z } from './rail.js';

const TRAIN_PARCEL = new THREE.Vector3(RAIL_END_X - 1.3, 2.0, RAIL_TRACK_Z);      // where the rail scene leaves the parcel
const P0 = RAIL_END_X + 62, PZ = 2;                                               // parked plane
const PICK = 0.06, DRIVE = 0.24, LOADED = 0.3, ROLL = 0.5, ROLL_LENGTH = 120, CRUISE = 1200, ALTITUDE = 60;
export const AIRPORT_END_X = P0 + ROLL_LENGTH + CRUISE * (1 - ROLL);
export const FLIGHT = { altitude: ALTITUDE, z: PZ, speedPerP: CRUISE / 0.13 };

const planeX = (t) => (t <= LOADED ? P0 : t <= ROLL ? P0 + ROLL_LENGTH * Math.pow((t - LOADED) / (ROLL - LOADED), 2) : P0 + ROLL_LENGTH + CRUISE * (t - ROLL));
const planeY = (t) => ALTITUDE * ss(ROLL, 0.85, t);
const pitch = (t) => 0.26 * Math.sin(Math.PI * clamp01((t - ROLL + 0.03) / 0.4));

export default {
  id: 'airport',
  build({ theme, tier, sky, kit, vehicles }) {
    const { paint, matte, glow, metal, glass } = kit.materials, { box, roundedBox, mesh, strip, cyl } = kit.primitives;
    const group = new THREE.Group(), rnd = seeded(606), hi = tier.density > 0.5;
    const brand = paint(theme.colors.brand), ink = paint(theme.colors.ink), steel = metal(0x9aa1ad, { roughness: 0.5 });

    // apron and runway
    const RUN0 = P0 - 40, RUN1 = P0 + 330;
    group.add(strip(150, 60, matte(0x8f9198), P0 - 30, 0.014, -6, 0.02));
    group.add(strip(RUN1 - RUN0, 16, matte(0x30333d), (RUN0 + RUN1) / 2, 0.03, PZ, 0.04));
    const nd = Math.floor((RUN1 - RUN0) / 12), dash = new THREE.InstancedMesh(new THREE.BoxGeometry(6, 0.02, 0.5), matte(0xd8d8d2), nd), d = new THREE.Object3D();
    for (let i = 0; i < nd; i++) { d.position.set(RUN0 + 6 + i * 12, 0.06, PZ); d.updateMatrix(); dash.setMatrixAt(i, d.matrix); } group.add(dash);
    const edge = sky.registerNight(glow(0xfff2c0, 0.6), 2.6), ne = Math.floor((RUN1 - RUN0) / 8), lights = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.22, 0.3), edge, ne * 2);
    for (let i = 0; i < ne; i++) [PZ - 8.6, PZ + 8.6].forEach((z, k) => { d.position.set(RUN0 + i * 8, 0.12, z); d.updateMatrix(); lights.setMatrixAt(i * 2 + k, d.matrix); }); group.add(lights);

    // terminal, hangar and tower on the far side
    const win = sky.registerNight(glow(0xbfe4ff, 0.25), 1.2);
    group.add(roundedBox(46, 7, 12, 0.3, paint(0xe8ebf2, { roughness: 0.8 }), P0 + 4, 3.5, -30), box(44, 2.2, 0.2, win, P0 + 4, 4, -23.9), box(46.6, 0.8, 12.6, ink, P0 + 4, 7.3, -30));
    const signMap = kit.textTexture(`${theme.logoText} AIR CARGO`, { w: 1024, h: 128, bg: theme.colors.ink, fg: theme.colors.paper, font: 86 });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(20, 2.4), sky.registerNight(new THREE.MeshStandardMaterial({ map: signMap, emissive: 0xffffff, emissiveMap: signMap, emissiveIntensity: 0.15 }), 0.7)); sign.position.set(P0 + 4, 9.2, -24); group.add(sign);
    group.add(cyl(1.6, 2.2, 20, paint(0xdfe3ea), P0 + 44, 10, -34, 12), cyl(3.4, 2.4, 3, win, P0 + 44, 21.5, -34, 12), cyl(3.6, 3.6, 0.5, ink, P0 + 44, 23.2, -34, 12));
    if (hi) { const hangar = mesh(new THREE.CylinderGeometry(11, 11, 30, 20, 1, false, 0, Math.PI), paint(0xcfd5df, { roughness: 0.7 }), P0 - 44, 0, -32); hangar.rotation.z = Math.PI / 2; hangar.rotation.y = Math.PI / 2; group.add(hangar); }
    const apronLight = new THREE.PointLight(0xdfe8ff, 0, 70, 1.2); apronLight.position.set(P0 - 6, 16, PZ + 10); group.add(apronLight);

    // clouds: flat puffs in a layer the plane climbs through
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.78, roughness: 1, depthWrite: false, emissive: 0xffd9c0, emissiveIntensity: 0.25 });
    const clouds = new THREE.Group(); clouds.userData.seeThrough = true; group.add(clouds);
    for (let i = 0; i < Math.round(70 * tier.density); i++) {
      const c = mesh(new THREE.IcosahedronGeometry(6 + rnd() * 9, 1), cloudMat, P0 + 200 + rnd() * 520, 26 + rnd() * 14, -150 + rnd() * 200);
      c.scale.set(1.6 + rnd(), 0.28, 1.1 + rnd() * 0.6); c.castShadow = c.receiveShadow = false; clouds.add(c);
    }

    const plane = vehicles.createPlane(theme, tier); plane.position.z = PZ; group.add(plane);
    const SLOT = plane.userData.parcelSlot;
    // loader: a low truck with a lifting platform
    const loader = new THREE.Group(); group.add(loader);
    loader.add(roundedBox(4.2, 0.7, 2.4, 0.15, brand, 0, 0.6, 0), roundedBox(1.2, 1.2, 2.2, 0.15, ink, -2.2, 1.1, 0));
    for (const [x, z] of [[1.4, 1.1], [1.4, -1.1], [-1.6, 1.1], [-1.6, -1.1]]) { const w = cyl(0.36, 0.36, 0.3, matte(0x15171d), x, 0.36, z, 12); w.rotation.x = Math.PI / 2; loader.add(w); }
    const deck = box(3.4, 0.14, 2.2, steel, 0.3, 1.0, 0), scissor = box(0.14, 1, 0.14, steel, 0.3, 1, 0); loader.add(deck, scissor);
    const crew = kit.person({ pose: 'wave', jacket: theme.colors.brand, skin: '#8d5a3b' }); crew.position.set(P0 + 12, 0.03, PZ + 9); crew.rotation.y = -0.6; group.add(crew);

    const B = new THREE.Vector3(TRAIN_PARCEL.x + 2, 1.35, RAIL_TRACK_Z + 6.5), C = new THREE.Vector3(P0 + SLOT.x, 1.35, PZ + 5.6);
    const inPlane = new THREE.Vector3(), probe = new THREE.Vector3();
    function parcel(t, out) {
      if (t <= PICK) return arc(TRAIN_PARCEL, B, ss(0, 1, t / PICK), 1.8, out);
      if (t <= DRIVE) return out.lerpVectors(B, C, ss(PICK, DRIVE, t));
      const a = pitch(t), cos = Math.cos(a), sin = Math.sin(a);
      inPlane.set(planeX(t) + SLOT.x * cos - SLOT.y * sin, planeY(t) + SLOT.x * sin + SLOT.y * cos, PZ + SLOT.z);
      if (t < LOADED) return arc(C, inPlane, ss(DRIVE, LOADED, t), 0.6, out);
      return out.copy(inPlane);
    }
    return {
      group, plane, loader, carriers: [plane, loader],
      cameraKeys: [
        { t: 0, offset: [-10, 5, 18], look: [4, 1, 0] },
        { t: 0.14, offset: [-8, 5, 20], look: [10, 1.5, -2] },
        { t: 0.28, offset: [-2, 3.2, 21], look: [-3, 1.5, 0] },
        { t: 0.42, offset: [20, 2.2, 15], look: [-8, 1, 0] },
        { t: 0.56, offset: [-26, 2.5, 22], look: [-2, 1, 0] },
        { t: 0.78, offset: [-14, 6, 30], look: [-3, -1, 0] },
        { t: 1, offset: [-20, 5, 30], look: [-2, -2, 0] },
      ],
      update(t, time) {
        const night = sky.night;
        plane.position.set(planeX(t), planeY(t), PZ); plane.rotation.z = pitch(t);
        plane.userData.roll(planeX(t)); plane.userData.setNight(Math.max(night, 0.35));
        plane.userData.setDoor(1 - ss(LOADED, 0.36, t)); plane.userData.setGear(1 - ss(0.52, 0.6, t)); plane.userData.setGlass(ss(0.27, 0.33, t));
        parcel(Math.min(t, DRIVE), probe);
        loader.position.set(probe.x, 0, probe.z);
        const lift = t < DRIVE ? 0 : ss(DRIVE, LOADED - 0.02, t) * (1 - ss(LOADED, 0.36, t));
        deck.position.y = 1.0 + lift * 1.2; scissor.scale.y = 0.4 + lift * 1.2; scissor.position.y = 0.8 + lift * 0.6;
        apronLight.intensity = 18 + night * 50;
        crew.userData.animate(time);
      },
      parcel,
    };
  },
};
