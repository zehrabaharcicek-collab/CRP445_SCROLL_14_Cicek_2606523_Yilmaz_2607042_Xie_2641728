#!/usr/bin/env node
// vectors.mjs — the three test vectors from your card, run against your engine.
//
//   node tools/vectors.mjs
//
// A vector is (progress, expected beat index). The card gives them as
// [0.00 -> beat 0], [0.64 -> beat 3], [1.00 -> beat 5]. If this file fails, the
// page is showing a different story from the one you were given, and no amount
// of good typography fixes that.
//
// It also checks the two properties that make a scroll auditable:
//   * monotonicity: progress never moves backwards through the beats
//   * determinism: the same progress resolves identically twice

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const engine = await import(pathToFileURL(path.join(HERE, 'src/engine.js')).href);
const story = JSON.parse(await readFile(path.join(HERE, 'story.json'), 'utf8'));

let card = null;
try {
  card = JSON.parse(await readFile(path.join(HERE, 'reference', `case_${story.case}.json`), 'utf8'));
} catch {
  console.error(`No reference/case_${story.case}.json. Copy your card's contract into that file.`);
  process.exit(9);
}

const pad = (s, n) => String(s).padEnd(n);
let failures = 0;

console.log('');
console.log(`Case ${card.case} — ${card.title}`);
console.log('─'.repeat(66));

for (const [progress, expected] of card.vectors) {
  const got = engine.beatAt(story.beats, progress);
  const beat = story.beats[got];
  const ok = got === expected;
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  progress ${pad(progress, 5)} → beat ${got}` +
              `  ${beat ? beat.name : '—'}   (card says ${expected})`);
}

console.log('─'.repeat(66));

// monotonicity
let last = -1;
let monotonic = true;
for (let i = 0; i <= 1000; i++) {
  const idx = engine.beatAt(story.beats, i / 1000);
  if (idx < last) { monotonic = false; break; }
  last = idx;
}
if (!monotonic) failures++;
console.log(`${monotonic ? 'PASS' : 'FAIL'}  beat index never moves backwards across 1001 probes`);

// determinism
let stable = true;
for (const p of [0, 0.123, 0.5, 0.877, 1]) {
  if (engine.fingerprint(story.beats, p) !== engine.fingerprint(story.beats, p)) { stable = false; break; }
}
if (!stable) failures++;
console.log(`${stable ? 'PASS' : 'FAIL'}  resolve() is identical when called twice`);

// the anchor
const anchorOk = String(story.anchor) === String(card.anchor);
if (!anchorOk) failures++;
console.log(`${anchorOk ? 'PASS' : 'FAIL'}  anchor "${story.anchor}" matches the card "${card.anchor}"`);

// the claims audit
const problems = engine.auditClaims(story);
if (problems.length) failures++;
console.log(`${problems.length ? 'FAIL' : 'PASS'}  claims audit`);
for (const p of problems.slice(0, 6)) console.log(`        ${p}`);

console.log('─'.repeat(66));
if (failures) {
  console.log(`${failures} failure(s). The page is telling a different story.`);
  process.exit(failures);
}
console.log('All vectors pass.');
