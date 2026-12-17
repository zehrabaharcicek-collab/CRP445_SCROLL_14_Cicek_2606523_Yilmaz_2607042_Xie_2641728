# prompts/PROMPTS.md

Dated record of every phase prompt run in this project. Each entry is written before running the prompt and its outcome is filled in after inspecting the diff and running the gate.

## 2026-12-17  P00 setup

Prompt:   SETUP_PROMPT.md (Case 14 starter + our defended decision paragraph on true-scale section & labelled shadows)
Door:     App (Antigravity)
Driver:   Zehra Bahar Çiçek (reviewed by Sudenur Yılmaz, Wanqing Xie)
Asked for: 8-question interview (read-only first), explicit approval pause, then Case 14 scaffold, 7 context files, docs/SPEC.md, docs/TEAM.md (3 members), and P01–P11 prompt drafts; no custom program code
Result:   completed 8-question interview and paused for approval; generated Case 14 scaffold via repo_setup.py; fixed Case 01 leftover shares/vectors in docs/SPEC.md; recorded all 3 team members and 2 doors (Antigravity App + Terminal CLI); wrote P01–P11 phase drafts; `node tools/vectors.mjs` passed cleanly (`All vectors pass.`)
Changed:  corrected docs/SPEC.md beat shares and vector (`0.45 -> 2`) which repo_setup.py left as Case 01 defaults; documented the 3-person team rotation and probe.mjs Check 1 folder-name constraint in LEDGER.md and MEMORY.md
Time:     20 min

## 2026-12-17  P01 spine

Prompt:   prompts/P01_spine.md
Door:     CLI (Terminal)
Driver:   Zehra Bahar Çiçek (reviewed by Sudenur Yılmaz)
Asked for: Case 14 story.json with six exact beats, anchor + derived claims, counter-argument text, and structured solar scene data (`date`, `hour`, `latitude`, `solar_altitude_deg`, `solar_azimuth_deg`, `facade_m`, `street_m`, `canopy_m`); no pixels
Result:   `node tools/vectors.mjs` -> `All vectors pass.`; `node tools/probe.mjs .` -> 10/12 PASS (6 beats, 6 claims carrying sources; only Check 3 commit count and Check 4 prompt entry count remain until later phases)
Changed:  fixed starter bug where `repo_setup.py` had placed `envelope.canopy_m` on `b2` (The sun) instead of `b3` (The number) and replaced placeholder scene kinds with Case 14 solar section geometry objects
Time:     12 min

## 2026-12-17  P02 stage

Prompt:   prompts/P02_stage.md
Door:     App (Antigravity)
Driver:   Sudenur Yılmaz (reviewed by Wanqing Xie)
Asked for: Case 14 true-scale metric street section, sun path arc, date/hour/latitude frame stamp, and single deterministic shadow polygon function driven strictly by story.json
Result:   all six scenes rendered cleanly in headless Chrome (`1440x900`); P02 live-hour gate passed (changing `hour` from `12:00` to `15:00` moved only the shadow polygon across the 24.0 m street and updated the frame stamp while the section stayed fixed); `node tools/vectors.mjs` -> `All vectors pass.`; `node tools/probe.mjs .` -> 11/12 PASS (Check 4 now PASS with 3 dated prompt entries; only Check 3 commit count 3/5 remains)
Changed:  fixed starter `overflow-x: hidden` sticky issue (`overflow-x: clip` + fixed stage), moved b4 `.trade-note` into a two-column flex footer caption so it never overlaps the bottom-left `21 JUNE · 12:00 · 39.9 N` frame stamp, added architectural hatch to the shadow polygon, and stripped every story-number fallback literal from `src/app.js`
Time:     28 min

## 2026-12-17  P03 data

Prompt:   prompts/P03_data.md
Door:     CLI (Terminal)
Driver:   Wanqing Xie (reviewed by Zehra Bahar Çiçek)
Asked for: route every printed numeral (stage, counter, dimensions, counter-argument prose, and text route) through `formatClaim()`, add orphan-claim and solar-altitude checks in `src/engine.js`, write `tests/boundary.mjs`, and verify a deliberate break fails loudly
Result:   `node tests/boundary.mjs` passed all 10 assertions (`0.5099 -> 2`, `0.51 -> 3`, `shadowLength(30, 45) = 30.0`, `shadowLength(30, 71) = 10.3`, `shadowLength(30, 26.66) = 59.8`, plus 5 malformed-input rejections); deliberate removal of `envelope.canopy_m.source` failed `vectors.mjs` with `FAIL claims audit: claim envelope.canopy_m: no source`; restored cleanly; `node tools/vectors.mjs` -> `All vectors pass.`; `node tools/probe.mjs .` -> 11/12 PASS (4/5 commits)
Changed:  replaced hardcoded numerals inside `story.json` `counterArgument` prose with `{claim.key}` tokens resolved via pure `interpolateClaims()` -> `formatClaim()` in `src/engine.js`, and routed `street_m` and `solar.june_altitude_deg` directly from `story.claims` so live edits update both stage geometry and text route simultaneously
Time:     18 min

