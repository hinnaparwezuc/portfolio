/* ============================================================
   github.js — F4. PRD §8, §11
   Fetch → cache → merge → fallback.

   Two sources, because not every project lives under Hinna's own
   account: the user's repo list, plus any `include` entries named
   as "owner/repo" (team and org repos), fetched individually.

   All config matching — exclude, pinned, overrides — is done on a
   NORMALIZED name (lowercased, punctuation stripped), so "Scrum-
   project", "scrum_project" and "Scrum project" are the same key
   and nobody has to get a slug exactly right.
   ============================================================ */

const CACHE_KEY = 'hinna:repos:v2';
const TTL = 60 * 60 * 1000; // one hour
const API = 'https://api.github.com';

export const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

const prettify = (name) =>
  String(name).replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/* Stable hash → star position and blink delay, so a star keeps its
   spot across reloads. PRD §11.3 */
function seedOf(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { at, data } = JSON.parse(raw);
    return { stale: Date.now() - at > TTL, data };
  } catch { return null; }
}

function writeCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
  } catch { /* private mode or quota — not worth surfacing */ }
}

function overrideFor(repo, config) {
  const map = config._overrideMap;
  return map.get(norm(repo.name)) ?? map.get(norm(repo.full_name)) ?? {};
}

function normalize(repo, config) {
  const over = overrideFor(repo, config);
  const title = over.title ?? prettify(repo.name);
  return {
    title,
    repo: repo.name,
    fullName: repo.full_name ?? repo.name,
    description: over.description ?? repo.description ?? '',
    url: repo.html_url,
    demo: over.demo ?? (repo.homepage || null),
    /* overridable: GitHub guesses by file count, which calls a
       .github.io repo "HTML" and leaves some repos unclassified */
    language: over.language ?? repo.language ?? null,
    tags: over.tags ?? repo.topics ?? [],
    stars: repo.stargazers_count ?? 0,
    updated: repo.pushed_at ?? null,
    thumbnail: over.thumbnail ?? null,
    seed: seedOf(title),
  };
}

function fromFallback(e) {
  return {
    title: e.title,
    repo: e.title,
    fullName: e.title,
    description: e.description ?? '',
    url: e.url,
    demo: e.demo ?? null,
    language: e.language ?? null,
    tags: e.tags ?? [],
    stars: e.stars ?? 0,
    updated: e.updated ?? null,
    thumbnail: e.thumbnail ?? null,
    seed: seedOf(e.title),
  };
}

/* Filter per PRD §8.3. */
function select(repos, config) {
  const excluded = new Set((config.exclude ?? []).map(norm));
  const seen = new Set();
  const live = [];

  for (const r of repos) {
    if (!r || !r.name) continue;
    if (r.fork || r.archived) continue;
    if (excluded.has(norm(r.name)) || excluded.has(norm(r.full_name))) continue;
    const key = norm(r.full_name ?? r.name);
    if (seen.has(key)) continue;
    seen.add(key);
    live.push(normalize(r, config));
  }
  return live;
}

/* Order by pinned, then most recently pushed. Capped at twelve per §7.6.
   A pin can name the repo slug OR the renamed title. */
function order(list, config) {
  const pinned = (config.pinned ?? []).map(norm);
  const rank = (p) => {
    const i = pinned.findIndex(
      (n) => n === norm(p.repo) || n === norm(p.title) || n === norm(p.fullName)
    );
    return i === -1 ? Infinity : i;
  };
  return [...list]
    .sort((a, b) => (rank(a) - rank(b)) || (new Date(b.updated ?? 0) - new Date(a.updated ?? 0)))
    .slice(0, 12);
}

/* `manual` entries always appear, whether or not the API can see
   them — a private repo, an org that blocks anonymous reads, or a
   project with no repo at all. Live data wins on a duplicate. */
function withManual(live, config) {
  const out = [...live];
  const seen = new Set(out.flatMap((p) => [norm(p.title), norm(p.repo)]));
  for (const m of (config.manual ?? []).map(fromFallback)) {
    if (seen.has(norm(m.title))) continue;
    seen.add(norm(m.title));
    out.push(m);
  }
  return out;
}

async function getJSON(url) {
  const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`${url.replace(API, '')} → ${res.status}`);
  return res.json();
}

export async function loadProjects() {
  let config = {
    username: '', include: [], manual: [], exclude: [], pinned: [], overrides: {}, fallback: [],
  };

  try {
    const res = await fetch('data/projects.json');
    if (res.ok) config = { ...config, ...(await res.json()) };
  } catch { /* the API path below may still work */ }

  /* normalized override lookup, built once */
  config._overrideMap = new Map(
    Object.entries(config.overrides ?? {}).map(([k, v]) => [norm(k), v])
  );

  const fallback = () => order(withManual([], config).concat(
    (config.fallback ?? []).map(fromFallback).filter(
      (f) => !(config.manual ?? []).some((m) => norm(m.title) === norm(f.title))
    )
  ), config);
  const cached = readCache();

  const requests = [];
  if (config.username) {
    requests.push(
      getJSON(`${API}/users/${encodeURIComponent(config.username)}/repos?sort=pushed&direction=desc&per_page=100`)
    );
  }
  for (const full of config.include ?? []) {
    const [owner, repo] = String(full).split('/');
    if (owner && repo) {
      requests.push(
        getJSON(`${API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`)
      );
    }
  }

  if (requests.length === 0) return fallback();

  /* One bad entry must not sink the rest, so settle rather than all. */
  const results = await Promise.allSettled(requests);
  const repos = [];
  for (const r of results) {
    if (r.status === 'fulfilled') {
      repos.push(...(Array.isArray(r.value) ? r.value : [r.value]));
    } else {
      console.warn('[github]', r.reason?.message ?? r.reason);
    }
  }

  if (repos.length === 0) {
    console.warn('[github] no live data — using cache or fallback');
    if (cached?.data?.length) return order(withManual(select(cached.data, config), config), config);
    return fallback();
  }

  writeCache(repos);
  const chosen = order(withManual(select(repos, config), config), config);
  return chosen.length ? chosen : fallback();
}
