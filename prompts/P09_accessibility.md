# P09 — The accessibility pass (Case 14: Six Floors of Sky)

- **Phase:** P09 (`accessibility`)
- **Writable paths:** `src/`, `styles/`, `index.html`, `docs/AUDIT.md`, `docs/evidence/P09_accessibility.md` (and `context/PLAN.md`, `prompts/PROMPTS.md`)
- **Forbidden:** Never remove focus outlines, never hide `#story-text` from screen readers when toggled or in reduced motion, never type story numbers directly into HTML/JS, never add a second data source.

## Goal

1. Keyboard-only audit (no mouse): first `Tab` hits skip link (`href="#story-text"`), every control is reachable with a visible focus ring, `Escape` returns from text route cleanly, no focus traps.
2. Reduced-motion & screen-reader audit: verify `#story-text` presents all six Case 14 beats, the `18.4 m` anchor claim, `24.0 m` street width, `10.3 m` shadow consequence, date/latitude (`21 June, 12:00, 39.9 N`), counter-argument, and sources in reading order.
3. Contrast audit: compute exact contrast ratios for every text/background colour pair (`>= 4.5:1` for body and mono labels, `>= 3:1` for display).
4. Have a team member who did NOT drive P09 complete `docs/AUDIT.md` honestly and fix any failures found.

## Gate & evidence

Run:
```
node tools/probe.mjs .
```
- `docs/AUDIT.md` completed with all four passes and verdict; Check 10 and Check 12 pass cleanly.
- Update `prompts/PROMPTS.md` and `context/PLAN.md`; commit as `P09: accessibility`.
