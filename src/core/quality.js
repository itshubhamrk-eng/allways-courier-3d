export const TIERS = {
  high: { pixelRatio: 2, shadows: 'soft', shadowMap: 2048, bloom: 0.6, density: 1 },
  medium: { pixelRatio: 1.5, shadows: 'soft', shadowMap: 1024, bloom: 0.4, density: 0.75 },
  low: { pixelRatio: 1, shadows: 'blob', shadowMap: 0, bloom: 0, density: 0.5 },
};
export const TIER_ORDER = ['high', 'medium', 'low'];

/** Choose how to show the journey on this device. 'stills' means no live 3D at all. */
export function pickTier({ webgl, cores, mobile, reducedMotion }) {
  if (!webgl || reducedMotion) return 'stills';
  if (mobile) return cores <= 4 ? 'low' : 'medium';
  return cores >= 8 ? 'high' : 'medium';
}

/** Watches frame rate in fixed windows and asks for a lower tier when a whole window runs slow. */
export class FrameGovernor {
  constructor({ onDowngrade, windowMs = 3000, minFps = 28 }) {
    Object.assign(this, { onDowngrade, windowMs, minFps, start: null, frames: 0 });
  }
  tick(nowMs) {
    if (this.start === null) { this.start = nowMs; this.frames = 0; return; }
    this.frames++;
    const elapsed = nowMs - this.start;
    if (elapsed < this.windowMs) return;
    const fps = (this.frames * 1000) / elapsed;
    this.start = nowMs; this.frames = 0;
    if (fps < this.minFps) this.onDowngrade(fps);
  }
  /** Forget the current window, for example after the tab was hidden. */
  reset() { this.start = null; }
}
