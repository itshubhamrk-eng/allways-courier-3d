// Scene 2: city courier. Scooter hands the parcel to a van; the van's cargo turns to glass and it drives into the night.
import * as THREE from 'three';
import { arc, clamp01, easeOut, ss } from '../core/math.js';
import { LANE_Z, ROAD_Z, street, tree, lamp, building, seeded } from './scenery.js';
import { DOORSTEP_END_X } from './doorstep.js';

const MEET = 0.3, LOADED = 0.42, GO = 0.5;
const SCOOTER_STOP = DOORSTEP_END_X + 20, VAN_X = SCOOTER_STOP + 5, DRIVE = 58;
export const CITY_END_X = VAN_X + DRIVE;

const scooterX = (t) => DOORSTEP_END_X + 20 * easeOut(t / MEET);
const vanX = (t) => VAN_X + DRIVE * Math.pow(clamp01((t - GO) / (1 - GO)), 2);

export default {
  id: 'city',
  build({ theme, tier, sky, kit, vehicles }) {
    const { paint, matte, glow } = kit.materials, { box, roundedBox, strip } = kit.primitives;
    const group = new THREE.Group();
    const x0 = DOORSTEP_END_X + 4, x1 = CITY_END_X + 6;
    group.add(street(x0, x1));
    group.add(strip(x1 - x0 + 30, 44, matte(0x8d8f96), (x0 + x1) / 2 + 12, 0.012, -22, 0.02));       // paved city ground behind the street

    // low shops where the suburb meets the city
    const rnd = seeded(42);
    const awnings = [theme.colors.ink, '#2f7f86', '#b9552f', '#d9a441'];
    const shopWin = sky.registerNight(glow(0xffe2b0, 0.2), 0.5);
    for (let i = 0, x = x0 + 2; x < VAN_X - 2; i++) {
      const w = 4.2 + rnd() * 2, h = 3.2 + rnd() * 1.6;
      group.add(building(x + w / 2, -1.6, w, h, 4.6, paint([0xf0e4d0, 0xe3d6cf, 0xd8e2e6][i % 3], { roughness: 0.9 })));
      const glassFront = roundedBox(w - 1, 1.7, 0.08, 0.03, shopWin, x + w / 2, 1.15, 0.72); glassFront.castShadow = false; group.add(glassFront);
      const awning = roundedBox(w - 0.4, 0.14, 1.1, 0.05, paint(awnings[i % awnings.length]), x + w / 2, 2.35, 1.1); awning.rotation.x = 0.22; group.add(awning);
      x += w + 0.4;
    }

    // towers: three rows on the far side, with a cross street
    const tex = [7, 91, 333].map((s) => kit.windowTexture(s));
    const cols = [0x8f97b8, 0xa6a0b6, 0x7c88a8, 0xb5a79f, 0x6f7a9c, 0x9aa7c4];
    const CROSS = VAN_X + 26, rows = tier.density >= 1 ? 3 : tier.density > 0.5 ? 2 : 1;
    for (let row = 0; row < rows; row++) {
      for (let x = VAN_X - 2; x < x1 + 14;) {
        const w = 3.6 + rnd() * 3.2, d = 4.2 + rnd() * 2.4, h = 6 + rnd() * (8 + row * 8);
        if (x + w > CROSS - 3.4 && x < CROSS + 3.4) { x = CROSS + 3.4; continue; }
        const map = tex[Math.floor(rnd() * 3)].clone(); map.repeat.set(Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 6))); map.needsUpdate = true;
        const m = sky.registerNight(paint(cols[Math.floor(rnd() * cols.length)], { roughness: 0.85, emissive: 0xffc98a, emissiveMap: map, emissiveIntensity: 0 }), 0.55);
        group.add(building(x + w / 2, -1.4 - row * 6.8 - d / 2, w, h, d, m));
        x += w + 0.5 + rnd() * 1.1;
      }
    }
    const cross = strip(44, 6, matte(0x2c2f3a), CROSS, 0.03, -19); cross.rotation.y = Math.PI / 2; group.add(cross);

    // street lamps, with a few real pools of light that travel with the van
    const bulb = sky.registerNight(glow(0xfff0c8, 0), 2.5);
    const LAMP0 = x0 + 4, LAMP_GAP = 8;
    for (let x = LAMP0; x < x1; x += LAMP_GAP) group.add(lamp(x, bulb));
    const pools = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight(0xffd9a0, 0, 12, 1.4); l.position.set(0, 4, ROAD_Z - 2.3); group.add(l); return l; });
    for (let x = VAN_X + 3; x < x1; x += 11) group.add(tree(x, ROAD_Z - 4.4, 0.8));

    const scooter = vehicles.createScooter(theme, tier); scooter.position.z = LANE_Z; group.add(scooter);
    const van = vehicles.createVan(theme, tier); van.position.z = LANE_Z; group.add(van);
    const waiting = vehicles.createVan(theme, tier); waiting.position.set(CROSS + 1.4, 0, -3.2); waiting.rotation.y = -Math.PI / 2; group.add(waiting);
    const driver = kit.person({ pose: 'hand', jacket: theme.colors.brand, skin: '#8d5a3b' });
    driver.position.set(VAN_X - 3.6, 0.14, LANE_Z - 1.75); driver.rotation.y = Math.PI / 2 + 0.4; group.add(driver);

    const onScooter = new THREE.Vector3(), inVan = new THREE.Vector3();
    return {
      group, scooter, van, carriers: [scooter, van],
      cameraKeys: [
        { t: 0, offset: [-1.5, 2.4, 10.5], look: [-1.5, 0, 0] },
        { t: MEET, offset: [-3, 2.4, 9.5], look: [1.2, 0.2, 0] },
        { t: 0.46, offset: [-4, 3.0, 10.5], look: [0.8, 0.4, 0] },
        { t: 0.64, offset: [-7.5, 3.4, 11], look: [-2.5, 0.5, 0] },
        { t: 0.84, offset: [5, 2.4, 10.5], look: [-2.5, 0.4, 0] },
        { t: 1, offset: [-6, 4.6, 14], look: [-1, 0.5, 0] },
      ],
      update(t, time) {
        const night = sky.night, sx = scooterX(t), vx = vanX(t);
        scooter.position.x = sx; scooter.userData.roll(sx); scooter.userData.setNight(night);
        van.position.x = vx; van.userData.roll(vx); van.userData.setNight(night);
        van.userData.setGlass(ss(0.38, GO, t));
        waiting.userData.setNight(night);
        driver.visible = t < GO - 0.02;
        driver.userData.animate(time); scooter.userData.rider.userData.animate(time);
        const first = Math.round((vx - LAMP0) / LAMP_GAP) * LAMP_GAP + LAMP0;
        pools.forEach((l, i) => { const x = first + (i - 1) * LAMP_GAP; l.position.x = x; l.intensity = x >= LAMP0 && x < x1 ? night * 14 : 0; });
      },
      parcel(t, out) {
        onScooter.copy(scooter.userData.parcelSlot); onScooter.x += scooterX(t); onScooter.z += LANE_Z;
        inVan.copy(van.userData.parcelSlot); inVan.x += vanX(t); inVan.z += LANE_Z;
        if (t <= MEET) return out.copy(onScooter);
        if (t < LOADED) return arc(onScooter, inVan, (t - MEET) / (LOADED - MEET), 2.0, out);
        return out.copy(inVan);
      },
    };
  },
};
