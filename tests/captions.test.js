import { captionOpacity, mountCaptions } from '../src/ui/captions.js';
import { theme } from '../src/theme.js';

test('a caption is fully shown mid-scene and gone at both edges', () => {
  expect(captionOpacity(0.10, 0.22, 0.16)).toBe(1);
  expect(captionOpacity(0.10, 0.22, 0.10)).toBe(0);
  expect(captionOpacity(0.10, 0.22, 0.22)).toBe(0);
});
test('the first caption is visible at the very top and the last stays at the very end', () => {
  expect(captionOpacity(0, 0.10, 0)).toBe(1);
  expect(captionOpacity(0.90, 1, 1)).toBe(1);
});
test('mountCaptions renders one section per scene with step, heading and body', () => {
  const root = document.createElement('div');
  const captions = mountCaptions(root, theme.captions);
  const sections = root.querySelectorAll('section.caption');
  expect(sections.length).toBe(9);
  expect(sections[2].querySelector('h2').textContent).toBe(theme.captions[2].title);
  expect(sections[2].querySelector('.step').textContent).toBe(theme.captions[2].step);
  captions.update(0.29);
  expect(sections[2].style.opacity).toBe('1'); expect(sections[0].style.opacity).toBe('0');
});
test('hidden captions are hidden from screen readers too', () => {
  const root = document.createElement('div'); const captions = mountCaptions(root, theme.captions);
  captions.update(0.29);
  expect(root.querySelectorAll('section.caption')[0].getAttribute('aria-hidden')).toBe('true');
  expect(root.querySelectorAll('section.caption')[2].getAttribute('aria-hidden')).toBe('false');
});
