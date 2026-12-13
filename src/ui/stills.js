// The no-3D version of the journey: nine pictures with their captions. Used when a device cannot or should not run live 3D.
import { SCENES } from '../core/timeline.js';

export const stillPath = (sceneId) => `stills/scene-${SCENES.findIndex((s) => s.id === sceneId) + 1}.jpg`;

export function mountStills(root, theme) {
  const sections = theme.captions.map((c) => {
    const section = document.createElement('section'); section.className = 'still'; section.id = `still-${c.id}`;
    const img = document.createElement('img'); img.src = stillPath(c.id); img.alt = c.title; img.loading = 'lazy'; img.width = 1200; img.height = 675;
    const text = document.createElement('div'); text.className = 'still-text';
    const step = document.createElement('div'); step.className = 'step'; step.textContent = c.step;
    const h = document.createElement('h2'); h.textContent = c.title;
    const body = document.createElement('p'); body.textContent = c.body;
    text.append(step, h, body); section.append(img, text);
    return section;
  });
  root.replaceChildren(...sections);
  root.style.height = 'auto';
  root.classList.add('stills');
}
