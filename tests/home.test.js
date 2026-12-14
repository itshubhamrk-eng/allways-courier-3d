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

test('hero has a service finder: one tab per service, one shown at a time', () => {
  expect(tabs().map((t) => t.textContent)).toEqual(theme.services.map((s) => s.short));
  expect(tabs().map((t) => t.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false', 'false', 'false']);
  expect(visiblePanels().length).toBe(1);
  expect(visiblePanels()[0].textContent).toContain(theme.services[0].text);
  tabs()[2].click();
  expect(tabs()[2].getAttribute('aria-selected')).toBe('true');
  expect(visiblePanels().length).toBe(1);
  expect(visiblePanels()[0].id).toBe(tabs()[2].getAttribute('aria-controls'));
  expect(visiblePanels()[0].textContent).toContain(theme.services[2].text);
});

test('asking for a quote from the finder opens the form with that service already chosen', () => {
  tabs()[3].click();
  visiblePanels()[0].querySelector('button').click();
  expect(dialog().querySelector('select[name="service"]').value).toBe(theme.services[3].title);
});

test('arrow keys move between finder tabs', () => {
  tabs()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
  expect(tabs()[4].getAttribute('aria-selected')).toBe('true');
});

test('there is no tracking anywhere on the page', () => {
  expect(root.querySelector('input[name="awb"]')).toBeNull();
  expect(root.textContent).not.toMatch(/track parcel|tracking number|AWC1/i);
  expect(root.querySelector('[role="search"]')).toBeNull();
});

test('hero shows a decorative moving scene carrying the logo text', () => {
  const scene = root.querySelector('#hero svg.scene');
  expect(scene.getAttribute('aria-hidden')).toBe('true');
  expect(scene.querySelector('.truck text').textContent).toBe(theme.logoText);
});

test('the names strip lists who the client delivers to, twice over for the loop, read once', () => {
  const groups = root.querySelectorAll('#clients .names');
  expect(groups.length).toBe(2);
  expect([...groups[0].querySelectorAll('span')].map((n) => n.textContent)).toEqual(theme.clients);
  expect(groups[1].getAttribute('aria-hidden')).toBe('true');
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
