# P08 — The performance pass (Case 14: Six Floors of Sky)

- **Phase:** P08 (`performance`)
- **Writable paths:** `src/`, `docs/evidence/P08_performance.md` (and `context/PLAN.md`, `context/MEMORY.md`, `prompts/PROMPTS.md`)
- **Forbidden:** No typed story numbers, no second data source, no remote assets, no framework.

## Goal

1. Measure total offline first-load bytes across `index.html`, `src/*.js`, `styles/*.css`, `story.json`, and any local assets (budget: `< 6 MB`).
2. Profile a 30-second scroll on `http://localhost:5414` at `1440x900` with network offline and `4x CPU` throttling.
3. Measure per-frame canvas draw time (`< 16 ms`, target `< 4 ms`) and check for any long task `> 100 ms`. Fix any bottleneck by doing less work per frame (caching static geometry, avoiding per-frame allocations/shadows/filters).
4. Record exact byte counts, frame times, long-task counts, and the measurement profile in `docs/evidence/P08_performance.md`.

## Gate & evidence

Run:
```
node tools/probe.mjs .
```
- First load well under `6 MB`, zero long tasks over `100 ms`, frame time under `16 ms`.
- Evidence saved in `docs/evidence/P08_performance.md`; commit as `P08: performance`.
