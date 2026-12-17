# context/SKILLS.md

## Run the page

```
node tools/serve.mjs
```

Serves the repository root on `http://localhost:5414`. No build step, no watch mode: edit a file, reload the browser. On PowerShell, to test a second port: `$env:PORT=5499; node tools/serve.mjs`.

## Test the engine without a browser

```
node tools/vectors.mjs
```

Checks Case 14's three card vectors (`0.00 -> 0`, `0.45 -> 2`, `1.00 -> 5`), monotonicity, determinism, anchor (`envelope.canopy_m`), and the claims audit. Runs in ~40 ms. Run after every edit to `story.json` or `src/engine.js`.

## Test the whole repository

```
node tools/probe.mjs .
```

Twelve checks. Exit code is the number of failures (`0` is a clean pass). Use `--json` for structured output or `--checks 6,7,8` for a subset.

## Add or change a claim

1. Add or edit the entry under `claims` in `story.json` (`value`, `unit`, `digits`, `label`, `source`).
2. Reference its key in a beat's `claims` array.
3. Render it exclusively via `formatClaim(claim)` in `src/app.js` — never hardcode story numbers.
4. Run `node tools/vectors.mjs` and verify the claims audit is empty.

## Change solar scene parameters (Case 14)

All solar geometry inputs (`date`, `latitude`, `hour`, `solar_altitude_deg`, `solar_azimuth_deg`, `facade_m`, `street_m`, `canopy_m`) live in `story.json`, never as constants in `src/app.js`. Changing `hour` or `solar_altitude_deg` must move only the shadow polygon while keeping the street section fixed.

## Recompute the anchor and shadow by hand (P07)

Open `docs/HANDCHECK.md`. Show all inputs with units (`w = 24.0 m`, `c = 18.4 m`, `c / w = 0.767`, `h = 71 deg` at `39.9 N` June noon, `L = 30 / tan(71 deg) = 10.3 m`), independent methods from Bahar, Sude, and Wanqing, plus the reverse check reconstructing inputs from the printed values.

## Take the six required captures (P06)

Save in `docs/screenshots/` at `1440x900` (and `375x780` for mobile):

| capture | scroll position | what it must show |
|---|---|---|
| `01_open.png` | `0.00` (b0 Cold open) | opening beat, type scale, before/after building scene |
| `02_before.png` | `0.45` (b2 The sun) | sun path setup, date/hour/latitude stamp, no anchor claim yet |
| `03_claim.png` | `0.60` (b3 The number) | `18.4 m`, unit, source line, canopy envelope |
| `04_after.png` | `0.78` (b4 The trade) | one more floor + shadow consequence (`10.3 m`), visibly distinct from `03` |
| `05_text.png` | text route (`#story-text`) | same six beats, same numbers and sources printed |
| `06_mobile.png` | `0.60` at `375x780` | claim beat at 375 px, no horizontal overflow |

## Check the byte budget (PowerShell)

```
(Get-ChildItem index.html, src\*.js, styles\*.css, story.json | Measure-Object -Property Length -Sum).Sum
```

Must stay well under `6,000,000` bytes (6 MB) including any assets.
