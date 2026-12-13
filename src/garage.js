// Dev-only page: every vehicle and person on a turntable, to judge shape, livery and lights.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { theme } from './theme.js';
import { createStage } from './core/stage.js';
import { createSky } from './core/sky.js';
import { nightAmount } from './core/timeline.js';
import * as fleet from './vehicles/index.js';
import { person } from './kit/people.js';

const $ = (id) => document.getElementById(id);
const stage = createStage($('scene'), 'high');
const sky = createSky(stage);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0x8a8f99, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; stage.scene.add(ground);
const controls = new OrbitControls(stage.camera, $('scene'));
const table = new THREE.Group(); stage.scene.add(table);

const makers = {
  scooter: (t) => fleet.createScooter(theme, t), van: (t) => fleet.createVan(theme, t), truck: (t) => fleet.createTruck(theme, t),
  train: (t) => fleet.createTrain(theme, t), plane: (t) => fleet.createPlane(theme, t), ship: (t) => fleet.createShip(theme, t),
  people: () => { const g = new THREE.Group(); ['stand', 'hand', 'receive', 'wave', 'ride'].forEach((pose, i) => { const p = person({ pose, jacket: i % 2 ? theme.colors.brand : '#2f7f86', helmet: pose === 'ride' ? theme.colors.ink : null }); p.position.z = (i - 2) * 0.9; g.add(p); }); g.userData = { length: 4, setNight() {}, roll() {} }; return g; },
};
Object.keys(makers).forEach((k) => $('which').add(new Option(k)));
const pick = new URLSearchParams(location.search).get('v'); if (pick && makers[pick]) $('which').value = pick;
if (new URLSearchParams(location.search).has('t')) $('time').value = new URLSearchParams(location.search).get('t');

let current = null;
function show() {
  table.clear();
  current = makers[$('which').value](stage.tier); table.add(current);
  const L = current.userData.length || 4;
  stage.camera.position.set(L * 0.75, L * 0.42 + 1, L * 0.95); controls.target.set(0, L * 0.14, 0); controls.update();
  stage.scene.fog.near = L * 3; stage.scene.fog.far = L * 12;
}
$('which').onchange = show;
$('tier').onchange = () => { stage.setTier($('tier').value); show(); };
const resize = () => stage.resize(innerWidth, innerHeight); addEventListener('resize', resize); resize(); show();
window.__garage = { stage, show, get current() { return current; } };

const clock = new THREE.Clock(), focus = new THREE.Vector3();
(function frame() {
  const time = clock.getElapsedTime(), p = +$('time').value;
  sky.update(p, focus);
  current.userData.setNight?.(nightAmount(p)); current.userData.setGlass?.(+$('glass').value); current.userData.roll?.(time * 2);
  current.traverse((o) => o.userData.animate?.(time));
  if ($('spin').checked) table.rotation.y = time * 0.4;
  controls.update(); stage.render(); requestAnimationFrame(frame);
})();
