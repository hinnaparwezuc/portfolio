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

/* ---------- 1. doodles, each with its own reaction ---------- */

const PETAL_TINTS = ['var(--blush)', 'var(--sun)', 'var(--cream)', 'var(--periwinkle)'];
const BLOSSOM_TINTS = ['var(--blush)', '#EFA8C6', '#FBD2E4'];

/* Geometry of the clicked doodle, in its parent's coordinates. */
function framesOf(el, host, e) {
  const hb = host.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  return {
    x: e.clientX - hb.left,
    y: e.clientY - hb.top,
    left: b.left - hb.left,
    top: b.top - hb.top,
    w: b.width,
    h: b.height,
  };
}

/* A branch sheds blossom: petals drift DOWN and sway, rather than
   bursting outward the way a popped flower does. */
function shedPetals(host, g) {
  for (let i = 0; i < 7; i++) {
    const p = document.createElement('span');
    p.className = 'fx petal petal--fall';
    p.style.setProperty('--px', `${g.left + Math.random() * g.w}px`);
    p.style.setProperty('--py', `${g.top + g.h * (0.25 + Math.random() * 0.5)}px`);
    p.style.setProperty('--dx', `${(Math.random() * 2 - 1) * 46}px`);
    p.style.setProperty('--dy', `${130 + Math.random() * 110}px`);
    p.style.setProperty('--rot', `${(Math.random() * 2 - 1) * 420}deg`);
    p.style.setProperty('--c', BLOSSOM_TINTS[i % BLOSSOM_TINTS.length]);
    p.style.setProperty('--size', `${8 + Math.random() * 6}px`);
    p.style.animationDelay = `${Math.random() * 260}ms`;
    spawn(host, p, 2600);
  }
}

/* A cloud rains, and now and then throws a bolt. */
function rain(host, g) {
  for (let i = 0; i < 13; i++) {
    const d = document.createElement('span');
    d.className = 'fx drop';
    d.style.setProperty('--px', `${g.left + g.w * (0.12 + Math.random() * 0.76)}px`);
    d.style.setProperty('--py', `${g.top + g.h * 0.72}px`);
    d.style.setProperty('--dy', `${70 + Math.random() * 90}px`);
    d.style.setProperty('--dx', `${(Math.random() * 2 - 1) * 10}px`);
    d.style.animationDelay = `${Math.random() * 320}ms`;
    d.style.animationDuration = `${0.8 + Math.random() * 0.5}s`;
    spawn(host, d, 1900);
  }

  if (Math.random() < 0.45) {
    const bolt = document.createElement('span');
    bolt.className = 'fx bolt';
    bolt.style.setProperty('--px', `${g.left + g.w * 0.5}px`);
    bolt.style.setProperty('--py', `${g.top + g.h * 0.78}px`);
    spawn(host, bolt, 900);
  }
}

/* Anything else keeps the original outward burst. */
function burstPetals(host, g) {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('span');
    p.className = 'fx petal';
    const angle = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 45 + Math.random() * 65;
    p.style.setProperty('--px', `${g.x}px`);
    p.style.setProperty('--py', `${g.y}px`);
    p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    p.style.setProperty('--dy', `${Math.sin(angle) * dist + 70}px`);
    p.style.setProperty('--rot', `${(Math.random() * 2 - 1) * 540}deg`);
    p.style.setProperty('--c', PETAL_TINTS[i % PETAL_TINTS.length]);
    p.style.setProperty('--size', `${7 + Math.random() * 7}px`);
    p.style.animationDelay = `${Math.random() * 90}ms`;
    spawn(host, p, 1500);
  }
}

export function initFlowerPops() {
  document.querySelectorAll('.doodle').forEach((doodle) => {
    doodle.addEventListener('click', (e) => {
      const isCloud = doodle.classList.contains('doodle--cloud');

      /* a cloud shouldn't bounce like a flower — it jiggles */
      doodle.classList.remove('is-popped', 'is-jiggled');
      void doodle.offsetWidth;
      doodle.classList.add(isCloud ? 'is-jiggled' : 'is-popped');

      if (reduced()) return;

      const host = doodle.parentElement;
      if (!host) return;
      const g = framesOf(doodle, host, e);

      if (isCloud) rain(host, g);
      else if (doodle.classList.contains('doodle--branch')) shedPetals(host, g);
      else burstPetals(host, g);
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
