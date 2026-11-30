/* ============================================================
   doodles.js — keeps the flowers off the words.

   Hand-placed percentages cannot hold across every viewport: a
   spot that is empty at 1440px sits under a wrapped heading at
   900px. So after layout, each doodle is measured against every
   piece of text on the page. If it overlaps, it is pushed
   outward away from the centre; if it still overlaps after a few
   tries, it is hidden for that viewport.

   Purely visual, so hiding one costs nothing.
   ============================================================ */

const TEXT_SEL = [
  'h1', 'h2', 'h3', 'p', 'li', 'figure', 'img',
  '.edu', '.pills', '.star', '.linkbtn', '.scrollcue', '.moon',
].join(',');

const PAD = 10;        // breathing room around text, px
const STEPS = [0, 56, 112, 176]; // outward nudges to try, px

function rects() {
  return [...document.querySelectorAll(TEXT_SEL)]
    .filter((el) => !el.closest('.doodle') && el.getClientRects().length)
    .map((el) => {
      const r = el.getBoundingClientRect();
      return {
        top: r.top + window.scrollY - PAD,
        bottom: r.bottom + window.scrollY + PAD,
        left: r.left - PAD,
        right: r.right + PAD,
      };
    })
    .filter((r) => r.bottom > r.top && r.right > r.left);
}

const hits = (a, b) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

export function placeDoodles() {
  const doodles = [...document.querySelectorAll('.doodle')];
  if (!doodles.length) return;

  /* reset before measuring, or last pass's nudges skew this one */
  doodles.forEach((d) => {
    d.style.removeProperty('--nudge');
    d.classList.remove('is-clashing');
  });

  const text = rects();
  const midX = window.innerWidth / 2;

  for (const d of doodles) {
    const base = d.getBoundingClientRect();
    if (!base.width) continue;

    /* push away from the centre of the page, never across it */
    const dir = base.left + base.width / 2 < midX ? -1 : 1;
    let placed = false;

    for (const step of STEPS) {
      const box = {
        top: base.top + window.scrollY,
        bottom: base.bottom + window.scrollY,
        left: base.left + dir * step,
        right: base.right + dir * step,
      };
      if (!text.some((t) => hits(box, t))) {
        if (step) d.style.setProperty('--nudge', `${dir * step}px`);
        placed = true;
        break;
      }
    }

    if (!placed) d.classList.add('is-clashing');
  }
}

export function initDoodles() {
  const run = () => requestAnimationFrame(placeDoodles);

  run();
  window.addEventListener('load', run);
  window.addEventListener('resize', () => {
    clearTimeout(initDoodles._t);
    initDoodles._t = setTimeout(run, 150);
  }, { passive: true });

  /* fonts change text metrics, so re-measure once they land */
  if (document.fonts?.ready) document.fonts.ready.then(run);

  /* and again when projects and experience have rendered */
  if ('ResizeObserver' in window) {
    let first = true;
    new ResizeObserver(() => {
      if (first) { first = false; return; }
      clearTimeout(initDoodles._r);
      initDoodles._r = setTimeout(run, 120);
    }).observe(document.body);
  }
}
