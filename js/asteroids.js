/* ============================================================
   asteroids.js — a small game in the night sky.

   Opt-in: nothing renders until the visitor presses Play, so it
   costs a recruiter who doesn't want it exactly one line of page.
   Pauses itself when scrolled out of view or the tab is hidden,
   and only swallows arrow/space keys while actually playing.
   ============================================================ */

const BEST_KEY = 'hinna:asteroids:best';

const SHIP_SPEED = 430;   // px per second
const BULLET_SPEED = 560;
const FIRE_EVERY = 190;   // ms
const START_LIVES = 3;

const rand = (a, b) => a + Math.random() * (b - a);

function readBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}
function writeBest(v) {
  try { localStorage.setItem(BEST_KEY, String(v)); } catch { /* private mode */ }
}

/* Canvas can't read CSS custom properties, so sample them once. */
function palette(el) {
  const cs = getComputedStyle(el);
  const pick = (name, fallback) => (cs.getPropertyValue(name) || '').trim() || fallback;
  return {
    sun: pick('--sun', '#FFD84D'),
    cream: pick('--cream', '#FFF6DC'),
    blush: pick('--blush', '#F4B8D5'),
    peri: pick('--periwinkle', '#B9C4E8'),
  };
}

function rockShape() {
  const verts = [];
  const n = Math.round(rand(7, 11));
  for (let i = 0; i < n; i++) verts.push(rand(0.72, 1.18));
  return verts;
}

