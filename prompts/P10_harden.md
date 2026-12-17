# P10 — Harden and cold start (Case 14: Six Floors of Sky)

- **Phase:** P10 (`harden`)
- **Writable paths:** `context/ANTI_AMNESIA.md`, `docs/RECOVERY.md`, `context/PLAN.md`, `src/app.js` (only for real error-handling fixes discovered during fault injection), `prompts/PROMPTS.md`
- **Forbidden:** No typed story numbers, no second data source, no un-reverted deliberate breaks left in `story.json`.

## Goal

1. Execute the five deliberate breaks on Case 14 and log exact commands, observed behavior, fixes, and permanent guards in `docs/RECOVERY.md`:
   - Delete `source` on `envelope.canopy_m` in `story.json`
   - Set last beat `b5` `end` to `0.98`
   - Temporarily remove/rename `story.json`
   - Toggle `prefers-reduced-motion`
   - Rename `envelope.canopy_m` key in `story.json` only
   Restore all files cleanly after each test.
2. Update `context/ANTI_AMNESIA.md` so it stays concise (~40 lines) and accurately reflects port `5414`, claim `envelope.canopy_m = 18.4 m`, and current phase.
3. Run the 5-minute cold-start drill (fresh session reading only repository files must name port, claim, and phase within 1 minute) and record the dated result in `docs/RECOVERY.md`.

## Gate & evidence

Run:
```
node tools/vectors.mjs
node tools/probe.mjs .
```
- `docs/RECOVERY.md` documents all 5 failures + cold-start drill; `probe.mjs` returns `0` failures.
- Update `prompts/PROMPTS.md` and `context/PLAN.md`; commit as `P10: harden`.
