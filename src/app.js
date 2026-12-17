// app.js — the renderer for Case 14 (Six Floors of Sky).
//
// Rules held throughout:
//   1. Scroll position -> progress -> engine.resolve() -> pixels. Never the reverse.
//   2. Every printed story number comes from story.json through formatClaim().
//   3. All solar/section geometry is pure and deterministic: no Math.random,
//      no wall-clock performance.now() inside scene painters, no window.scrollY
//      inside painters.
//   4. Every shadow drawing stamps date, hour, and latitude inside the frame.

import {
  resolve, clamp01, lerp, smoothstep, easeOutExpo,
  formatClaim, auditClaims, shadowLength, interpolateClaims,
} from './engine.js';

const STORY_URL = new URL('../story.json', import.meta.url).href;

const dom = {
  stage: document.getElementById('stage'),
  canvas: document.getElementById('scene'),
  chapter: document.getElementById('chapter'),
  counter: document.getElementById('counter-wrap'),
  counterValue: document.getElementById('counter'),
  counterUnit: document.getElementById('counter-unit'),
  lede: document.getElementById('lede'),
  attrib: document.getElementById('attrib'),
  tradeNote: document.getElementById('trade-note'),
  tradeObjection: document.getElementById('trade-objection'),
  tradeAnswer: document.getElementById('trade-answer'),
  pct: document.getElementById('pct'),
  railList: document.getElementById('rail-list'),
  railFill: document.getElementById('rail-fill'),
  toggle: document.getElementById('text-toggle'),
  textRoute: document.getElementById('story-text'),
  textTitle: document.getElementById('text-title'),
  textStandfirst: document.getElementById('text-standfirst'),
  textBeats: document.getElementById('text-beats'),
  textObjection: document.getElementById('text-objection'),
  textAnswer: document.getElementById('text-answer'),
  textClaims: document.getElementById('text-claims'),
  textSources: document.getElementById('text-sources'),
  caseNo: document.getElementById('case-no'),
  textBack: document.getElementById('text-back'),
  skipLink: document.querySelector('.skip'),
};

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const state = {
  stage: dom.stage,
  story: null,
  beats: [],
  progress: 0,
  lastIndex: -1,
  textMode: false,
  dpr: 1,
  w: 0,
  h: 0,
  travel: 1,
  rootPx: 16,
  dirty: true,
};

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
  const solarProblems = auditSolarData(story);
  const allProblems = [...problems, ...solarProblems];
  if (allProblems.length) {
    fail(new Error('story.json failed validation:\n- ' + allProblems.join('\n- ')));
    return;
  }

  state.story = story;
  state.beats = story.beats;

  document.title = `${story.title} — CRP445 Long Scroll`;
  if (dom.caseNo) dom.caseNo.textContent = story.case;
  if (dom.textTitle) dom.textTitle.textContent = story.title;

  buildTextRoute(story);
  buildRail(story);

  dom.toggle.addEventListener('click', () => setTextMode(!state.textMode, { focus: true }));
  dom.textBack.addEventListener('click', () => setTextMode(false, { focus: true }));
  if (dom.skipLink) {
    dom.skipLink.addEventListener('click', (e) => {
      e.preventDefault();
      setTextMode(true, { focus: true });
    });
  }

  if (reduced.matches) {
    setTextMode(true, { scroll: false });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  reduced.addEventListener('change', onMotionPreference);
  window.addEventListener('keydown', onKey);

  applyInitialParams();
  resize();
  if (!state.initialParamApplied) onScroll();
  draw();
  requestAnimationFrame(tick);
}

function applyInitialParams() {
  const raw = window.location.search || (window.location.hash.startsWith('#') ? '?' + window.location.hash.slice(1) : '');
  const params = new URLSearchParams(raw);
  if (params.get('text') === '1') {
    state.initialParamApplied = true;
    setTextMode(true, { scroll: false });
    return;
  }
  const p = params.get('p');
  if (p !== null && p !== '') {
    state.initialParamApplied = true;
    state.progress = clamp01(Number(p));
    state.dirty = true;
    dom.railFill.style.height = (state.progress * 100).toFixed(2) + '%';
    dom.pct.textContent = Math.round(state.progress * 100);
  }
}

