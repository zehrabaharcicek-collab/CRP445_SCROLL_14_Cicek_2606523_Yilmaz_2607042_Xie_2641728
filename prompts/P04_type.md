# P04 — The type (Case 14: Six Floors of Sky)

- **Phase:** P04 (`type`)
- **Writable paths:** `styles/stage.css`, `src/app.js` (and `context/PLAN.md`, `context/LEDGER.md`, `prompts/PROMPTS.md`)
- **Forbidden:** No remote fonts, no Google Fonts, no CDN, no typed story numbers, no second data source, and no separate mobile layout media-query hack that drifts from the scale.

## Goal

Design a single deliberate fluid typographic system in CSS custom properties:
1. One display face, one text face, one mono face (local/system stack or self-hosted subset WOFF2 under budget).
2. Exactly five sizes (`--display`, `--h2`, `--lede`, `--body`, `--mono`), two weights, and **one accent colour** (Cities and movement family accent) reserved strictly for the anchor claim (`18.4 m`) and active marker.
3. Body measure strictly between `55` and `75` characters; line-height between `1.3` and `1.6`.
4. Per Case 14's studio page: set the date, hour, and latitude stamp in mono at `0.58 rem`, bottom-left **inside** the drawing frame; display face for the claim at its beat (`b3`); verify what happens to the section and sun path at `375 px`.
5. Measure contrast ratios (`>= 4.5:1` body, `>= 3:1` display) rather than eyeballing.

## Gate & evidence

Run:
```
node tools/probe.mjs .
```
And verify at `320 px`, `375 px`, `768 px`, `1440 px`, and `2560 px`:
- No horizontal overflow (`scrollWidth <= innerWidth`), no clipping, measure capped at `2560 px`.
- Record the type scale table, contrast ratios, and 375 px sun-path check in `prompts/PROMPTS.md`; commit as `P04: type`.
