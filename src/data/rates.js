// Demo rate calculator. Prices come from theme.demo.rates; nothing is sent anywhere.
import { theme } from '../theme.js';

export const MAX_WEIGHT_KG = 1000;
const PIN = /^[1-9][0-9]{5}$/;                       // Indian PIN code: six digits, not starting with 0

/** Quote every service for a shipment. Returns field-by-field errors instead of prices when input is not usable. */
export function quoteRates({ fromPin, toPin, weightKg } = {}) {
  const from = String(fromPin ?? '').trim(), to = String(toPin ?? '').trim();
  const raw = typeof weightKg === 'string' ? weightKg.trim() : weightKg;
  const weight = raw === '' || raw === null || raw === undefined ? NaN : Number(raw);
  const errors = {};
  if (!PIN.test(from)) errors.fromPin = 'Enter a 6-digit PIN code';
  if (!PIN.test(to)) errors.toPin = 'Enter a 6-digit PIN code';
  if (!Number.isFinite(weight) || weight <= 0) errors.weightKg = 'Enter a weight above 0 kg';
  else if (weight > MAX_WEIGHT_KG) errors.weightKg = `For loads over ${MAX_WEIGHT_KG} kg, talk to our freight team`;
  if (Object.keys(errors).length) return { ok: false, errors };

  const chargeable = Math.ceil(weight * 2) / 2;      // rounded up to the next half kilo
  const zone = from[0] === to[0] ? 1 : 1.4;
  const sameCity = from.slice(0, 3) === to.slice(0, 3);
  const quotes = theme.demo.rates.filter((r) => !r.sameCityOnly || sameCity)
    .map((r) => ({ service: r.service, days: r.days, price: Math.round((r.base + r.perKg * chargeable) * zone) }));
  return { ok: true, quotes, chargeableKg: chargeable };
}
