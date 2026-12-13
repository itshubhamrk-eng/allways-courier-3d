import { lookupTracking } from '../src/data/tracking.js';
import { SCENES } from '../src/core/timeline.js';

test('finds the three demo shipments, whatever the spacing or case', () => {
  expect(lookupTracking('AWC1001')).toMatchObject({ ok: true, status: 'in_transit', sceneId: 'highway' });
  expect(lookupTracking('  awc1002 ')).toMatchObject({ ok: true, awb: 'AWC1002', status: 'out_for_delivery', sceneId: 'delivered' });
  expect(lookupTracking('AWC1003')).toMatchObject({ ok: true, status: 'delivered', sceneId: 'delivered' });
});
test('empty, unknown, huge and hostile input all fail safely with suggestions', () => {
  expect(lookupTracking('')).toEqual({ ok: false, reason: 'empty', suggestions: ['AWC1001', 'AWC1002', 'AWC1003'] });
  expect(lookupTracking('   ').reason).toBe('empty');
  expect(lookupTracking(undefined).reason).toBe('empty');
  expect(lookupTracking('x'.repeat(500)).reason).toBe('unknown');
  expect(lookupTracking('<img src=x onerror=alert(1)>').ok).toBe(false);
  expect(lookupTracking('__proto__').ok).toBe(false); expect(lookupTracking('constructor').ok).toBe(false);
});
test('every shipment has a full event trail and points at a real scene', () => {
  const counts = ['AWC1001', 'AWC1002', 'AWC1003'].map((n) => {
    const r = lookupTracking(n); expect(SCENES.some((s) => s.id === r.sceneId)).toBe(true); expect(r.eta).toBeTruthy();
    r.events.forEach((e) => { expect(e.time && e.place && e.text).toBeTruthy(); });
    return r.events.length;
  });
  expect(counts).toEqual([4, 6, 8]);
});
