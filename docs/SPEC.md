# docs/SPEC.md

## Identity

| field | value |
|---|---|
| case | 14 |
| title | Six Floors of Sky |
| family | Cities and movement |
| port | localhost:5414 |
| question | What does one more floor take from the street? |

## The dataset

Building envelopes, street widths, and the solar geometry that decides a view.

Derived figures are allowed (`envelope.street_m = 24.0 m`, canopy-to-width ratio `18.4 / 24.0 = 0.767`, and `envelope.shadow_m = 10.3 m` at `71 deg` solar altitude, `39.9 N`, 21 June noon for a `30 m` facade). A second source is not allowed. If a number needs a source the card does not name, it does not go on the page.

## The anchor claim

| field | value |
|---|---|
| key | `envelope.canopy_m` |
| value | `18.4` |
| unit | `m` |
| digits | `1` |
| label | `measured street canopy` |
| source | `Measured street trees and building edges, 12 blocks` |

## Derived claims on the card

| key | value | unit | digits | beat | source |
|---|---|---|---|---|---|
| `envelope.street_m` | `24.0` | `m` | `1` | `b1` (The section) | `Measured street cross-sections, 12 blocks` |
| `solar.june_altitude_deg` | `71` | `deg` | `0` | `b2` (The sun) | `Solar geometry at 39.9 N latitude, 21 June 12:00` |
| `envelope.canopy_ratio` | `0.767` | `ratio` | `3` | `b3` (The number) | `Derived: 18.4 m canopy / 24.0 m street width; arithmetic in docs/HANDCHECK.md` |
| `envelope.shadow_m` | `10.3` | `m` | `1` | `b4` (The trade) | `30 m / tan(71 deg) at 39.9 N, 21 June 12:00` |
| `envelope.winter_shadow_m` | `59.8` | `m` | `1` | `b4` (The trade) | `Derived: 30 m / tan(26.66 deg) at 39.9 N, 21 December 12:00` |

## The six beats

| # | id | name | share | start | end | the line |
|---|---|---|---|---|---|---|
| 1 | `b0` | Cold open | 13 % | 0.00 | 0.13 | A view before and after one building. |
| 2 | `b1` | The section | 20 % | 0.13 | 0.33 | Street width against facade height. |
| 3 | `b2` | The sun | 18 % | 0.33 | 0.51 | Elevation by hour, by season. |
| 4 | `b3` | The number | 17 % | 0.51 | 0.68 | Eighteen point four metres of canopy. |
| 5 | `b4` | The trade | 18 % | 0.68 | 0.86 | One more floor costs somebody's afternoon. |
| 6 | `b5` | Coda | 14 % | 0.86 | 1.00 | Sky is a shared resource with a private price. |

The shares sum to `1.000` (`0.13 + 0.20 + 0.18 + 0.17 + 0.18 + 0.14 = 1.00`) and the spans are contiguous.

## The card's three vectors

| progress | expected beat |
|---|---|
| 0.00 | 0 |
| 0.45 | 2 |
| 1.00 | 5 |

## Our own boundary case (to verify in P03 and P07)

- Progress boundary: `0.5099 -> beat 2` (*The sun*), `0.51 -> beat 3` (*The number*).
- Geometry boundary: `facade_m = 30.0`, `solar_altitude_deg = 45` -> `shadow_m = 30 / tan(45 deg) = 30.0 m`.

## The legal scene

A section with a sun path and a shadow sweep at a fixed hour. Date, hour, and latitude (`39.9 N`) are stored as data in `story.json` and printed in monospace inside the drawing frame.

## The trap

Drawing shadows with no date and no latitude.

## What is ours

- the scene's execution, within the legal technique (following *Mapping the Shadows*, rejecting *Firewatch*)
- the type system: scale, measure, weight, one accent colour
- the pacing inside each beat
- the counter-argument (density/housing supply and summer cooling vs. winter solstice shadow at `39.9 N`) and closing defence
- everything at 375 px