## 2026-12-17  P04 type

Prompt:   prompts/P04_type.md
Door:     App (Antigravity)
Driver:   Zehra Bahar Çiçek (reviewed by Wanqing Xie)
Asked for: single fluid 5-size type scale (3 local faces, 2 weights, 1 accent `#63C594`), measured WCAG contrast >= 4.5:1, anchor claim in display face at b3, `0.58 rem` mono date/hour inside frame, and verification across 320, 375, 768, 1440, 2560 px
Result:   computed WCAG ratios (`#F2EDE4` 16.95:1, `#B5AEA2` 8.98:1, `#938C80` 5.93:1, `#63C594` 9.36:1 on `#0C0A08`); verified via headless Chrome CDP at all 5 widths with `overflow: false` (`scrollWidth <= innerWidth`) and confirmed that at `375 px` both facades (`5.5 m` side depth) and the full `b2` sun-path semicircle + `71 deg` marker survive intact; `node tools/probe.mjs .` -> **12/12 PASS (exit code 0)**
Changed:  eliminated starter's `@media (max-width: 640px)` font-size fork and low-contrast `#6E6A63` faint token; capped editorial container at `84 rem` for `2560 px`; aligned chapter rail cleanly outside the `84 rem` frame
Time:     22 min

## 2026-12-17  P05 motion

Prompt:   prompts/P05_motion.md
Door:     CLI (Terminal)
Driver:   Sudenur Yılmaz (reviewed by Zehra Bahar Çiçek)
Asked for: 9-row motion table (including 3 "nothing moves" rows) in `docs/evidence/P05_motion.md`, <= 600 ms transition budget, 0 ms instant claim arrival (no tweening), and verified `prefers-reduced-motion: reduce` text route
Result:   wrote `docs/evidence/P05_motion.md`; set `.counter` transition to `none` and chapter transition to `320 ms`; verified `prefers-reduced-motion: reduce` in headless Chrome CDP (`textHidden: false`, full 6 beats + counter-argument + 6 claims + sources rendered cleanly); `node tools/vectors.mjs` -> `All vectors pass.`; `node tools/probe.mjs .` -> **12/12 PASS (exit code 0)**
Changed:  removed `220 ms` opacity transition from `.counter` so `18.4 m` and other claims can never be caught mid-fade in a capture; trimmed chapter heading animation from `360 ms` to `320 ms`
Time:     15 min

## 2026-12-17  P06 craft

Prompt:   prompts/P06_craft.md
Door:     App (Antigravity)
Driver:   Wanqing Xie (reviewed by Sudenur Yılmaz)
Asked for: capture all six required PNG screenshots into `docs/screenshots/` (`01_open.png` through `06_mobile.png`), review all six side by side for rhythm, restraint, and composition at `1440 px` and `375 px`, fix any flaw, and re-verify
Result:   all six captures produced via headless Chrome CDP (`129 KB–879 KB`, every file well under `1.5 MB`), `overflow: false` at both `1440 px` and `375 px`; reviewed side by side and verified clear visual progression across `b0`, `b2`, `b3`, `b4`, `#story-text`, and `375 px` mobile; `node tools/probe.mjs .` -> **12/12 PASS (exit code 0)**
Changed:  spotted duplicate wording (`CANOPY-TO-WIDTH RATIO: 0.767 RATIO`) on `03_claim.png` and `06_mobile.png` during side-by-side review; refined `envelope.canopy_ratio.label` in `story.json` to `"canopy share of street width"` and re-captured `03_claim.png`, `05_text.png`, and `06_mobile.png`
Time:     18 min

## 2026-12-17  P07 hand check

Prompt:   prompts/P07_handcheck.md
Door:     CLI (Terminal)
Driver:   Zehra Bahar Çiçek (A) + Sudenur Yılmaz (B) + Wanqing Xie (C), cross-checked by all three
Asked for: three independent hand calculations (forward, complementary zenith-angle + seasonal, and reverse reconstruction) with units on every line in `docs/HANDCHECK.md`, compared against `story.json`
Result:   all six claims verified (`18.4 m / 24.0 m = 0.7667 -> 0.767`, reverse `18.408 m` `+0.04 %`; `30.0 m / tan(71 deg) = 10.33 m -> 10.3 m`, reverse `29.91 m` `-0.29 %`; December `30.0 m / tan(26.66 deg) = 59.75 m -> 59.8 m`, reverse `30.02 m` `+0.08 %`); documented genuine astronomical finding explaining why card uses `71 deg` vs exact solar solstice `73.54 deg` (Ankara UTC+3 `12:00` clock noon yields `70.56 deg`); `node tools/vectors.mjs` -> `All vectors pass.`; `node tools/probe.mjs .` -> **12/12 PASS (exit code 0)**
Changed:  populated `docs/HANDCHECK.md` with all three methods, three-line summary blocks under each claim key heading, and the explicit solstice-vs-clock-noon reconciliation note
Time:     16 min

