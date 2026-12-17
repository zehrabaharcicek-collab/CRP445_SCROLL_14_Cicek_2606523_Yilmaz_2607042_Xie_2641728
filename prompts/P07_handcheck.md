# P07 — The claim check (Case 14: Six Floors of Sky)

- **Phase:** P07 (`hand check`)
- **Writable paths:** `docs/HANDCHECK.md`, `docs/evidence/` (and `story.json` only if a discrepancy is discovered and recorded, plus `context/PLAN.md`, `prompts/PROMPTS.md`)
- **Forbidden:** Never copy numbers blindly from the card without showing units and intermediate steps. Never add a second data source. Never hide a rounding difference.

## Goal

Recompute Case 14's anchor and derived geometry independently across all three team members and write the full arithmetic with units into `docs/HANDCHECK.md`:
1. **Method A (Zehra Bahar Çiçek — forward calculation):**
   - `w = 24.0 m`, `c = 18.4 m` -> canopy-to-width ratio `c / w = 18.4 / 24.0 = 0.7667` (`0.767`)
   - June solstice noon solar altitude at `39.9 N`: `h = 90 - 39.9 + 23.44 = 73.54 deg` (compare explicitly with card's `71 deg` for June noon and explain the difference!)
   - Shadow length at card's `h = 71 deg` for `H = 30.0 m`: `L = 30.0 / tan(71 deg) = 30.0 / 2.9042 = 10.33 m` -> `10.3 m`
2. **Method B (Sudenur Yılmaz — independent verification):**
   - Compute via cotangent / complementary angle `90 - 71 = 19 deg`: `L = 30.0 * tan(19 deg) = 30.0 * 0.34433 = 10.33 m` and compute winter solstice noon at `39.9 N` (`h = 90 - 39.9 - 23.44 = 26.66 deg`, `L = 30.0 / tan(26.66 deg) = 59.8 m`) for the jury's "other 364 days" question.
3. **Method C (Wanqing Xie — reverse reconstruction):**
   - From printed `c / w = 0.767` and `w = 24.0 m`: `c_reverse = 0.767 * 24.0 = 18.408 m` (`+0.04 %`).
   - From printed `L = 10.3 m` and `h = 71 deg`: `H_reverse = 10.3 * tan(71 deg) = 29.91 m` (`-0.30 %`, consistent to 1 decimal place).
   - Verify exact agreement with `story.json` and the rendered page.

## Gate & evidence

Run:
```
node tools/vectors.mjs
node tools/probe.mjs .
```
- `docs/HANDCHECK.md` contains forward, second method, reverse reconstruction, units on every line, and exact comparison with `story.json`.
- Update `prompts/PROMPTS.md` and `context/PLAN.md`; commit as `P07: hand check`.
