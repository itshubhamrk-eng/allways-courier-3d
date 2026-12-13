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

/** Point at fraction u (0..1, by distance) along a path of straight segments. */
export function polyline(points, u, out) {
  let total = 0; const lengths = [];
  for (let i = 1; i < points.length; i++) { const d = points[i].distanceTo(points[i - 1]); lengths.push(d); total += d; }
  let left = clamp01(u) * total;
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] || i === lengths.length - 1) return out.copy(points[i]).lerp(points[i + 1], lengths[i] ? Math.min(1, left / lengths[i]) : 0);
    left -= lengths[i];
  }
  return out.copy(points[points.length - 1]);
}
