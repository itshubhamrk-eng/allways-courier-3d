import * as THREE from 'three';

/** Draw one line of bold text on a coloured panel. The only place that touches a 2D canvas. */
export function textTexture(text, { w = 512, h = 128, bg = '#ffffff', fg = '#000000', accent = null, font = 84 } = {}) {
  const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  let g = null;
  try { g = canvas?.getContext('2d') ?? null; } catch { g = null; }
  if (!g) return new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);   // no 2D canvas (tests): plain white
  canvas.width = w; canvas.height = h;
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (accent) { g.fillStyle = accent; g.fillRect(0, h - Math.round(h * 0.11), w, Math.round(h * 0.11)); }
  g.fillStyle = fg; g.font = `800 ${font}px "Outfit Variable", "Avenir Next", system-ui, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 - (accent ? h * 0.04 : 0), w * 0.92);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/** Grid of lit and dark windows for building fronts, used as an emissive map. Deterministic per seed. */
export function windowTexture(seed = 1, cols = 4, rows = 8) {
  const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  let g = null;
  try { g = canvas?.getContext('2d') ?? null; } catch { g = null; }
  if (!g) return new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  canvas.width = cols * 16; canvas.height = rows * 16;
  g.fillStyle = '#000'; g.fillRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (rnd() < 0.6) { g.fillStyle = rnd() < 0.2 ? '#bfe4ff' : '#ffd9a0'; g.fillRect(x * 16 + 4, y * 16 + 4, 9, 9); }
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