export function initAsteroids(mount) {
  if (!mount) return;

  const wrap = document.createElement('div');
  wrap.className = 'game';
  wrap.innerHTML = `
    <div class="game__bar">
      <button class="game__toggle" type="button" aria-expanded="false">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>
        <span>Play asteroid field</span>
      </button>
    </div>
    <div class="game__panel" hidden>
      <p class="game__directions">
        <span><kbd>&larr;</kbd><kbd>&rarr;</kbd> move</span>
        <span><kbd>space</kbd> shoot</span>
        <span>or drag on the sky</span>
        <span class="game__goal">shoot the asteroids before they reach you</span>
      </p>
      <canvas class="game__canvas" tabindex="0" aria-label="Asteroid field game. Move with arrow keys, shoot with space."></canvas>
      <div class="game__hud">
        <span class="game__score" role="status" aria-live="polite">score 0</span>
        <span class="game__best"></span>
        <span class="game__lives" aria-hidden="true"></span>
      </div>
      <div class="game__over" hidden>
        <p class="game__overtext"></p>
        <button class="game__again" type="button">Play again</button>
      </div>
    </div>`;
  mount.appendChild(wrap);

  const toggle = wrap.querySelector('.game__toggle');
  const toggleLabel = toggle.querySelector('span');
  const panel = wrap.querySelector('.game__panel');
  const canvas = wrap.querySelector('.game__canvas');
  const scoreEl = wrap.querySelector('.game__score');
  const bestEl = wrap.querySelector('.game__best');
  const livesEl = wrap.querySelector('.game__lives');
  const overEl = wrap.querySelector('.game__over');
  const overText = wrap.querySelector('.game__overtext');
  const againBtn = wrap.querySelector('.game__again');

  const ctx = canvas.getContext('2d');
  const colors = palette(document.documentElement);

  let W = 0, H = 0, dpr = 1;
  let raf = null, last = 0, running = false, open = false;
  let visible = true;

  let ship, bullets, rocks, score, best = readBest(), lives, invuln, sinceFire, sinceSpawn, spawnGap;
  const keys = new Set();
  let pointerX = null, pointerDown = false;

  function resize() {
    /* measure the canvas itself, not the panel — panel.clientWidth
       includes its padding, which made the canvas overhang by 32px */
    const w = canvas.clientWidth || 600;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = w;
    H = Math.max(300, Math.min(420, Math.round(w * 0.55)));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    /* width stays at CSS 100%; only the backing store is set here */
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (ship) ship.x = Math.min(ship.x, W - 20);
  }

  function reset() {
    ship = { x: W / 2, r: 15 };
    bullets = [];
    rocks = [];
    score = 0;
    lives = START_LIVES;
    invuln = 0;
    sinceFire = 0;
    sinceSpawn = 0;
    spawnGap = 950;
    overEl.hidden = true;
    paint();
  }

  function paint() {
    scoreEl.textContent = `score ${score}`;
    bestEl.textContent = best ? `best ${best}` : '';
    livesEl.textContent = '★'.repeat(Math.max(0, lives));
  }

  function spawnRock() {
    const r = rand(16, 34);
    rocks.push({
      x: rand(r, W - r),
      y: -r - 4,
      vx: rand(-40, 40),
      vy: rand(55, 105) + Math.min(score * 1.6, 90),
      r,
      rot: rand(0, Math.PI * 2),
      vrot: rand(-1.1, 1.1),
      verts: rockShape(),
    });
  }

  function fire() {
    bullets.push({ x: ship.x, y: H - 44 });
  }

  function hitShip() {
    lives--;
    invuln = 1400;
    paint();
    if (lives <= 0) stop(true);
  }

  function step(dt) {
    /* ship */
    let dir = 0;
    if (keys.has('ArrowLeft') || keys.has('a')) dir -= 1;
    if (keys.has('ArrowRight') || keys.has('d')) dir += 1;
    if (dir) ship.x += dir * SHIP_SPEED * dt;
    if (pointerX !== null) ship.x += (pointerX - ship.x) * Math.min(1, dt * 12);
    ship.x = Math.max(18, Math.min(W - 18, ship.x));

    /* firing */
    sinceFire += dt * 1000;
    if ((keys.has(' ') || pointerDown) && sinceFire >= FIRE_EVERY) {
      sinceFire = 0;
      fire();
    }

    /* bullets */
    for (const b of bullets) b.y -= BULLET_SPEED * dt;
    bullets = bullets.filter((b) => b.y > -12);

    /* rocks */
    sinceSpawn += dt * 1000;
    if (sinceSpawn >= spawnGap) {
      sinceSpawn = 0;
      spawnGap = Math.max(380, spawnGap - 14);
      spawnRock();
    }
    for (const r of rocks) {
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.rot += r.vrot * dt;
      if (r.x < r.r || r.x > W - r.r) r.vx *= -1;
    }

    /* bullet vs rock */
    for (const b of bullets) {
      for (const r of rocks) {
        if (r.dead) continue;
        if (Math.hypot(b.x - r.x, b.y - r.y) < r.r) {
          r.dead = true;
          b.dead = true;
          score += r.r < 24 ? 3 : 1;
          paint();
          break;
        }
      }
    }
    bullets = bullets.filter((b) => !b.dead);

    /* rock vs ship */
    if (invuln > 0) invuln -= dt * 1000;
    for (const r of rocks) {
      if (r.dead) continue;
      if (invuln <= 0 && Math.hypot(ship.x - r.x, (H - 30) - r.y) < r.r + ship.r) {
        r.dead = true;
        hitShip();
      }
    }
    rocks = rocks.filter((r) => !r.dead && r.y < H + r.r + 10);
  }

  function drawShip() {
    const y = H - 30;
    if (invuln > 0 && Math.floor(invuln / 120) % 2 === 0) return;
    ctx.save();
    ctx.translate(ship.x, y);
    ctx.beginPath();
    const R = 15, r2 = 7.2;
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI / 5) * i - Math.PI / 2;
      const rad = i % 2 ? r2 : R;
      i ? ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad)
        : ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = colors.sun;
    ctx.strokeStyle = colors.sun;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = colors.cream;
    for (const b of bullets) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const r of rocks) {
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(r.rot);
      ctx.beginPath();
      r.verts.forEach((m, i) => {
        const a = (Math.PI * 2 * i) / r.verts.length;
        const px = Math.cos(a) * r.r * m;
        const py = Math.sin(a) * r.r * m;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(185,196,232,0.18)';
      ctx.strokeStyle = colors.peri;
      ctx.lineWidth = 1.6;
      ctx.lineJoin = 'round';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawShip();
  }

  function loop(t) {
    if (!running) return;
    const dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    step(dt);
    draw();
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function pause() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }

  function stop(gameOver) {
    pause();
    if (!gameOver) return;
    if (score > best) { best = score; writeBest(best); }
    paint();
    overText.textContent = `${score} point${score === 1 ? '' : 's'}. ${
      score >= best && score > 0 ? 'New best.' : `Best ${best}.`}`;
    overEl.hidden = false;
    againBtn.focus();
  }

  /* ---- input: only captured while the game is actually running ---- */
  function onKeyDown(e) {
    if (!open) return;
    const k = e.key === ' ' ? ' ' : e.key;
    if ([' ', 'ArrowLeft', 'ArrowRight', 'a', 'd'].includes(k)) {
      if (running) e.preventDefault();
      keys.add(k);
    }
  }
  function onKeyUp(e) {
    keys.delete(e.key === ' ' ? ' ' : e.key);
  }

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointerDown = true;
    pointerX = e.offsetX;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (pointerDown) pointerX = e.offsetX;
  });
  const releasePointer = () => { pointerDown = false; pointerX = null; };
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener('pointerleave', releasePointer);

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  againBtn.addEventListener('click', () => { reset(); start(); });

  toggle.addEventListener('click', () => {
    open = !open;
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggleLabel.textContent = open ? 'Close the game' : 'Play asteroid field';
    if (open) {
      resize();
      reset();
      start();
    } else {
      pause();
    }
  });

  window.addEventListener('resize', () => { if (open) resize(); }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else if (open && overEl.hidden) start();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) pause();
      else if (open && overEl.hidden) start();
    }, { threshold: 0.25 }).observe(wrap);
  }

  paint();
}
