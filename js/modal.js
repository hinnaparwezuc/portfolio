/* ============================================================
   modal.js — the project card. PRD §7.4
   Focus is trapped while open and returns to the originating
   star on close.
   ============================================================ */

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

const fmtDate = (iso) => {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric', month: 'short',
    });
  } catch { return null; }
};

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function createModal(rootEl) {
  const card = rootEl.querySelector('.modal__card');
  const body = rootEl.querySelector('.modal__body');
  let lastFocused = null;

  function render(p) {
    const updated = fmtDate(p.updated);
    const meta = [
      p.stars ? `${p.stars} star${p.stars === 1 ? '' : 's'}` : null,
      updated ? `updated ${updated}` : null,
    ].filter(Boolean).join(' · ');

    body.innerHTML = `
      <h3 id="modal-title">${esc(p.title)}</h3>
      ${p.description ? `<p class="modal__desc">${esc(p.description)}</p>` : ''}
      ${p.language ? `<span class="modal__lang"><i></i>${esc(p.language)}</span>` : ''}
      ${p.tags?.length
        ? `<ul class="modal__tags">${p.tags.slice(0, 6).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`
        : ''}
      ${meta ? `<p class="modal__meta">${esc(meta)}</p>` : ''}
      <div class="modal__actions">
        <a class="linkbtn linkbtn--primary" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">View on GitHub</a>
        ${p.demo ? `<a class="linkbtn" href="${esc(p.demo)}" target="_blank" rel="noopener noreferrer">Live demo</a>` : ''}
      </div>`;
  }

  function onKeydown(e) {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;

    const items = [...card.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (items.length === 0) return;

    const first = items[0];
    const last = items[items.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }

  function open(project, originEl) {
    lastFocused = originEl ?? document.activeElement;
    render(project);

    /* Grow the card from the star that was clicked. */
    if (originEl) {
      const r = originEl.getBoundingClientRect();
      card.style.setProperty('--origin-x', `${r.left + r.width / 2}px`);
      card.style.setProperty('--origin-y', `${r.top + r.height / 2}px`);
    }

    rootEl.hidden = false;
    document.body.classList.add('is-locked');
    document.addEventListener('keydown', onKeydown);
    card.focus();
  }

  function close() {
    rootEl.hidden = true;
    document.body.classList.remove('is-locked');
    document.removeEventListener('keydown', onKeydown);
    lastFocused?.focus();
  }

  rootEl.querySelectorAll('[data-close]').forEach((el) =>
    el.addEventListener('click', close));

  return { open, close };
}
