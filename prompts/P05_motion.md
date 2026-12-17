# P05 — The motion (Case 14: Six Floors of Sky)

- **Phase:** P05 (`motion`)
- **Writable paths:** `src/app.js`, `styles/stage.css`, `docs/evidence/P05_motion.md` (and `context/PLAN.md`, `context/LEDGER.md`, `prompts/PROMPTS.md`)
- **Forbidden:** No typed story numbers, no second data source, no number count-up/tweening (every claim appears at its exact value in one frame), no transition longer than `600 ms` unless directly driven by scroll position.

## Goal

1. Write a complete motion table in `docs/evidence/P05_motion.md` before coding: every moving element, distance, duration (`<= 600 ms`), easing, and which question it answers (*where am I*, *how big is it*, or *what changed*), plus explicit "nothing moves" rows (anchor claim number, chapter rail, coda).
2. Implement scroll-motivated transitions for Case 14's six beats (`b0` building rise, `b1` section draw, `b2` sun marker along arc, `b3` canopy number instant arrival, `b4` extra floor + shadow sweep, `b5` still coda).
3. Ensure `prefers-reduced-motion: reduce` and the `#story-text` text route present the complete six-beat argument, counter-argument, all claims via `formatClaim()`, and sources with zero motion.

## Gate & evidence

Run:
```
node tools/vectors.mjs
node tools/probe.mjs .
```
- Verify in browser with `prefers-reduced-motion: reduce` enabled that the full argument and all numbers (`18.4 m`, `24.0 m`, `10.3 m`) and sources render identically to the stage.
- Record motion table in `docs/evidence/P05_motion.md`, update `prompts/PROMPTS.md` and `context/PLAN.md`, and commit as `P05: motion`.
