/* ============================================================
   delight.js — the small things people remember.

     • click a flower  → it springs, petals burst and drift down
     • click the moon  → a meteor shower crosses the night sky
     • click the sky   → a starburst blooms where you clicked
     • click the caret → the name types itself again

   All of it is decorative. Every piece checks
   prefers-reduced-motion, nothing enters the tab order, and
   every particle removes itself when its animation ends.
   ============================================================ */

import { typeName } from './typewriter.js';

const reduced = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* A hard cap, so a visitor who hammers the flowers cannot pile up
   hundreds of nodes and stutter the page. */
const MAX_PARTICLES = 160;
let live = 0;

function spawn(parent, el, ms = 1600) {
  if (live >= MAX_PARTICLES) return;
  live++;
  parent.appendChild(el);
  const done = () => { el.remove(); live--; };
  el.addEventListener('animationend', done, { once: true });
  setTimeout(() => { if (el.isConnected) done(); }, ms + 400);
}

/* ---------- 1. flowers ---------- */

const PETAL_TINTS = ['var(--blush)', 'var(--sun)', 'var(--cream)', 'var(--periwinkle)'];

export function initFlowerPops() {
  const flowers = document.querySelectorAll('.doodle');

  flowers.forEach((flower) => {
    flower.addEventListener('click', (e) => {
      flower.classList.remove('is-popped');
      void flower.offsetWidth;          // restart the animation
      flower.classList.add('is-popped');

      if (reduced()) return;

      const host = flower.parentElement;
      if (!host) return;
      const hostBox = host.getBoundingClientRect();
      const x = e.clientX - hostBox.left;
      const y = e.clientY - hostBox.top;

      const n = 9;
      for (let i = 0; i < n; i++) {
        const p = document.createElement('span');
        p.className = 'fx petal';
        const angle = (i / n) * Math.PI * 2 + Math.random() * 0.5;
        const dist = 45 + Math.random() * 65;
        p.style.setProperty('--px', `${x}px`);
        p.style.setProperty('--py', `${y}px`);
        p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
        p.style.setProperty('--dy', `${Math.sin(angle) * dist + 70}px`);
        p.style.setProperty('--rot', `${(Math.random() * 2 - 1) * 540}deg`);
        p.style.setProperty('--c', PETAL_TINTS[i % PETAL_TINTS.length]);
        p.style.setProperty('--size', `${7 + Math.random() * 7}px`);
        p.style.animationDelay = `${Math.random() * 90}ms`;
        spawn(host, p, 1500);
      }
    });
  });
}

/* ---------- 2. the moon ---------- */

export function initMoon(container) {
  if (!container) return null;

  const moon = document.createElement('button');
  moon.type = 'button';
  moon.className = 'moon';
  moon.setAttribute('aria-label', 'Make a wish');
  moon.innerHTML =
    `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
       <path fill="currentColor" d="M30 4a20 20 0 1 0 14 34A22 22 0 0 1 30 4Z"/>
       <circle fill="currentColor" opacity=".35" cx="19" cy="17" r="3.4"/>
       <circle fill="currentColor" opacity=".3" cx="13" cy="28" r="2.4"/>
       <circle fill="currentColor" opacity=".25" cx="23" cy="31" r="1.8"/>
     </svg>
     <span class="moon__hint">make a wish</span>`;
  container.appendChild(moon);

  moon.addEventListener('click', () => {
    moon.classList.remove('is-wished');
    void moon.offsetWidth;
    moon.classList.add('is-wished');
    showerMeteors(container, reduced() ? 3 : 14);
  });

  return moon;
}

function showerMeteors(container, count) {
  for (let i = 0; i < count; i++) {
    const m = document.createElement('span');
    m.className = 'shooting';
    m.setAttribute('aria-hidden', 'true');
    m.style.setProperty('--sx', `${-5 + Math.random() * 70}%`);
    m.style.setProperty('--sy', `${Math.random() * 85}%`);
    const delay = i * 110 + Math.random() * 120;
    const dur = 1.1 + Math.random() * 0.7;
    m.style.animationDelay = `${delay}ms`;
    m.style.animationDuration = `${dur}s`;
    /* the safety timer has to outlast delay + duration, or the last
       meteors in the shower get culled mid-flight */
    spawn(container, m, delay + dur * 1000);
  }
}

/* ---------- 3. starbursts in the sky ---------- */

export function initSkyBursts(container) {
  if (!container) return;

  container.addEventListener('click', (e) => {
    /* only empty sky — never steal a click from a star or the moon */
    if (e.target.closest('.star, .moon, a, button')) return;
    if (reduced()) return;

    const box = container.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;

    const ring = document.createElement('span');
    ring.className = 'burst-ring';
    ring.setAttribute('aria-hidden', 'true');
    ring.style.setProperty('--px', `${x}px`);
    ring.style.setProperty('--py', `${y}px`);
    spawn(container, ring, 900);

    for (let i = 0; i < 6; i++) {
      const s = document.createElement('span');
      s.className = 'burst-spark';
      s.setAttribute('aria-hidden', 'true');
      const angle = (i / 6) * Math.PI * 2;
      s.style.setProperty('--px', `${x}px`);
      s.style.setProperty('--py', `${y}px`);
      s.style.setProperty('--dx', `${Math.cos(angle) * 34}px`);
      s.style.setProperty('--dy', `${Math.sin(angle) * 34}px`);
      s.style.animationDelay = `${i * 18}ms`;
      spawn(container, s, 900);
    }
  });
}

/* ---------- 4. the caret replays the name ---------- */

export function initCaretReplay(wordmark) {
  const caret = wordmark?.querySelector('.caret');
  if (!caret) return;

  caret.style.cursor = 'pointer';
  caret.title = 'type it again';
  caret.addEventListener('click', () => typeName(wordmark));
}
