# context/LEDGER.md

## Template

```
## YYYY-MM-DD  the decision, in one line

Chosen:    what we did
Rejected:  the alternative, and why it lost
Because:   the evidence, reference, or constraint that decided it
Undo cost: low / medium / high — and when it becomes high
```

---

## 2026-12-17  geometric section and shadow sweep, not atmospheric illustration

Chosen: follow *The New York Times — Mapping the Shadows* by drawing a single true-scale metric street section (`24.0 m` width, `18.4 m` canopy) with a deterministic solar shadow polygon computed from `story.json` (`date`, `hour`, `latitude: 39.9 N`, `solar_altitude_deg`, `facade_m`).

Rejected: *Firewatch*-style atmospheric horizon illustration and 3D extruded city blocks. They look cinematic at first glance, but they hide the actual trigonometry (`L = H / tan(h)`) and make it impossible to verify whether a `30 m` facade really casts a `10.3 m` shadow.

Because: the Case 14 card specifies "A section with a sun path and a shadow sweep at a fixed hour" and warns that the trap is "Drawing shadows with no date and no latitude."

Undo cost: low in P00; high after P02 once the section geometry and painters are implemented.

---

## 2026-12-17  date, hour, and latitude live in story.json and render inside the frame

Chosen: store `date`, `hour`, `latitude`, `solar_altitude_deg`, and `solar_azimuth_deg` as structured scene data in `story.json`, and draw the `date / hour / 39.9 N` stamp in `0.58 rem` monospace inside the bottom-left corner of the drawing frame on every shadow beat.

Rejected: hardcoding a fixed shadow angle in `src/app.js` or placing the date only in a prose caption outside the drawing. That allows the drawing and caption to drift apart and turns the shadow into decoration rather than a live geometric consequence.

Because: the Case 14 studio page specifically requires that changing `hour` in `story.json` moves the shadow polygon without moving the street section, and makes unlabelled shadows the card's primary failure mode.

Undo cost: low before P02; medium after P06 captures.

---

## 2026-12-17  three-member team rotation with probe-compliant folder name

Chosen: record all three team members (Zehra Bahar Çiçek `2606523`, Sudenur Yılmaz `2607042`, Wanqing Xie `2641728`) with a balanced 4-driver / 4-reviewer rotation across all 12 phases in `docs/TEAM.md` and `README.md`, while naming the repository folder `CRP445_SCROLL_14_Cicek_2606523_Yilmaz_2607042` (two ASCII `Surname_ID` pairs).

Rejected: putting three `Surname_ID` pairs or non-ASCII Turkish letters (`Ç/ı`) into the folder name, or editing `tools/probe.mjs` to relax Check 1. Modifying the checker would violate test integrity, and a three-name folder fails the automated regex `^CRP445_SCROLL_(\d{2})_[A-Za-z-]+_\d{5,10}_[A-Za-z-]+_\d{5,10}$` on the marker's copy of `probe.mjs`.

Because: Check 1 is part of the 40-point deterministic grade (`probe.mjs` must remain unmodified and pass cleanly), while `docs/TEAM.md` is read by the human marker for team attribution.

Undo cost: low (a folder rename at handover if the instructor specifies an alternate three-student pattern).

---

## 2026-12-17  one fluid five-size type scale instead of a mobile stylesheet fork

Chosen: define three local faces (sans display, serif text, monospace technical labels), five fluid CSS custom-property sizes (`--t-display`, `--t-h2`, `--t-lede`, `--t-body`, `--t-mono`), two weights (`300`, `600`), one Cities-and-movement accent (`#63C594`, 9.36:1 contrast on `#0C0A08`) reserved for the anchor claim on `b3` and the active scroll indicator, and a single fluid horizontal gutter (`--gutter: max(clamp(1rem, 3.2vw, 3.4rem), calc((100vw - 84rem) / 2))`) plus `0.58 rem` mono date/hour stamp inside the drawing frame.

Rejected: a `@media (max-width: 640px)` stylesheet overriding every font size and layout rule separately, and the starter's `--ink-faint: #6E6A63` caption colour (which failed WCAG 4.5:1 on small text). Replaced with `#938C80` (`5.93:1` on `#0C0A08`).

Because: the Studio Guide P04 rule forbids a second mobile layout that drifts by P06, and verified CDP captures at `320`, `375`, `768`, `1440`, and `2560 px` confirm `scrollWidth <= innerWidth` and an intact sun path at `375 px` without any font-size media query.

Undo cost: medium after P06 captures.

---

## 2026-12-17  zero number tweening and reduced-motion as a full second consumer

Chosen: render every claim number (`18.4 m`, `24.0 m`, `10.3 m`, etc.) in one frame (`0 ms`, `transition: none`), keep chapter heading motion at `320 ms` (`<= 600 ms`), and serve the full six-beat story + counter-argument + claims table via `#story-text` whenever `prefers-reduced-motion: reduce` is enabled.

Rejected: a counting-up number animation from `0.0` to `18.4 m` (which looks smooth in demos) and a frozen-stage reduced-motion fallback stating "animations disabled". A mid-tween counter prints false intermediate figures (`11.2 m` for several frames), and a frozen stage hides the argument from readers who need reduced motion.

Because: every printed figure must be true on every frame (`docs/evidence/P05_motion.md`), and CDP verification under `prefers-reduced-motion: reduce` confirms `#story-text` renders the identical argument, numbers, counter-argument, and sources.

Undo cost: none (removes decorative animation code).
