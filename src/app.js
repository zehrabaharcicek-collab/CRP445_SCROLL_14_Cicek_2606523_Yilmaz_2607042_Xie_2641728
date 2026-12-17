// app.js — the renderer. It may only display what story.json and engine.js
// say. It does not compute the story, it does not know the numbers, and it
// does not fetch anything at runtime.
//
// Three things to keep true if you fork this:
//   1. Scroll position -> progress -> resolve() -> pixels. Never the reverse.
//   2. Every printed number comes from a claim object, through formatClaim().
//   3. Nothing animates unless motion is allowed. The static route is not a
//      fallback bolted on at the end; it is the same story, printed.

import {
  beatAt, resolve, clamp01, lerp, smoothstep, easeOutExpo,
  formatClaim, auditClaims, fixed,
} from './engine.js';

const STORY_URL = new URL('../story.json', import.meta.url).href;

const dom = {
  stage: document.getElementById('stage'),
  canvas: document.getElementById('scene'),
  chapter: document.getElementById('chapter'),
  counter: document.querySelector('.counter'),
  counterValue: document.getElementById('counter'),
  counterUnit: document.getElementById('counter-unit'),
  lede: document.getElementById('lede'),
  attrib: document.getElementById('attrib'),
  pct: document.getElementById('pct'),
  railList: document.getElementById('rail-list'),
  railFill: document.getElementById('rail-fill'),
  toggle: document.getElementById('text-toggle'),
  textRoute: document.getElementById('story-text'),
  textStandfirst: document.getElementById('text-standfirst'),
  textBeats: document.getElementById('text-beats'),
  textClaims: document.getElementById('text-claims'),
  textSources: document.getElementById('text-sources'),
  caseNo: document.getElementById('case-no'),
  textBack: document.getElementById('text-back'),
};

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const state = {
  stage: dom.stage,
  story: null,
  beats: [],
  progress: 0,
  lastIndex: -1,
  shownValue: 0,
  textMode: false,
  dpr: 1,
  w: 0,
  h: 0,
};

// ── boot ────────────────────────────────────────────────────────────────────
boot();

