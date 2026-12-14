import { leadForm } from '../src/ui/lead.js';

const submit = (form) => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
const fill = (form, name, value) => { form.querySelector(`[name="${name}"]`).value = value; };

test('empty form shows an error on name and phone and keeps the form', () => {
  const wrap = leadForm('pickup'); document.body.replaceChildren(wrap);
  submit(wrap.querySelector('form'));
  expect([...wrap.querySelectorAll('.field-error')].filter((e) => e.textContent).length).toBe(2);
  expect(wrap.querySelector('[name="name"]').getAttribute('aria-invalid')).toBe('true');
  expect(document.activeElement).toBe(wrap.querySelector('[name="name"]'));
});

test('a bad phone number is refused', () => {
  const wrap = leadForm('sales'); document.body.replaceChildren(wrap); const form = wrap.querySelector('form');
  fill(form, 'name', 'Asha'); fill(form, 'phone', 'call me'); submit(form);
  expect(wrap.querySelector('form')).not.toBeNull();
  expect(wrap.querySelector('[name="phone"]').getAttribute('aria-invalid')).toBe('true');
  expect(wrap.querySelector('[name="name"]').getAttribute('aria-invalid')).toBe('false');
});

test('a valid form is replaced by a thank-you that says nothing was sent', () => {
  const wrap = leadForm('pickup'); document.body.replaceChildren(wrap); const form = wrap.querySelector('form');
  fill(form, 'name', 'Asha'); fill(form, 'phone', '+91 98765 43210'); submit(form);
  expect(wrap.querySelector('form')).toBeNull();
  expect(wrap.querySelector('[role="status"]').textContent).toContain('nothing was sent');
});

test('a quote form offers the given services, a pickup form does not ask', () => {
  const quote = leadForm('quote', ['Surface', 'Air']);
  expect([...quote.querySelectorAll('select[name="service"] option')].map((o) => o.textContent)).toEqual(['Choose a service', 'Surface', 'Air']);
  expect(leadForm('pickup').querySelector('select')).toBeNull();
});

test('typed text never becomes markup', () => {
  const wrap = leadForm('sales'); document.body.replaceChildren(wrap); const form = wrap.querySelector('form');
  fill(form, 'name', '<img src=x onerror=alert(1)>'); fill(form, 'phone', '9876543210'); submit(form);
  expect(wrap.querySelector('img')).toBeNull();
});

test('a quote form can open with a service already chosen', () => {
  const quote = leadForm('quote', ['Surface', 'Air'], 'Air');
  expect(quote.querySelector('select[name="service"]').value).toBe('Air');
});
