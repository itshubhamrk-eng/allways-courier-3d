// The whole home page below the top bar, built from the theme: hero with action box, services, coverage, about, contact, footer.
import { openPanel, el } from './panel.js';
import { leadForm } from './lead.js';
import { mountTrack } from './track.js';

// Fixed line icons. Constant markup only, never visitor text.
const ICONS = {
  truck: 'M2 7h11v9H2zM13 10h4l3 3v3h-7zM6.5 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM16.5 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z',
  store: 'M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9a2.7 2.7 0 0 0 5.33 0 2.7 2.7 0 0 0 5.34 0A2.7 2.7 0 0 0 20 9M9 20v-6h6v6',
  plane: 'M21 15l-8-4V5a1.5 1.5 0 0 0-3 0v6l-8 4v2l8-2v4l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-4l8 2z',
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8',
  box: 'M12 3l9 4.5v9L12 21l-9-4.5v-9zM3 7.5l9 4.5 9-4.5M12 12v9M7.5 5.2l9 4.5',
};
const NS = 'http://www.w3.org/2000/svg';
function icon(name) {
  const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'icon'); svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', ICONS[name] ?? ICONS.box); svg.append(path);
  return svg;
}

function actionBox(theme) {
  const box = el('div', 'actions'), list = el('div', 'tabs'); list.setAttribute('role', 'tablist'); list.setAttribute('aria-label', 'Quick actions');
  const trackForm = el('form', 'track-row'), label = el('label', 'sr', 'Tracking number'), input = el('input'), go = el('button', 'btn', 'Track');
  input.id = 'track-input'; label.htmlFor = input.id; input.name = 'awb'; input.placeholder = 'Enter tracking number'; input.maxLength = 40; input.autocomplete = 'off'; go.type = 'submit';
  trackForm.setAttribute('role', 'search'); trackForm.append(label, input, go);
  const trackPane = el('div'); trackPane.append(trackForm, el('p', 'demo-note', 'Sample tracking. Try AWC1001, AWC1002 or AWC1003.'));
  mountTrack(trackForm, input);
  const tabs = [
    ['Track parcel', trackPane],
    ['Get a quote', leadForm('quote', theme.services.map((s) => s.title))],
    ['Book a pickup', leadForm('pickup')],
  ].map(([title, content], i) => {
    const tab = el('button', 'tab', title), pane = el('div', 'tab-pane');
    tab.type = 'button'; tab.id = `tab-${i}`; pane.id = `pane-${i}`;
    tab.setAttribute('role', 'tab'); tab.setAttribute('aria-controls', pane.id);
    pane.setAttribute('role', 'tabpanel'); pane.setAttribute('aria-labelledby', tab.id); pane.append(content);
    return { tab, pane };
  });
  const select = (index, focus) => tabs.forEach(({ tab, pane }, i) => {
    const on = i === index;
    tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1; pane.hidden = !on;
    if (on && focus) tab.focus();
  });
  tabs.forEach(({ tab }, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (step) { e.preventDefault(); select((i + step + tabs.length) % tabs.length, true); }
    });
  });
  list.append(...tabs.map((t) => t.tab)); box.append(list, ...tabs.map((t) => t.pane)); select(0);
  return box;
}

export function mountHome(root, theme) {
  const section = (id, className) => { const s = el('section', className); s.id = id; const w = el('div', 'wrap'); s.append(w); root.append(s); return w; };

  const hero = section('hero', 'hero'), heroText = el('div'), h1 = el('h1', '', `${theme.hero.title} `), art = el('div', 'art');
  h1.append(el('em', '', theme.hero.highlight), '.'); art.append(icon('truck'));
  heroText.append(h1, el('p', 'hero-text', theme.hero.text), actionBox(theme)); hero.append(heroText, art);

  const services = section('services', 'band');
  services.append(el('h2', '', 'Our services'), el('p', 'sub', theme.servicesSub), el('p', 'lede', theme.servicesIntro));
  const grid = el('div', 'grid');
  theme.services.forEach((s, i) => {
    const card = el('article', 'service'), ul = el('ul'); card.id = `service-${s.id}`;
    s.items.forEach((item) => { const li = el('li'); li.append(el('b', '', item.label)); if (item.text) li.append(`: ${item.text}`); ul.append(li); });
    const head = el('div', 'service-head'); head.append(icon(s.icon), el('span', 'num', String(i + 1).padStart(2, '0')));
    const side = el('div', 'service-side'); side.append(head, el('h3', '', s.title), el('p', 'intro', s.text));
    card.append(side, ul); grid.append(card);
  });
  services.append(grid);

  const coverage = section('coverage', 'facts');
  theme.coverage.forEach((c) => { const d = el('div', 'fact'); d.append(el('b', '', c.value), el('span', '', c.label)); coverage.append(d); });

  const about = section('about', 'band about'), aboutText = el('div'), points = el('ul', 'points');
  theme.about.points.forEach((p) => points.append(el('li', '', p)));
  aboutText.append(el('h2', '', theme.about.title), el('p', 'about-lead', theme.about.lead), el('p', '', theme.about.body));
  about.append(aboutText, points);

  const contact = section('contact', 'cta');
  const pickup = el('button', 'btn dark', 'Book a pickup'), sales = el('button', 'btn line', 'Talk to sales'), row = el('div', 'cta-row'); pickup.type = sales.type = 'button';
  pickup.addEventListener('click', () => openPanel('Book a pickup', leadForm('pickup')));
  sales.addEventListener('click', () => openPanel('Talk to sales', leadForm('sales')));
  row.append(pickup, sales);
  contact.append(el('h2', '', 'Ready to send?'), el('p', '', 'Book a pickup in a minute, or talk to our team about your business.'), row);

  const footer = el('footer', 'foot'), fw = el('div', 'wrap');
  fw.append(el('b', '', theme.name), el('span', '', theme.tagline), el('span', 'foot-note', 'Tracking and forms on this page are samples and send nothing yet.'));
  footer.append(fw); root.append(footer);
}
