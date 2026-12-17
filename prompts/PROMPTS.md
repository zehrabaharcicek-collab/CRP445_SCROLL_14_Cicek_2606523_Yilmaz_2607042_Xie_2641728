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