function auditSolarData(story) {
  const issues = [];
  for (const b of story.beats || []) {
    const s = b.scene || {};
    const alt = Number(s.solar_altitude_deg);
    if (s.solar_altitude_deg !== undefined && (!Number.isFinite(alt) || alt <= 0 || alt >= 90)) {
      issues.push(`beat ${b.id}: solar_altitude_deg must be between 0 and 90`);
    }
    if ((s.kind === 'shadow_trade' || s.kind === 'coda') && (!s.date || !s.latitude_label || !s.hour)) {
      issues.push(`beat ${b.id}: shadow scene missing date, hour, or latitude_label`);
    }
  }
  return issues;
}

function fetchJson(url) {
  return fetch(url, { cache: 'no-store' }).then((r) => {
    if (!r.ok) throw new Error(`${url} returned ${r.status}`);
    return r.json();
  });
}

function fail(err) {
  console.error(err);
  dom.stage.style.display = '';
  if (dom.textRoute) dom.textRoute.hidden = true;
  dom.chapter.textContent = 'This page cannot start';
  dom.counterValue.textContent = '';
  dom.counterUnit.textContent = '';
  dom.counter.style.opacity = '0';
  dom.lede.textContent =
    'story.json did not load or did not pass its audit. Fix the data file and reload. ' +
    'This page never invents its own numbers.';
  dom.attrib.textContent = String(err && err.message ? err.message : err);
}

// ── scroll → progress (zero layout reads during scroll; travel cached on resize) ─
function onScroll() {
  const top = window.scrollY;
  const nextProgress = clamp01(top / state.travel);
  if (nextProgress !== state.progress) {
    state.progress = nextProgress;
    state.dirty = true;
  }
  dom.railFill.style.height = (state.progress * 100).toFixed(2) + '%';
  dom.pct.textContent = Math.round(state.progress * 100);
}

function onKey(e) {
  if (e.key === 'Escape' && state.textMode) {
    e.preventDefault();
    setTextMode(false);
    dom.toggle.focus();
    return;
  }
  if (state.textMode) return;
  const jump = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1
    : e.key === 'ArrowUp' || e.key === 'PageUp' ? -1 : 0;
  if (!jump) return;
  e.preventDefault();
  const spacer = document.querySelector('.spacer');
  const travel = Math.max(1, spacer.offsetHeight - window.innerHeight);
  const next = Math.min(state.beats.length - 1, Math.max(0, state.lastIndex + jump));
  const beat = state.beats[next];
  if (beat) window.scrollTo({ top: beat.start * travel, behavior: reduced.matches ? 'auto' : 'smooth' });
}

// ── render loop (redraws only when progress or viewport changed) ────────────
function tick() {
  requestAnimationFrame(tick);
  if (state.textMode || !state.story || reduced.matches) return;
  if (!state.dirty) return;
  state.dirty = false;
  draw();
}

function draw() {
  const r = resolve(state.beats, state.progress);
  const beatChanged = r.index !== state.lastIndex;
  if (beatChanged) {
    const prev = state.lastIndex;
    state.lastIndex = r.index;
    applyBeat(r, prev !== -1);
    paintText(r);
  }
  renderScene(r);
}

