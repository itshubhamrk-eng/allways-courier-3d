import { quoteRates } from '../src/data/rates.js';

test('quotes three services between zones, whole-rupee prices', () => {
  const q = quoteRates({ fromPin: '411001', toPin: '110001', weightKg: 2.3 });
  expect(q.ok).toBe(true); expect(q.quotes.map((x) => x.service)).toEqual(['Surface', 'Rail Saver', 'Express Air']);
  q.quotes.forEach((x) => { expect(Number.isInteger(x.price)).toBe(true); expect(x.price).toBeGreaterThan(0); expect(x.days).toBeTruthy(); });
  expect(q.quotes[0].price).toBe(Math.round((60 + 18 * 2.5) * 1.4));      // 2.3 kg is charged as 2.5 kg, other zone
});
test('same zone is cheaper, same city adds Same Day', () => {
  const near = quoteRates({ fromPin: '411001', toPin: '411045', weightKg: 1 });
  expect(near.quotes.map((x) => x.service)).toContain('Same Day');
  expect(near.quotes[0].price).toBe(60 + 18);
  expect(quoteRates({ fromPin: '411001', toPin: '400001', weightKg: 1 }).quotes.map((x) => x.service)).not.toContain('Same Day');
});
test('bad PIN codes and weights are named, never priced', () => {
  expect(quoteRates({ fromPin: '41100', toPin: '110001', weightKg: 1 }).errors.fromPin).toBeTruthy();
  expect(quoteRates({ fromPin: '411001', toPin: '11 001', weightKg: 1 }).errors.toPin).toBeTruthy();
  expect(quoteRates({ fromPin: '011001', toPin: '110001', weightKg: 1 }).errors.fromPin).toBeTruthy();
  for (const w of [0, -1, 1001, NaN, 'abc', '', null, undefined, Infinity]) { const r = quoteRates({ fromPin: '411001', toPin: '110001', weightKg: w }); expect(r.ok).toBe(false); expect(r.errors.weightKg).toBeTruthy(); }
  expect(quoteRates({}).ok).toBe(false); expect(quoteRates().ok).toBe(false);
});
test('numeric strings and the weight limit itself are accepted', () => {
  expect(quoteRates({ fromPin: '411001', toPin: '110001', weightKg: '2.5' }).ok).toBe(true);
  expect(quoteRates({ fromPin: ' 411001 ', toPin: '110001', weightKg: 1000 }).ok).toBe(true);
});
