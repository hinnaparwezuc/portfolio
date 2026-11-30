/* ============================================================
   typewriter.js — F1. PRD §5
   Reveals characters that are ALREADY in the DOM. It never
   appends text, so the name is in the HTML for crawlers, there
   is no layout shift, and with JS off the name simply shows.
   ============================================================ */

const INITIAL_DELAY = 400;
const STEP = 180;
const JITTER = 40;
const REVEAL_GAP = 120;

const reduced = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let typing = false;

/* Type the name once. Exported so the caret can replay it. */
export async function typeName(wordmark, { delay = 0 } = {}) {
  if (!wordmark || typing) return;
  const chars = [...wordmark.querySelectorAll('.ch')];
  if (!chars.length) return;

  if (reduced()) {
    chars.forEach((c) => c.classList.add('is-in'));
    return;
  }

  typing = true;
  chars.forEach((c) => c.classList.remove('is-in'));
  await wait(delay);

  for (const ch of chars) {
    ch.classList.add('is-in');
    await wait(STEP + (Math.random() * 2 - 1) * JITTER);
  }
  typing = false;
}

export async function initTypewriter(wordmark) {
  if (!wordmark) return;

  const reveals = [...document.querySelectorAll('[data-reveal]')]
    .sort((a, b) => a.dataset.reveal - b.dataset.reveal);

  if (reduced()) {
    await typeName(wordmark);
    reveals.forEach((r) => r.classList.add('is-in'));
    return;
  }

  await typeName(wordmark, { delay: INITIAL_DELAY });
  await wait(300);

  for (const el of reveals) {
    el.classList.add('is-in');
    await wait(REVEAL_GAP);
  }
}
