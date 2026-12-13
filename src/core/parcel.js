import * as THREE from 'three';
import { roundedBox, box } from '../kit/primitives.js';
import { glow } from '../kit/materials.js';

/** The hero of the journey: a small box that glows in brand colour and turns green when delivered. */
export function createParcel(theme) {
  const brand = new THREE.Color(theme.colors.brand), ok = new THREE.Color(theme.colors.ok), now = brand.clone();
  const group = new THREE.Group();
  const body = roundedBox(0.56, 0.46, 0.56, 0.05, glow(brand.clone(), 1.6, { roughness: 0.5 }));
  const tape = box(0.575, 0.09, 0.575, glow(0xffffff, 0.45));
  const light = new THREE.PointLight(brand.clone(), 9, 9, 1.6); light.position.y = 0.5;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.025, 8, 48), new THREE.MeshBasicMaterial({ color: brand.clone(), transparent: true, opacity: 0.9 }));
  ring.rotation.x = Math.PI / 2;
  body.castShadow = tape.castShadow = false;
  group.add(body, tape, light, ring);
  return {
    group, body,
    setDelivered(a) {
      now.copy(brand).lerp(ok, a);
      body.material.color.copy(now); body.material.emissive.copy(now); light.color.copy(now);
      ring.material.color.copy(now).lerp(new THREE.Color(0xffffff), 0.35);
    },
    update(time) {
      const pulse = Math.sin(time * 3);
      ring.scale.setScalar(1 + 0.22 * pulse); ring.material.opacity = 0.55 + 0.3 * pulse;
      body.material.emissiveIntensity = 1.4 + 0.45 * pulse;
    },
  };
}
