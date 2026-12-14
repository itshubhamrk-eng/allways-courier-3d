// The whole home page below the top bar, built from the theme: hero with action box, services, coverage, about, contact, footer.
import { openPanel, el } from './panel.js';
import { leadForm } from './lead.js';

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

// Decorative hero picture: truck on a moving road, plane overhead. Constant markup only.
const SCENE = `
  <g class="stars"><circle cx="60" cy="48" r="2"/><circle cx="170" cy="92" r="1.5"/><circle cx="330" cy="40" r="2"/><circle cx="455" cy="110" r="1.5"/><circle cx="250" cy="130" r="1.5"/></g>
  <path class="arc" d="M-20 170 Q 260 -30 540 90"/>
  <g class="plane"><path d="M21 15l-8-4V5a1.5 1.5 0 0 0-3 0v6l-8 4v2l8-2v4l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-4l8 2z" transform="rotate(68 12 12) scale(2)"/></g>
  <g class="skyline"><path d="M0 290V236h58v54zM78 290v-84h40v84zM134 290v-48l44-22 44 22v48zM246 290v-66h70v66zM336 290v-96h34v96zM392 290v-50h92v50zM520 290V236h58v54zM598 290v-84h40v84zM654 290v-48l44-22 44 22v48zM766 290v-66h70v66zM856 290v-96h34v96zM912 290v-50h92v50z"/></g>
  <rect class="ground" x="0" y="290" width="520" height="90"/>
  <line class="lane" x1="-60" y1="338" x2="580" y2="338"/>
  <g class="truck">
    <rect class="body" x="120" y="196" width="170" height="92" rx="8"/>
    <text x="205" y="251" text-anchor="middle"></text>
    <path class="body" d="M298 226h46l34 32v30h-80z"/>
    <path class="glass" d="M310 236h30l20 20h-50z"/>
    <g class="wheel"><circle cx="170" cy="294" r="20"/><circle class="hub" cx="170" cy="294" r="7"/></g>
    <g class="wheel"><circle cx="336" cy="294" r="20"/><circle class="hub" cx="336" cy="294" r="7"/></g>
  </g>`;
function scene(logoText) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 520 380'); svg.setAttribute('class', 'scene'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.innerHTML = SCENE;
  svg.querySelector('.truck text').textContent = logoText;
  return svg;
}

/** Hero box: pick a service, read what it covers, ask for a quote with it already chosen. */
function finder(theme) {
  const box = el('div', 'actions'), list = el('div', 'tabs'); list.setAttribute('role', 'tablist'); list.setAttribute('aria-label', 'Find a service');
  const titles = theme.services.map((s) => s.title);
  const tabs = theme.services.map((s, i) => {
    const tab = el('button', 'tab'), pane = el('div', 'tab-pane'), tags = el('ul', 'tags'), row = el('div', 'finder-row');
    tab.type = 'button'; tab.id = `tab-${i}`; pane.id = `pane-${i}`; tab.append(icon(s.icon), el('span', '', s.short));
    tab.setAttribute('role', 'tab'); tab.setAttribute('aria-controls', pane.id);
    pane.setAttribute('role', 'tabpanel'); pane.setAttribute('aria-labelledby', tab.id);
    s.items.slice(0, 4).forEach((item) => tags.append(el('li', '', item.label)));
    if (s.items.length > 4) tags.append(el('li', 'more', `+${s.items.length - 4} more`));
    const quote = el('button', 'btn', 'Get a quote'), more = el('a', 'text-link', 'See details'); quote.type = 'button'; more.href = `#service-${s.id}`;
    quote.addEventListener('click', () => openPanel('Get a quote', leadForm('quote', titles, s.title)));
    row.append(quote, more); pane.append(el('h3', '', s.title), el('p', '', s.text), tags, row);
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
  list.append(...tabs.map((t) => t.tab)); box.append(el('p', 'finder-title', 'What do you need?'), list, ...tabs.map((t) => t.pane)); select(0);
  return box;
}

/** Fade sections in as they scroll into view. Skipped where the browser cannot observe, so nothing stays hidden. */
function reveal(nodes) {
  if (typeof IntersectionObserver !== 'function') return;
  const watch = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); watch.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  nodes.forEach((n) => { n.classList.add('reveal'); watch.observe(n); });
}

export function mountHome(root, theme) {
  const section = (id, className) => { const s = el('section', className); s.id = id; const w = el('div', 'wrap'); s.append(w); root.append(s); return w; };

  const hero = section('hero', 'hero'), heroText = el('div'), h1 = el('h1', '', `${theme.hero.title} `), art = el('div', 'art');
  h1.append(el('em', '', theme.hero.highlight), '.'); art.append(scene(theme.logoText));
  heroText.append(h1, el('p', 'hero-text', theme.hero.text), finder(theme)); hero.append(heroText, art);

  const clients = section('clients', 'strip'), track = el('div', 'marquee');
  [0, 1].forEach((n) => { const g = el('div', 'names'); if (n) g.setAttribute('aria-hidden', 'true'); theme.clients.forEach((name) => g.append(el('span', '', name))); track.append(g); });
  clients.append(el('p', 'strip-label', 'Appointment deliveries to'), track);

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
  fw.append(el('b', '', theme.name), el('span', '', theme.tagline), el('span', 'foot-note', 'Forms on this page are samples and send nothing yet.'));
  footer.append(fw); root.append(footer);
  reveal([...root.querySelectorAll('.service, .fact, .about .wrap > *')]);
}
