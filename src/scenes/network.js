// Scene 8: one network. The camera climbs high over the sea, the route the parcel has travelled draws itself,
// branch routes fan out to other cities, and the parcel rides the line on to the delivery town.
import * as THREE from 'three';
import { ss } from '../core/math.js';
import { LANE_Z } from './scenery.js';
import { PORT_QUAY_X } from './port.js';

const FROM = new THREE.Vector3(PORT_QUAY_X + 90, 11.62, 13.25);        // where the port scene leaves the parcel, on the ship
export const TOWN_X = PORT_QUAY_X + 510;
export const VAN_START_X = TOWN_X - 30;
const TO = new THREE.Vector3(VAN_START_X - 0.76, 1, LANE_Z);           // into the waiting delivery van
const CRUISE_Y = 30, ROUTE_START = FROM.x - 150, ROUTE_Z = 9;
const smoother = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const drawFraction = (t) => ss(0.1, 0.8, t);
const open = (t) => ss(0.05, 0.3, t) * (1 - ss(0.75, 0.97, t));

export default {
  id: 'network',
  build({ theme, tier, kit }) {
    const { paint, matte } = kit.materials, { cyl, mesh } = kit.primitives;
    const group = new THREE.Group();
    const lineMat = new THREE.MeshBasicMaterial({ color: theme.colors.brand, fog: false }), softMat = new THREE.MeshBasicMaterial({ color: 0xffd0b0, fog: false, transparent: true, opacity: 0.9 });
    const line = (length, width, mat) => { const g = new THREE.BoxGeometry(1, 0.3, width); g.translate(0.5, 0, 0); const m = new THREE.Mesh(g, mat); m.userData.length = length; return m; };

    const LENGTH = TO.x - ROUTE_START;
    const route = line(LENGTH, 2.6, lineMat); route.position.set(ROUTE_START, 0.9, ROUTE_Z); group.add(route);

    const spots = [[0.3, 40, -120], [0.42, 90, 90], [0.55, -30, -170], [0.68, 100, -90], [0.8, 60, 110], [0.92, 110, -150]];
    const branches = [], markers = [];
    spots.forEach(([at, dx, dz], i) => {
      const nx = ROUTE_START + LENGTH * at, mx = nx + dx, mz = ROUTE_Z + dz, len = Math.hypot(dx, dz);
      const b = line(len, 1.5, softMat); b.position.set(nx, 0.8, ROUTE_Z); b.rotation.y = -Math.atan2(dz, dx); group.add(b); branches.push(b);
      const m = new THREE.Group(); m.position.set(mx, 0, mz); group.add(m); markers.push(m);
      m.add(cyl(20, 23, 1.2, matte(0x7fae6a), 0, 0.6, 0, 10));
      m.add(cyl(2.2, 2.6, 9, paint(theme.colors.ink), 0, 5.7, 0, 10), mesh(new THREE.SphereGeometry(3.2, 14, 10), lineMat, 0, 12, 0));
      if (tier.density > 0.5) for (let k = 0; k < 6; k++) { const a = k * 1.05 + i; m.add(kit.primitives.box(3 + (k % 3), 3 + ((k * 7 + i) % 5), 3, paint([0xdfe3ea, 0xb5a79f, 0x8f97b8][k % 3]), Math.cos(a) * (8 + k), 2.6, Math.sin(a) * (8 + k))); }
      const node = mesh(new THREE.SphereGeometry(2.4, 12, 8), softMat, nx, 1.2, ROUTE_Z); group.add(node); b.userData.node = node;
    });

    return {
      group, route, branches, markers, drawFraction, carriers: [],
      fog: (t) => [40 + 160 * open(t), 190 + 710 * open(t)],
      cameraKeys: [
        { t: 0, offset: [-52, 9, 48], look: [16, -4, 0] },
        { t: 0.22, offset: [-80, 70, 100], look: [50, -8, 0] },
        { t: 0.5, offset: [-70, 172, 120], look: [80, -30, -20] },
        { t: 0.8, offset: [-50, 60, 80], look: [30, -8, 0] },
        { t: 1, offset: [-9, 4.5, 15], look: [3, 0.5, 0] },
      ],
      update(t) {
        route.scale.x = Math.max(1e-4, drawFraction(t) * route.userData.length); route.visible = drawFraction(t) > 0;
        branches.forEach((b, i) => {
          const f = ss(0.2 + i * 0.07, 0.36 + i * 0.07, t);
          b.scale.x = Math.max(1e-4, f * b.userData.length); b.visible = f > 0; b.userData.node.visible = f > 0;
          markers[i].scale.setScalar(0.6 + 0.4 * f);
        });
      },
      parcel(t, out) {
        const u = smoother(t);
        const y = (FROM.y + (CRUISE_Y - FROM.y) * ss(0, 0.2, t)) * (1 - ss(0.78, 1, t)) + TO.y * ss(0.78, 1, t);
        return out.set(FROM.x + (TO.x - FROM.x) * u, y, FROM.z + (TO.z - FROM.z) * u);
      },
    };
  },
};
