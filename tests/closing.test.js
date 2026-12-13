import { mountClosing } from '../src/ui/closing.js';
import { closePanel } from '../src/ui/panel.js';
import { theme } from '../src/theme.js';

let root;
beforeEach(() => { document.body.innerHTML = '<section id="closing"></section><div id="panel-root"></div>'; root = document.getElementById('closing'); });
afterEach(() => { closePanel(); vi.restoreAllMocks(); });
const dialog = () => document.querySelector('[role="dialog"]');
const submit = (form) => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
const button = (text) => [...root.querySelectorAll('button')].find((b) => b.textContent.includes(text));

test('six service cards in theme order, four numbers, footer with the brand name', () => {
  mountClosing(root, theme);
  expect([...root.querySelectorAll('#services .card h3')].map((h) => h.textContent)).toEqual(['Doorstep Courier', 'Surface Transport', 'Rail Freight', 'Air Cargo', 'Sea Freight', 'Warehousing']);
  expect(theme.services.map((s) => s.title)).toEqual(['Doorstep Courier', 'Surface Transport', 'Rail Freight', 'Air Cargo', 'Sea Freight', 'Warehousing']);
  expect(root.querySelectorAll('#numbers .number').length).toBe(4);
  expect(root.querySelector('footer').textContent).toContain(theme.name);
});
test('about section tells the company story and what courier and logistics covers', () => {
  mountClosing(root, theme);
  const about = root.querySelector('#about');
  expect(about.querySelector('h2').textContent).toBe(theme.about.title);
  expect(about.textContent).toContain(theme.about.lead);
  expect(about.querySelectorAll('.about-point').length).toBe(theme.about.points.length);
  expect(theme.about.points.length).toBeGreaterThanOrEqual(3);
  expect(root.querySelector('#about').compareDocumentPosition(root.querySelector('#services')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});
test('service cards jump to their scene on the journey', () => {
  const jumps = []; mountClosing(root, theme, { onJump: (id) => jumps.push(id) });
  root.querySelectorAll('#services .card button')[3].click();
  expect(jumps).toEqual(['airport']);
});
test('pickup form: empty submit names both required fields and sends nothing', () => {
  const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.reject(new Error('no network in a demo')));
  mountClosing(root, theme); button('Book a pickup').click();
  const form = dialog().querySelector('form'); submit(form);
  expect(dialog().querySelectorAll('.field-error:not(:empty)').length).toBe(2);
  expect(dialog().textContent).not.toContain('Thanks');
  const [name, phone] = form.querySelectorAll('input'); name.value = '   '; phone.value = 'abc'; submit(form);
  expect(dialog().querySelectorAll('.field-error:not(:empty)').length).toBe(2);
  name.value = 'Asha <b>Rao</b>'; phone.value = '+91 98765 43210'; submit(form);
  expect(dialog().textContent).toContain('Thanks. This is a demo, nothing was sent.');
  expect(dialog().querySelector('form')).toBeNull(); expect(dialog().querySelector('b')).toBeNull();
  expect(fetchSpy).not.toHaveBeenCalled();
});
test('talk to sales opens its own form; custom handlers replace the default', () => {
  mountClosing(root, theme); button('Talk to sales').click();
  expect(dialog().textContent).toContain('Talk to sales'); closePanel();
  root.replaceChildren(); let called = 0; mountClosing(root, theme, { onBookPickup: () => called++ });
  button('Book a pickup').click(); expect(called).toBe(1); expect(dialog()).toBeNull();
});
