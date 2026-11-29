/* ============================================================
   starfield.js — F3. PRD §7
   Renders the project list, then upgrades it to a scattered
   field at >= 768px. Positions are seeded, so a star stays put
   across reloads.
   ============================================================ */

const FIELD_MIN_WIDTH = 768;
const DUST_COUNT = 70;

/* Small deterministic PRNG so one seed yields a stable series. */
function rng(seed) {
  let s = Math.floor(seed * 2 ** 32) || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;  s >>>= 0;
    return s / 4294967295;
  };
}

/* One star per grid cell with jitter: no overlap, no clustering,
   same layout every time. PRD §7.2 */
function layout(count) {
  const cols = Math.min(4, Math.ceil(Math.sqrt(count)));
  const rows = Math.ceil(count / cols);
  return { cols, rows };
}

function starMarkup(p) {
  return `
    <button class="star" type="button" aria-label="Project: ${p.title}">
      <span class="star__ring" aria-hidden="true"></span>
      <svg class="star__glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-star"/></svg>
      <span class="star__label">${p.title}</span>
    </button>`;
}

function renderDust(container) {
  if (container.querySelector('.dust')) return;
  const rand = rng(0.4242);
  const dust = document.createElement('div');
  dust.className = 'dust';
  dust.setAttribute('aria-hidden', 'true');
  const tints = ['var(--cream)', 'var(--star)', 'var(--sun)', 'var(--blush)'];
  let html = '';
  for (let i = 0; i < DUST_COUNT; i++) {
    const x = (rand() * 100).toFixed(2);
    const y = (rand() * 100).toFixed(2);
    const d = (rand() * 4).toFixed(2);
    const dur = (3.5 + rand() * 2).toFixed(2);
    const c = tints[Math.floor(rand() * tints.length)];
    /* a third of them are little star shapes rather than dots */
    const isStar = rand() < 0.34;
    const s = (isStar ? 7 + rand() * 6 : 3 + rand() * 2).toFixed(1);
    html += `<span class="${isStar ? 'is-star' : ''}" style="--x:${x}%;--y:${y}%;--s:${s}px;--c:${c};--blink-delay:${d}s;--blink-dur:${dur}s"></span>`;
  }
  dust.innerHTML = html;
  container.appendChild(dust);
}

export function renderStarfield({ container, list, projects, onOpen }) {
  if (!projects.length) {
    list.innerHTML = `<li class="projectlist__empty">No projects to show yet.</li>`;
    return [];
  }

  const { cols, rows } = layout(projects.length);

  list.innerHTML = projects.map((p, i) => {
    const rand = rng(p.seed);
    const col = i % cols;
    const row = Math.floor(i / cols);
    /* cell centre + up to 35% jitter */
    const x = ((col + 0.5) / cols) * 100 + (rand() - 0.5) * (70 / cols);
    const y = ((row + 0.5) / rows) * 100 + (rand() - 0.5) * (70 / rows);
    const delay = (rand() * 4).toFixed(2);
    const dur = (3.5 + rand() * 2).toFixed(2);

    return `<li style="--x:${x.toFixed(2)}%;--y:${y.toFixed(2)}%;--blink-delay:${delay}s;--blink-dur:${dur}s">${starMarkup(p)}</li>`;
  }).join('');

  const stars = [...list.querySelectorAll('.star')].map((btn, i) => {
    btn.addEventListener('click', () => onOpen(projects[i], btn));
    return { btn, project: projects[i] };
  });

  function setMode() {
    const field = window.innerWidth >= FIELD_MIN_WIDTH;
    container.dataset.mode = field ? 'field' : 'list';
    if (field) renderDust(container);
  }

  setMode();
  window.addEventListener('resize', setMode, { passive: true });

  return stars;
}
