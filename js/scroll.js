/* ============================================================
   scroll.js — the single scroll handler. PRD §6.2
   The gradient itself is pure CSS. This only:
     • writes --progress (0..1) for anything that wants it
     • shows the header past 100px
     • tints the header with the sky colour behind it
   Text colour is handled per band by ground.js, not here.
   ============================================================ */

import { skyAtDocumentY } from './sky.js';

const root = document.documentElement;
const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

export function initScroll({ header } = {}) {
  let ticking = false;

  function read() {
    ticking = false;

    const scrollable = root.scrollHeight - window.innerHeight;
    const y = window.scrollY;
    root.style.setProperty('--progress', (scrollable > 0 ? clamp(y / scrollable) : 0).toFixed(4));

    if (!header) return;

    header.classList.toggle('is-visible', y > 100);

    /* sample where the header actually sits in the document */
    const [r, g, b] = skyAtDocumentY(y + header.offsetHeight / 2);
    header.style.setProperty('--header-bg', `rgba(${r}, ${g}, ${b}, 0.78)`);

    /* the header floats over whichever band is under it */
    const luminanceish = (r * 299 + g * 587 + b * 114) / 1000;
    header.classList.toggle('ground-dark', luminanceish < 128);
    header.classList.toggle('ground-light', luminanceish >= 128);
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(read);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  read();

  if ('ResizeObserver' in window) {
    new ResizeObserver(onScroll).observe(document.body);
  }
}
