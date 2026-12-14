// Short contact form used for quotes, pickups and sales calls. Validates, then says thanks.
// It never sends anything anywhere: there is no server behind this site yet.
import { el } from './panel.js';

const PHONE = /^\+?[0-9][0-9 \-]{6,17}$/;
const COPY = {
  quote: { message: 'What do you need moved? (optional)', button: 'Request a quote' },
  pickup: { message: 'What are you sending? (optional)', button: 'Request pickup' },
  sales: { message: 'How can we help? (optional)', button: 'Request a call' },
};
let serial = 0;

export function leadForm(kind, services = [], selected = '') {
  const copy = COPY[kind] ?? COPY.sales, uid = ++serial;
  const wrap = el('div', 'lead-form'), form = el('form'); form.noValidate = true;
  const make = (labelText, name, tag = 'input', attrs = {}) => {
    const label = el('label', 'field'), input = el(tag), error = el('span', 'field-error');
    input.name = name; Object.entries(attrs).forEach(([k, v]) => input.setAttribute(k, v));
    error.id = `err-${name}-${uid}`; error.setAttribute('aria-live', 'polite'); input.setAttribute('aria-describedby', error.id);
    label.append(el('span', 'field-label', labelText), input, error); form.append(label);
    return { input, error };
  };
  const name = make('Your name', 'name', 'input', { maxlength: '80', autocomplete: 'name' });
  const phone = make('Phone number', 'phone', 'input', { maxlength: '20', inputmode: 'tel', autocomplete: 'tel' });
  if (kind === 'quote') {
    const service = make('Service', 'service', 'select');
    service.input.append(el('option', '', 'Choose a service'), ...services.map((title) => el('option', '', title)));
    service.input.firstChild.value = '';
    if (services.includes(selected)) service.input.value = selected;
  }
  make(copy.message, 'message', 'textarea', { maxlength: '500', rows: '3' });
  const go = el('button', 'primary', copy.button); go.type = 'submit';
  form.append(go, el('p', 'demo-note', 'Sample form. Nothing you type leaves this page.'));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errors = [[name, name.input.value.trim() ? '' : 'Please tell us your name'], [phone, PHONE.test(phone.input.value.trim()) ? '' : 'Enter a phone number we can call']];
    errors.forEach(([f, msg]) => { f.error.textContent = msg; f.input.setAttribute('aria-invalid', msg ? 'true' : 'false'); });
    const bad = errors.find(([, msg]) => msg);
    if (bad) { bad[0].input.focus(); return; }
    const thanks = el('p', 'thanks', 'Thanks. This is a sample form, nothing was sent.'); thanks.setAttribute('role', 'status'); thanks.tabIndex = -1;
    wrap.replaceChildren(thanks); thanks.focus();
  });
  wrap.append(form);
  return wrap;
}