function applyBeat(r, animateChapter = true) {
  const beat = state.beats[r.index];
  dom.stage.dataset.beat = beat.id;
  dom.chapter.textContent = beat.name;
  [...dom.railList.children].forEach((li, i) => {
    li.dataset.here = String(i === r.index);
  });
  if (animateChapter && dom.chapter.animate && !reduced.matches) {
    dom.chapter.animate(
      [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
      { duration: 320, easing: 'cubic-bezier(.22,.61,.36,1)' }
    );
  }
}

function splitFormattedClaim(claim) {
  const formatted = formatClaim(claim);
  const unit = claim.unit ? String(claim.unit) : '';
  if (unit && formatted.endsWith(' ' + unit)) {
    return { num: formatted.slice(0, -(unit.length + 1)), unit };
  }
  return { num: formatted, unit: '' };
}

function paintText(r) {
  const beat = state.beats[r.index];
  const claimKey = beat.claims && beat.claims[0];
  const claim = claimKey ? state.story.claims[claimKey] : null;

  dom.lede.textContent = beat.line || '';

  if (beat.id === 'b4' && state.story.counterArgument) {
    dom.tradeNote.hidden = false;
    dom.tradeObjection.textContent = 'Objection: ' + interpolateClaims(state.story.counterArgument.objection, state.story.claims);
    dom.tradeAnswer.textContent = 'Answer: ' + interpolateClaims(state.story.counterArgument.answer, state.story.claims);
  } else {
    dom.tradeNote.hidden = true;
  }

  if (!claim) {
    dom.counterValue.textContent = '';
    dom.counterUnit.textContent = '';
    dom.counter.style.opacity = '0';
    dom.attrib.textContent = '';
    return;
  }

  dom.counter.style.opacity = '1';
  const parts = splitFormattedClaim(claim);
  dom.counterValue.textContent = parts.num;
  dom.counterUnit.textContent = parts.unit;

  const secondaryKeys = (beat.claims || []).slice(1);
  const extras = secondaryKeys
    .map((k) => {
      const c = state.story.claims[k];
      return c ? `${c.label}: ${formatClaim(c)}` : '';
    })
    .filter(Boolean);

  const sourceLine = claim.source ? `${claim.label} · ${claim.source}` : claim.label || '';
  dom.attrib.textContent = extras.length ? `${sourceLine} — ${extras.join(' · ')}` : sourceLine;
}

// ── canvas ──────────────────────────────────────────────────────────────────
function resize() {
  const c = dom.canvas;
  if (!c) return;
  const w = state.stage.clientWidth;
  const h = state.stage.clientHeight;
  const spacer = document.querySelector('.spacer');
  state.travel = spacer ? Math.max(1, spacer.offsetHeight - window.innerHeight) : 1;
  state.rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  state.dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = Math.round(w * state.dpr);
  c.height = Math.round(h * state.dpr);
  state.w = w;
  state.h = h;
  state.dirty = true;
  if (state.story && !state.textMode && !reduced.matches) draw();
}

function renderScene(r) {
  const c = dom.canvas;
  const g = c.getContext('2d');
  if (!g) return;
  g.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  g.clearRect(0, 0, state.w, state.h);

  const beat = state.beats[r.index];
  const scene = beat.scene || { kind: 'cold_open' };
  const fn = SCENES[scene.kind] || SCENES.cold_open;
  try {
    fn(g, { w: state.w, h: state.h, r, scene, story: state.story });
  } catch (err) {
    console.warn('scene error', scene.kind, err);
  }
}

// ── Case 14 shared palette & true-scale metric geometry ─────────────────────
const ink = (a = 1) => `rgba(242,237,228,${a})`;
const accent = (a = 1) => `rgba(99,197,148,${a})`;
const sunCol = (a = 1) => `rgba(232,196,118,${a})`;
const shadowCol = (a = 1) => `rgba(8,11,14,${a})`;
const MONO_FAMILY = 'ui-monospace, "Cascadia Mono", Consolas, Menlo, monospace';

function parseHour(hourStr) {
  const m = String(hourStr || '12:00').match(/^(\d{1,2})(?::(\d{2}))?/);
  if (!m) return 12;
  return Number(m[1]) + Number(m[2] || 0) / 60;
}

/**
 * Pure solar shadow computation from story.json parameters:
 * facade_m, solar_altitude_deg, solar_azimuth_deg, hour.
 * Changing hour OR solar_altitude_deg moves the shadow polygon without moving
 * the street section.
 */
function computeShadowFromScene(scene, facadeM, story) {
  const altClaim = story && story.claims && story.claims['solar.june_altitude_deg'];
  const baseAltDeg = Number(altClaim ? altClaim.value : scene.solar_altitude_deg);
  const hourVal = parseHour(scene.hour);
  const deltaH = hourVal - 12;
  const hourAngleRad = (deltaH * 15 * Math.PI) / 180;

  let effAltDeg = baseAltDeg;
  if (Math.abs(deltaH) > 1e-4) {
    const sinAlt = Math.sin((baseAltDeg * Math.PI) / 180) * Math.max(0.18, Math.cos(hourAngleRad));
    effAltDeg = Math.max(8, Math.min(89, (Math.asin(clamp01(sinAlt)) * 180) / Math.PI));
  }

  const altRad = (effAltDeg * Math.PI) / 180;
  const shadowM = shadowLength(facadeM, effAltDeg);
  const azDeg = Number(scene.solar_azimuth_deg) + deltaH * 15;
  const dir = azDeg >= 180 ? 1 : -1;

  return { effAltDeg, altRad, shadowM, azDeg, dir, hourVal };
}

/**
 * Shared architectural drawing frame and metric scale, computed once per frame.
 * Every beat sits in this exact frame so the street section never jumps.
 */
function computeLayout(w, h, scene, story) {
  const narrow = w < 640;
  const maxContainer = 1344; // matches 84rem editorial gutter in stage.css
  const gutter = Math.max(narrow ? 16 : Math.min(54, w * 0.032), (w - maxContainer) / 2);
  const padL = gutter;
  const padR = w > 960 ? Math.max(gutter, 148) : gutter;
  const top = narrow ? Math.max(118, h * 0.17) : Math.max(146, h * 0.19);
  const bottom = narrow ? h - Math.max(215, h * 0.29) : h - Math.max(198, h * 0.24);

  const fw = Math.max(200, w - padL - padR);
  const fh = Math.max(170, bottom - top);

  const streetClaim = story && story.claims && story.claims['envelope.street_m'];
  const streetM = Number(streetClaim ? streetClaim.value : scene.street_m);
  const bldgSideM = narrow ? 5.5 : 12;
  const totalWidthM = streetM + bldgSideM * 2;
  const totalHeightM = narrow ? 44 : 46;

  const pxPerM = Math.min((fw - 24) / totalWidthM, (fh - 28) / totalHeightM);
  const cx = padL + fw * 0.5;
  const streetW = streetM * pxPerM;
  const streetLeft = cx - streetW / 2;
  const streetRight = cx + streetW / 2;
  const bldgW = bldgSideM * pxPerM;
  const groundY = top + fh * 0.79;

  return {
    narrow,
    frame: { x: padL, y: top, w: fw, h: fh },
    cx,
    groundY,
    pxPerM,
    streetM,
    streetLeft,
    streetRight,
    streetW,
    bldgW,
  };
}

function drawFrame(g, L, scene, showStamp = true) {
  const { x, y, w, h } = L.frame;
  g.strokeStyle = ink(0.16);
  g.lineWidth = 1;
  g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

  if (showStamp && scene.date && scene.hour && scene.latitude_label) {
    // Case 14 studio page: date and hour in mono, 0.58 rem, bottom-left inside the frame.
    const stampPx = (0.58 * state.rootPx).toFixed(2);
    const label = `${scene.date} · ${scene.hour} · ${scene.latitude_label}`;
    g.font = `600 ${stampPx}px ${MONO_FAMILY}`;
    g.fillStyle = ink(0.76);
    g.textBaseline = 'bottom';
    g.textAlign = 'left';
    g.fillText(label.toUpperCase(), x + 10, y + h - 9);
  }
}

function drawGround(g, L, alpha = 0.35) {
  g.strokeStyle = ink(alpha);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(L.frame.x + 12, L.groundY + 0.5);
  g.lineTo(L.frame.x + L.frame.w - 12, L.groundY + 0.5);
  g.stroke();
}

function drawBuilding(g, x, groundY, width, heightPx, { fillAlpha = 0.08, strokeAlpha = 0.5, floors = 0, accentTop = false } = {}) {
  const y = groundY - heightPx;
  g.fillStyle = ink(fillAlpha);
  g.fillRect(x, y, width, heightPx);
  g.strokeStyle = accentTop ? accent(0.85) : ink(strokeAlpha);
  g.lineWidth = 1;
  g.strokeRect(x + 0.5, y + 0.5, width - 1, heightPx - 1);

  if (floors > 1 && heightPx > 24) {
    const step = heightPx / floors;
    g.strokeStyle = ink(0.12);
    g.beginPath();
    for (let i = 1; i < floors; i++) {
      const fy = Math.round(groundY - i * step) + 0.5;
      g.moveTo(x + 4, fy);
      g.lineTo(x + width - 4, fy);
    }
    g.stroke();
  }
}

function drawDimension(g, x1, x2, y, label, col = ink(0.75)) {
  g.strokeStyle = col;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x1, y + 0.5);
  g.lineTo(x2, y + 0.5);
  g.moveTo(x1 + 0.5, y - 5);
  g.lineTo(x1 + 0.5, y + 5);
  g.moveTo(x2 - 0.5, y - 5);
  g.lineTo(x2 - 0.5, y + 5);
  g.stroke();

  if (label) {
    g.font = '500 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    g.fillStyle = col;
    g.textAlign = 'center';
    g.textBaseline = 'bottom';
    g.fillText(label, (x1 + x2) / 2, y - 6);
  }
}

