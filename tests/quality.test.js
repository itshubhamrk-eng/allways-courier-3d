import { TIERS, pickTier, FrameGovernor } from '../src/core/quality.js';

const caps = (o) => ({ webgl: true, cores: 8, mobile: false, reducedMotion: false, ...o });

test('no WebGL or reduced motion means stills', () => {
  expect(pickTier(caps({ webgl: false }))).toBe('stills');
  expect(pickTier(caps({ reducedMotion: true }))).toBe('stills');
});
test('phones get low or medium, desktops medium or high', () => {
  expect(pickTier(caps({ cores: 4, mobile: true }))).toBe('low');
  expect(pickTier(caps({ mobile: true }))).toBe('medium');
  expect(pickTier(caps({ cores: 4 }))).toBe('medium');
  expect(pickTier(caps())).toBe('high');
});
test('tier table', () => {
  expect(TIERS.high).toEqual({ pixelRatio: 2, shadows: 'soft', shadowMap: 2048, bloom: 0.6, density: 1 });
  expect(TIERS.medium).toEqual({ pixelRatio: 1.5, shadows: 'soft', shadowMap: 1024, bloom: 0.4, density: 0.75 });
  expect(TIERS.low).toEqual({ pixelRatio: 1, shadows: 'blob', shadowMap: 0, bloom: 0, density: 0.5 });
});
function run(gov, stepMs, totalMs, start = 0) { let t = start; for (; t <= start + totalMs; t += stepMs) gov.tick(t); return t; }
test('governor asks for a downgrade after three slow seconds', () => {
  const onDowngrade = vi.fn(); const gov = new FrameGovernor({ onDowngrade });
  run(gov, 50, 3100);
  expect(onDowngrade).toHaveBeenCalledTimes(1);
});
test('governor stays quiet at 60 fps', () => {
  const onDowngrade = vi.fn(); const gov = new FrameGovernor({ onDowngrade });
  run(gov, 16, 5000);
  expect(onDowngrade).not.toHaveBeenCalled();
});
test('governor window restarts after a downgrade', () => {
  const onDowngrade = vi.fn(); const gov = new FrameGovernor({ onDowngrade });
  const t = run(gov, 50, 3100); run(gov, 50, 3100, t);
  expect(onDowngrade).toHaveBeenCalledTimes(2);
});
