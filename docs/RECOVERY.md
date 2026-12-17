# docs/RECOVERY.md

Five deliberate failure drills and cold-start recovery test for **Case 14 — Six Floors of Sky**, executed on `2026-12-17` against live `http://localhost:5414/` and `node tools/vectors.mjs`.
- **P10 driver:** Zehra Bahar Çiçek (`2606523`) · **Reviewer / witness:** Sudenur Yılmaz (`2607042`)

---

## Real defect caught during P10 fault injection

**What broke:** Starter `fail(err)` in `src/app.js` set `dom.textRoute.hidden = false`, placing the empty `#story-text` section (`z-index: 30`) on top of `.stage` and hiding the actual error diagnostic (`"This page cannot start"` + failing claim key) from the user.

**What fixed it:** Updated `fail(err)` in `src/app.js` to keep `dom.stage.style.display = ''`, set `dom.textRoute.hidden = true`, clear `.counter`, and display the exact validation/network error string in `#attrib` on screen.

---

## Failure 1 — Deleted `source` on `envelope.canopy_m`

**How we broke it:** Set `story.claims["envelope.canopy_m"].source = ""` in `story.json`.

**What we saw:**
- CLI (`node tools/vectors.mjs`, exit 1): `FAIL claims audit` -> `claim envelope.canopy_m: no source`
- Browser (`http://localhost:5414/`): heading `"This page cannot start"`, lede `"story.json did not load or did not pass its audit..."`, attrib `"story.json failed validation: - claim envelope.canopy_m: no source"`; stage refused to print any unattributed number.

**What fixed it:** Restored `"Measured street trees and building edges, 12 blocks"` in `story.json`.

**What we changed so it cannot happen again:** Covered permanently in `tests/boundary.mjs` (assertion 5a) and `src/engine.js` `auditClaims()` + fixed `fail()` visibility in `src/app.js`.

---

## Failure 2 — Set last beat's `end` to `0.98`

**How we broke it:** Edited `story.beats[5].end` from `1.0` to `0.98` in `story.json`.

**What we saw:**
- CLI (`node tools/vectors.mjs`, exit 1): `FAIL claims audit` -> `last beat must end at 1`
- Browser: heading `"This page cannot start"`, attrib `"story.json failed validation: - last beat must end at 1"`. Failure is immediate and explicit, never silent.

**What fixed it:** Restored `story.beats[5].end = 1.0`.

**What we changed so it cannot happen again:** Guarded by `auditClaims()` (`Math.abs(end - 1) > 1e-6`), `tests/boundary.mjs` (assertion 5b), and `AGENTS.md` non-negotiables.

---

## Failure 3 — Removed `story.json`

**How we broke it:** Temporarily renamed `story.json` to `story.json.p10tmp` while `serve.mjs` was running.

**What we saw:**
- Browser: heading `"This page cannot start"`, lede `"story.json did not load or did not pass its audit. Fix the data file and reload. This page never invents its own numbers."`, attrib `"http://localhost:5414/story.json returned 404"`.

**What fixed it:** Renamed `story.json.p10tmp` back to `story.json`.

**What we changed so it cannot happen again:** Fixed `fail(err)` in `src/app.js` so 404/network errors stay visibly readable on `.stage` instead of being covered by an empty `#story-text`.

---

## Failure 4 — Enabled OS `prefers-reduced-motion: reduce`

**How we broke it (tested alternate route):** Emulated `prefers-reduced-motion: reduce` via Chrome CDP `Emulation.setEmulatedMedia` and loaded `http://localhost:5414/`.

**What we saw:**
- Browser: `.stage` switched to `display: none` (`stageDisplay: "none"`), `#story-text` opened immediately (`textHidden: false`), displaying all `6` beats in order, the counter-argument, and all `6` claims with sources (`textBeats: 6`, `textClaims: 6`). The scroll is NOT the only route to the argument.

**What fixed it:** No fix needed; confirmed full parity between scroll stage and text route.

**What we changed so it cannot happen again:** Verified continuously by `tools/probe.mjs` Check 10 and documented in `docs/evidence/P05_motion.md` and `docs/AUDIT.md`.

---

## Failure 5 — Renamed `envelope.canopy_m` in `story.claims` only

**How we broke it:** Renamed key `envelope.canopy_m` to `envelope.canopy_renamed` inside `story.claims` while leaving `story.anchor` and `b3.claims` pointing to `envelope.canopy_m`.

**What we saw:**
- CLI (`node tools/vectors.mjs`, exit 1):
  - `story.anchor "envelope.canopy_m" is not in claims`
  - `printed claim "envelope.canopy_m" is not defined`
  - `orphan claim "envelope.canopy_renamed" is not referenced by any beat`
- Browser: refused before entering any canvas painter and printed all three exact key diagnostics in `#attrib`.

**What fixed it:** Restored key `envelope.canopy_m` in `story.json`.

**What we changed so it cannot happen again:** Both orphan detection and undefined-reference detection live in `src/engine.js` `auditClaims()` and are tested by `tests/boundary.mjs` (assertions 5c and 5e).

---

## The five-minute cold-start drill

Executed on `2026-12-17` by launching a fresh zero-context research session (`P10 Cold Start Stranger Drill`) pointed strictly at `context/ANTI_AMNESIA.md` with no prior conversation context:

| date | who ran it | claim named | port named | phase named | probe |
|---|---|---|---|---|---|
| `2026-12-17` | Fresh zero-context agent session (witnessed by Bahar & Sude) | `envelope.canopy_m = 18.4 m` (`Measured street trees and building edges, 12 blocks`) | `5414` (`localhost:5414`) | `P10` (`P00–P09 done`, `P10 next`) | `12/12 PASS` (exit `0`) |