/**
 * Single shadow polygon function driven strictly by story.json scene inputs:
 * facade_m, solar_altitude_deg, solar_azimuth_deg, hour.
 */
function drawShadowPolygon(g, L, scene, facadeM, story, { showRay = true, opacity = 0.72 } = {}) {
  const geom = computeShadowFromScene(scene, facadeM, story);
  const facadeTopY = L.groundY - facadeM * L.pxPerM;
  const casterX = geom.dir > 0 ? L.streetLeft : L.streetRight;
  const rawEndX = casterX + geom.dir * geom.shadowM * L.pxPerM;
  const clampedEndX = geom.dir > 0
    ? Math.min(L.streetRight, rawEndX)
    : Math.max(L.streetLeft, rawEndX);

  // Shadow polygon cast across the street floor (and up the opposite facade if it reaches)
  g.save();
  g.fillStyle = shadowCol(opacity);
  g.beginPath();
  g.moveTo(casterX, L.groundY);
  g.lineTo(casterX, facadeTopY);
  if ((geom.dir > 0 && rawEndX > L.streetRight) || (geom.dir < 0 && rawEndX < L.streetLeft)) {
    const excessM = geom.shadowM - L.streetM;
    const climbPx = Math.min(facadeM * L.pxPerM, excessM * Math.tan(geom.altRad) * L.pxPerM);
    g.lineTo(clampedEndX, L.groundY - climbPx);
    g.lineTo(clampedEndX, L.groundY);
  } else {
    g.lineTo(clampedEndX, L.groundY);
  }
  g.closePath();
  g.fill();

  // Subtle architectural diagonal hatch clipped inside the shadow polygon so shadow reads clearly on dark stage
  g.clip();
  g.strokeStyle = ink(0.11);
  g.lineWidth = 1;
  g.beginPath();
  const minX = Math.min(casterX, clampedEndX) - 20;
  const maxX = Math.max(casterX, clampedEndX) + 20;
  for (let hx = minX - (L.groundY - facadeTopY); hx < maxX + 40; hx += 10) {
    g.moveTo(hx, L.groundY);
    g.lineTo(hx + (L.groundY - facadeTopY), facadeTopY);
  }
  g.stroke();
  g.restore();

  g.save();
  // Ground shadow bar highlighted on the street surface
  g.fillStyle = accent(0.36);
  const barX = Math.min(casterX, clampedEndX);
  const barW = Math.abs(clampedEndX - casterX);
  g.fillRect(barX, L.groundY - 4, barW, 4);

  // Crisp solar ray from roof edge to shadow tip
  if (showRay) {
    g.strokeStyle = sunCol(0.75);
    g.lineWidth = 1;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(casterX, facadeTopY);
    g.lineTo(clampedEndX, L.groundY);
    g.stroke();
    g.setLineDash([]);
  }
  g.restore();

  return { geom, casterX, clampedEndX, barX, barW };
}

