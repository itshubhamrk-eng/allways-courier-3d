import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { TIERS } from './quality.js';

export const fovFor = (w, h) => (w < h ? 62 : 42);

/** Renderer, scene, camera and post-processing for the journey canvas. */
export function createStage(canvas, tierName) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xffffff);
  scene.fog = new THREE.Fog(0xffffff, 40, 190);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 900);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.5, 0.5, 0.92);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  const listeners = [];
  const stage = {
    renderer, scene, camera, composer, bloomPass, width: 1, height: 1, tierName, tier: TIERS[tierName],
    get portrait() { return stage.width < stage.height; },
    onTier(fn) { listeners.push(fn); },
    setTier(name) {
      stage.tierName = name; stage.tier = TIERS[name];
      renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, stage.tier.pixelRatio));
      renderer.shadowMap.enabled = stage.tier.shadows === 'soft';
      renderer.shadowMap.needsUpdate = true;
      bloomPass.enabled = stage.tier.bloom > 0;
      bloomPass.strength = stage.tier.bloom;
      scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.needsUpdate = true; }); });
      stage.resize(stage.width, stage.height);
      listeners.forEach((fn) => fn(stage.tier, name));
    },
    resize(w, h) {
      stage.width = w; stage.height = h;
      renderer.setSize(w, h, false);
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(w, h);
      camera.aspect = w / h; camera.fov = fovFor(w, h); camera.updateProjectionMatrix();
    },
    render() { if (bloomPass.enabled) composer.render(); else renderer.render(scene, camera); },
  };
  stage.setTier(tierName);
  return stage;
}
