#!/usr/bin/env node
// probe.mjs — read-only probe of a pair's Long Scroll repository.
//
//   node probe.mjs <repository>            human output, exit code = failures
//   node probe.mjs <repository> --json     machine-readable report
//   node probe.mjs <repository> --checks 6,7,8
//
// It runs the pair's own engine.js (not a copy), never the network, and never
// modifies the repository. Checks 1-5 and 11-12 are file facts; 6-10 execute
// engine.js and story.json.
//
// Exit code: number of failed checks, so 0 is a clean pass. A check that cannot
// run because of a missing prerequisite counts as failed, and says so.

import { readFile, stat, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const jsonOut = args.includes('--json');
const onlyArg = args.find((a) => a.startsWith('--checks'));
const only = onlyArg
  ? new Set(onlyArg.split('=')[1]?.split(',').map(Number) || args[args.indexOf(onlyArg) + 1]?.split(',').map(Number))
  : null;
const repoArg = args.find((a) => !a.startsWith('--') && !/^\d/.test(a)) || args[0];
const root = path.resolve(repoArg || '.');

const results = [];
const add = (n, title, ok, detail) => results.push({ n, title, ok, detail });

const SKIP_DIRS = new Set(['node_modules', '.git', '.venv', '__pycache__', 'dist', '.cache']);

async function walk(dir, depth = 0) {
  const out = [];
  if (depth > 6) return out;
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (SKIP_DIRS.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(full, depth + 1));
    else out.push(full);
  }
  return out;
}

async function text(rel) {
  try { return await readFile(path.join(root, rel), 'utf8'); } catch { return ''; }
}

async function size(rel) {
  try { return (await stat(path.join(root, rel))).size; } catch { return -1; }
}

// ── 1 folder name ───────────────────────────────────────────────────────────
const folder = path.basename(root);
const m = folder.match(/^CRP445_SCROLL_(\d{2})_[A-Za-z-]+_\d{5,10}_[A-Za-z-]+_\d{5,10}$/);
add(1, 'repository folder name', Boolean(m),
    m ? `case ${m[1]}` : `"${folder}" is not CRP445_SCROLL_NN_Surname_ID_Surname_ID`);

// ── 2 required files ────────────────────────────────────────────────────────
const required = [
  'AGENTS.md', 'README.md', '.gitignore', 'index.html',
  'story.json', 'src/engine.js', 'src/app.js', 'styles/stage.css',
  'context/SKILLS.md', 'context/PLAN.md', 'context/MEMORY.md', 'context/ANTI_AMNESIA.md',
  'prompts/PROMPTS.md', 'docs/TEAM.md', 'docs/SPEC.md', 'docs/HANDCHECK.md',
  'docs/RECOVERY.md', 'docs/AUDIT.md',
];
if (!existsSync(path.join(root, 'src/engine.ts')) && !existsSync(path.join(root, 'src/engine.js'))) {
  add(2, 'required files', false, 'no src/engine.js');
} else {
  const missing = required.filter((f) => !existsSync(path.join(root, f)));
  add(2, 'required files', missing.length === 0,
      missing.length ? `missing ${missing.join(', ')}` : `${required.length} files present`);
}

// ── 3 commits ───────────────────────────────────────────────────────────────
const { execFileSync } = await import('node:child_process');
let commits = 0;
try {
  commits = Number(execFileSync('git', ['-c', 'core.fsmonitor=false', '-C', root,
    'rev-list', '--count', 'HEAD'], { encoding: 'utf8' }).trim());
} catch { commits = 0; }
add(3, 'at least five commits', commits >= 5, `${commits} commits`);

