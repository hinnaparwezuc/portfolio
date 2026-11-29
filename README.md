# HINNA — portfolio

Single-page portfolio. Plain HTML, CSS and ES modules — no framework, no build step.
The page opens on a baby-blue sky and deepens into night as you scroll; projects live
in the night sky as clickable stars, pulled live from the GitHub API.

Full spec: the PRD.

## Run it locally

ES modules need a real server — opening `index.html` from the filesystem will fail on
CORS. Any static server works:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy to Vercel

1. Push this folder to a GitHub repo (suggested name: `portfolio`).
2. On vercel.com → **Add New → Project** → import the repo.
3. Framework preset **Other**. Leave build command empty. Output directory: `./`
4. Deploy. Every push to `main` goes live; every branch gets a preview URL.
5. Custom domain, if wanted: Vercel project → Settings → Domains. No `CNAME` file needed.

## Editing content

Almost everything lives in two JSON files — no HTML editing required.

| What | Where |
| --- | --- |
| Which repos show, pinned order, custom descriptions | `data/projects.json` |
| Work history | `data/experience.json` |
| Role line, about copy, skills, email | `index.html` — search for `CONTENT NEEDED` |
| Colours, type scale, spacing | `css/tokens.css` |

`data/projects.json` keys:

- `exclude` — repo names never shown (this site's own repo belongs here)
- `pinned` — repo names to show first, in order
- `overrides` — per repo: `title`, `description`, `demo`, `thumbnail`, `tags`
- `fallback` — shown only when GitHub is unreachable; keep 4–6 entries so the sky is never empty

## Structure

```
index.html            seven bands, semantic, name in markup from the first byte
css/tokens.css        the palette, sampled from the brand file
css/styles.css        everything else
js/sky.js             gradient stops + contrast maths (keep in step with styles.css)
js/ground.js          picks plum or white text per band by measuring the sky
js/scroll.js          the one scroll handler → header tint
js/typewriter.js      the H I N N A reveal
js/github.js          fetch → cache → merge → manual → fallback
js/starfield.js       seeded star placement
js/skills.js          click a skill → light up matching projects
js/shooting.js        occasional shooting star
js/modal.js           project card, focus trap
js/timeline.js        experience
js/main.js            wires it together
```

If you change the gradient stops in `css/styles.css`, change the matching
array in `js/sky.js` too — the per-band text colour is computed from it.

## Notes

- No API token is used or needed. The repos endpoint is public; a token in client-side
  code would be a leaked credential.
- Responses are cached in `localStorage` for one hour.
- Fonts currently load from Google Fonts. Self-host them as `woff2` before launch to hit
  the performance budget.
- `prefers-reduced-motion` is honoured throughout: the name appears complete, the caret
  holds steady, stars render static. The gradient stays — it is a background, not motion.
