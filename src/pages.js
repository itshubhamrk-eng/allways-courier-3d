// The four pages, each built from sections that read everything from the theme.
import { el } from './ui/panel.js';
import { leadForm } from './ui/lead.js';
import { openQuote, waLink, telLink } from './ui/layout.js';

export const PAGES = ['home', 'about', 'services', 'contact'];

// Fixed line icons. Constant markup only, never visitor text.
const ICONS = {
  truck: 'M2 7h11v9H2zM13 10h4l3 3v3h-7zM6.5 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM16.5 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z',
  store: 'M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9a2.7 2.7 0 0 0 5.33 0 2.7 2.7 0 0 0 5.34 0A2.7 2.7 0 0 0 20 9M9 20v-6h6v6',
  plane: 'M21 15l-8-4V5a1.5 1.5 0 0 0-3 0v6l-8 4v2l8-2v4l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-4l8 2z',
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8',
  box: 'M12 3l9 4.5v9L12 21l-9-4.5v-9zM3 7.5l9 4.5 9-4.5M12 12v9M7.5 5.2l9 4.5',
  check: 'M4 12.5l5 5L20 6.5',
};
const NS = 'http://www.w3.org/2000/svg';
function icon(name) {
  const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'icon'); svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', ICONS[name] ?? ICONS.box); svg.append(path);
  return svg;
}
function photo(theme, key, className = '') {
  const img = el('img', className), p = theme.photos[key];
  img.src = p.src; img.alt = p.alt; img.loading = key === 'home-banner' ? 'eager' : 'lazy'; img.decoding = 'async';
  return img;
}
const link = (text, href, className = '') => { const a = el('a', className, text); a.setAttribute('href', href); return a; };
const heading = (eyebrow, title, sub) => { const h = el('div', 'heading'); h.append(el('p', 'eyebrow', eyebrow), el('h2', '', title)); if (sub) h.append(el('p', 'lede', sub)); return h; };

