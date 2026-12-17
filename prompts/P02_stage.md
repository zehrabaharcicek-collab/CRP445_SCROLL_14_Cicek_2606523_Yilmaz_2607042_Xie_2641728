# P02 — The stage (Case 14: Six Floors of Sky)

- **Phase:** P02 (`stage`)
- **Writable paths:** `index.html`, `src/app.js`, `styles/stage.css` (and `context/PLAN.md`, `context/LEDGER.md`, `prompts/PROMPTS.md`)
- **Forbidden:** Do NOT put story numbers or solar constants directly in HTML/CSS/JS; read all claims through `formatClaim()` and all geometry (`facade_m`, `street_m`, `canopy_m`, `solar_altitude_deg`, `solar_azimuth_deg`, `date`, `latitude`, `hour`) from `story.json`. Never add a second data source or any `IntersectionObserver`, `Math.random()`, or `window.scrollY` inside a painter.

## Goal

Replace the starter placeholder shapes with Case 14's legal scene (*A section with a sun path and a shadow sweep at a fixed hour*, following *NYT Mapping the Shadows* and rejecting *Firewatch*):
1. One pinned stage, one scroll driver computing `progress` in `[0, 1]`, resolved once per frame by `engine.js`.
2. Six deterministic beat scenes on one shared true-scale metric street section (`24.0 m` street width):
   - `b0` Cold open: view before and after one building rises once.
   - `b1` The section: street width (`24.0 m`), both opposing facades, and the sky gap drawing in.
   - `b2` The sun: solar-altitude arc (`39.9 N`), one fixed hour marked and travelling along the path.
   - `b3` The number: `18.4 m` canopy envelope highlighted cleanly.
   - `b4` The trade: one more floor rises and casts its deterministic shadow polygon computed from `facade_m`, `solar_altitude_deg`, `solar_azimuth_deg`, and `date/latitude/hour` in `story.json` (plus counter-argument context).
   - `b5` Coda: section and shadow, quiet, no motion.
3. Print `date`, `hour`, and `latitude` (`39.9 N`) inside the drawing frame on every shadow beat.

## Gate & evidence

Run:
```
node tools/vectors.mjs
node tools/probe.mjs .
```
And verify in browser (`http://localhost:5414`):
- Scrolling smoothly changes only the scene; masthead, rail, and footer stay steady.
- Temporarily changing `hour` / `solar_altitude_deg` in `story.json` moves the shadow polygon without moving the street section (then revert).
- Record verification in `prompts/PROMPTS.md` and `context/LEDGER.md`; commit as `P02: stage`.
