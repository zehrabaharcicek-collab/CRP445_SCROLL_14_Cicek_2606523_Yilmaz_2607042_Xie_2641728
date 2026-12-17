# P03 — The data (Case 14: Six Floors of Sky)

- **Phase:** P03 (`data`)
- **Writable paths:** `src/app.js`, `src/engine.js`, `story.json`, `tests/` (and `context/PLAN.md`, `prompts/PROMPTS.md`)
- **Forbidden:** Zero literal story numbers in `index.html`, `src/app.js`, or `styles/stage.css`. Never add a second data source.

## Goal

Bind every numeral printed on the page (counter, captions, axis/dimension labels, frame annotations, and `#story-text` text route) to `story.json` claims via `formatClaim()`:
1. Verify all claims (`envelope.canopy_m = 18.4 m`, `envelope.street_m = 24.0 m`, `envelope.shadow_m = 10.3 m`, plus any derived ratio/seasonal comparison claim) carry `value`, `unit`, `digits`, `label`, and a specific `source`.
2. Add a small Node test in `tests/boundary.mjs` covering our team's boundary cases:
   - `beatAt(beats, 0.5099) === 2` and `beatAt(beats, 0.51) === 3`
   - `shadowLength(30, 45) === 30.0` and `shadowLength(30, 71)` rounds to `10.3`
   - malformed input rejection (missing `source`, invalid solar altitude `<= 0` or `>= 90`, or last beat `end !== 1`).
3. Deliberately break a claim `source` and verify the page refuses to start with a clear message naming the broken key, then restore.

## Gate & evidence

Run:
```
node tools/vectors.mjs
node tests/boundary.mjs
node tools/probe.mjs .
```
- Claims audit is empty on valid data and fails explicitly when broken.
- Paste outputs into `prompts/PROMPTS.md`, update `context/PLAN.md`, and commit as `P03: data`.
