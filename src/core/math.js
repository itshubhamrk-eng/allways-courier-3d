export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const lerp = (a, b, t) => a + (b - a) * t;
/** Clamped smoothstep of x between a and b. */
export const ss = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);

/** Blend an ordered list of [p, Color] stops; clamps outside the range. */
export function lerpStops(stops, p, out) {
  if (p <= stops[0][0]) return out.copy(stops[0][1]);
  for (let i = 0; i < stops.length - 1; i++) {
    const [a, ca] = stops[i], [b, cb] = stops[i + 1];
    if (p <= b) return out.copy(ca).lerp(cb, (p - a) / (b - a));
  }
  return out.copy(stops[stops.length - 1][1]);
}

/** Smooth move from a to b with a sine lift on y; used for parcel hand-overs. */
export function arc(a, b, t, lift, out) {
  const c = clamp01(t);
  out.copy(a).lerp(b, ss(0, 1, c));
  out.y += Math.sin(Math.PI * c) * lift;
  return out;
}
