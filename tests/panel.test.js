import { openPanel, closePanel } from '../src/ui/panel.js';
import { mountTrack } from '../src/ui/track.js';

beforeEach(() => { document.body.innerHTML = '<button id="opener">open</button><form id="f"><input id="i"><button type="submit">Track</button></form><button id="rate">Get rate</button><div id="panel-root"></div>'; });
afterEach(() => closePanel());
const dialog = () => document.querySelector('[role="dialog"]');
const submit = (form) => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

test('openPanel shows one modal dialog and moves focus into it', () => {
  const p = document.createElement('p'); p.textContent = 'hello';
  openPanel('First', p); openPanel('Second', document.createElement('div'));
  expect(document.querySelectorAll('[role="dialog"]').length).toBe(1);
  expect(dialog().getAttribute('aria-modal')).toBe('true'); expect(dialog().textContent).toContain('Second');
  expect(dialog().contains(document.activeElement)).toBe(true);
});
test('Esc closes the panel and gives focus back', () => {
  const opener = document.getElementById('opener'); opener.focus();
  openPanel('T', document.createElement('div'));
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  expect(dialog()).toBeNull(); expect(document.activeElement).toBe(opener);
});
test('clicking the backdrop closes, clicking inside does not', () => {
  openPanel('T', document.createElement('div'));
  dialog().click(); expect(dialog()).not.toBeNull();
  document.querySelector('.panel-backdrop').click(); expect(dialog()).toBeNull();
});
test('tracking: typed markup is shown as text, never as HTML', () => {
  const form = document.getElementById('f'), input = document.getElementById('i');
  mountTrack(form, input);
  input.value = '<b>zz</b>'; submit(form);
  expect(dialog().textContent).toContain('<b>zz</b>'); expect(dialog().querySelector('b')).toBeNull();
  expect(dialog().textContent).toContain('AWC1001');
});
test('tracking: a demo number shows status and timeline', () => {
  const form = document.getElementById('f'), input = document.getElementById('i');
  mountTrack(form, input);
  input.value = 'awc1001'; submit(form);
  expect(dialog().textContent).toContain('In transit'); expect(dialog().textContent).toContain('Demo data');
  expect(dialog().querySelectorAll('.timeline li').length).toBe(4);
});
