// Tracking box in the top bar: looks a number up in the demo data and shows the result in a panel.
import { lookupTracking, STATUS_LABEL } from '../data/tracking.js';
import { openPanel, closePanel, el } from './panel.js';

const demoNote = () => el('p', 'demo-note', 'Demo data. Not a live shipment.');

/** Build the panel body for a lookup result. All visitor text goes in as text, never as HTML. */
export function renderTrack(result, typed, onJump, retry) {
  const box = el('div', 'track-result');
  if (!result.ok) {
    box.append(el('p', 'lead', result.reason === 'empty' ? 'Enter a tracking number to follow a parcel.' : `We could not find "${typed.slice(0, 40)}${typed.length > 40 ? '…' : ''}".`));
    box.append(el('p', '', 'Try one of these demo numbers:'));
    const row = el('div', 'chips');
    result.suggestions.forEach((n) => { const b = el('button', 'chip', n); b.type = 'button'; b.addEventListener('click', () => retry(n)); row.append(b); });
    box.append(row, demoNote());
    return box;
  }
  const head = el('div', 'track-head');
  head.append(el('span', `status status-${result.status}`, STATUS_LABEL[result.status]), el('span', 'awb', result.awb));
  box.append(head, el('p', 'eta', result.eta));
  const list = el('ol', 'timeline');
  result.events.forEach((e, i) => { const li = el('li', i === 0 ? 'latest' : ''); li.append(el('b', '', e.text), el('span', '', `${e.place} · ${e.time}`)); list.append(li); });
  const go = el('button', 'primary', 'See it on the journey'); go.type = 'button';
  go.addEventListener('click', () => { closePanel(); onJump(result.sceneId); });
  box.append(list, go, demoNote());
  return box;
}

export function mountTrack(form, input, onJump) {
  const show = (value) => { input.value = value; const typed = String(value); openPanel('Track a parcel', renderTrack(lookupTracking(typed), typed.trim(), onJump, show)); };
  form.addEventListener('submit', (e) => { e.preventDefault(); show(input.value); });
}
