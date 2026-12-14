import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { mountHome } from '../src/ui/home.js';
import { closePanel } from '../src/ui/panel.js';
import { theme } from '../src/theme.js';

let root;
beforeEach(() => { document.body.innerHTML = '<main id="home"></main><div id="panel-root"></div>'; root = document.getElementById('home'); mountHome(root, theme); });
afterEach(() => closePanel());
const dialog = () => document.querySelector('[role="dialog"]');
const tabs = () => [...root.querySelectorAll('[role="tab"]')];
const visiblePanels = () => [...root.querySelectorAll('[role="tabpanel"]')].filter((p) => !p.hidden);

test('one service card per service, listing every item the client offers under it', () => {
  const cards = [...root.querySelectorAll('#services .service')];
  expect(cards.map((c) => c.querySelector('h3').textContent)).toEqual(theme.services.map((s) => s.title));
  cards.forEach((card, i) => expect([...card.querySelectorAll('li')].map((li) => li.textContent)).toEqual(theme.services[i].items.map((item) => (item.text ? `${item.label}: ${item.text}` : item.label))));
});

test('every link in the top bar points at a section that exists', () => {
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
  const targets = [...html.matchAll(/href="#([a-z]+)"/g)].map((m) => m[1]).filter((id) => id !== 'top');
  expect(targets.length).toBeGreaterThanOrEqual(4);
  targets.forEach((id) => expect(root.querySelector(`#${id}`), id).not.toBeNull());
});

test('hero box starts on tracking and shows one tab at a time', () => {
  expect(tabs().map((t) => t.textContent)).toEqual(['Track parcel', 'Get a quote', 'Book a pickup']);
  expect(tabs().map((t) => t.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false']);
  expect(visiblePanels().length).toBe(1);
  tabs()[1].click();
  expect(tabs().map((t) => t.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false']);
  expect(visiblePanels().length).toBe(1);
  expect(visiblePanels()[0].id).toBe(tabs()[1].getAttribute('aria-controls'));
});

test('the quote tab lets the visitor pick any of the services', () => {
  tabs()[1].click();
  const options = [...visiblePanels()[0].querySelectorAll('select[name="service"] option')].map((o) => o.textContent);
  expect(options.slice(1)).toEqual(theme.services.map((s) => s.title));
});

test('tracking from the hero box opens the result panel, marked as sample data', () => {
  const form = visiblePanels()[0].querySelector('form');
  form.querySelector('input').value = 'awc1001';
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  expect(dialog().textContent).toContain('In transit');
  expect(dialog().textContent).toContain('Demo data');
});

test('coverage band shows the coverage facts from the theme', () => {
  expect([...root.querySelectorAll('#coverage .fact b')].map((b) => b.textContent)).toEqual(theme.coverage.map((c) => c.value));
});

test('contact buttons open the matching form', () => {
  const [pickup, sales] = root.querySelectorAll('#contact button');
  pickup.click(); expect(dialog().textContent).toContain('Request pickup');
  sales.click(); expect(dialog().textContent).toContain('Request a call');
  expect(document.querySelectorAll('[role="dialog"]').length).toBe(1);
});

test('service cards are numbered 01 to 05 and the section carries the client heading', () => {
  expect([...root.querySelectorAll('#services .service .num')].map((n) => n.textContent)).toEqual(['01', '02', '03', '04', '05']);
  expect(root.querySelector('#services .sub').textContent).toBe(theme.servicesSub);
  expect(root.querySelector('footer').textContent).toContain(theme.tagline);
});

test('service cards show the client intro line, and the commitment section its three words', () => {
  expect([...root.querySelectorAll('#services .service .intro')].map((p) => p.textContent)).toEqual(theme.services.map((s) => s.text));
  expect(root.querySelector('#services .lede').textContent).toBe(theme.servicesIntro);
  expect([...root.querySelectorAll('#about .points li')].map((li) => li.textContent)).toEqual(['Integrity', 'Reliability', 'Trust']);
});
