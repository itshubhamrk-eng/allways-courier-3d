import { theme, applyTheme } from '../src/theme.js';

test('brand values', () => {
  expect(theme.name).toBe('All Ways Courier and Logistics');
  expect(theme.logoText).toBe('ALL WAYS');
  expect(theme.colors.brand).toBe('#ff5a1f');
  expect(theme.colors.ink).toBe('#18225a');
});
test('the five service lines the client gave, each with its items', () => {
  expect(theme.services.map((s) => s.title)).toEqual(['Surface', 'Modern Trade Delivery', 'Air', 'Manpower Supply', '3PL and Contract Logistics']);
  expect(theme.services.map((s) => s.items.length)).toEqual([5, 2, 3, 11, 2]);
  expect(new Set(theme.services.map((s) => s.id)).size).toBe(5);
  theme.services.forEach((s) => { expect(s.text).toBeTruthy(); s.items.forEach((i) => expect(i.trim()).toBe(i)); });
});
test('the manpower count shown in coverage matches the list', () => {
  const roles = theme.services.find((s) => s.id === 'manpower').items.length;
  expect(theme.coverage.some((c) => c.value === `${roles} roles`)).toBe(true);
});
test('applyTheme pushes colours and name into the page', () => {
  const el = document.createElement('div');
  applyTheme(theme, el);
  expect(el.style.getPropertyValue('--brand')).toBe('#ff5a1f');
  expect(el.style.getPropertyValue('--ink')).toBe('#18225a');
  expect(document.title).toContain(theme.name);
});
