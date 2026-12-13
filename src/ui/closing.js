// Everything below the 3D journey: about, services, numbers, call to action, footer. Plain HTML, no 3D.
import { openPanel, el } from './panel.js';
import { stillPath } from './stills.js';

const PHONE = /^\+?[0-9][0-9 \-]{6,17}$/;

/** A short demo contact form. Validates, then says thanks. It never sends anything anywhere. */
export function leadForm(kind) {
  const wrap = el('div', 'lead-form'), form = el('form'); form.noValidate = true;
  const make = (labelText, name, tag = 'input', attrs = {}) => {
    const label = el('label', 'field'), input = el(tag), error = el('span', 'field-error');
    input.name = name; Object.entries(attrs).forEach(([k, v]) => input.setAttribute(k, v));
    error.id = `err-${name}`; error.setAttribute('aria-live', 'polite'); input.setAttribute('aria-describedby', error.id);
    label.append(el('span', 'field-label', labelText), input, error); form.append(label);
    return { input, error };
  };
  const name = make('Your name', 'name', 'input', { maxlength: '80', autocomplete: 'name' });
  const phone = make('Phone number', 'phone', 'input', { maxlength: '20', inputmode: 'tel', autocomplete: 'tel' });
  make(kind === 'pickup' ? 'What are you sending? (optional)' : 'How can we help? (optional)', 'message', 'textarea', { maxlength: '500', rows: '3' });
  const go = el('button', 'primary', kind === 'pickup' ? 'Request pickup' : 'Request a call'); go.type = 'submit';
  form.append(go, el('p', 'demo-note', 'Demo form. Nothing you type leaves this page.'));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errors = [[name, name.input.value.trim() ? '' : 'Please tell us your name'], [phone, PHONE.test(phone.input.value.trim()) ? '' : 'Enter a phone number we can call']];
    errors.forEach(([f, msg]) => { f.error.textContent = msg; f.input.setAttribute('aria-invalid', msg ? 'true' : 'false'); });
    const bad = errors.find(([, msg]) => msg);
    if (bad) { bad[0].input.focus(); return; }
    const thanks = el('p', 'thanks', 'Thanks. This is a demo, nothing was sent.'); thanks.setAttribute('role', 'status'); thanks.tabIndex = -1;
    wrap.replaceChildren(thanks); thanks.focus();
  });
  wrap.append(form);
  return wrap;
}

export function mountClosing(root, theme, { onBookPickup, onTalkToSales, onJump = () => {} } = {}) {
  const section = (id, className) => { const s = el('section', className); s.id = id; root.append(s); return s; };

  const about = section('about', 'band about');
  const aboutText = el('div', 'about-text');
  aboutText.append(el('div', 'eyebrow', 'About us'), el('h2', '', theme.about.title), el('p', 'about-lead', theme.about.lead), el('p', '', theme.about.body));
  const points = el('div', 'about-points');
  theme.about.points.forEach((p, i) => { const d = el('div', 'about-point'); d.append(el('span', 'about-n', String(i + 1).padStart(2, '0')), el('h3', '', p.title), el('p', '', p.text)); points.append(d); });
  about.append(aboutText, points);

  const services = section('services', 'band');
  services.append(el('div', 'eyebrow', 'Services'), el('h2', '', 'Every way it can travel'));
  const grid = el('div', 'cards');
  theme.services.forEach((s) => {
    const card = el('article', 'card'), media = el('div', 'card-media'); media.dataset.scene = s.sceneId;
    media.style.backgroundImage = `url(${stillPath(s.sceneId)}), linear-gradient(135deg, ${theme.colors.ink}, ${theme.colors.brand})`;
    const go = el('button', 'card-link', 'See it on the journey'); go.type = 'button'; go.addEventListener('click', () => onJump(s.sceneId));
    card.append(media, el('h3', '', s.title), el('p', '', s.text), go); grid.append(card);
  });
  services.append(grid);

  const numbers = section('numbers', 'band numbers');
  theme.numbers.forEach((n) => { const d = el('div', 'number'); d.append(el('b', '', `${n.value.toLocaleString('en-IN')}${n.suffix}`), el('span', '', n.label)); numbers.append(d); });

  const contact = section('contact', 'band cta');
  contact.append(el('h2', '', 'Ready when you are.'), el('p', '', 'Book a pickup in a minute, or talk to our team about moving your business.'));
  const row = el('div', 'cta-row');
  const pickup = el('button', 'primary', 'Book a pickup'), sales = el('button', 'outline', 'Talk to sales'); pickup.type = sales.type = 'button';
  pickup.addEventListener('click', onBookPickup ?? (() => openPanel('Book a pickup', leadForm('pickup'))));
  sales.addEventListener('click', onTalkToSales ?? (() => openPanel('Talk to sales', leadForm('sales'))));
  row.append(pickup, sales); contact.append(row);

  const footer = el('footer', 'foot');
  footer.append(el('b', '', theme.name), el('span', '', theme.tagline), el('span', 'foot-note', 'Concept site. Figures, prices and tracking shown here are sample data.'));
  root.append(footer);
}
