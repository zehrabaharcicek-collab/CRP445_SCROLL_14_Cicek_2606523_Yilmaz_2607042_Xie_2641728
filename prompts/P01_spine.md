# P01 — The spine (Case 14: Six Floors of Sky)

- **Phase:** P01 (`spine`)
- **Writable paths:** `story.json`, `reference/case_14.json`, `docs/SPEC.md` (and `context/PLAN.md`, `prompts/PROMPTS.md` for phase status/log only)
- **Forbidden:** Do NOT edit `index.html`, `src/app.js`, `styles/stage.css`, or draw any pixels. Never hardcode a story number outside `story.json`. Never add a second data source beyond the Case 14 card (*Building envelopes, street widths, and the solar geometry that decides a view*).

## Goal

Author `story.json` for Case 14 (*Six Floors of Sky*, question: *What does one more floor take from the street?*) with:
1. All six beats matching `reference/case_14.json` exactly (contiguous `0.00` to `1.00`, shares `13%, 20%, 18%, 17%, 18%, 14%`):
   - `b0` Cold open (`0.00–0.13`): `A view before and after one building.`
   - `b1` The section (`0.13–0.33`): `Street width against facade height.`
   - `b2` The sun (`0.33–0.51`): `Elevation by hour, by season.`
   - `b3` The number (`0.51–0.68`): `Eighteen point four metres of canopy.`
   - `b4` The trade (`0.68–0.86`): `One more floor costs somebody's afternoon.`
   - `b5` Coda (`0.86–1.00`): `Sky is a shared resource with a private price.`
2. Anchor claim `envelope.canopy_m` (`value: 18.4`, `unit: "m"`, `digits: 1`, `source: "Measured street trees and building edges, 12 blocks"`) and derived claims (`envelope.street_m`: `24.0 m`, `envelope.canopy_ratio`: `0.767` or `76.7 %`, `envelope.shadow_m`: `10.3 m` at `71 deg`, `39.9 N`, 21 June noon, plus winter solstice shadow comparison derived strictly from `39.9 N` solar geometry if used in beat 4 counter-argument).
3. Structured scene objects carrying `street_m`, `canopy_m`, `facade_m`, `extra_floor_m`, `date`, `latitude`, `hour`, `solar_altitude_deg`, and `solar_azimuth_deg` as data — not prose text.

## Gate & evidence

Run:
```
node tools/vectors.mjs
node tools/probe.mjs .
```
- `vectors.mjs` must end with `All vectors pass.` (`0.00 -> 0`, `0.45 -> 2`, `1.00 -> 5`).
- `probe.mjs` must fail only check 3 (commit count < 5) and check 4 (if fewer than 3 dated prompt entries).
- Record exact command output in `prompts/PROMPTS.md`, update `context/PLAN.md`, and commit as `P01: spine`.