// ── 4 PROMPTS.md ────────────────────────────────────────────────────────────
const promptsMd = await text('prompts/PROMPTS.md');
const entries = (promptsMd.match(/^##\s+\d{4}-\d{2}-\d{2}/gm) || []).length;
add(4, 'PROMPTS.md has dated entries', entries >= 3, `${entries} dated entries`);

// ── 5 context and evidence have content ────────────────────────────────────
const thin = [];
for (const f of ['AGENTS.md', 'context/SKILLS.md', 'context/PLAN.md', 'context/MEMORY.md',
                 'context/ANTI_AMNESIA.md', 'prompts/PROMPTS.md', 'docs/RECOVERY.md', 'docs/AUDIT.md']) {
  const t = await text(f);
  const lines = t.split('\n').filter((l) => l.trim()).length;
  if (lines < 8) thin.push(`${f}: ${lines} lines`);
}
add(5, 'context and evidence files have content', thin.length === 0,
    thin.length ? thin.join('; ') : 'all eight files carry real text');

// ── engine.js loads ─────────────────────────────────────────────────────────
let engine = null;
let story = null;
let storyIssues = [];
let engineProblem = '';
try {
  const enginePath = existsSync(path.join(root, 'src/engine.js')) ? 'src/engine.js' : 'src/engine.ts';
  engine = await import(pathToFileURL(path.join(root, enginePath)).href);
} catch (err) {
  engineProblem = `engine.js failed to load: ${err.message}`;
}
try {
  story = JSON.parse(await text('story.json'));
} catch (err) {
  storyIssues.push(`story.json is not JSON: ${err.message}`);
}

// ── 6 story validates ───────────────────────────────────────────────────────
if (!engine) {
  add(6, 'story.json validates and covers the scroll', false, engineProblem);
} else if (storyIssues.length) {
  add(6, 'story.json validates and covers the scroll', false, storyIssues.join('; '));
} else {
  const problems = engine.auditClaims(story);
  add(6, 'story.json validates and covers the scroll', problems.length === 0,
      problems.length ? problems.slice(0, 4).join('; ') : `${story.beats.length} beats, ${Object.keys(story.claims).length} claims`);
}

// ── 7 determinism ───────────────────────────────────────────────────────────
if (!engine || !story) {
  add(7, 'the engine is deterministic', false, 'no engine or no story');
} else {
  let bad = '';
  const probes = [0, 0.013, 0.2, 0.333, 0.5, 0.777, 0.999, 1];
  for (const p of probes) {
    const a = engine.fingerprint(story.beats, p);
    const b = engine.fingerprint(story.beats, p);
    if (a !== b) { bad = `progress ${p} resolved differently twice`; break; }
  }
  // and the boundary rule: each beat start belongs to that beat
  for (let i = 0; i < story.beats.length; i++) {
    const idx = engine.beatAt(story.beats, story.beats[i].start);
    if (idx !== i) { bad = `beat ${i} start resolves to beat ${idx}`; break; }
  }
  add(7, 'the engine is deterministic', bad === '', bad || `${probes.length} probes stable`);
}

// ── 8 the three card vectors ────────────────────────────────────────────────
const caseCode = m ? m[1] : (story && story.case) || '';
const cardFile = path.join(root, 'reference', `case_${caseCode}.json`);
let card = null;
try { card = JSON.parse(await readFile(cardFile, 'utf8')); } catch { /* reported below */ }

if (!engine || !story) {
  add(8, 'the card vectors resolve', false, 'no engine or no story');
} else if (!card) {
  add(8, 'the card vectors resolve', false, `reference/case_${caseCode}.json is missing`);
} else {
  const expect = card.vectors || [];
  const got = expect.map(([p, idx]) => engine.beatAt(story.beats, p) === idx);
  const anchorOk = String(story.anchor) === String(card.anchor);
  add(8, 'the card vectors resolve', got.every(Boolean) && anchorOk,
      got.every(Boolean)
        ? (anchorOk ? `${expect.length} vectors match case ${caseCode}` : `anchor "${story.anchor}" is not "${card.anchor}"`)
        : `vector mismatch: expected ${JSON.stringify(expect)}, got ${expect.map(([p]) => engine.beatAt(story.beats, p))}`);
}

// ── 9 claims audit is complete ──────────────────────────────────────────────
if (!engine || !story) {
  add(9, 'every claim has a value, unit and source', false, 'no engine or no story');
} else {
  const problems = engine.auditClaims(story);
  const sources = Object.values(story.claims || {}).filter((c) => c.source && c.source.length > 8).length;
  add(9, 'every claim has a value, unit and source', problems.length === 0,
      problems.length ? problems.slice(0, 3).join('; ') : `${sources} claims carry a source`);
}

// ── 10 reduced motion ───────────────────────────────────────────────────────
// Static: the CSS must neutralise the pinned stage and the text route must exist.
const css = await text('styles/stage.css');
const html = await text('index.html');
const hasReduce = /prefers-reduced-motion/.test(css);
const hasTextRoute = /id="story-text"/.test(html) || /id='story-text'/.test(html);
const hasSkip = /class="skip"|href="#story-text"/.test(html);
add(10, 'reduced motion keeps the argument', hasReduce && hasTextRoute,
    !hasReduce ? 'no prefers-reduced-motion block in stage.css'
      : !hasTextRoute ? 'no #story-text route in index.html'
      : hasSkip ? 'reduced-motion block and text route present' : 'text route present but no skip link');

// ── 11 offline ──────────────────────────────────────────────────────────────
const files = await walk(root);
let remote = [];
for (const f of files) {
  if (!/\.(html|css|js|mjs|json)$/.test(f)) continue;
  const t = await readFile(f, 'utf8');
  const hits = t.match(/https?:\/\/(?!www\.w3\.org|localhost|127\.0\.0\.1)[^\s"'()<>]+/g) || [];
  if (hits.length) remote.push(`${path.relative(root, f)}: ${hits[0]}`);
}
add(11, 'no remote runtime dependency', remote.length === 0,
    remote.length ? remote.slice(0, 3).join('; ') : 'no remote URLs in code or markup');

// ── 12 budget and basic a11y ────────────────────────────────────────────────
const budgetFiles = ['index.html', 'src/engine.js', 'src/app.js', 'styles/stage.css', 'story.json'];
let bytes = 0;
for (const f of budgetFiles) bytes += Math.max(0, await size(f));
const overBudget = bytes / 1e6 > 6;
const lang = /<html[^>]*\blang=/.test(html);
const viewport = /name="viewport"/.test(html);
const altlessImg = /<img(?![^>]*\balt=)[^>]*>/.test(html);
const noTitle = !/<title>/.test(html);
add(12, 'asset budget and basic accessibility', !overBudget && lang && viewport && !altlessImg && !noTitle,
    overBudget ? `${(bytes / 1e6).toFixed(1)} MB of source, over the 6 MB budget`
      : !lang ? 'html element has no lang'
      : !viewport ? 'no viewport meta'
      : altlessImg ? 'an img has no alt'
      : noTitle ? 'no document title'
      : `${(bytes / 1e3).toFixed(0)} kB of source`);

// ── report ──────────────────────────────────────────────────────────────────
const selected = only ? results.filter((r) => only.has(r.n)) : results;
const failed = selected.filter((r) => !r.ok).length;

if (jsonOut) {
  console.log(JSON.stringify({ root, case: caseCode, failed, checks: selected }, null, 2));
} else {
  console.log('');
  console.log('CRP445 — The Long Scroll · repository probe');
  console.log(`path  ${root}`);
  console.log(`case  ${caseCode || 'unknown'}`);
  console.log('─'.repeat(72));
  for (const r of selected) {
    const tag = r.ok ? 'PASS' : 'FAIL';
    console.log(`${String(r.n).padStart(3)}  ${tag}  ${r.title.padEnd(48)} ${r.detail}`);
  }
  console.log('─'.repeat(72));
  console.log(failed ? `${failed} check(s) failed.` : 'All checks pass.');
}

process.exit(failed);
