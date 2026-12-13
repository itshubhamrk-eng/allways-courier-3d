import { sceneAt } from '../core/timeline.js';

/** Short label for a scene: the caption's step text without its number ("03 · Sorting hub" -> "Sorting hub"). */
export const railLabel = (caption) => caption.step.replace(/^\s*\d+\s*·\s*/, '');

/** Journey rail: one button per scene. onJump(id) is called on click. progressBar is the thin phone bar. */
export function mountRail(root, scenes, captions, onJump, progressBar = null) {
  const buttons = scenes.map((scene) => {
    const b = document.createElement('button'); b.type = 'button';
    b.textContent = railLabel(captions.find((c) => c.id === scene.id));
    b.addEventListener('click', () => onJump(scene.id));
    root.append(b);
    return b;
  });
  let shown = -1;
  return {
    update(p) {
      const { index } = sceneAt(p);
      if (index !== shown) {
        buttons.forEach((b, i) => { if (i === index) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
        shown = index;
      }
      if (progressBar?.firstElementChild) progressBar.firstElementChild.style.transform = `scaleX(${+p.toFixed(4)})`;
    },
  };
}
