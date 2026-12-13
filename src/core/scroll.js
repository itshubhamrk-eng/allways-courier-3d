import { clamp01 } from './math.js';

/** Journey progress 0..1 from the wrapper's bounding rect: 0 when its top meets the screen top, 1 when its bottom meets the screen bottom. */
export function progressFromRect({ top, height }, viewportHeight) {
  const travel = height - viewportHeight;
  return travel > 0 ? clamp01(-top / travel) : 0;
}