// ── six Case 14 scenes (all deterministic functions of resolved state) ──────
const SCENES = {
  // Beat 0: Cold open — a view before and after one building; the building rises once.
  cold_open(g, { w, h, r, scene, story }) {
    const L = computeLayout(w, h, scene, story);
    drawFrame(g, L, scene, false);
    drawGround(g, L, 0.35);

    const rise = easeOutExpo(clamp01(r.local * 1.4 + 0.15));
    const leftH = Number(scene.base_facade_m) * L.pxPerM;
    const rightStartH = Number(scene.base_facade_m) * L.pxPerM;
    const rightTargetH = Number(scene.facade_m) * L.pxPerM;
    const rightH = lerp(rightStartH, rightTargetH, rise);

    // Subtle open sky sector between the two facades
    g.fillStyle = accent(0.05);
    g.beginPath();
    g.moveTo(L.cx, L.groundY);
    g.lineTo(L.streetLeft, L.groundY - leftH);
    g.lineTo(L.streetLeft, L.frame.y + 16);
    g.lineTo(L.streetRight, L.frame.y + 16);
    g.lineTo(L.streetRight, L.groundY - rightH);
    g.closePath();
    g.fill();

    drawBuilding(g, L.streetLeft - L.bldgW, L.groundY, L.bldgW, leftH, { floors: 6, strokeAlpha: 0.4 });
    drawBuilding(g, L.streetRight, L.groundY, L.bldgW, rightH, { floors: 9, fillAlpha: 0.12, strokeAlpha: 0.72 });

    // Sightline hairlines from street centre to both roof edges
    g.strokeStyle = ink(0.28);
    g.lineWidth = 1;
    g.setLineDash([3, 4]);
    g.beginPath();
    g.moveTo(L.cx, L.groundY);
    g.lineTo(L.streetLeft, L.groundY - leftH);
    g.moveTo(L.cx, L.groundY);
    g.lineTo(L.streetRight, L.groundY - rightH);
    g.stroke();
    g.setLineDash([]);
  },

  // Beat 1: The section — street width, both facades, the sky gap; the section draws.
  section(g, { w, h, r, scene, story }) {
    const L = computeLayout(w, h, scene, story);
    drawFrame(g, L, scene, false);

    const reveal = smoothstep(clamp01(r.local * 1.5 + 0.2));
    drawGround(g, L, 0.45 * reveal);

    const leftH = Number(scene.left_facade_m) * L.pxPerM * reveal;
    const rightH = Number(scene.right_facade_m) * L.pxPerM * reveal;

    drawBuilding(g, L.streetLeft - L.bldgW, L.groundY, L.bldgW, leftH, { floors: 9, strokeAlpha: 0.58 });
    drawBuilding(g, L.streetRight, L.groundY, L.bldgW, rightH, { floors: 8, strokeAlpha: 0.58 });

    // Vertical sky-gap guide hairlines
    g.strokeStyle = ink(0.22 * reveal);
    g.beginPath();
    g.moveTo(L.streetLeft + 0.5, L.frame.y + 18);
    g.lineTo(L.streetLeft + 0.5, L.groundY - leftH);
    g.moveTo(L.streetRight - 0.5, L.frame.y + 18);
    g.lineTo(L.streetRight - 0.5, L.groundY - rightH);
    g.stroke();

    const streetClaim = story.claims['envelope.street_m'];
    const streetLabel = streetClaim ? formatClaim(streetClaim) : '';
    drawDimension(g, L.streetLeft, L.streetRight, L.groundY + 20, streetLabel, ink(0.8 * reveal));
  },

  // Beat 2: The sun — sun path arc, one hour marked; the marker travels the path.
  sun_path(g, { w, h, r, scene, story }) {
    const L = computeLayout(w, h, scene, story);
    drawFrame(g, L, scene, true);
    drawGround(g, L, 0.38);

    const leftH = Number(scene.facade_m) * L.pxPerM;
    const rightH = Number(scene.right_facade_m ?? Number(scene.facade_m) * 0.89) * L.pxPerM;
    drawBuilding(g, L.streetLeft - L.bldgW, L.groundY, L.bldgW, leftH, { floors: 9, fillAlpha: 0.06, strokeAlpha: 0.35 });
    drawBuilding(g, L.streetRight, L.groundY, L.bldgW, rightH, { floors: 8, fillAlpha: 0.06, strokeAlpha: 0.35 });

    // Sun path arc centered on street midpoint
    const radius = Math.min(L.frame.w * 0.42, (L.groundY - L.frame.y) * 0.86);
    g.strokeStyle = sunCol(0.32);
    g.lineWidth = 1;
    g.beginPath();
    g.arc(L.cx, L.groundY, radius, Math.PI, 0, false);
    g.stroke();

    // Winter solstice reference elevation line (quiet dashed reference)
    const winterAlt = Number(scene.winter_altitude_deg);
    const wRad = (winterAlt * Math.PI) / 180;
    const wx = L.cx - Math.cos(wRad) * radius;
    const wy = L.groundY - Math.sin(wRad) * radius;
    g.strokeStyle = ink(0.2);
    g.setLineDash([2, 4]);
    g.beginPath();
    g.moveTo(L.cx, L.groundY);
    g.lineTo(wx, wy);
    g.stroke();
    g.setLineDash([]);

    // Active June sun marker travelling along the arc to target altitude
    const altClaim = story.claims['solar.june_altitude_deg'];
    const targetAlt = Number(altClaim ? altClaim.value : scene.solar_altitude_deg);
    const curAlt = lerp(18, targetAlt, smoothstep(clamp01(r.local * 1.25 + 0.1)));
    const aRad = (curAlt * Math.PI) / 180;
    const sx = L.cx - Math.cos(aRad) * radius;
    const sy = L.groundY - Math.sin(aRad) * radius;

    g.strokeStyle = sunCol(0.8);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(L.cx, L.groundY);
    g.lineTo(sx, sy);
    g.stroke();

    // Sun marker dot
    g.fillStyle = sunCol(1);
    g.beginPath();
    g.arc(sx, sy, 4.5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = sunCol(0.35);
    g.beginPath();
    g.arc(sx, sy, 11, 0, Math.PI * 2);
    g.stroke();

    if (altClaim) {
      g.font = '500 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      g.fillStyle = sunCol(0.95);
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(formatClaim(altClaim), sx + 14, sy);
    }
  },

  // Beat 3: The number — 18.4 m of canopy; deliberate restraint and whitespace.
  canopy_claim(g, { w, h, scene, story }) {
    const L = computeLayout(w, h, scene, story);
    drawFrame(g, L, scene, true);
    drawGround(g, L, 0.35);

    const facadeH = Number(scene.facade_m) * L.pxPerM;
    drawBuilding(g, L.streetLeft - L.bldgW, L.groundY, L.bldgW, facadeH, { fillAlpha: 0.05, strokeAlpha: 0.3 });
    drawBuilding(g, L.streetRight, L.groundY, L.bldgW, facadeH * 0.89, { fillAlpha: 0.05, strokeAlpha: 0.3 });

    // Measured canopy band centered over the street (value always read from story.claims)
    const canopyClaim = story.claims[story.anchor];
    const canopyM = canopyClaim ? Number(canopyClaim.value) : Number(scene.canopy_m);
    const canopyW = Math.min(L.streetW, canopyM * L.pxPerM);
    const cLeft = L.cx - canopyW / 2;
    const cRight = L.cx + canopyW / 2;
    const bandY = L.groundY - facadeH * 0.52;

    // Quiet vertical sky column for the measured canopy
    g.fillStyle = accent(0.11);
    g.fillRect(cLeft, L.frame.y + 18, canopyW, L.groundY - (L.frame.y + 18));

    // Crisp accent canopy bar (no animation on the claim beat: steady and legible)
    g.strokeStyle = accent(0.95);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cLeft, bandY);
    g.lineTo(cRight, bandY);
    g.stroke();

    const canopyLabel = canopyClaim ? formatClaim(canopyClaim) : '';
    drawDimension(g, cLeft, cRight, bandY - 12, canopyLabel, accent(1));

    const streetClaim = story.claims['envelope.street_m'];
    if (streetClaim) {
      drawDimension(g, L.streetLeft, L.streetRight, L.groundY + 20, formatClaim(streetClaim), ink(0.45));
    }
  },

  // Beat 4: The trade — one more floor rises; the shadow polygon grows from story.json.
  shadow_trade(g, { w, h, r, scene, story }) {
    const L = computeLayout(w, h, scene, story);
    drawFrame(g, L, scene, true);
    drawGround(g, L, 0.45);

    const baseM = Number(scene.base_facade_m);
    const extraM = Number(scene.extra_floor_m);
    const rise = smoothstep(clamp01(r.local * 1.45 + 0.1));
    const currentFacadeM = baseM + extraM * rise;

    const basePx = baseM * L.pxPerM;
    const extraPx = extraM * rise * L.pxPerM;
    const rightPx = Number(scene.right_facade_m ?? baseM * 0.89) * L.pxPerM;

    // Draw shadow polygon FIRST so building edges stay sharp over it
    const shadow = drawShadowPolygon(g, L, scene, currentFacadeM, story, { showRay: true, opacity: 0.72 });

    // Base building + added floor highlighted in accent
    drawBuilding(g, L.streetLeft - L.bldgW, L.groundY, L.bldgW, basePx, { floors: 9, fillAlpha: 0.09, strokeAlpha: 0.55 });
    if (extraPx > 1) {
      g.fillStyle = accent(0.28);
      g.fillRect(L.streetLeft - L.bldgW, L.groundY - basePx - extraPx, L.bldgW, extraPx);
      g.strokeStyle = accent(0.95);
      g.lineWidth = 1.25;
      g.strokeRect(L.streetLeft - L.bldgW + 0.5, L.groundY - basePx - extraPx + 0.5, L.bldgW - 1, extraPx - 1);
    }
    drawBuilding(g, L.streetRight, L.groundY, L.bldgW, rightPx, { floors: 8, fillAlpha: 0.07, strokeAlpha: 0.45 });

    // Shadow dimension read from story.json claim
    const shadowClaim = story.claims['envelope.shadow_m'];
    const shadowLabel = shadowClaim ? formatClaim(shadowClaim) : '';
    if (shadow.barW > 18) {
      drawDimension(g, shadow.barX, shadow.barX + shadow.barW, L.groundY + 20, shadowLabel, accent(0.95));
    }
  },

  // Beat 5: Coda — the section, the shadow, no labels, nothing moves.
  coda(g, { w, h, scene, story }) {
    const L = computeLayout(w, h, scene, story);
    drawFrame(g, L, scene, true);
    drawGround(g, L, 0.35);

    const facadeM = Number(scene.facade_m);
    drawShadowPolygon(g, L, scene, facadeM, story, { showRay: false, opacity: 0.65 });
    drawBuilding(g, L.streetLeft - L.bldgW, L.groundY, L.bldgW, facadeM * L.pxPerM, { fillAlpha: 0.08, strokeAlpha: 0.45 });
    drawBuilding(g, L.streetRight, L.groundY, L.bldgW, facadeM * 0.8 * L.pxPerM, { fillAlpha: 0.06, strokeAlpha: 0.38 });
  },
};

