# context/ANTI_AMNESIA.md

## Read in this order

1. `AGENTS.md` — the constitution, one page
2. `context/PLAN.md` — the first unchecked box is where we are
3. `context/LEDGER.md` — why it is built this way and what was rejected
4. `docs/SPEC.md` — the Case 14 card boundary
5. The three sentences below

Do **not** read `MEMORY.md` or `PROMPTS.md` first. They are logs of earlier sessions.

## The three sentences you must be able to say back

- This page runs on **localhost:5414** and serves one document (`index.html`) plus one pure engine (`src/engine.js`) and one renderer (`src/app.js`).
- The claim is **envelope.canopy_m = 18.4 m**, and its source line says **Measured street trees and building edges, 12 blocks**.
- We are on **P11 (COMPLETE)**: P00–P11 all done, ready for handover and four-minute demo (`docs/DEFENCE.md`).

## Team

Three-member team: Zehra Bahar Çiçek (`2606523`), Sudenur Yılmaz (`2607042`), Wanqing Xie (`2641728`). See `docs/TEAM.md` for phase rotation and doors.

## What you may not do without reading LEDGER.md first

- change the anchor claim's value (`18.4 m`) or its source
- change any beat's `start` or `end` (`0.00, 0.13, 0.33, 0.51, 0.68, 0.86, 1.00`)
- draw any shadow without printing `date`, `hour`, and `latitude` (`39.9 N`) inside the drawing frame
- add a second data source, framework, CDN, or remote font
- rename any field read by `tools/probe.mjs`

## The two commands that tell you where you stand

```
node tools/vectors.mjs     # the card's three vectors; ends with "All vectors pass."
node tools/probe.mjs .     # the twelve checks; exit code 0 is a clean pass
```

## If a command fails and you do not know why

Read the failure line, not the stack. `probe.mjs` names the check, the file, and the field. Run `node tools/probe.mjs . --json` for a structured report.
