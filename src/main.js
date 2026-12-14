import '@fontsource-variable/outfit';
import './styles.css';
import * as THREE from 'three';
import { theme, applyTheme } from './theme.js';
import { pickTier, FrameGovernor, TIER_ORDER } from './core/quality.js';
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
import { mountMenu } from './ui/menu.js';
import { rateForm } from './ui/rate.js';
import { mountTrack } from './ui/track.js';
import { mountRate } from './ui/rate.js';
import { mountRail } from './ui/rail.js';
import { mountStills } from './ui/stills.js';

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
  const still = document.getElementById(`still-${id}`);
  if (still) { still.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  const travel = journeyEl.offsetHeight - viewportEl.clientHeight;
  scrollTo({ top: journeyEl.offsetTop + travel * progressOf(id, t), behavior: 'smooth' });
}
const captions = mountCaptions(document.getElementById('captions'), theme.captions, theme.numbers);
const rail = mountRail(document.getElementById('rail'), SCENES, theme.captions, (id) => jumpTo(id), document.getElementById('progress'));
mountTrack(document.getElementById('track-form'), document.getElementById('track-input'), (id) => jumpTo(id, 0.5));
mountRate(document.getElementById('rate-button'));
mountClosing(document.getElementById('closing'), theme, { onJump: (id) => jumpTo(id, 0.5) });
// the top bar sits on the 3D scene during the journey and needs its own background once the page below scrolls under it
const topbar = document.querySelector('.topbar');
const solidBar = () => topbar.classList.toggle('solid', journeyEl.getBoundingClientRect().bottom < 70);
addEventListener('scroll', solidBar, { passive: true }); solidBar();
mountMenu(document.getElementById('menu-button'), document.querySelector('.topbar .links'), { onRate: () => openPanel('Get a rate', rateForm()) });
document.querySelectorAll('[data-open-rate]').forEach((link) => link.addEventListener('click', (e) => { e.preventDefault(); openPanel('Get a rate', rateForm()); }));
const hint = document.getElementById('hint');
function updateOverlay(p) {
  captions.update(p); rail.update(p);
  hint.style.opacity = p < 0.01 ? '' : '0';
}
updateOverlay(readProgress());

/** Give up on live 3D and show the picture version instead. */
function showStills() {
  document.documentElement.classList.add('no3d');
  mountStills(journeyEl, theme);
  loader.classList.add('done');
}

if (tierName === 'stills') {
  showStills();
} else {
  const stage = createStage(canvas, tierName);
  const sky = createSky(stage);

  const journey = createJourney({ stage, sky, theme, scenes });
  // one ground for the whole journey; scenes lay roads, water and floors on top of it
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(5600, 1200), new THREE.MeshStandardMaterial({ color: 0x7fae6a, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.x = 2000; ground.receiveShadow = true; stage.scene.add(ground);

  const resize = () => stage.resize(viewportEl.clientWidth, viewportEl.clientHeight);
  addEventListener('resize', resize); addEventListener('orientationchange', resize); resize();

  let target = readProgress(), p = target, first = true, running = true;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); running = false; showStills(); });
  addEventListener('scroll', () => { target = readProgress(); }, { passive: true });

  // quality only ever steps down: high, medium, low. Never back up, never to stills.
  const governor = new FrameGovernor({
    onDowngrade() {
      const next = TIER_ORDER[TIER_ORDER.indexOf(stage.tierName) + 1];
      if (next) { stage.setTier(next); journey.rebuild(); resize(); }
    },
  });
  document.addEventListener('visibilitychange', () => governor.reset());

  const clock = new THREE.Clock();
  function frame(now) {
    if (!running) return;
    p += (target - p) * 0.08;
    if (Math.abs(target - p) < 0.00002) p = target;
    journey.setProgress(p);
    updateOverlay(p);
    journey.frame(clock.getElapsedTime());
    stage.render();
    if (first) { first = false; loader.classList.add('done'); } else governor.tick(now);
    requestAnimationFrame(frame);
  }
  if (import.meta.env.DEV) {
    const HERO = [0.058, 0.2, 0.294, 0.415, 0.535, 0.68, 0.755, 0.862, 0.998];        // the best-looking moment of each scene
    window.__journey = {
      stage, journey, sceneAt, governor,
      get p() { return p; }, get tier() { return stage.tierName; },
      set(v) { target = p = v; },
      setTier(name) { stage.setTier(name); journey.rebuild(); resize(); },
      /** Dev only: render each scene's hero frame and save it to public/stills through the dev server. */
      async captureStills(width = 1200, height = 675) {
        running = false;
        const out = document.createElement('canvas'); out.width = width; out.height = height;
        const saved = [];
        for (let i = 0; i < HERO.length; i++) {
          stage.resize(width, height); journey.setProgress(HERO[i]);
          for (let k = 0; k < 3; k++) { journey.frame(2); stage.render(); }
          out.getContext('2d').drawImage(canvas, 0, 0, width, height);
          const blob = await new Promise((done) => out.toBlob(done, 'image/jpeg', 0.8));
          const res = await fetch(`/__stills/scene-${i + 1}.jpg`, { method: 'POST', headers: { 'x-stills': '1' }, body: blob });
          saved.push(`scene-${i + 1}.jpg ${Math.round(blob.size / 1024)} kB ${res.status}`);
        }
        resize(); running = true; requestAnimationFrame(frame);
        return saved;
      },
    };
  }
  requestAnimationFrame(frame);
}
