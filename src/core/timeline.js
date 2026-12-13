import { clamp01, ss } from './math.js';

const BOUNDS = [0, 0.10, 0.22, 0.36, 0.47, 0.57, 0.70, 0.81, 0.90, 1];
const IDS = ['doorstep', 'city', 'hub', 'highway', 'rail', 'airport', 'port', 'network', 'delivered'];

export const SCENES = IDS.map((id, i) => ({ id, from: BOUNDS[i], to: BOUNDS[i + 1] }));

/** Scene and local progress t (0..1) for a journey progress p (0..1). A boundary belongs to the later scene. */
export function sceneAt(p) {
  const c = clamp01(p);
  let index = SCENES.length - 1;
  for (let i = 0; i < SCENES.length; i++) if (c < SCENES[i].to) { index = i; break; }
  const s = SCENES[index];
  return { index, id: s.id, t: (c - s.from) / (s.to - s.from) };
}

export function progressOf(id, t = 0) {
  const s = SCENES.find((x) => x.id === id);
  return s.from + (s.to - s.from) * clamp01(t);
}

/** 0 in daylight, 1 at night: dusk falls over the city scene, dawn breaks over the airport. */
export const nightAmount = (p) => ss(0.08, 0.2, p) * (1 - ss(0.5, 0.72, p));

/** Indices of scenes that must exist and be visible at p: the current one and its neighbours. */
export function activeScenes(p) {
  const { index } = sceneAt(p);
  return [index - 1, index, index + 1].filter((i) => i >= 0 && i < SCENES.length);
}
