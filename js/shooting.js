/* ============================================================
   shooting.js — a star crosses the night sky now and then.
   One at a time, no interaction, pure atmosphere. PRD §15.2
   ============================================================ */

const MIN_GAP = 9000;
const MAX_GAP = 22000;

export function initShootingStars(container) {
  if (!container) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let timer = null;
  let visible = false;

  function fire() {
    /* only while the night sky is actually on screen — no point
       animating something nobody is looking at */
    if (visible && container.dataset.mode === 'field') {
      const el = document.createElement('span');
      el.className = 'shooting';
      el.setAttribute('aria-hidden', 'true');
      el.style.setProperty('--sx', `${5 + Math.random() * 55}%`);
      el.style.setProperty('--sy', `${8 + Math.random() * 60}%`);
      el.addEventListener('animationend', () => el.remove(), { once: true });
      container.appendChild(el);
    }
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(fire, MIN_GAP + Math.random() * (MAX_GAP - MIN_GAP));
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => { visible = entry.isIntersecting; },
      { threshold: 0.15 }
    ).observe(container);
  } else {
    visible = true;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearTimeout(timer); else schedule();
  });

  schedule();
}
