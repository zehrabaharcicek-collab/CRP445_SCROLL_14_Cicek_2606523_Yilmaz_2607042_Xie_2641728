# context/PLAN.md

**Case 14 — Six Floors of Sky** (`Cities and movement`, port `5414`)
**Team:** Zehra Bahar Çiçek (`2606523`), Sudenur Yılmaz (`2607042`), Wanqing Xie (`2641728`)
**Anchor claim:** `envelope.canopy_m` = `18.4 m` (`Measured street trees and building edges, 12 blocks`)

## The twelve phases

- [x] **P00 setup** — `SETUP_PROMPT.md` authored, 8-question interview answered, scaffold approved (2026-12-17)
- [ ] **P01 spine** — `story.json` with six beats, anchor + derived claims, and solar scene parameters; no pixels
- [ ] **P02 stage** — one pinned stage, one scroll driver, six true-scale section/sun/shadow scenes
- [ ] **P03 data** — every numeral bound to a claim through `formatClaim()`; audit empty and tested by breaking
- [ ] **P04 type** — single fluid type scale (320–2560 px), measure 55–75 ch, one accent colour, 0.58 rem mono date/hour inside frame
- [ ] **P05 motion** — motion table, 600 ms budget, zero number tweening, `prefers-reduced-motion` `#story-text` route
- [ ] **P06 craft** — composition, rhythm, 375 px & 1440 px, six required captures in `docs/screenshots/`
- [ ] **P07 claim check** — three independent hand calculations (Bahar, Sude, Wanqing) + reverse check in `docs/HANDCHECK.md`
- [ ] **P08 performance** — first load under 6 MB, 4x CPU throttle, no long task over 100 ms, frame < 16 ms
- [ ] **P09 accessibility** — keyboard-only Tab pass, visible focus ring, contrast >= 4.5:1 / 3:1, `docs/AUDIT.md`
- [ ] **P10 harden** — five deliberate failures in `docs/RECOVERY.md` + fresh cold-start drill via `context/ANTI_AMNESIA.md`
- [ ] **P11 package** — clean clone 12/12 `probe.mjs`, frozen captures, 4-minute defence and live-edit rehearsal

## Gates

| phase | gate | status |
|---|---|---|
| P00 | scaffold + `node tools/vectors.mjs` | PASS (2026-12-17) |
| P01 | `node tools/vectors.mjs` + `story.json` schema & scene solar data | NOT_RUN |
| P02 | deterministic 6-beat section/sun/shadow stage; changing hour moves shadow only | NOT_RUN |
| P03 | claims audit empty + fails cleanly when broken + boundary test | NOT_RUN |
| P04 | legible at 320, 375, 768, 1440, 2560 px without a second layout | NOT_RUN |
| P05 | `prefers-reduced-motion` renders full argument; no number tweens | NOT_RUN |
| P06 | 6 captures exist in `docs/screenshots/` and hold at 1440 & 375 px | NOT_RUN |
| P07 | `docs/HANDCHECK.md` matches `story.json` (forward + reverse check) | NOT_RUN |
| P08 | first load < 6 MB, no long task > 100 ms (`docs/evidence/P08_performance.md`) | NOT_RUN |
| P09 | keyboard + reduced motion + contrast audit (`docs/AUDIT.md`) | NOT_RUN |
| P10 | 5 deliberate faults + cold-start drill (`docs/RECOVERY.md`) | NOT_RUN |
| P11 | clean clone `node tools/probe.mjs .` exit code 0 + live edit defended | NOT_RUN |

## Next action

`P01`: author `story.json` for Case 14 from `reference/case_14.json` with all six beats, anchor + derived claims (`envelope.canopy_m`, `envelope.street_m`, `envelope.shadow_m`), and solar parameters (`date`, `latitude`, `hour`, `solar_altitude_deg`, `solar_azimuth_deg`, `facade_m`) in the scene objects, with no pixels or rendering code yet.

## Risks, in the order they will bite

1. **Unlabelled shadows (Case 14 trap).** Drawing a shadow without `date`, `hour`, and `latitude` (`39.9 N`) from `story.json` printed inside the frame fails criterion two.
2. **Check nine.** Typing `18.4`, `24.0`, or `10.3` as a literal in HTML/JS instead of routing through `formatClaim()` breaks single-source-of-truth during live edits.
3. **Share arithmetic.** Beat spans (`0.13, 0.20, 0.18, 0.17, 0.18, 0.14`) must remain contiguous (`0.00` to `1.00`) so vector `0.45 -> beat 2` always passes.
4. **375 px section legibility.** The street section, sun path, and `0.58 rem` date/hour frame label must hold cleanly at 375 px without horizontal overflow.