async function boot() {
  let story;
  try {
    story = await fetchJson(STORY_URL);
  } catch (err) {
    fail(err);
    return;
  }

  const problems = auditClaims(story);
  if (problems.length) {
    fail(new Error('story.json failed the claims audit:\n- ' + problems.join('\n- ')));
    return;
  }

  state.story = story;
  state.beats = story.beats;
  state.shownValue = Number(story.claims[story.anchor].value);
  dom.counterUnit.textContent = story.claims[story.anchor].unit || '';

  document.title = `${story.title} — CRP445 Long Scroll`;
  if (dom.caseNo) dom.caseNo.textContent = story.case;
  buildTextRoute(story);
  buildRail(story);

  dom.counterUnit.textContent = story.claims[story.anchor].unit || '';
  dom.toggle.addEventListener('click', () => setTextMode(!state.textMode));
  dom.textBack.addEventListener('click', () => setTextMode(false));

  // the static route is visible from the start when motion is not wanted
  if (reduced.matches) {
    setTextMode(true, { scroll: false });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  reduced.addEventListener('change', onMotionPreference);
  window.addEventListener('keydown', onKey);

  resize();
  onScroll();
  requestAnimationFrame(tick);
}

function fetchJson(url) {
  return fetch(url, { cache: 'no-store' }).then((r) => {
    if (!r.ok) throw new Error(`${url} returned ${r.status}`);
    return r.json();
  });
}

function fail(err) {
  console.error(err);
  dom.chapter.textContent = 'This page cannot start';
  dom.lede.textContent =
    'story.json did not load or did not pass its audit. Open the console, fix the ' +
    'data, and reload. The page never invents its own numbers.';
  dom.attrib.textContent = String(err && err.message ? err.message : err);
  const route = document.getElementById('story-text');
  if (route) route.hidden = false;
}

// ── scroll → progress ───────────────────────────────────────────────────────
function onScroll() {
  const spacer = document.querySelector('.spacer');
  const top = window.scrollY;
  const travel = Math.max(1, spacer.offsetHeight - window.innerHeight);
  state.progress = clamp01(top / travel);
  dom.railFill.style.height = (state.progress * 100).toFixed(2) + '%';
  dom.pct.textContent = Math.round(state.progress * 100);
}

function onKey(e) {
  if (state.textMode) return;
  const jump = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1
    : e.key === 'ArrowUp' || e.key === 'PageUp' ? -1 : 0;
  if (!jump) return;
  e.preventDefault();
  const spacer = document.querySelector('.spacer');
  const travel = Math.max(1, spacer.offsetHeight - window.innerHeight);
  const next = state.lastIndex + jump;
  const beat = state.beats[Math.min(state.beats.length - 1, Math.max(0, next))];
  if (beat) window.scrollTo({ top: beat.start * travel, behavior: 'smooth' });
}

// ── the render loop ─────────────────────────────────────────────────────────
let raf = 0;
function tick() {
  raf = requestAnimationFrame(tick);
  if (state.textMode || !state.story) return;
  if (reduced.matches) return;
  draw();
}

function draw() {
  const r = resolve(state.beats, state.progress);
  if (r.index !== state.lastIndex) {
    state.lastIndex = r.index;
    applyBeat(r);
  }
  renderScene(r);
  paintText(r);
}

function applyBeat(r) {
  const beat = state.beats[r.index];
  dom.chapter.textContent = beat.name;
  [...dom.railList.children].forEach((li, i) => {
    li.dataset.here = String(i === r.index);
  });
  dom.chapter.animate
    ? dom.chapter.animate(
        [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
        { duration: 520, easing: 'cubic-bezier(.22,.61,.36,1)' })
    : null;
  if (beat.claims && beat.claims.length) {
    dom.counterUnit.textContent = state.story.claims[beat.claims[0]].unit || '';
  }
}

function paintText(r) {
  const beat = state.beats[r.index];
  // A beat may print a claim, or nothing. If it prints nothing, the counter is
  // hidden rather than holding a stale number: a figure on screen must belong to
  // the beat the reader is looking at, or the whole rule collapses.
  const claimKey = beat.claims && beat.claims[0];
  const claim = claimKey ? state.story.claims[claimKey] : null;

  if (!claim) {
    dom.counterValue.textContent = '';
    dom.counterUnit.textContent = '';
    dom.counter.style.opacity = '0';
    dom.lede.textContent = beat.line || '';
    dom.attrib.textContent = beat.attrib || '';
    return;
  }
  dom.counter.style.opacity = '1';

  // A printed number is not an animation. It appears, exactly, and stays put.
  // Motion belongs to the scene; a number caught mid-tween is a number that is
  // wrong, and this page is not allowed to print a wrong number, ever.
  state.shownValue = Number(claim.value);
  dom.counterValue.textContent = formatNumber(state.shownValue, claimDigits(claim));
  dom.counterUnit.textContent = claim.unit || '';

  dom.lede.textContent = beat.line || '';
  dom.attrib.textContent = beat.attrib || claim.label || '';
}

function claimDigits(claim) {
  if (Number.isInteger(claim.digits)) return claim.digits;
  return autoDigits(Number(claim.value));
}

function autoDigits(n) {
  const a = Math.abs(n);
  if (a >= 100) return 0;
  if (a >= 10) return 1;
  if (a >= 1) return 2;
  return 3;
}

function formatNumber(v, digits) {
  const [whole, frac] = v.toFixed(digits).split('.');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009') + (frac ? '.' + frac : '');
}

// ── canvas ──────────────────────────────────────────────────────────────────
function resize() {
  const c = dom.canvas;
  if (!c) return;
  const w = state.stage.clientWidth;
  const h = state.stage.clientHeight;
  state.dpr = Math.min(2.5, window.devicePixelRatio || 1);
  c.width = Math.round(w * state.dpr);
  c.height = Math.round(h * state.dpr);
  state.w = w;
  state.h = h;
  if (state.story) draw();
}

function renderScene(r) {
  const c = dom.canvas;
  const g = c.getContext('2d');
  if (!g) return;
  g.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  g.clearRect(0, 0, state.w, state.h);

  const beat = state.beats[r.index];
  const scene = beat.scene || { kind: 'tape' };
  const fn = SCENES[scene.kind] || SCENES.tape;
  try {
    fn(g, { w: state.w, h: state.h, r, scene, story: state.story, t: performance.now() / 1000 });
  } catch (err) {
    // A broken scene must not take the page down with it.
    console.warn('scene error', scene.kind, err);
  }
}

/** Shared helpers for the scene painters. */
const ink = (a = 1) => `rgba(242,237,228,${a})`;
const gold = (a = 1) => `rgba(216,162,74,${a})`;

function rule(g, x1, y, x2, alpha = 0.16) {
  g.strokeStyle = ink(alpha);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x1, y + 0.5);
  g.lineTo(x2, y + 0.5);
  g.stroke();
}

// ── six scenes. Every one is data-driven, and every one is safe at any size.
const SCENES = {
  // A measured tape. Good for duration, depth and scale.
  tape(g, { w, h, r }) {
    const y = h * 0.54;
    const x0 = w * 0.08;
    const x1 = w * 0.92;
    rule(g, x0, y, x1, 0.22);

    const ticks = 40;
    for (let i = 0; i <= ticks; i++) {
      const t = i / ticks;
      const tall = i % 5 === 0;
      const x = lerp(x0, x1, t);
      g.strokeStyle = ink(tall ? 0.4 : 0.16);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x + 0.5, y);
      g.lineTo(x + 0.5, y + (tall ? 13 : 6));
      g.stroke();
    }

    const head = lerp(x0, x1, smoothstep(r.eased));
    g.strokeStyle = gold(0.95);
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x0, y);
    g.lineTo(head, y);
    g.stroke();

    g.fillStyle = gold(1);
    g.beginPath();
    g.arc(head, y, 3.4, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = gold(0.22);
    g.beginPath();
    g.arc(head, y, 12 + 3 * Math.sin(performance.now() / 700), 0, Math.PI * 2);
    g.fill();
  },

  // One proportional band. Good for a share, a percentage, a fraction.
  band(g, { w, h, r, scene }) {
    const pad = w * 0.1;
    const y = h * 0.5;
    const bw = w - pad * 2;
    const bh = Math.max(6, h * 0.012);
    const p = clamp01(Number(scene.value ?? r.eased));

    g.fillStyle = ink(0.07);
    g.fillRect(pad, y - bh / 2, bw, bh);

    const fill = lerp(0, bw, smoothstep(p * Math.min(1, r.local * 1.6 + 0.35)));
    g.fillStyle = gold(0.85);
    g.fillRect(pad, y - bh / 2, fill, bh);

    g.strokeStyle = gold(0.5);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(pad + fill + 0.5, y - bh * 2.4);
    g.lineTo(pad + fill + 0.5, y + bh * 2.4);
    g.stroke();
  },

  // A stack. Good for a decomposition into parts.
  stack(g, { w, h, r, scene }) {
    const pad = w * 0.1;
    const bw = w - pad * 2;
    const bh = Math.max(10, h * 0.026);
    const y = h * 0.5 - bh / 2;
    const parts = scene.parts && scene.parts.length ? scene.parts : [0.31, 0.24, 0.2, 0.15, 0.1];

    let x = pad;
    parts.forEach((p, i) => {
      const seg = bw * p * smoothstep(Math.min(1, r.local * 1.8 + 0.2 - i * 0.06));
      g.fillStyle = i === 0 ? gold(0.85) : ink(0.16 + i * 0.06);
      g.fillRect(x, y, Math.max(0, seg - 1), bh);
      x += bw * p;
    });

    rule(g, pad, y + bh * 2, pad + bw, 0.12);
  },

  // A sweep across a grid. Good for a map, a surface, a shadow.
  sweep(g, { w, h, r, scene }) {
    const cols = Number(scene.cols || 18);
    const rows = Number(scene.rows || 10);
    const pad = w * 0.08;
    const cw = (w - pad * 2) / cols;
    const ch = Math.min(cw, (h * 0.52) / rows);
    const top = h * 0.26;
    const reach = smoothstep(r.eased) * (cols + rows);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const d = x + y * 0.6;
        const on = d < reach;
        const a = on ? 0.1 + 0.5 * (1 - d / (cols + rows)) : 0.03;
        g.fillStyle = on ? gold(a) : ink(a);
        g.fillRect(pad + x * cw + 1, top + y * ch + 1, Math.max(0, cw - 2), Math.max(0, ch - 2));
      }
    }
  },

  // A drift of points. Good for population, particles, an accumulation.
  drift(g, { w, h, r, scene }) {
    const n = Number(scene.count || 240);
    const cx = w * 0.5;
    const cy = h * 0.48;
    const spread = Math.min(w, h) * 0.36;
    const seed = Number(scene.seed || 7);
    const t = performance.now() / 2600;

    for (let i = 0; i < n; i++) {
      const k = pseudo(i * 1.37 + seed);
      const j = pseudo(i * 2.71 + seed * 3.1);
      const a = k * Math.PI * 2;
      const rad = Math.sqrt(j) * spread * (0.35 + 0.65 * smoothstep(r.eased));
      const x = cx + Math.cos(a + t * 0.12) * rad;
      const y = cy + Math.sin(a + t * 0.1) * rad * 0.62;
      g.fillStyle = gold(0.22 + 0.5 * (1 - rad / spread));
      g.fillRect(x, y, 1.6, 1.6);
    }
  },

  // A horizontal field of lines. Good for sound, signal, dialogue, rhythm.
  wave(g, { w, h, r, scene }) {
    const lanes = Number(scene.lanes || 9);
    const pad = w * 0.08;
    const top = h * 0.3;
    const laneH = (h * 0.36) / lanes;
    const amp = Number(scene.amplitude || 0.5);
    const phase = smoothstep(r.eased) * Math.PI * 2;

    for (let l = 0; l < lanes; l++) {
      const y = top + l * laneH + laneH / 2;
      g.strokeStyle = l === lanes - 1 ? gold(0.8) : ink(0.2);
      g.lineWidth = l === lanes - 1 ? 1.5 : 1;
      g.beginPath();
      for (let x = 0; x <= w - pad * 2; x += 4) {
        const u = x / (w - pad * 2);
        const env = Math.sin(u * Math.PI);
        const yy = y + Math.sin(u * 9 + phase + l * 0.7) * laneH * 0.42 * amp * env;
        if (x === 0) g.moveTo(pad, yy); else g.lineTo(pad + x, yy);
      }
      g.stroke();
    }
  },
};

