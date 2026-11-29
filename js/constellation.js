/* ============================================================
   constellation.js — hover a star, see what it is related to.
   Lines join projects that share a language or a tag, so the
   star metaphor carries information rather than just decoration.

   Scattered field only: in the single-column list the lines
   would be a meaningless vertical stack.
   ============================================================ */

const NS = 'http://www.w3.org/2000/svg';
const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

function related(a, b) {
  if (a === b) return false;
  const la = norm(a.language);
  if (la && la === norm(b.language)) return true;
  const tags = new Set((a.tags ?? []).map(norm).filter(Boolean));
  return (b.tags ?? []).some((t) => tags.has(norm(t)));
}

export function initConstellation({ container, stars }) {
  if (!container || stars.length < 2) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'constellation');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  container.appendChild(svg);

  const centerOf = (el) => {
    const r = el.getBoundingClientRect();
    const c = container.getBoundingClientRect();
    return { x: r.left - c.left + r.width / 2, y: r.top - c.top + r.height / 2 };
  };

  function clear() {
    svg.textContent = '';
    stars.forEach(({ btn }) => btn.classList.remove('is-linked'));
  }

  function show(origin) {
    clear();
    if (container.dataset.mode !== 'field') return;

    const from = centerOf(origin.btn);
    const peers = stars.filter((s) => related(origin.project, s.project));
    if (peers.length === 0) return;

    for (const peer of peers) {
      const to = centerOf(peer.btn);
      const len = Math.hypot(to.x - from.x, to.y - from.y);

      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', from.x);
      line.setAttribute('y1', from.y);
      line.setAttribute('x2', to.x);
      line.setAttribute('y2', to.y);
      if (!reduced) line.style.setProperty('--len', len.toFixed(1));
      else line.style.animation = 'none';
      svg.appendChild(line);

      peer.btn.classList.add('is-linked');
    }
  }

  stars.forEach((star) => {
    star.btn.addEventListener('pointerenter', () => show(star));
    star.btn.addEventListener('focus', () => show(star));
    star.btn.addEventListener('pointerleave', clear);
    star.btn.addEventListener('blur', clear);
  });

  window.addEventListener('resize', clear, { passive: true });
}
