# P06 — The craft pass (Case 14: Six Floors of Sky)

- **Phase:** P06 (`craft`)
- **Writable paths:** `src/`, `styles/`, `docs/screenshots/` (and `context/PLAN.md`, `context/MEMORY.md`, `prompts/PROMPTS.md`)
- **Forbidden:** No typed story numbers, no second data source, no remote assets, no shrinking text below legibility on mobile.

## Goal

1. Capture all six required screenshots into `docs/screenshots/`:
   - `01_open.png` (`0.00`, `1440x900`) — opening beat, type system, before/after building scene
   - `02_before.png` (`0.45`, `1440x900`) — `b2` The sun setup, sun path + date/latitude stamp, no anchor claim yet
   - `03_claim.png` (`0.60`, `1440x900`) — `b3` The number: `18.4 m`, unit, source line, deliberate whitespace
   - `04_after.png` (`0.78`, `1440x900`) — `b4` The trade: extra floor + shadow consequence (`10.3 m`) + counter-argument, visibly different from `03`
   - `05_text.png` (`1440x900`) — `#story-text` text route with the same numbers and sources
   - `06_mobile.png` (`0.60`, `375x780`) — claim beat at 375 px, zero horizontal scroll, claim legible
2. Inspect all six captures side by side as a sequence: verify visual hierarchy, rhythm across beats, restraint on `b3` and `b5`, and offline operation. Refine composition and re-capture if any frame feels crowded or repetitive.

## Gate & evidence

Run:
```
node tools/probe.mjs .
```
- All six PNGs exist in `docs/screenshots/` and match the current code.
- Record inspection notes and fixes in `prompts/PROMPTS.md` and `context/MEMORY.md`; commit as `P06: craft`.
