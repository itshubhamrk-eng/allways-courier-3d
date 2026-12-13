import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { mountStills } from '../src/ui/stills.js';
import { theme } from '../src/theme.js';

vi.mock('three', async (original) => ({ ...(await original()), WebGLRenderer: vi.fn(() => { throw new Error('WebGLRenderer must not be built in stills mode'); }) }));
import * as THREE from 'three';

test('mountStills swaps the journey for nine captioned pictures', () => {
  document.body.innerHTML = '<div id="journey" style="height:1200vh"><div id="viewport"><canvas></canvas></div></div>';
  const root = document.getElementById('journey');
  mountStills(root, theme);
  const sections = root.querySelectorAll('section.still');
  expect(sections.length).toBe(9); expect(root.querySelector('canvas')).toBeNull(); expect(root.style.height).toBe('auto');
  sections.forEach((s, i) => {
    const img = s.querySelector('img');
    expect(img.getAttribute('src')).toMatch(new RegExp(`stills/scene-${i + 1}\\.jpg$`));
    expect(img.alt).toBe(theme.captions[i].title); expect(img.alt.length).toBeGreaterThan(0);
    expect(s.textContent).toContain(theme.captions[i].body); expect(s.id).toBe(`still-${theme.captions[i].id}`);
  });
  mountStills(root, theme); expect(root.querySelectorAll('section.still').length).toBe(9);     // calling twice is harmless
});
test('a device without WebGL boots straight to stills: no renderer, and tracking still works', async () => {
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
  document.body.innerHTML = html.slice(html.indexOf('<body>') + 6, html.indexOf('<script'));
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.scrollTo = () => {};
  await import('../src/main.js');
  expect(THREE.WebGLRenderer).not.toHaveBeenCalled();
  expect(document.documentElement.classList.contains('no3d')).toBe(true);
  expect(document.querySelectorAll('#journey section.still').length).toBe(9);
  expect(document.querySelectorAll('#closing .card').length).toBe(6);
  const form = document.getElementById('track-form'); document.getElementById('track-input').value = 'AWC1001';
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  expect(document.querySelector('[role="dialog"]').textContent).toContain('In transit');
});
