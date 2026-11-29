/* ============================================================
   ground.js — picks the text colour for each band by measuring
   the sky actually behind it. PRD §6.3

   The first draft interpolated text colour across the dusk, which
   produced a muddy mid-tone that failed contrast against the
   mid-blues. This instead keeps the background continuous and
   flips the text at a section boundary, choosing whichever of
   plum or white scores higher against that band's real colour.
   ============================================================ */

import { skyAtDocumentY, contrast } from './sky.js';

const INK = [43, 18, 32];      // --ink
const WHITE = [255, 255, 255]; // --star

export function applyGrounds(selector = '.band, .site-footer') {
  const bands = [...document.querySelectorAll(selector)];

  bands.forEach((band) => {
    const rect = band.getBoundingClientRect();
    const centerY = rect.top + window.scrollY + rect.height / 2;
    const sky = skyAtDocumentY(centerY);

    const dark = contrast(WHITE, sky) > contrast(INK, sky);
    band.classList.toggle('ground-dark', dark);
    band.classList.toggle('ground-light', !dark);
  });
}

export function initGrounds() {
  applyGrounds();

  /* The document changes height as projects and experience render,
     and on resize, so recompute. */
  let queued = false;
  const recompute = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; applyGrounds(); });
  };

  window.addEventListener('resize', recompute, { passive: true });
  if ('ResizeObserver' in window) {
    new ResizeObserver(recompute).observe(document.body);
  }
  window.addEventListener('load', recompute);
}
