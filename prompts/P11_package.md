# P11 — Package and defend (Case 14: Six Floors of Sky)

- **Phase:** P11 (`package`)
- **Writable paths:** `docs/`, `docs/screenshots/`, `context/PLAN.md`, `context/ANTI_AMNESIA.md`, `context/LEDGER.md`, `prompts/PROMPTS.md`
- **Forbidden:** No typed story numbers, no second data source, no uncommitted files, no files over `1.5 MB`, no stale screenshots.

## Goal

1. Re-verify `docs/screenshots/` (`01_open.png` through `06_mobile.png`) match the final page exactly.
2. Verify `context/LEDGER.md` has at least 5 real decisions with genuine rejections, `docs/HANDCHECK.md` has all three methods (forward, second, reverse), and `docs/TEAM.md` records all three members (Bahar, Sude, Wanqing), phase rotations, both doors (Antigravity App + Terminal CLI), and demo roles.
3. Write the 4-minute defence script and live-edit rehearsal notes in `docs/DEFENCE.md` (covering all 6 live edits from `contract.json` and the Case 14 jury question: *"Your shadow needs a date. Why that date, and what does the page say about the other 364 days?"*).
4. Clone the repository into a fresh temporary folder and run `node tools/vectors.mjs` and `node tools/probe.mjs .` on the clean clone to prove zero untracked dependencies.

## Gate & evidence

Run on a clean clone:
```
node tools/vectors.mjs
node tools/probe.mjs .
```
- Exit code `0` (`12/12 PASS`) on a clean clone.
- Update `context/PLAN.md` (all 12 phases checked), `context/ANTI_AMNESIA.md`, and `prompts/PROMPTS.md`; commit as `P11: package`.
