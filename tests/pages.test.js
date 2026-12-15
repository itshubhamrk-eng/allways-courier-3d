import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderPage, PAGES } from '../src/pages.js';
import { mountHeader, mountFooter, fillUtil } from '../src/ui/layout.js';
import { closePanel } from '../src/ui/panel.js';
import { theme } from '../src/theme.js';

const file = (p) => resolve(process.cwd(), p);
let root;
beforeEach(() => { document.body.innerHTML = '<header id="h"></header><main id="page"></main><footer id="f"></footer><div id="panel-root"></div>'; root = document.getElementById('page'); });
afterEach(() => closePanel());
const ids = () => [...root.children].map((s) => s.id);
const blank = { ...theme, contact: { phone: '', email: '', address: '', whatsapp: '' } };
const filled = { ...theme, contact: { phone: '+91 98765 43210', email: 'hello@example.com', address: '12 Main Road, Pune', whatsapp: '919876543210' } };

test('four pages, each with its own html file that names its page and loads the script', () => {
  expect(PAGES).toEqual(['home', 'about', 'services', 'contact']);
  theme.nav.forEach((item) => {
    const html = readFileSync(file(item.href), 'utf8');
    expect(html).toContain(`data-page="${item.page}"`);
    expect(html).toContain('src="/src/main.js"');
    expect(html).toContain("All Way's Logistics &amp; Cargo");
    expect(html).not.toMatch(/Courier/);
    expect(html).not.toMatch(/Cargo Services/);
  });
  expect(theme.nav.map((n) => n.href)).toEqual(['index.html', 'about.html', 'services.html', 'contact.html']);
});

test('header links to every page and marks the current one', () => {
  const header = document.getElementById('h'); mountHeader(header, theme, 'services');
  const links = [...header.querySelectorAll('nav.links a')];
  expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual(theme.nav.map((n) => [n.label, n.href]));
  expect(links.filter((a) => a.getAttribute('aria-current') === 'page').map((a) => a.textContent)).toEqual(['Services']);
  expect(header.querySelector('#menu-button')).not.toBeNull();
});

test('home page has the standard sections in order', () => {
  renderPage('home', root, theme);
  expect(ids()).toEqual(['hero', 'clients', 'services', 'about', 'why', 'process', 'coverage', 'contact']);
  expect(root.querySelector('#hero h1').textContent).toContain(theme.hero.highlight);
});

test('home banner is the client picture shown whole, with the headline beside it, not over it', () => {
  renderPage('home', root, theme);
  const img = root.querySelector('#hero .hero-picture img');
  expect(img.getAttribute('src')).toBe('photos/home-banner.jpg');
  expect(img.getAttribute('alt')).toBe(theme.photos['home-banner'].alt);
  expect(root.querySelector('#hero .hero-picture h1')).toBeNull();
  expect(root.querySelector('#hero .hero-copy h1')).not.toBeNull();
});

test('home shows one photo card per service, linking to its detail on the services page', () => {
  renderPage('home', root, theme);
  const cards = [...root.querySelectorAll('#services .card')];
  expect(cards.map((c) => c.querySelector('h3').textContent)).toEqual(theme.services.map((s) => s.title));
  expect(cards.map((c) => c.querySelector('a').getAttribute('href'))).toEqual(theme.services.map((s) => `services.html#service-${s.id}`));
  expect(cards.map((c) => c.querySelector('img').getAttribute('alt'))).toEqual(theme.services.map((s) => theme.photos[s.id].alt));
});

test('every picture on every page has a description and a file that exists', () => {
  PAGES.forEach((name) => {
    root.replaceChildren(); renderPage(name, root, theme);
    const imgs = [...root.querySelectorAll('img')];
    expect(imgs.length, name).toBeGreaterThan(0);
    imgs.forEach((img) => {
      expect(img.getAttribute('alt').length, name).toBeGreaterThan(5);
      expect(existsSync(file(`public/${img.getAttribute('src')}`)), img.getAttribute('src')).toBe(true);
    });
  });
});

test('services page lists every item of every service, in the client wording', () => {
  renderPage('services', root, theme);
  const rows = [...root.querySelectorAll('.service')];
  expect(rows.map((r) => r.id)).toEqual(theme.services.map((s) => `service-${s.id}`));
  rows.forEach((row, i) => expect([...row.querySelectorAll('li')].map((li) => li.textContent)).toEqual(theme.services[i].items.map((item) => (item.text ? `${item.label}: ${item.text}` : item.label))));
});

test('about page carries the commitment text and the six reasons', () => {
  renderPage('about', root, theme);
  expect(root.textContent).toContain(theme.about.body);
  expect([...root.querySelectorAll('#why .reason h3')].map((h) => h.textContent)).toEqual(theme.whyUs.map((w) => w.title));
  expect(theme.whyUs.length).toBe(6);
});

test('how-we-work shows numbered steps', () => {
  renderPage('home', root, theme);
  expect([...root.querySelectorAll('#process .step .n')].map((n) => n.textContent)).toEqual(['1', '2', '3', '4']);
});

