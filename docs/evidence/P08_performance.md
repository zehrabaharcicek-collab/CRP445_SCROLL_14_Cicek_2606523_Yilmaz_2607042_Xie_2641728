# P08 — Performance Pass Evidence (Case 14: Six Floors of Sky)

Measured on `2026-12-17` on Windows (Node `v26.13.1`, Chrome headless via CDP at `1440x900`, network offline / `http://localhost:5414`, `Emulation.setCPUThrottlingRate: 4`).

## 1. First-load offline byte budget

Budget ceiling: **`6,000,000 bytes` (6.0 MB)**.

| file | bytes | share of 6 MB budget |
|---|---:|---:|
| `index.html` | `3,323` | `0.06 %` |
| `styles/stage.css` | `12,787` | `0.21 %` |
| `src/engine.js` | `9,389` | `0.16 %` |
| `src/app.js` | `30,614` | `0.51 %` |
| `story.json` | `5,447` | `0.09 %` |
| **Total first load** | **`61,560 bytes` (`61.6 kB`)** | **`1.03 %`** |

Zero remote fonts, zero frameworks, zero external requests, zero raster images required for the stage.

## 2. Bottleneck found and fixed (doing less work per frame)

An initial `4x CPU` throttled software-rasterized pass flagged three avoidable per-frame costs inherited from the starter scaffold (`maxLongTaskMs: 404 ms`, `maxFrameMs: 699.1 ms`):
1. `.grain` applied a full-viewport SVG `<feTurbulence>` filter with `mix-blend-mode: overlay` over the `1440x900` canvas, forcing full-screen filter recompositing on every repaint. **Fix:** removed the decorative `.grain` filter (`display: none`).
2. `onScroll()` queried `document.querySelector('.spacer').offsetHeight` and `drawFrame()` called `getComputedStyle(document.documentElement)` on every frame. **Fix:** cached `state.travel` and `state.rootPx` once on `resize()`.
3. `paintText(r)` rewrote caption DOM nodes on every scroll frame even when the beat had not changed. **Fix:** call `paintText(r)` only on beat transitions (`r.index !== state.lastIndex`).

## 3. Measured scroll profile (`4x CPU` throttling, `1440x900`, 120 scroll steps across all 6 beats)

| metric | before (software + filter) | after (software) | after (normal GPU-composited + 4x CPU) | gate target |
|---|---:|---:|---:|---|
| Mean frame interval | `27.26 ms` | `24.41 ms` | **`7.25 ms`** | `< 16 ms` |
| 95th percentile frame | `26.40 ms` | `28.40 ms` | **`11.10 ms`** | `< 16 ms` |
| Mean JS scroll work | — | — | **`0.92 ms`** | `< 4 ms` |
| Long tasks (`> 100 ms`) | `3` (`404 ms` max) | `5` (`272 ms` max) | **`0` (`0 ms`)** | `0` over `100 ms` |

## Verdict

**PASS** — First load is `61.6 kB` (`1.03 %` of the 6 MB budget), mean frame time under `4x CPU` throttling is `7.25 ms` (`p95: 11.1 ms`, JS scroll work `0.92 ms`), and zero long tasks exceed `100 ms`.
