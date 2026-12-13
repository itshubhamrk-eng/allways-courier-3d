import { ss } from '../core/math.js';
import { SCENES } from '../core/timeline.js';

const FADE = 0.015;
/** Caption visibility for a scene running from..to at journey progress p. The first never fades in, the last never fades out. */
export function captionOpacity(from, to, p) {
  const fadeIn = from <= 0 ? 1 : ss(from, from + FADE, p);
  const fadeOut = to >= 1 ? 1 : 1 - ss(to - FADE, to, p);
  return fadeIn * fadeOut;
}

/** Render one caption per scene into root. Returns { update(p) }. */
export function mountCaptions(root, captions, numbers = []) {
  const counters = [];
  const items = captions.map((c) => {
    const scene = SCENES.find((s) => s.id === c.id);
    const el = document.createElement('section'); el.className = 'caption'; el.dataset.scene = c.id;
    const step = document.createElement('div'); step.className = 'step'; step.textContent = c.step;
    const h = document.createElement('h2'); h.textContent = c.title;
    const body = document.createElement('p'); body.textContent = c.body;
    el.append(step, h, body);
    if (c.id === 'network' && numbers.length) {
      const row = document.createElement('div'); row.className = 'counters';
      numbers.slice(0, 3).forEach((n) => {
        const cell = document.createElement('div'), value = document.createElement('b'), label = document.createElement('span');
        label.textContent = n.label; cell.append(value, label); row.append(cell); counters.push({ value, n, scene });
      });
      el.append(row);
    }
    root.append(el);
    return { el, scene };
  });
  return {
    items,
    update(p) {
      for (const { value, n, scene } of counters) {
        const t = (p - scene.from) / (scene.to - scene.from);
        value.textContent = `${Math.round(n.value * ss(0.2, 0.8, t)).toLocaleString('en-IN')}${n.suffix}`;
      }
      for (const { el, scene } of items) {
        const o = captionOpacity(scene.from, scene.to, p);
        el.style.opacity = String(+o.toFixed(3));
        el.style.transform = `translateY(${((1 - o) * 24).toFixed(1)}px)`;
        el.setAttribute('aria-hidden', o < 0.5 ? 'true' : 'false');
      }
    },
  };
}
