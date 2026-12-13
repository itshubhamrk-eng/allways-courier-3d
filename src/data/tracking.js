// Demo tracking lookup. Reads only from theme.demo.tracking; never touches the network.
import { theme } from '../theme.js';

const book = theme.demo.tracking;
const known = () => Object.keys(book);

/** Look up a tracking number typed by a visitor. Any input is safe: it is only ever compared, never run or stored. */
export function lookupTracking(input) {
  const awb = String(input ?? '').trim().toUpperCase();
  if (!awb) return { ok: false, reason: 'empty', suggestions: known() };
  if (!Object.hasOwn(book, awb)) return { ok: false, reason: 'unknown', suggestions: known() };
  const s = book[awb];
  return { ok: true, awb, status: s.status, sceneId: s.sceneId, eta: s.eta, events: s.events.map((e) => ({ ...e })) };
}
export const STATUS_LABEL = { in_transit: 'In transit', out_for_delivery: 'Out for delivery', delivered: 'Delivered' };
