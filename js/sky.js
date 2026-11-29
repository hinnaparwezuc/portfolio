/* ============================================================
   sky.js — one source of truth for what colour the sky is at a
   given point in the document. Must stay in step with the
   gradient stops in css/styles.css. PRD §6.1
   ============================================================ */

export const STOPS = [
  [0.00, [156, 217, 233]], // --sky-100
  [0.09, [131, 181, 204]], // --sky-300
  [0.20, [121, 166, 191]], // --sky-500
  [0.32, [ 86, 116, 150]], // --sky-700
  [0.48, [ 15,  29,  65]], // --night-900
  [1.00, [  7,  16,  73]], // --night-950
];

const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

/* colour at a 0..1 position down the gradient */
export function sampleSky(p) {
  p = clamp(p);
  for (let i = 0; i < STOPS.length - 1; i++) {
    const [p0, c0] = STOPS[i];
    const [p1, c1] = STOPS[i + 1];
    if (p <= p1) {
      const k = p1 === p0 ? 0 : (p - p0) / (p1 - p0);
      return c0.map((v, j) => Math.round(v + (c1[j] - v) * k));
    }
  }
  return STOPS[STOPS.length - 1][1];
}

/* The gradient is painted on body and spans the whole document,
   so a point's colour depends on its position in the DOCUMENT —
   not on how far the user has scrolled. */
export function skyAtDocumentY(y) {
  const h = document.body.scrollHeight || 1;
  return sampleSky(y / h);
}

/* ---- contrast, per WCAG 2.1 ---- */
const channel = (v) => {
  v /= 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

export const luminance = ([r, g, b]) =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

export function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}
