import '@fontsource-variable/outfit';
import './styles.css';
import * as THREE from 'three';
import { theme, applyTheme } from './theme.js';
import { pickTier } from './core/quality.js';
import { progressFromRect } from './core/scroll.js';
import { createStage } from './core/stage.js';
import { createSky } from './core/sky.js';

applyTheme(theme, document.documentElement);
document.querySelectorAll('[data-logo]').forEach((el) => { el.textContent = theme.logoText; });

const journeyEl = document.getElementById('journey');
const viewportEl = document.getElementById('viewport');
const canvas = document.getElementById('scene');
const loader = document.getElementById('loader');

function detect() {
  let webgl = false;
  try { const c = document.createElement('canvas'); webgl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { webgl = false; }
  return {
    webgl,
    cores: navigator.hardwareConcurrency || 4,
    mobile: matchMedia('(pointer: coarse)').matches,
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
}

const tierName = pickTier(detect());
const readProgress = () => progressFromRect(journeyEl.getBoundingClientRect(), viewportEl.clientHeight);

if (tierName === 'stills') {
  document.documentElement.classList.add('no3d');
  loader.classList.add('done');
} else {
  const stage = createStage(canvas, tierName);
  const sky = createSky(stage);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x7fae6a, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  const cube = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshStandardMaterial({ color: theme.colors.brand }));
  cube.position.y = 1; cube.castShadow = true;
  stage.scene.add(ground, cube);
  stage.camera.position.set(7, 4, 10); stage.camera.lookAt(0, 1, 0);

  const resize = () => stage.resize(viewportEl.clientWidth, viewportEl.clientHeight);
  addEventListener('resize', resize); addEventListener('orientationchange', resize); resize();
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); document.documentElement.classList.add('no3d'); });

  let target = readProgress(), p = target, first = true;
  addEventListener('scroll', () => { target = readProgress(); }, { passive: true });
  const focus = new THREE.Vector3();
  function frame() {
    p += (target - p) * 0.08;
    sky.update(p, focus);
    stage.render();
    if (first) { first = false; loader.classList.add('done'); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