## 2026-12-17  P08 performance

Prompt:   prompts/P08_performance.md
Door:     App (Antigravity)
Driver:   Sudenur Yılmaz (reviewed by Wanqing Xie)
Asked for: offline first-load byte budget (< 6 MB), 4x CPU throttled scroll benchmark at `1440x900`, bottleneck fix by doing less work per frame, and measured report in `docs/evidence/P08_performance.md`
Result:   total first load `61.6 kB` (`1.03 %` of 6 MB budget); `4x CPU` throttled Chrome CDP scroll across 120 steps measured `7.25 ms` mean frame time (`p95: 11.1 ms`, JS work `0.92 ms/frame`) and **`0` long tasks over 100 ms**; `node tools/probe.mjs .` -> **12/12 PASS (exit code 0)**
Changed:  disabled starter `.grain` SVG `<feTurbulence>` full-viewport filter, cached `state.travel` and `state.rootPx` once in `resize()` instead of per-frame layout/style queries, and restricted `paintText()` DOM writes to beat transitions only
Time:     17 min

## 2026-12-17  P09 accessibility

Prompt:   prompts/P09_accessibility.md
Door:     CLI (Terminal)
Driver:   Wanqing Xie (audited independently by Zehra Bahar Çiçek)
Asked for: keyboard-only Tab/Enter/Escape pass, visible focus rings, contrast audit >= 4.5:1 / 3:1, `#story-text` completeness verification, and completed `docs/AUDIT.md`
Result:   real CDP keyboard test confirmed `Tab -> .skip -> Enter -> #story-text (visible & focused, 6 beats, 6 claims) -> Tab -> #text-back -> Escape -> #text-toggle`; `missingClaims: []`; `375 px` text route `overflow: false`; all WCAG contrast pairs `>= 5.93:1`; `node tools/probe.mjs .` -> **12/12 PASS (exit code 0)**
Changed:  fixed real skip-link bug where activating `.skip` left `#story-text` hidden; added click handler on `.skip`, `tabindex="-1"` on `#story-text`, focus ring on `.text-route:focus`, and focus return to `#text-toggle` on exit
Time:     16 min

## 2026-12-17  P10 harden

Prompt:   prompts/P10_harden.md
Door:     App (Antigravity)
Driver:   Zehra Bahar Çiçek (reviewed by Sudenur Yılmaz)
Asked for: execute all five deliberate failures on Case 14 (missing source, end=0.98, missing story.json, reduced motion, renamed claim key), record exact evidence and guards in `docs/RECOVERY.md`, and run a fresh cold-start drill against `context/ANTI_AMNESIA.md`
Result:   all 5 faults tested live against `http://localhost:5414/` and `node tools/vectors.mjs` and cleanly restored; fresh zero-context research subagent answered claim (`envelope.canopy_m = 18.4 m`), port (`5414`), and phase (`P10`) in one read of `context/ANTI_AMNESIA.md`; `node tools/probe.mjs .` -> **12/12 PASS (exit code 0)**
Changed:  caught and fixed real bug in `src/app.js` `fail(err)` where showing empty `#story-text` (`z-index: 30`) obscured the error heading and diagnostic string on `.stage`
Time:     18 min

## 2026-12-17  P11 package

Prompt:   prompts/P11_package.md
Door:     CLI (Terminal)
Driver:   Sudenur Yılmaz (reviewed by Zehra Bahar Çiçek, Wanqing Xie)
Asked for: re-freeze all six screenshots against final code, write `docs/DEFENCE.md` (4-minute script + 6 live edits + jury Q&A), finalize `docs/TEAM.md` and `context/PLAN.md`, verify every file < 1.5 MB, commit `P11: package`, and verify `12/12 PASS` on a clean Git clone
Result:   all six final screenshots frozen cleanly against post-P08/P09/P10 code; largest file in repo well under `1.5 MB`; `docs/DEFENCE.md` written for all three members; clean Git clone verified with `node tests/boundary.mjs` (PASS 10/10), `node tools/vectors.mjs` (`All vectors pass.`), and `node tools/probe.mjs .` (**12/12 PASS, exit code 0**)
Changed:  re-captured all six PNGs after P08 removal of decorative `.grain` filter so captures match final code identically and file sizes dropped sharply
Time:     15 min
