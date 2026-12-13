import * as THREE from 'three';
import { lerp } from '../core/math.js';
import { blobShadow } from '../kit/primitives.js';
import { textTexture } from '../kit/text-texture.js';

/** True when the tier wants fine detail (mirrors, ribs, rails). */
export const detailed = (tier) => tier.density > 0.5;

/** A flat panel with the brand name, for vehicle sides. Faces +Z; rotate for the other side. */
export function logoPanel(theme, w, h, { bg = theme.colors.paper, fg = theme.colors.ink, accent = null } = {}) {
  const map = textTexture(theme.logoText, { w: 512, h: Math.max(64, Math.round(512 * h / w)), bg, fg, accent, font: Math.round(380 * h / w) });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.45, transparent: true }));
  m.name = 'logo';
  return m;
}
/** Put the same logo on both sides of a body of the given width. */
export function logoBothSides(parent, theme, w, h, x, y, halfWidth, opts) {
  const a = logoPanel(theme, w, h, opts); a.position.set(x, y, halfWidth + 0.012);
  const b = logoPanel(theme, w, h, opts); b.position.set(x, y, -halfWidth - 0.012); b.rotation.y = Math.PI;
  parent.add(a, b);
  return [a.material, b.material];
}

/**
 * Give a finished vehicle group its standard handles.
 * wheels: [{ group, radius }]   lights: [[glowMaterial, dayIntensity, nightIntensity]]   spots: [[light, nightIntensity]]
 */
export function finish(g, { tier, wheels = [], lights = [], spots = [], parcelSlot }) {
  g.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(g), size = box.getSize(new THREE.Vector3());
  g.userData.length = size.x; g.userData.width = size.z; g.userData.height = size.y;
  g.userData.parcelSlot = parcelSlot;
  g.userData.roll = (distance) => { for (const w of wheels) w.group.rotation.z = -distance / w.radius; };
  g.userData.setNight = (a) => {
    for (const [m, day, night] of lights) m.emissiveIntensity = lerp(day, night, a);
    for (const [l, night] of spots) l.intensity = night * a;
  };
  g.userData.setNight(0);
  if (tier.shadows === 'blob') { const s = blobShadow(size.x * 1.02, size.z * 1.25); s.position.x = (box.min.x + box.max.x) / 2; g.add(s); }
  return g;
}
