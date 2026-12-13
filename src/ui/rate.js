// "Get rate" panel: three fields, instant demo prices.
import { quoteRates } from '../data/rates.js';
import { theme } from '../theme.js';
import { openPanel, el } from './panel.js';

function field(labelText, name, attrs = {}) {
  const wrap = el('label', 'field'), input = el('input'), error = el('span', 'field-error');
  input.name = name; Object.entries(attrs).forEach(([k, v]) => input.setAttribute(k, v));
  error.id = `err-${name}`; error.setAttribute('aria-live', 'polite'); input.setAttribute('aria-describedby', error.id);
  wrap.append(el('span', 'field-label', labelText), input, error);
  return { wrap, input, error };
}

export function rateForm() {
  const form = el('form', 'rate-form'); form.noValidate = true;
  const from = field('From PIN code', 'fromPin', { inputmode: 'numeric', maxlength: '6', placeholder: '411001', autocomplete: 'off' });
  const to = field('To PIN code', 'toPin', { inputmode: 'numeric', maxlength: '6', placeholder: '110001', autocomplete: 'off' });
  const weight = field('Weight in kg', 'weightKg', { inputmode: 'decimal', maxlength: '8', placeholder: '2.5', autocomplete: 'off' });
  const go = el('button', 'primary', 'Show prices'); go.type = 'submit';
  const out = el('div', 'rate-out'); out.setAttribute('aria-live', 'polite');
  form.append(from.wrap, to.wrap, weight.wrap, go, out, el('p', 'demo-note', 'Demo data. Indicative prices only.'));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const result = quoteRates({ fromPin: from.input.value, toPin: to.input.value, weightKg: weight.input.value });
    const errors = result.ok ? {} : result.errors;
    [[from, 'fromPin'], [to, 'toPin'], [weight, 'weightKg']].forEach(([f, key]) => { f.error.textContent = errors[key] ?? ''; f.input.setAttribute('aria-invalid', errors[key] ? 'true' : 'false'); });
    out.replaceChildren();
    if (!result.ok) { [from, to, weight].find((f) => f.error.textContent)?.input.focus(); return; }
    const list = el('ul', 'quotes');
    result.quotes.forEach((q) => { const li = el('li'); li.append(el('b', '', q.service), el('span', '', q.days), el('strong', '', `${theme.currency}${q.price.toLocaleString('en-IN')}`)); list.append(li); });
    out.append(el('p', 'charge', `Charged as ${result.chargeableKg} kg`), list);
  });
  return form;
}
export function mountRate(button) { button.addEventListener('click', () => openPanel('Get a rate', rateForm())); }
