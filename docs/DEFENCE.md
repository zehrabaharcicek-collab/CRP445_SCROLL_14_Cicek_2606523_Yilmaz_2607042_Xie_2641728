# docs/DEFENCE.md — Four-Minute Demo & Live-Edit Playbook

**Case 14 — Six Floors of Sky** · `http://localhost:5414` (runs 100 % offline)
**Team:** Zehra Bahar Çiçek (`2606523`) · Sudenur Yılmaz (`2607042`) · Wanqing Xie (`2641728`)

---

## The four minutes (no notes)

| time | speaker | what happens |
|---|---|---|
| **0:00 – 0:40** | **Zehra Bahar Çiçek** | **The claim in one sentence (before scrolling):** *"Across twelve measured blocks on a `24.0 m` street, street canopy averages `18.4 m` — `0.767` of the street width — and adding one floor to a `30 m` facade casts a `10.3 m` shadow even at June noon (`71 deg`, `39.9 N`)."* |
| **0:40 – 1:30** | **Zehra Bahar Çiçek** | **Silent scroll:** Scroll slowly at reading speed from `b0` (*Cold open*) through `b1` (*The section*), `b2` (*The sun*), to `b3` (*The number*, `18.4 m`). Stop on `b3`. |
| **1:30 – 2:20** | **Zehra Bahar Çiçek** | **The counter-argument:** Scroll to `b4` (*The trade*). State out loud: density planners and developers rightly argue an extra floor adds transit-adjacent housing and June noon shade cools hot summers at `39.9 N`. Our answer: June noon (`71 deg`) is the *best-case shortest shadow*; in December (`26.66 deg`), the same `30 m` facade casts `59.8 m` across the entire `24.0 m` street — so height is a seasonal public trade-off that must always declare its date and latitude. |
| **2:20 – 3:20** | **Sudenur Yılmaz** | **The live edit:** The marker picks one of the six edits below. Make the edit in `story.json` (agent closed), reload `http://localhost:5414`, and show BOTH the scroll stage AND `#story-text` (`Read as text`) updating together. |
| **3:20 – 3:50** | **Wanqing Xie** | **The hand check in one sentence:** *"`18.4 m / 24.0 m = 0.767` (reverse: `0.767 × 24.0 = 18.408 m`, `+0.04 %`); `30.0 m / tan(71°) = 10.33 m` -> `10.3 m` (reverse: `10.3 × tan(71°) = 29.91 m`, `-0.29 %`). And we noted that exact 21 June solar noon at `39.9 N` is `73.54°` (`8.86 m`), while `12:00` Ankara clock noon (UTC+3) gives `70.56° ≈ 71°`."* |
| **3:50** | **All** | **Stop. Do not summarise.** Open for jury questions. |

---

## Rehearsed playbook for all six live edits

1. **Change anchor claim's value** (`story.json` -> `claims["envelope.canopy_m"].value`, e.g., `18.4` -> `14.0`):
   - Reload: on `b3`, the display counter (`14.0 m`), the emerald canopy column width, the dimension label, AND the `#story-text` beat + claims table all update together because all four read `story.json` via `formatClaim()`.
2. **Change anchor claim's source** (`story.json` -> `claims["envelope.canopy_m"].source`):
   - Reload: both the bottom `.attrib` source line on `b3` and the `<em>` source line inside `#story-text` update immediately. If emptied, `auditClaims()` refuses to start and names `claim envelope.canopy_m: no source`.
3. **Change one beat's `line`** (`story.json` -> `beats[i].line`):
   - Reload: both `.lede` on the scroll stage and the numbered `<ol id="text-beats">` list in `#story-text` print the new sentence.
4. **Change one beat's `scene`** (`story.json` -> `beats[4].scene.hour`: `"12:00"` -> `"15:00"` or `solar_altitude_deg`: `71` -> `45`):
   - Reload: on `b4` (*The trade*), the frame stamp updates (`21 JUNE · 15:00 · 39.9 N`) and ONLY the shadow polygon sweeps across the street while the architectural street section stays fixed.
5. **Toggle reduced-motion preference** (OS setting or DevTools `prefers-reduced-motion: reduce`):
   - Reload: `.stage` hides and `#story-text` renders the complete six-beat story, counter-argument, all six claims, sources, and solar frame metadata with zero motion.
6. **Rename a claim key in `story.claims` only** (e.g., `envelope.canopy_m` -> `envelope.canopy_test`):
   - Reload: `auditClaims()` catches the mismatch before any painter runs and displays the exact missing key name (`story.anchor "envelope.canopy_m" is not in claims`, `printed claim "envelope.canopy_m" is not defined`, `orphan claim "envelope.canopy_test" is not referenced by any beat`).

---

## The two jury questions, rehearsed

1. **Card jury question — *"Your shadow needs a date. Why that date, and what does the page say about the other 364 days?"***
   - *Answer:* We chose **21 June at 12:00 (`39.9 N`)** because it is the **best-case minimum shadow** of the year (`71°`, `10.3 m`). If even the shortest noon shadow takes `10.3 m` of a `24.0 m` street, every other day and afternoon hour takes more. In `b2` (*The sun*), the dashed winter solstice reference line (`26.7°`) and in `b4` (*The trade*) the derived December noon figure (`59.8 m`, `2.49×` the street width) show what happens on the other end of the year.

2. **Universal jury question — *"Your number is `18.4 m`. What would change if it were `2X` (`36.8 m`)?"***
   - *Answer:* On a `24.0 m` street, `36.8 m` of canopy is physically impossible (`c / w = 1.533 > 1.0`) unless the street right-of-way itself widened past `36.8 m`. Beat 3 (*The number*) would immediately expose that contradiction, and the argument would shift from *"how much sky one extra floor takes from a `24.0 m` street"* to *"how wide an avenue must be before six-storey envelopes stop dominating the sky view."*
