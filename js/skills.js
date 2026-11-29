/* ============================================================
   skills.js — click a skill, light up the projects that use it.
   Ties the Skills band to the star field so the pills do something
   beyond decoration.

   One skill active at a time: clicking the active pill clears it.
   ============================================================ */

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* Word-boundary match on the ORIGINAL text, not a normalized one —
   normalizing would make "Java" match "JavaScript" and "SQL" match
   "PostgreSQL". The boundary class keeps + and # inside the word so
   "C++" stays one token. */
function makeMatcher(skill) {
  const re = new RegExp(`(^|[^a-z0-9+#])${escapeRe(skill)}([^a-z0-9+#]|$)`, 'i');
  return (project) => {
    const hay = [
      project.title,
      project.description,
      project.language,
      ...(project.tags ?? []),
    ].filter(Boolean).join(' | ');
    return re.test(hay);
  };
}

export function initSkills({ pills, stars, statusEl }) {
  if (!pills.length) return;

  let active = null;

  function clear() {
    active = null;
    pills.forEach((p) => p.setAttribute('aria-pressed', 'false'));
    stars.forEach(({ btn }) => btn.classList.remove('is-dim', 'is-match'));
    if (statusEl) statusEl.textContent = '';
  }

  function apply(pill) {
    const skill = pill.textContent.trim();
    const matcher = makeMatcher(skill);
    const hits = stars.filter(({ project }) => matcher(project));

    pills.forEach((p) => p.setAttribute('aria-pressed', String(p === pill)));

    if (hits.length === 0) {
      stars.forEach(({ btn }) => btn.classList.remove('is-dim', 'is-match'));
      if (statusEl) statusEl.textContent = `No projects here use ${skill} — it lives in my work experience instead.`;
      return;
    }

    const hitSet = new Set(hits.map((h) => h.btn));
    stars.forEach(({ btn }) => {
      btn.classList.toggle('is-match', hitSet.has(btn));
      btn.classList.toggle('is-dim', !hitSet.has(btn));
    });

    if (statusEl) {
      const n = hits.length;
      statusEl.innerHTML =
        `${skill} lights up ${n} project${n === 1 ? '' : 's'} — ` +
        `<a href="#projects">go see ${n === 1 ? 'it' : 'them'} &darr;</a>`;
    }
  }

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      if (active === pill) { clear(); return; }
      active = pill;
      apply(pill);
    });
  });

  /* Escape clears the filter from anywhere in the section. */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && active) clear();
  });
}
