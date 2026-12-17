# docs/AUDIT.md

Independent accessibility & completeness audit for **Case 14 — Six Floors of Sky**, completed on `2026-12-17`.
- **P09 driver:** Wanqing Xie (`2641728`)
- **Independent auditor:** Zehra Bahar Çiçek (`2606523`) — opened the page and verified all four passes without relying on prior assumptions.

---

## Pass one — the text route only (`#story-text`)

Opened `http://localhost:5414/` with `prefers-reduced-motion: reduce` and via the `Read as text` toggle, read once without looking at the scroll stage:

| question | answer |
|---|---|
| what is the claim? | `18.4 m` measured street canopy (`envelope.canopy_m`), corresponding to `0.767` of the `24.0 m` street width (`envelope.street_m`), with a `30 m` facade casting a `10.3 m` shadow at June noon (`71 deg`, `39.9 N`). |
| what is the unit? | `m` (metres) for canopy, street width, and shadow; `ratio` for canopy share; `deg` for solar altitude. |
| where does the source line say it came from? | `Measured street trees and building edges, 12 blocks` (and `30 m / tan(71 deg) at 39.9 N, 21 June 12:00` for the shadow consequence). |
| what does the last beat answer? | Beat 6 (*Coda*): *"Sky is a shared resource with a private price."* — directly answers *"What does one more floor take from the street?"* |
| is there a counter-argument, and what is it? | Yes, in its own labelled section: density adds housing near transit and June noon shade (`10.3 m`) cools hot summers at `39.9 N`; answered by showing June noon (`71 deg`) is the shortest shadow of the year while December casts `59.8 m` across the `24.0 m` street. |

---

## Pass two — motion on, sound off, keyboard only

Mouse unplugged (verified via CDP `Input.dispatchKeyEvent` Tab / Enter / Escape):

| check | result |
|---|---|
| the first Tab reaches the skip link | **PASS** — active element is `A.skip` (`Skip the animation and read the story`), slides cleanly into view at `top: 1rem` with `2px solid #63C594` outline. |
| the skip link reaches the text route | **PASS** — pressing `Enter` on `.skip` unhides `#story-text` (`hidden: false`) and moves focus into `#story-text` (`tabindex="-1"`). *(Bug found and fixed in P09: previously `.skip` only jumped the hash while `#story-text` remained `hidden`.)* |
| every interactive control is reachable | **PASS** — `.skip`, `#text-toggle` (`Read as text`), `#text-back` (`Back to the scroll`), plus `ArrowDown`/`ArrowUp`/`PageDown`/`PageUp` beat navigation. |
| focus is always visible | **PASS** — `2px solid #63C594` (`9.36:1` contrast) on `.skip:focus`, `.ghost:focus-visible`, and `.text-route:focus`. |
| Escape returns from the text route to the scroll | **PASS** — pressing `Escape` closes `#story-text` (`hidden: true`), restores `.stage`, and returns keyboard focus to `#text-toggle`. |
| nothing traps the focus | **PASS** — verified full loop `Tab -> Enter -> Tab (#text-back) -> Escape (#text-toggle)`. |

---

## Pass three — 375 px, one thumb

Verified via headless Chrome CDP mobile emulation (`375x780`, `deviceScaleFactor: 2`):

| check | result |
|---|---|
| no horizontal scroll | **PASS** — `scrollWidth === innerWidth` (`overflow: false`) on both scroll stage (`375/375`) and `#story-text` (`overflow: false`). |
| the chapter title does not clip | **PASS** — wraps cleanly with `text-wrap: balance` and `overflow-wrap: break-word` even down to `320 px`. |
| the claim is legible without zoom | **PASS** — `18.4 m` renders in display face (`--t-display`) at `9.36:1` contrast (`docs/screenshots/06_mobile.png`). |
| the text route is usable one-handed | **PASS** — single-column `66 ch` max measure, generous tap target on `Back to the scroll`. |
| the six captures at 375 px / 1440 px are readable | **PASS** — `01_open.png` through `06_mobile.png` verified side by side. |

---

## Pass four — the numbers (`story.json` vs rendered page)

Compared `story.json` against rendered stage and `#story-text` (automated check returned `missingClaims: []`):

| printed on the page | claim key | value matches | unit matches | source present |
|---|---|---|---|---|
| `18.4 m` | `envelope.canopy_m` | yes | yes | yes (`Measured street trees and building edges, 12 blocks`) |
| `24.0 m` | `envelope.street_m` | yes | yes | yes (`Measured street cross-sections, 12 blocks`) |
| `0.767 ratio` | `envelope.canopy_ratio` | yes | yes | yes (`Derived: 18.4 m canopy / 24.0 m street width; arithmetic in docs/HANDCHECK.md`) |
| `71 deg` | `solar.june_altitude_deg` | yes | yes | yes (`Solar geometry at 39.9 N latitude, 21 June 12:00`) |
| `10.3 m` | `envelope.shadow_m` | yes | yes | yes (`30 m / tan(71 deg) at 39.9 N, 21 June 12:00`) |
| `59.8 m` | `envelope.winter_shadow_m` | yes | yes | yes (`Derived: 30 m / tan(26.66 deg) at 39.9 N, 21 December 12:00`) |

---

## Contrast verification (computed WCAG 2.1 ratios)

| pair | foreground | background | ratio | target | result |
|---|---|---|---|---|---|
| primary text | `#F2EDE4` | `#0C0A08` | `16.95:1` | `>= 4.5:1` | PASS |
| secondary body / lede | `#B5AEA2` | `#0C0A08` | `8.98:1` | `>= 4.5:1` | PASS |
| mono captions / footer | `#938C80` | `#0C0A08` | `5.93:1` | `>= 4.5:1` | PASS |
| accent claim & focus ring | `#63C594` | `#0C0A08` | `9.36:1` | `>= 3.0:1` (`>= 4.5:1`) | PASS |
| active button text | `#0C0A08` | `#63C594` | `9.36:1` | `>= 4.5:1` | PASS |

## The verdict

**PASS** — All four audit passes hold cleanly without pointer, without motion, and at `375 px`. Every printed number and source in both the scroll stage and `#story-text` traces directly to `story.json` via `formatClaim()`.

**What was fixed in P09 and what remains before P11:**
1. **Fixed in P09:** Wired `.skip` click handler and `#story-text` `tabindex="-1"` so keyboard `Tab -> Enter` immediately opens and focuses `#story-text`, and `Escape` restores focus to `#text-toggle`.
2. **Next (P10):** Execute the five deliberate failure drills (`docs/RECOVERY.md`) and run a fresh cold-start session against `context/ANTI_AMNESIA.md`.
3. **Final (P11):** Re-freeze screenshots after P08/P09 polish and verify `node tools/probe.mjs .` passes `12/12` on a clean Git clone.
