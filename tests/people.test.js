import * as THREE from 'three';
import { person } from '../src/kit/people.js';

const box = (o) => new THREE.Box3().setFromObject(o);
const snapshot = (o) => { o.updateMatrixWorld(true); const out = []; o.traverse((c) => out.push(...c.matrixWorld.elements.map((e) => +e.toFixed(6)))); return out; };

test.each(['stand', 'hand', 'receive', 'wave'])('%s pose stands 1.6 to 1.85 m tall on the ground', (pose) => {
  const b = box(person({ pose, jacket: '#ff5a1f' }));
  expect(Math.abs(b.min.y)).toBeLessThan(0.02);
  const h = b.max.y - b.min.y; expect(h).toBeGreaterThan(1.6); expect(h).toBeLessThan(2.2);
  expect(b.max.y - (pose === 'wave' ? 0.4 : 0)).toBeLessThan(1.86);
});
test('ride pose is seated: 1.2 to 1.5 m', () => {
  const b = box(person({ pose: 'ride', jacket: '#ff5a1f' }));
  expect(b.max.y).toBeGreaterThan(1.2); expect(b.max.y).toBeLessThan(1.5);
});
test('animate is a pure function of time', () => {
  const p = person({ pose: 'wave', jacket: '#ff5a1f' });
  p.userData.animate(0); const a = snapshot(p);
  p.userData.animate(5); expect(snapshot(p)).not.toEqual(a);
  p.userData.animate(0); expect(snapshot(p)).toEqual(a);
});
