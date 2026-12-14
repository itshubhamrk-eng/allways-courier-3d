// Parts shared by every page: top bar, footer, floating WhatsApp button.
import { openPanel, el } from './panel.js';
import { leadForm } from './lead.js';
import { mountMenu } from './menu.js';

// Four-ways logo mark: arrows in every direction, one in the brand colour. Constant markup only.
const ARROW = 'M0 -50 L18 -28 H7 V-9 H-7 V-28 H-18 Z';
export function logoMark() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '-56 -56 112 112'); svg.setAttribute('class', 'mark'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = [0, 90, 180, 270].map((turn) => `<path d="${ARROW}" transform="rotate(${turn})"${turn === 90 ? ' class="go"' : ''}/>`).join('') + '<circle r="5" class="go"/>';
  return svg;
}

/** Mark plus two-line wordmark: name, and the short line under it. */
export function logoContent(theme) {
  const words = el('span', 'logo-words');
  words.append(el('span', 'logo-name', theme.logoText), el('span', 'logo-sub', theme.logoSub));
  return [logoMark(), words];
}

export const waLink = (number) => `https://wa.me/${String(number).replace(/\D/g, '')}`;
export const telLink = (number) => `tel:${String(number).replace(/[^\d+]/g, '')}`;
export const openQuote = (theme, selected) => openPanel('Get a quote', leadForm('quote', theme.services.map((s) => s.title), selected));

/** Top strip: phone and email as links when known, otherwise the tagline. */
export function fillUtil(node, theme) {
  const { phone, email } = theme.contact;
  if (!phone && !email) { node.textContent = theme.tagline; return; }
  node.replaceChildren();
  if (phone) { const a = el('a', '', `Call ${phone}`); a.href = telLink(phone); node.append(a); }
  if (email) { const a = el('a', '', email); a.href = `mailto:${email}`; node.append(a); }
}

export function mountHeader(header, theme, current) {
  const wrap = el('div', 'wrap'), logo = el('a', 'logo'), links = el('nav', 'links');
  logo.append(...logoContent(theme)); logo.href = 'index.html'; logo.setAttribute('aria-label', `${theme.name} home`); links.setAttribute('aria-label', 'Pages');
  theme.nav.forEach((item) => { const a = el('a', '', item.label); a.setAttribute('href', item.href); if (item.page === current) a.setAttribute('aria-current', 'page'); links.append(a); });
  const quote = el('button', 'btn', 'Get a quote'), menu = el('button', 'menu-button'); quote.type = menu.type = 'button';
  menu.id = 'menu-button'; menu.setAttribute('aria-label', 'Menu'); menu.setAttribute('aria-expanded', 'false'); menu.append(el('i'), el('i'), el('i'));
  quote.addEventListener('click', () => openQuote(theme));
  wrap.append(logo, links, quote, menu); header.replaceChildren(wrap);
  mountMenu(menu, links);
}

export function mountFooter(footer, theme) {
  const wrap = el('div', 'wrap foot-grid');
  const column = (className, title, nodes) => { const c = el('div', className); c.append(el('h4', '', title), ...nodes); return c; };
  const link = (text, href) => { const a = el('a', '', text); a.setAttribute('href', href); return a; };
  const brand = el('div', 'foot-brand'); const footLogo = el('b', 'logo'); footLogo.append(...logoContent(theme));
  brand.append(footLogo, el('p', '', theme.name), el('p', 'foot-tag', theme.tagline));
  const c = theme.contact, contact = [];
  if (c.phone) contact.push(link(c.phone, telLink(c.phone)));
  if (c.email) contact.push(link(c.email, `mailto:${c.email}`));
  if (c.address) contact.push(el('p', '', c.address));
  if (!contact.length) contact.push(link('Send an enquiry', 'contact.html'));
  wrap.append(brand,
    column('foot-pages', 'Company', theme.nav.map((n) => link(n.label, n.href))),
    column('foot-services', 'Services', theme.services.map((s) => link(s.title, `services.html#service-${s.id}`))),
    column('foot-contact', 'Contact', contact));
  const base = el('div', 'foot-base'), bw = el('div', 'wrap'); bw.append(el('span', '', `© ${theme.name}`), el('span', '', theme.hero.strip)); base.append(bw);
  footer.className = 'foot'; footer.replaceChildren(wrap, base);

  document.querySelector('.wa-float')?.remove();
  if (c.whatsapp) {
    const wa = el('a', 'wa-float', 'WhatsApp'); wa.href = waLink(c.whatsapp); wa.target = '_blank'; wa.rel = 'noopener'; wa.setAttribute('aria-label', 'Chat on WhatsApp');
    document.body.append(wa);
  }
}