// A deterministic pseudo-random number in 0..1. No Math.random anywhere: the
// scene must look the same after a reload, and a screenshot must be repeatable.
function pseudo(n) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

// ── text route ──────────────────────────────────────────────────────────────
function buildTextRoute(story) {
  dom.textStandfirst.textContent = story.standfirst || '';
  dom.textBeats.innerHTML = '';
  for (const b of story.beats) {
    const li = document.createElement('li');
    const t = document.createElement('b');
    t.textContent = b.name;
    li.append(t, document.createTextNode(b.line || ''));
    dom.textBeats.append(li);
  }

  dom.textClaims.innerHTML = '';
  for (const [key, claim] of Object.entries(story.claims)) {
    const row = document.createElement('div');
    const dt = document.createElement('dt');
    dt.textContent = claim.label || key;
    const dd = document.createElement('dd');
    dd.textContent = formatClaim(claim);
    if (claim.source) {
      const em = document.createElement('em');
      em.textContent = claim.source;
      dd.append(em);
    }
    row.append(dt, dd);
    dom.textClaims.append(row);
  }

  dom.textSources.textContent = story.sources || '';
}

function buildRail(story) {
  dom.railList.innerHTML = '';
  for (const b of story.beats) {
    const li = document.createElement('li');
    li.textContent = b.name;
    dom.railList.append(li);
  }
}

// ── text mode ───────────────────────────────────────────────────────────────
function setTextMode(on, opts = {}) {
  state.textMode = on;
  dom.toggle.setAttribute('aria-pressed', String(on));
  dom.toggle.textContent = on ? 'Read as scroll' : 'Read as text';
  dom.textRoute.hidden = !on;
  dom.stage.style.display = on ? 'none' : '';
  const spacer = document.querySelector('.spacer');
  if (spacer) spacer.style.display = on ? 'none' : '';
  if (on && opts.scroll !== false) {
    dom.textRoute.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
  } else if (!on) {
    window.scrollTo({ top: 0, behavior: 'auto' });
    onScroll();
  }
}

function onMotionPreference() {
  if (reduced.matches) setTextMode(true, { scroll: false });
  else resize();
}
