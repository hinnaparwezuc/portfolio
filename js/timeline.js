/* ============================================================
   timeline.js — F5. PRD §9.1
   Renders data/experience.json. Entries reveal on scroll.
   ============================================================ */

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function fmt(ym) {
  if (!ym) return 'Present';
  const [y, m] = ym.split('-');
  const d = new Date(Number(y), Number(m ?? 1) - 1);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short' });
}

function entry(e) {
  const org = e.orgUrl
    ? `<a href="${esc(e.orgUrl)}" target="_blank" rel="noopener noreferrer">${esc(e.org)}</a>`
    : esc(e.org);

  return `
    <li class="timeline__item reveal-on-scroll">
      <svg class="timeline__node" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-star"/></svg>
      <article>
        <h3 class="timeline__role">${esc(e.role)}</h3>
        <p class="timeline__org">${org}</p>
        <p class="timeline__meta">${fmt(e.start)} – ${fmt(e.end)}${e.location ? ` · ${esc(e.location)}` : ''}</p>
        ${e.bullets?.length
          ? `<ul class="timeline__bullets">${e.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
          : ''}
        ${e.stack?.length
          ? `<ul class="timeline__stack">${e.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`
          : ''}
      </article>
    </li>`;
}

export async function renderTimeline(el) {
  if (!el) return;

  let data = [];
  try {
    const res = await fetch('data/experience.json');
    if (res.ok) data = await res.json();
  } catch { /* fall through to the empty state */ }

  if (!Array.isArray(data) || data.length === 0) {
    el.innerHTML = `<li class="timeline__empty">Experience coming soon.</li>`;
    return;
  }

  el.innerHTML = data.map(entry).join('');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    el.querySelectorAll('.reveal-on-scroll').forEach((n) => n.classList.add('is-in'));
    return;
  }

  const items = [...el.querySelectorAll('.reveal-on-scroll')];
  items.forEach((n) => {
    n.style.opacity = '0';
    n.style.transform = 'translateY(16px)';
    n.style.transition = 'opacity 460ms var(--ease), transform 460ms var(--ease)';
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const i = items.indexOf(en.target);
      setTimeout(() => {
        en.target.style.opacity = '1';
        en.target.style.transform = 'none';
      }, (i % 4) * 80);
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });

  items.forEach((n) => io.observe(n));
}
