/* ============================================================
   main.js — entry point. Wires the modules, owns nothing.
   ============================================================ */

import { initScroll } from './scroll.js';
import { initGrounds } from './ground.js';
import { initTypewriter } from './typewriter.js';
import { loadProjects } from './github.js';
import { renderStarfield } from './starfield.js';
import { renderTimeline } from './timeline.js';
import { createModal } from './modal.js';
import { initSkills } from './skills.js';
import { initShootingStars } from './shooting.js';
import { initConstellation } from './constellation.js';
import { initDoodles } from './doodles.js';
import { initFlowerPops, initMoon, initSkyBursts, initCaretReplay } from './delight.js';
import { initAsteroids } from './asteroids.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

/* Copy-to-clipboard on the contact email. The frame refuses
   clipboard writes outside a click handler, and may refuse them
   entirely — so this is wired to the click and fails quietly. */
function initCopyEmail() {
  const btn = $('#copyEmail');
  if (!btn) return;
  const value = btn.dataset.value;
  const label = btn.querySelector('span');
  const original = label.textContent;

  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(value);
      label.textContent = 'copied!';
    } catch {
      label.textContent = 'press ⌘C';
    }
    setTimeout(() => { label.textContent = original; }, 1800);
  });
}

function boot() {
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initScroll({ header: $('#siteHeader') });
  initGrounds();
  initTypewriter($('#wordmark'));
  initCopyEmail();

  renderTimeline($('#timeline'));

  const modal = createModal($('#modal'));

  loadProjects().then((projects) => {
    const stars = renderStarfield({
      container: $('#starfield'),
      list: $('#projectlist'),
      projects,
      onOpen: (p, el) => modal.open(p, el),
    });

    initSkills({
      pills: $$('.pill'),
      stars: stars ?? [],
      statusEl: $('#skillsStatus'),
    });

    initShootingStars($('#starfield'));
    initConstellation({ container: $('#starfield'), stars: stars ?? [] });
  });

  /* the small things. PRD §15.2 */
  initFlowerPops();
  initCaretReplay($('#wordmark'));
  initMoon($('#starfield'));
  initSkyBursts($('#starfield'));
  initAsteroids($('#gameMount'));

  /* last, so it measures against everything else once it has settled */
  initDoodles();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
