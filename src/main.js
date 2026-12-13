import '@fontsource-variable/outfit';
import './styles.css';
import * as THREE from 'three';
import { theme, applyTheme } from './theme.js';
import { pickTier } from './core/quality.js';
import { progressFromRect } from './core/scroll.js';
import { createStage } from './core/stage.js';
import { createSky } from './core/sky.js';
import { createJourney } from './core/journey.js';
import { sceneAt } from './core/timeline.js';
import { scenes } from './scenes/index.js';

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

  const journey = createJourney({ stage, sky, theme, scenes });
  if (!scenes.length) {   // nothing built yet: a bare ground so the parcel has somewhere to sit
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x7fae6a, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; stage.scene.add(ground);
  }

  const resize = () => stage.resize(viewportEl.clientWidth, viewportEl.clientHeight);
  addEventListener('resize', resize); addEventListener('orientationchange', resize); resize();
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); document.documentElement.classList.add('no3d'); });

  let target = readProgress(), p = target, first = true;
  addEventListener('scroll', () => { target = readProgress(); }, { passive: true });
  const clock = new THREE.Clock();
  function frame() {
    p += (target - p) * 0.08;
    if (Math.abs(target - p) < 0.00002) p = target;
    journey.setProgress(p);
    journey.frame(clock.getElapsedTime());
    stage.render();
    if (first) { first = false; loader.classList.add('done'); }
    requestAnimationFrame(frame);
  }
  if (import.meta.env.DEV) {
    window.__journey = {
      stage, journey, sceneAt,
      get p() { return p; }, get tier() { return stage.tierName; },
      set(v) { target = p = v; },
      setTier(name) { stage.setTier(name); journey.rebuild(); },
    };
  }
  requestAnimationFrame(frame);
}