function builder(root, theme) {
  const section = (id, className) => { const s = el('section', className); s.id = id; const w = el('div', 'wrap'); s.append(w); root.append(s); return { s, w }; };
  return {
    hero() {
      const { s, w } = section('hero', 'hero'), h1 = el('h1', '', `${theme.hero.title} `), row = el('div', 'btn-row'), pic = el('div', 'hero-picture');
      const quote = el('button', 'btn big', 'Get a quote'); quote.type = 'button'; quote.addEventListener('click', () => openQuote(theme));
      h1.append(el('em', '', theme.hero.highlight), '.'); row.append(quote, link('Our services', 'services.html', 'btn big line'));
      pic.append(photo(theme, 'home-banner')); s.prepend(pic); w.classList.add('hero-copy');
      w.append(el('p', 'eyebrow', theme.tagline), h1, el('p', 'hero-text', theme.hero.text), row);
    },
    banner(key, title, text) {
      const { s, w } = section('banner', 'banner');
      s.prepend(photo(theme, key, 'cover')); w.append(el('h1', '', title), el('p', '', text));
    },
    clients() {
      const { w } = section('clients', 'strip'), track = el('div', 'marquee');
      [0, 1].forEach((n) => { const g = el('div', 'names'); if (n) g.setAttribute('aria-hidden', 'true'); theme.clients.forEach((name) => g.append(el('span', '', name))); track.append(g); });
      w.append(el('p', 'strip-label', 'Appointment deliveries to'), track);
    },
    serviceCards() {
      const { w } = section('services', 'band'), grid = el('div', 'cards');
      theme.services.forEach((sv) => {
        const card = el('article', 'card'), body = el('div', 'card-body'), badge = el('span', 'badge'); badge.append(icon(sv.icon));
        body.append(el('h3', '', sv.title), el('p', '', sv.text), link('Learn more', `services.html#service-${sv.id}`, 'text-link'));
        card.append(photo(theme, sv.id), badge, body); grid.append(card);
      });
      w.append(heading('Our services', theme.servicesSub, theme.servicesIntro), grid);
    },
    serviceRows() {
      const { w } = section('services', 'band');
      w.append(heading('Our services', theme.servicesSub, theme.servicesIntro));
      theme.services.forEach((sv, i) => {
        const row = el('article', 'service'), text = el('div', 'service-text'), ul = el('ul'), head = el('div', 'service-head'); row.id = `service-${sv.id}`;
        sv.items.forEach((item) => { const li = el('li'); li.append(el('b', '', item.label)); if (item.text) li.append(`: ${item.text}`); ul.append(li); });
        const quote = el('button', 'btn', 'Get a quote'); quote.type = 'button'; quote.addEventListener('click', () => openQuote(theme, sv.title));
        head.append(icon(sv.icon), el('span', 'num', String(i + 1).padStart(2, '0')));
        text.append(head, el('h3', '', sv.title), el('p', 'intro', sv.text));
        if (sv.slogan) text.append(el('p', 'slogan', sv.slogan));
        text.append(ul, quote);
        row.append(photo(theme, sv.id), text); w.append(row);
      });
    },
    about(withLink) {
      const { w } = section('about', 'band about'), text = el('div');
      text.append(el('p', 'eyebrow', 'About us'), el('h2', '', theme.about.title), el('p', 'about-lead', theme.about.lead), el('p', '', theme.hero.text), el('p', '', theme.about.body));
      if (withLink) text.append(link('More about us', 'about.html', 'text-link'));
      w.append(photo(theme, 'about'), text);
    },
    why() {
      const { w } = section('why', 'band tint'), grid = el('div', 'reasons');
      theme.whyUs.forEach((r) => { const d = el('div', 'reason'), tick = el('span', 'tick'); tick.append(icon('check')); d.append(tick, el('h3', '', r.title), el('p', '', r.text)); grid.append(d); });
      w.append(heading('Why choose us', theme.tagline), grid);
    },
    process() {
      const { w } = section('process', 'band'), grid = el('ol', 'steps');
      theme.steps.forEach((st, i) => { const li = el('li', 'step'); li.append(el('span', 'n', String(i + 1)), el('h3', '', st.title), el('p', '', st.text)); grid.append(li); });
      w.append(heading('How we work', 'From enquiry to delivery'), grid);
    },
    coverage() {
      const { w } = section('coverage', 'facts');
      theme.coverage.forEach((c) => { const d = el('div', 'fact'); d.append(el('b', '', c.value), el('span', '', c.label)); w.append(d); });
    },
    cta() {
      const { w } = section('contact', 'cta'), row = el('div', 'btn-row');
      const quote = el('button', 'btn big dark', 'Get a quote'); quote.type = 'button'; quote.addEventListener('click', () => openQuote(theme));
      row.append(quote, link('Contact us', 'contact.html', 'btn big line'));
      w.append(el('h2', '', 'Ready to move your cargo?'), el('p', '', 'Tell us what you need and our team will get back to you.'), row);
    },
    contactForm() {
      const { w } = section('enquiry', 'band contact-grid'), form = el('div', 'form-card'), details = el('div', 'details'), c = theme.contact;
      form.append(el('h2', '', 'Send an enquiry'), leadForm('quote', theme.services.map((sv) => sv.title)));
      details.append(el('h2', '', 'Reach us'));
      const line = (label, node) => { const d = el('div', 'detail'); d.append(el('span', 'detail-label', label), node); details.append(d); };
      if (c.phone) line('Phone', link(c.phone, telLink(c.phone)));
      if (c.whatsapp) line('WhatsApp', link('Chat with us', waLink(c.whatsapp)));
      if (c.email) line('Email', link(c.email, `mailto:${c.email}`));
      if (c.address) line('Office', el('p', '', c.address));
      if (!c.phone && !c.email && !c.address && !c.whatsapp) details.append(el('p', 'pending', 'Phone, email and office address will be added here.'));
      line('Service area', el('p', '', theme.hero.strip));
      w.append(form, details);
    },
  };
}

export function renderPage(name, root, theme) {
  const b = builder(root, theme);
  if (name === 'about') { b.banner('manpower', 'About us', theme.about.lead); b.about(false); b.why(); b.coverage(); b.cta(); }
  else if (name === 'services') { b.banner('contract', 'Our services', theme.servicesSub); b.serviceRows(); b.coverage(); b.cta(); }
  else if (name === 'contact') { b.banner('contact', 'Contact us', 'Tell us what you need moved. We will get back to you.'); b.contactForm(); }
  else { b.hero(); b.clients(); b.serviceCards(); b.about(true); b.why(); b.process(); b.coverage(); b.cta(); }
}

/** Fade blocks in as they scroll into view. Skipped where the browser cannot observe, so nothing stays hidden. */
export function reveal(root) {
  if (typeof IntersectionObserver !== 'function') return;
  const watch = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); watch.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  root.querySelectorAll('.card, .service, .reason, .step, .fact, .about .wrap > *').forEach((n) => { n.classList.add('reveal'); watch.observe(n); });
}
