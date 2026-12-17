// engine.js -- the part of the page that is not allowed to be vague.
//
// Pure functions only: no DOM, no network, no canvas, no clock, no Math.random.
// Everything that decides *what the story says* happens here, so that it can be
// tested without a browser and so that the same scroll position always produces
// the same sentence, the same number and the same colour.
//
// Exports used by tools/probe.mjs (the checker reads exactly these):
//   beatAt(beats, p)   -> index of the beat at progress p
//   resolve(beats, p)  -> the full resolved state at progress p
//   auditClaims(story) -> [] when every printed number has value, unit, source
//
// A beat is {id, name, start, end}. Progress p is 0..1 down the pinned stage.

/** Clamp any number into 0..1, including NaN. */
export function clamp01(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return n < 0 ? 0 : n > 1 ? 1 : n;
}

/** Linear interpolation, clamped. */
export function lerp(a, b, t) {
  return a + (b - a) * clamp01(t);
}

/** Smooth 0..1 curve, zero first derivative at both ends. */
export function smoothstep(t) {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

/** Fast start, long settle. Useful for a number that arrives. */
export function easeOutExpo(t) {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

/** Slow at both ends. The default for a camera move. */
export function easeInOutCubic(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Index of the beat that contains progress p.
 * Half-open intervals, except the last beat which is closed at 1.
 */
export function beatAt(beats, p) {
  if (!Array.isArray(beats) || beats.length === 0) {
    throw new Error('beatAt: story has no beats');
  }
  const x = clamp01(p);
  let found = 0;
  for (let i = 0; i < beats.length; i++) {
    const start = Number(beats[i].start);
    if (!Number.isFinite(start)) {
      throw new Error(`beatAt: beat ${i} has a non-numeric start`);
    }
    if (x >= start) found = i;
  }
  return found;
}

/** Progress inside one beat, 0 at its start and 1 at its end. */
export function beatProgress(beats, index, p) {
  const b = beats[index];
  if (!b) return 0;
  const start = Number(b.start);
  const end = Number(b.end);
  const span = end - start;
  if (!(span > 0)) return 0;
  return clamp01((clamp01(p) - start) / span);
}

/**
 * The whole visible state at progress p. Pure: same input, same output, always.
 * The renderer may not invent anything that is missing from this object.
 */
export function resolve(beats, p) {
  const index = beatAt(beats, p);
  const beat = beats[index];
  const local = beatProgress(beats, index, p);
  return {
    index,
    id: beat.id,
    name: beat.name,
    local: round(local, 6),
    eased: round(easeInOutCubic(local), 6),
    global: round(clamp01(p), 6),
    first: index === 0,
    last: index === beats.length - 1,
  };
}

/** Two decimals, as a string, without locale surprises. */
export function fixed(value, digits = 2) {
  const n = Number(value);
  return Number.isFinite(n) ? n.toFixed(digits) : '--';
}

export function round(value, digits = 4) {
  const f = Math.pow(10, digits);
  return Math.round(Number(value) * f) / f;
}

/**
 * A printed number, with its unit, in one fixed format.
 * Sign, thousands separator and decimal mark do not depend on the machine.
 */
export function formatClaim(claim) {
  if (!claim || typeof claim !== 'object') return '--';
  const { value, unit, digits } = claim;
  const n = Number(value);
  if (!Number.isFinite(n)) return '--';
  const d = Number.isInteger(digits) ? digits : autoDigits(n);
  const sign = n < 0 ? '-' : '';
  const [whole, frac] = Math.abs(n).toFixed(d).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
  return `${sign}${grouped}${frac ? '.' + frac : ''}${unit ? ' ' + unit : ''}`;
}

function autoDigits(n) {
  const a = Math.abs(n);
  if (a === 0) return 0;
  if (a >= 100) return 0;
  if (a >= 1) return 1;
  return Math.min(4, Math.ceil(-Math.log10(a)) + 1);
}

/**
 * The claims audit. Every number the page prints must arrive with a value, a
 * unit, a source string and a place it came from. This returns the problems,
 * so an empty array is the only pass.
 */
export function auditClaims(story) {
  const problems = [];
  if (!story || typeof story !== 'object') return ['story is not an object'];

  if (!story.case || !/^\d{2}$/.test(String(story.case))) {
    problems.push('story.case must be a two-digit string');
  }
  if (story.schema !== 'crp445.scroll/1') {
    problems.push('story.schema must be crp445.scroll/1');
  }
  if (!Array.isArray(story.beats) || story.beats.length < 4) {
    problems.push('story needs at least four beats');
    return problems;
  }

  const beats = story.beats;
  if (beats[0].start !== 0) problems.push('first beat must start at 0');
  if (Math.abs(Number(beats[beats.length - 1].end) - 1) > 1e-6) {
    problems.push('last beat must end at 1');
  }
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    if (!b.id) problems.push(`beat ${i} has no id`);
    if (!b.name) problems.push(`beat ${i} has no name`);
    if (!Number.isFinite(Number(b.start)) || !Number.isFinite(Number(b.end))) {
      problems.push(`beat ${i} has a non-numeric span`);
      continue;
    }
    if (!(Number(b.end) > Number(b.start))) problems.push(`beat ${i} is empty`);
    if (i > 0 && Math.abs(Number(beats[i - 1].end) - Number(b.start)) > 1e-6) {
      problems.push(`beat ${i} does not continue beat ${i - 1}`);
    }
    if (!b.line || String(b.line).trim().length < 8) {
      problems.push(`beat ${i} has no line of text`);
    }
  }

  const claims = story.claims;
  if (!claims || typeof claims !== 'object' || !Object.keys(claims).length) {
    problems.push('story.claims is empty');
    return problems;
  }
  for (const [key, claim] of Object.entries(claims)) {
    if (!Number.isFinite(Number(claim.value))) problems.push(`claim ${key}: value is not a finite number`);
    if (!claim.unit) problems.push(`claim ${key}: no unit`);
    if (!claim.source || String(claim.source).trim().length < 6) {
      problems.push(`claim ${key}: no source`);
    }
    if (!claim.label) problems.push(`claim ${key}: no label`);
  }

  const anchor = String(story.anchor || '');
  if (!anchor) problems.push('story.anchor is missing');
  else if (!claims[anchor]) problems.push(`story.anchor "${anchor}" is not in claims`);

  const printed = collectNumbers(story);
  for (const ref of printed) {
    if (!claims[ref]) problems.push(`printed claim "${ref}" is not defined`);
  }
  const printedSet = new Set(printed);
  for (const key of Object.keys(claims)) {
    if (!printedSet.has(key)) problems.push(`orphan claim "${key}" is not referenced by any beat`);
  }
  for (const b of beats) {
    const s = b.scene || {};
    if (s.solar_altitude_deg !== undefined) {
      const alt = Number(s.solar_altitude_deg);
      if (!Number.isFinite(alt) || alt <= 0 || alt >= 90) {
        problems.push(`beat ${b.id}: solar_altitude_deg must be between 0 and 90`);
      }
    }
  }
  return problems;
}

/**
 * Pure horizontal shadow length L = H / tan(h) for facade height H > 0
 * and solar altitude 0 < h < 90 degrees.
 */
export function shadowLength(facadeM, altitudeDeg) {
  const h = Number(facadeM);
  const deg = Number(altitudeDeg);
  if (!Number.isFinite(h) || h <= 0) throw new Error('shadowLength: facadeM must be positive');
  if (!Number.isFinite(deg) || deg <= 0 || deg >= 90) {
    throw new Error('shadowLength: altitudeDeg must be strictly between 0 and 90');
  }
  return h / Math.tan((deg * Math.PI) / 180);
}

/**
 * Interpolate `{claim.key}` tokens strictly via formatClaim(), so even prose
 * numbers stay bound to story.json with a single formatting path.
 */
export function interpolateClaims(template, claims) {
  return String(template || '').replace(/\{([a-zA-Z0-9_.-]+)\}/g, (full, key) => {
    const claim = claims && claims[key];
    if (!claim) throw new Error(`interpolateClaims: unknown claim key "${key}"`);
    return formatClaim(claim);
  });
}

/**
 * Every claim a beat refers to, in document order. A beat may carry
 * `claims: ["anchor"]`, and the renderer may only print those.
 */
export function collectNumbers(story) {
  const out = new Set();
  for (const b of story.beats || []) {
    for (const c of b.claims || []) out.add(String(c));
  }
  return [...out];
}

/** A cheap, stable fingerprint of the resolved state, used by check 7. */
export function fingerprint(beats, p) {
  const r = resolve(beats, p);
  return `${r.id}|${r.local.toFixed(6)}|${r.eased.toFixed(6)}|${r.index}`;
}

/**
 * Build the beat table from a list of (name, share) pairs. Used by the setup
 * helper so a pair never computes start/end by hand.
 */
export function buildBeats(names, shares) {
  if (names.length !== shares.length) throw new Error('buildBeats: length mismatch');
  const total = shares.reduce((a, b) => a + b, 0);
  if (Math.abs(total - 1) > 1e-6) throw new Error(`buildBeats: shares sum to ${total}`);
  const beats = [];
  let acc = 0;
  for (let i = 0; i < names.length; i++) {
    const end = i === names.length - 1 ? 1 : round(acc + shares[i], 6);
    beats.push({ id: `b${i}`, name: names[i], start: round(acc, 6), end });
    acc = end;
  }
  return beats;
}
