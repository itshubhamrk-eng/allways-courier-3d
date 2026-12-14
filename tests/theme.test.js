import { theme, applyTheme } from '../src/theme.js';

test('brand values', () => {
  expect(theme.name).toBe('All Ways Logistics & Courier');
  expect(JSON.stringify(theme)).not.toMatch(/cargo services|logistics ?& ?cargo/i);
  expect(theme.tagline).toBe('Integrity. Reliability. Trust.');
  expect(theme.logoText).toBe('ALL WAYS');
  expect(theme.colors.brand).toBe('#ff5a1f');
  expect(theme.colors.ink).toBe('#18225a');
});
test('the six service lines the client gave, each with its items', () => {
  expect(theme.services.map((s) => s.title)).toEqual(['Surface Logistics', 'Modern Trade & Appointment Delivery', 'Air Cargo Logistics', 'Manpower Supply Solutions', '3PL & Contract Logistics', 'Contract-Based Vehicle Placement Services']);
  expect(theme.services.map((s) => s.items.length)).toEqual([5, 6, 3, 11, 7, 3]);
  expect(new Set(theme.services.map((s) => s.id)).size).toBe(6);
  theme.services.forEach((s) => { expect(s.text).toBeTruthy(); s.items.forEach((i) => { expect(i.label).toBeTruthy(); expect(i.label.trim()).toBe(i.label); }); });
  expect(theme.services.filter((s) => s.items.every((i) => i.text)).map((s) => s.id)).toEqual(['surface', 'modern-trade', 'air', 'contract', 'vehicles']);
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
