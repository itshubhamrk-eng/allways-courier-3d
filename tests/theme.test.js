import { theme, applyTheme } from '../src/theme.js';
import { SCENES } from '../src/core/timeline.js';

test('one caption per scene, in order, fully written', () => {
  expect(theme.captions.map((c) => c.id)).toEqual(SCENES.map((s) => s.id));
  theme.captions.forEach((c) => { expect(c.step).toBeTruthy(); expect(c.title).toBeTruthy(); expect(c.body).toBeTruthy(); });
});
test('brand values', () => {
  expect(theme.name).toBe('All Ways Courier and Logistics');
  expect(theme.logoText).toBe('ALL WAYS');
  expect(theme.colors.brand).toBe('#ff5a1f');
  expect(theme.colors.ink).toBe('#18225a');
  expect(theme.currency).toBe('₹');
});
test('applyTheme pushes colours and name into the page', () => {
  const el = document.createElement('div');
  applyTheme(theme, el);
  expect(el.style.getPropertyValue('--brand')).toBe('#ff5a1f');
  expect(el.style.getPropertyValue('--ink')).toBe('#18225a');
  expect(document.title).toContain(theme.name);
});