// ── text route (identical argument, zero motion) ────────────────────────────
function buildTextRoute(story) {
  dom.textStandfirst.textContent = story.standfirst || '';
  dom.textBeats.innerHTML = '';
  for (const b of story.beats) {
    const li = document.createElement('li');
    const t = document.createElement('b');
    t.textContent = b.name;
    const line = document.createTextNode(b.line || '');
    li.append(t, line);
    if (b.claims && b.claims.length) {
      const span = document.createElement('span');
      span.className = 'text-beat-claims';
      span.textContent = ' — ' + b.claims
        .map((k) => story.claims[k] ? `${story.claims[k].label}: ${formatClaim(story.claims[k])}` : '')
        .filter(Boolean)
        .join('; ');
      li.append(span);
    }
    dom.textBeats.append(li);
  }

  if (story.counterArgument && dom.textObjection && dom.textAnswer) {
    dom.textObjection.textContent = 'Objection: ' + interpolateClaims(story.counterArgument.objection, story.claims);
    dom.textAnswer.textContent = 'Answer: ' + interpolateClaims(story.counterArgument.answer, story.claims);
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

  const firstShadow = (story.beats || []).find((b) => b.scene && b.scene.date);
  const stampNote = firstShadow
    ? ` Solar frame: ${firstShadow.scene.date}, ${firstShadow.scene.hour}, ${firstShadow.scene.latitude_label}.`
    : '';
  dom.textSources.textContent = (story.sources || '') + stampNote;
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
  if (on) {
    if (opts.scroll !== false) {
      dom.textRoute.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    }
    if (opts.focus) dom.textRoute.focus({ preventScroll: true });
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
    state.dirty = true;
    onScroll();
    draw();
    if (opts.focus) dom.toggle.focus({ preventScroll: true });
  }
}

function onMotionPreference() {
  if (reduced.matches) setTextMode(true, { scroll: false });
  else resize();
}
