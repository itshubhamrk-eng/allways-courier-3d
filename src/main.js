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
import { SCENES, progressOf } from './core/timeline.js';
import { mountCaptions } from './ui/captions.js';
import { mountClosing } from './ui/closing.js';
import { openPanel } from './ui/panel.js';
import { rateForm } from './ui/rate.js';
import { mountTrack } from './ui/track.js';
import { mountRate } from './ui/rate.js';
import { mountRail } from './ui/rail.js';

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

/** Scroll the page so the journey shows the given scene. */
export function jumpTo(id, t = 0.02) {
  const travel = journeyEl.offsetHeight - viewportEl.clientHeight;
  scrollTo({ top: journeyEl.offsetTop + travel * progressOf(id, t), behavior: 'smooth' });
}
const captions = mountCaptions(document.getElementById('captions'), theme.captions, theme.numbers);
const rail = mountRail(document.getElementById('rail'), SCENES, theme.captions, (id) => jumpTo(id), document.getElementById('progress'));
mountTrack(document.getElementById('track-form'), document.getElementById('track-input'), (id) => jumpTo(id, 0.5));
mountRate(document.getElementById('rate-button'));
mountClosing(document.getElementById('closing'), theme, { onJump: (id) => jumpTo(id, 0.5) });
// the top bar sits on the 3D scene during the journey and needs its own background once the page below scrolls under it
const topbar = document.querySelector('.topbar'), journeyEl = document.getElementById('journey');
const solidBar = () => topbar.classList.toggle('solid', journeyEl.getBoundingClientRect().bottom < 70);
addEventListener('scroll', solidBar, { passive: true }); solidBar();
document.querySelectorAll('[data-open-rate]').forEach((link) => link.addEventListener('click', (e) => { e.preventDefault(); openPanel('Get a rate', rateForm()); }));
const hint = document.getElementById('hint');
function updateOverlay(p) {
  captions.update(p); rail.update(p);
  hint.style.opacity = p < 0.01 ? '' : '0';
}
updateOverlay(readProgress());

if (tierName === 'stills') {
  document.documentElement.classList.add('no3d');
  loader.classList.add('done');
} else {
  const stage = createStage(canvas, tierName);
  const sky = createSky(stage);

  const journey = createJourney({ stage, sky, theme, scenes });
  // one ground for the whole journey; scenes lay roads, water and floors on top of it
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(5600, 1200), new THREE.MeshStandardMaterial({ color: 0x7fae6a, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.x = 2000; ground.receiveShadow = true; stage.scene.add(ground);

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
    updateOverlay(p);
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
