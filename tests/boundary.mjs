#!/usr/bin/env node
// tests/boundary.mjs — Case 14 (Six Floors of Sky) boundary & rejection tests.
// Run with: node tests/boundary.mjs

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  beatAt, auditClaims, formatClaim, shadowLength, interpolateClaims, round,
} from '../src/engine.js';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const story = JSON.parse(await readFile(path.join(ROOT, 'story.json'), 'utf8'));

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// 1. Clean baseline
assert.deepEqual(auditClaims(story), [], 'valid story.json must have empty claims audit');

// 2. Team progress boundary case (0.5099 -> beat 2 The sun; 0.51 -> beat 3 The number)
assert.equal(beatAt(story.beats, 0.5099), 2, 'progress 0.5099 must resolve to beat 2 (The sun)');
assert.equal(beatAt(story.beats, 0.51), 3, 'progress 0.51 must resolve to beat 3 (The number)');

// 3. Solar trigonometry boundary cases
assert.ok(Math.abs(shadowLength(30, 45) - 30.0) < 1e-9, '30 m facade at 45 deg must cast 30.0 m shadow');
assert.equal(round(shadowLength(30, 71), 1), 10.3, '30 m facade at 71 deg must round to 10.3 m');
assert.equal(round(shadowLength(30, 26.66), 1), 59.8, '30 m facade at 26.66 deg (Dec noon, 39.9 N) must round to 59.8 m');

// 4. Counter-argument interpolation through formatClaim() (single source of truth)
const renderedAnswer = interpolateClaims(story.counterArgument.answer, story.claims);
assert.ok(renderedAnswer.includes('71 deg'), 'answer must print June altitude via formatClaim');
assert.ok(renderedAnswer.includes('59.8 m'), 'answer must print December shadow via formatClaim');
assert.ok(renderedAnswer.includes('24.0 m'), 'answer must print street width via formatClaim');

// Live value edit propagation test
const edited = clone(story);
edited.claims['envelope.canopy_m'].value = 20.0;
edited.claims['envelope.street_m'].value = 26.0;
assert.equal(formatClaim(edited.claims['envelope.canopy_m']), '20.0 m');
assert.ok(interpolateClaims(edited.counterArgument.answer, edited.claims).includes('26.0 m'));

// 5. Malformed input rejections
// 5a. Deleted source
const noSource = clone(story);
noSource.claims['envelope.canopy_m'].source = '';
const noSourceProblems = auditClaims(noSource);
assert.ok(
  noSourceProblems.some((p) => p.includes('envelope.canopy_m') && p.includes('no source')),
  'deleting source must fail audit and name envelope.canopy_m'
);

// 5b. Last beat end != 1
const shortEnd = clone(story);
shortEnd.beats[shortEnd.beats.length - 1].end = 0.98;
assert.ok(
  auditClaims(shortEnd).some((p) => p.includes('last beat must end at 1')),
  'last beat end 0.98 must fail audit'
);

// 5c. Renamed claim key in claims only
const renamed = clone(story);
renamed.claims['envelope.canopy_renamed'] = renamed.claims['envelope.canopy_m'];
delete renamed.claims['envelope.canopy_m'];
assert.ok(
  auditClaims(renamed).some((p) => p.includes('envelope.canopy_m')),
  'renaming key in claims only must fail audit and name the missing key'
);

// 5d. Invalid solar altitude
const badAlt = clone(story);
badAlt.beats[4].scene.solar_altitude_deg = 0;
assert.ok(
  auditClaims(badAlt).some((p) => p.includes('solar_altitude_deg')),
  'solar_altitude_deg <= 0 must fail audit'
);
assert.throws(() => shadowLength(30, 0), /strictly between 0 and 90/);
assert.throws(() => shadowLength(30, 90), /strictly between 0 and 90/);

// 5e. Orphan claim (not referenced by any beat)
const orphan = clone(story);
orphan.claims['envelope.orphan_test'] = {
  label: 'unused test',
  value: 5,
  unit: 'm',
  digits: 0,
  source: 'test source string',
};
assert.ok(
  auditClaims(orphan).some((p) => p.includes('orphan claim')),
  'unreferenced claim must fail audit'
);

console.log('PASS  all Case 14 boundary, propagation, and malformed-input tests passed (10 assertions).');
