# P05 — Motion Table & Reduced-Motion Verification (Case 14)

Every movement on the page must answer one of three questions: **where am I**, **how big is it**, or **what changed**. No transition exceeds `600 ms` unless directly bound to scroll position. Claim numbers never tween.

## Motion table (9 rows, including 3 explicit "nothing moves" rows)

| # | element | distance / range | duration | easing | question it answers |
|---|---|---|---|---|---|
| 1 | `b0` Cold open right facade | `18.0 m -> 27.0 m` | scroll-driven (`b0` local `0..1`) | `easeOutExpo` | what changed (before vs after one building) |
| 2 | `b1` The section facades & street | `0% -> 100%` height & rule | scroll-driven (`b1` local `0..1`) | `smoothstep` | how big is it (`24.0 m` street vs facade height) |
| 3 | `b2` The sun marker along arc | `18 deg -> 71 deg` solar arc | scroll-driven (`b2` local `0..1`) | `smoothstep` | where am I (solar elevation at `39.9 N`, `21 June 12:00`) |
| 4 | `b4` The trade extra floor + shadow | `+3.0 m` floor (`27 -> 30 m`), shadow `0 -> 10.3 m` | scroll-driven (`b4` local `0..1`) | `smoothstep` | how big is it (consequence of one more floor) |
| 5 | Chapter heading transition | `8 px` upward + opacity | `320 ms` | `cubic-bezier(.22,.61,.36,1)` | what changed (entered a new beat) |
| 6 | Chapter rail progress meter (`#rail-fill`) | `0% -> 100%` of `5 rem` bar | scroll-driven (`progress 0..1`) | linear | where am I in the scroll |
| 7 | **Anchor claim number (`18.4 m`) and all claim values** | **none** | **`0 ms`** | **none** | **nothing moves — printed numbers appear at exact value in one frame; never tweened** |
| 8 | **Chapter rail container, masthead, drawing frame, footer** | **none** | **`0 ms`** | **none** | **nothing moves — fixed reference frame so geometry comparisons stay honest** |
| 9 | **`b5` Coda (section + final shadow)** | **none** | **`0 ms`** | **none** | **nothing moves — deliberate stillness for the closing verdict** |

## What was cut as decoration

- Continuous idle `performance.now()` pulse/drift animations from the starter (`tape` halo pulse and `drift` particles): cut in P02 because they moved while the reader was not scrolling and broke deterministic captures.
- Number count-up / rolling counter tween: explicitly rejected (`LEDGER.md`), because a mid-tween number is a false number.
- Fade-in on initial boot (`prevIndex === -1`): cut so frame 1 is immediately sharp.

## Reduced-motion route (`prefers-reduced-motion: reduce`)

- `styles/stage.css` collapses `.spacer`, hides `#scene` and `.rail`, disables all CSS transition/animation durations (`0.01ms`), and exposes `#story-text`.
- `src/app.js` detects `matchMedia('(prefers-reduced-motion: reduce)').matches` at boot and on preference change, immediately activating the full `#story-text` printed route generated from `story.json` via `formatClaim()` and `interpolateClaims()`.
- Verified via headless Chrome CDP (`Emulation.setEmulatedMedia` -> `prefers-reduced-motion: reduce`) at `1440x900`: `#story-text` is visible (`textHidden: false`), contains all 6 beats in order, all 6 claims (`18.4 m`, `24.0 m`, `0.767 ratio`, `71 deg`, `10.3 m`, `59.8 m`), the counter-argument and answer, all sources, and the solar frame stamp (`21 June, 12:00, 39.9 N`).