test('contact page: enquiry form always; phone, email, WhatsApp and address only once they are known', () => {
  renderPage('contact', root, blank);
  expect(root.querySelector('form select[name="service"]')).not.toBeNull();
  expect(root.querySelectorAll('a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me"]').length).toBe(0);
  expect(root.querySelector('.details').textContent).toContain('will be added');
  root.replaceChildren(); renderPage('contact', root, filled);
  expect(root.querySelector('a[href^="tel:"]').getAttribute('href')).toBe('tel:+919876543210');
  expect(root.querySelector('a[href^="mailto:"]').getAttribute('href')).toBe('mailto:hello@example.com');
  expect(root.querySelector('a[href*="wa.me"]').getAttribute('href')).toBe('https://wa.me/919876543210');
  expect(root.querySelector('.details').textContent).toContain('12 Main Road, Pune');
});

test('footer has page links, service links and the tagline; WhatsApp button only with a number', () => {
  const footer = document.getElementById('f'); mountFooter(footer, theme);
  expect([...footer.querySelectorAll('.foot-services a')].map((a) => a.getAttribute('href'))).toEqual(theme.services.map((s) => `services.html#service-${s.id}`));
  expect([...footer.querySelectorAll('.foot-pages a')].map((a) => a.getAttribute('href'))).toEqual(theme.nav.map((n) => n.href));
  expect(footer.textContent).toContain(theme.tagline);
  expect(document.querySelector('.wa-float')).toBeNull();
  mountFooter(footer, filled);
  expect(document.querySelector('.wa-float').getAttribute('href')).toBe('https://wa.me/919876543210');
});

test('an unknown page name falls back to home instead of a blank page', () => {
  renderPage('nope', root, theme);
  expect(ids()[0]).toBe('hero');
});

test('header and footer show the swoosh-truck logo picture, named for screen readers', () => {
  const header = document.getElementById('h'), footer = document.getElementById('f'); mountHeader(header, theme, 'home'); mountFooter(footer, theme);
  const head = header.querySelector('a.logo'), foot = footer.querySelector('.foot-brand .logo');
  expect(head.getAttribute('aria-label')).toBe(`${theme.name} home`);
  expect(head.querySelector('img').getAttribute('src')).toBe('brand/logo.svg');
  expect(foot.querySelector('img').getAttribute('src')).toBe('brand/logo-white.svg');
  [head, foot].forEach((logo) => {
    const img = logo.querySelector('img');
    expect(existsSync(file(`public/${img.getAttribute('src')}`))).toBe(true);
    expect(img.getAttribute('alt')).toBe(head === logo ? '' : theme.name);
  });
  expect(readFileSync(file('public/brand/logo.svg'), 'utf8')).not.toMatch(/<text/);
});

test('every page links the logo as its browser tab icon', () => {
  expect(existsSync(file('public/favicon.svg'))).toBe(true);
  theme.nav.forEach((item) => expect(readFileSync(file(item.href), 'utf8')).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml">'));
});

test('contract vehicle placement is the sixth service, in the client wording, on home and services pages', () => {
  const v = theme.services.find((s) => s.id === 'vehicles');
  expect(theme.services.indexOf(v)).toBe(5);
  expect(v.title).toBe('Contract-Based Vehicle Placement Services');
  expect(v.items.map((i) => i.label)).toEqual(['Vehicle Options', 'Flexible Packages', 'Serving']);
  expect(v.items[0].text).toBe('Three-Wheelers, Tata Ace, Pickup, 14–17 Ft, 19–22 Ft Containers.');
  renderPage('services', root, theme);
  const row = root.querySelector('#service-vehicles');
  expect(row.querySelector('.slogan').textContent).toBe('Dedicated Vehicles. Flexible Contracts. Reliable Logistics.');
  expect(row.querySelector('img').getAttribute('alt')).toBe(theme.photos.vehicles.alt);
  root.replaceChildren(); renderPage('home', root, theme);
  expect(root.querySelectorAll('#services .card').length).toBe(6);
});

test('client contact details are filled in and shown on the contact page and footer', () => {
  expect(theme.contact).toMatchObject({ phone: '+91 85297 18529', email: 'info@allwayslac.in', address: 'Fursungi, Pune, Maharashtra' });
  renderPage('contact', root, theme);
  expect(root.querySelector('.details a[href^="tel:"]').getAttribute('href')).toBe('tel:+918529718529');
  expect(root.querySelector('.details a[href^="mailto:"]').getAttribute('href')).toBe('mailto:info@allwayslac.in');
  expect(root.querySelector('.details').textContent).not.toContain('will be added');
});

test('top strip shows phone and email as links once known', () => {
  const strip = document.createElement('span'); fillUtil(strip, theme);
  expect([...strip.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['tel:+918529718529', 'mailto:info@allwayslac.in']);
  const empty = document.createElement('span'); fillUtil(empty, { ...theme, contact: { phone: '', email: '', address: '', whatsapp: '' } });
  expect(empty.textContent).toBe(theme.tagline);
});
