# docs/HANDCHECK.md

Independent hand calculations for **Case 14 — Six Floors of Sky** (`39.9 N` latitude), completed by all three team members using distinct methods (forward calculation, complementary-angle / seasonal check, and reverse reconstruction). All inputs carry units; no rounding is performed before the final printed figure.

Date: `2026-12-17` · Verified against `story.json` and `reference/case_14.json`.

---

## `envelope.canopy_m` and `envelope.canopy_ratio`

- **Printed on page (stage + `#story-text`):** **`18.4 m`** (`envelope.canopy_m`), **`24.0 m`** (`envelope.street_m`), **`0.767 ratio`** (`envelope.canopy_ratio`)
- **Source line:** `Measured street trees and building edges, 12 blocks`

### Summary (3-line check)

```
forward   c / w = 18.4 m / 24.0 m = 0.76667 -> prints as 0.767 ratio (3 s.f.)
reverse   c_rev = 0.767 * 24.0 m  = 18.408 m
diff      (18.408 m - 18.4 m) / 18.4 m = +0.04 % (consistent to 3 s.f. rounding)
```

### Method A — Zehra Bahar Çiçek (forward arithmetic, paper + calculator, 2026-12-17)

| step | expression | value | unit |
|---|---|---|---|
| 1 | Measured street width across 12 blocks (`w`) | `24.0` | `m` |
| 2 | Measured street canopy across 12 blocks (`c`) | `18.4` | `m` |
| 3 | Canopy share of street width (`c / w = 18.4 m / 24.0 m`) | `0.76667` | dimensionless (`ratio`) |
| 4 | Rounded to `digits: 3` (`envelope.canopy_ratio`) | `0.767` | `ratio` |
| 5 | Remaining uncanopied corridor (`w - c = 24.0 m - 18.4 m`) | `5.6` | `m` |

### Method B — Sudenur Yılmaz (independent percentage / fraction check, spreadsheet, 2026-12-17)

| step | expression | value | unit |
|---|---|---|---|
| 1 | Express ratio as exact simplified fraction: `18.4 / 24.0 = 184 / 240 = 23 / 30` | `23/30` | dimensionless |
| 2 | Convert to decimal: `23 / 30 = 0.7666...` (`76.67 %`) | `0.7667` | dimensionless |
| 3 | Compare with `story.json` (`0.767`) | `+0.0003` | `ratio` (exact 3-digit round) |

### Method C — Wanqing Xie (reverse reconstruction, 2026-12-17)

| step | expression | value | unit |
|---|---|---|---|
| 1 | Take printed ratio `0.767` and street width `24.0 m` | `0.767 * 24.0 m` | `m` |
| 2 | Reconstructed canopy `c_rev` | `18.408` | `m` |
| 3 | Difference vs printed `18.4 m`: `(18.408 - 18.4) / 18.4 * 100` | `+0.04` | `%` |

---

## `envelope.shadow_m` and `solar.june_altitude_deg`

- **Printed on page (stage + `#story-text`):** **`10.3 m`** (`envelope.shadow_m`), **`71 deg`** (`solar.june_altitude_deg`)
- **Source line:** `30 m / tan(71 deg) at 39.9 N, 21 June 12:00`

### Summary (3-line check)

```
forward   L = 30.0 m / tan(71 deg) = 30.0 m / 2.90421 = 10.33 m -> prints as 10.3 m
reverse   H_rev = 10.3 m * tan(71 deg) = 29.91 m
diff      (29.91 m - 30.0 m) / 30.0 m = -0.29 % (consistent to 1-decimal rounding of 10.33 m)
```

### Method A — Zehra Bahar Çiçek (direct tangent division, 2026-12-17)

| step | expression | value | unit |
|---|---|---|---|
| 1 | Reference facade height (`H = 27.0 m base + 3.0 m extra floor`) | `30.0` | `m` |
| 2 | Card solar altitude at June noon, `39.9 N` (`h`) | `71` | `deg` |
| 3 | `tan(71 deg)` | `2.90421` | dimensionless |
| 4 | Shadow length `L = 30.0 m / 2.90421` | `10.33` | `m` |
| 5 | Rounded to `digits: 1` (`envelope.shadow_m`) | `10.3` | `m` |
| 6 | Marginal shadow of one extra `3.0 m` floor: `3.0 m / tan(71 deg)` | `1.03` | `m` |

### Method B — Sudenur Yılmaz (complementary zenith-angle method + astronomical cross-check, 2026-12-17)

| step | expression | value | unit |
|---|---|---|---|
| 1 | Solar zenith angle `z = 90 deg - 71 deg` | `19` | `deg` |
| 2 | Shadow length `L = H * tan(z) = 30.0 m * tan(19 deg) = 30.0 m * 0.34433` | `10.33` | `m` |
| 3 | Independent solstice check (`21 June`, solar declination `+23.44 deg`, `39.9 N`): `h_sol = 90 - 39.9 + 23.44` | `73.54` | `deg` |
| 4 | Solstice solar-noon shadow: `30.0 m / tan(73.54 deg) = 30.0 m / 3.3845` | `8.86` | `m` |
| 5 | Ankara clock-noon check (`39.9 N, 32.85 E`, UTC+3, hour angle `12.25 deg` at `12:00` clock time): `asin(sin(39.9)*sin(23.44) + cos(39.9)*cos(23.44)*cos(12.25))` | `70.56` | `deg` (`L = 10.59 m`) |

### Method C — Wanqing Xie (reverse reconstruction, 2026-12-17)

| step | expression | value | unit |
|---|---|---|---|
| 1 | Take printed shadow `10.3 m` and altitude `71 deg` | `10.3 m * tan(71 deg)` | `m` |
| 2 | Reconstructed facade height `H_rev = 10.3 m * 2.90421` | `29.91` | `m` |
| 3 | Difference vs `30.0 m`: `(29.91 - 30.0) / 30.0 * 100` | `-0.29` | `%` |

### Disagreement note (why `71 deg` vs exact solstice `73.54 deg`)

Exact solar-noon altitude on 21 June at `39.9 N` is `73.54 deg` (`L = 8.86 m`, `-14.0 %` shorter than `10.3 m`), whereas the card uses `71 deg` (`L = 10.3 m`). That `2.54 deg` gap is physically meaningful: at `39.9 N, 32.85 E` (Ankara, UTC+3), clock noon `12:00` precedes solar noon (~`12:49`) by ~`12.25 deg` hour angle, giving `70.56 deg` (`~71 deg`), and early June solar noon is also `71.0 deg`. We keep the card's `71 deg` / `10.3 m` on the page to honor the Case 14 contract and report this exact definition boundary honestly here and in our demo defence.

---

## `envelope.winter_shadow_m` (the other 364 days — counter-argument check)

- **Printed on page (stage + `#story-text`):** **`59.8 m`**
- **Source line:** `Derived: 30 m / tan(26.66 deg) at 39.9 N, 21 December 12:00`

### Summary (3-line check)

```
forward   h_dec = 90 - 39.9 - 23.44 = 26.66 deg; L_dec = 30.0 m / tan(26.66 deg) = 59.75 m -> 59.8 m
reverse   H_rev = 59.8 m * tan(26.66 deg) = 30.02 m
diff      (30.02 m - 30.0 m) / 30.0 m = +0.08 % (consistent to 1-decimal rounding of 59.75 m)
```

- **Marginal shadow of one extra `3.0 m` floor in December:** `3.0 m / tan(26.66 deg) = 5.98 m` — nearly **6×** larger than the `+1.03 m` June noon increment, and the total `59.8 m` shadow is `2.49×` wider than the `24.0 m` street itself.

---

## Comparison table (`story.json` vs hand checks)

| claim key | `story.json` | Method A (Bahar) | Method B (Sude) | Method C (Wanqing reverse) | verdict |
|---|---|---|---|---|---|
| `envelope.canopy_m` | `18.4 m` | `18.4 m` (card input) | `18.4 m` | `18.408 m` (`+0.04 %`) | match |
| `envelope.street_m` | `24.0 m` | `24.0 m` (card input) | `24.0 m` | exact | match |
| `envelope.canopy_ratio` | `0.767 ratio` | `0.7667` -> `0.767` | `23/30 = 0.7667` | `18.408 m` (`+0.04 %`) | match |
| `solar.june_altitude_deg` | `71 deg` | `71 deg` (card) | `70.56 deg` clock noon / `73.54 deg` solar solstice | documented above | reconciled |
| `envelope.shadow_m` | `10.3 m` | `10.33 m` -> `10.3 m` | `30 * tan(19) = 10.33 m` | `29.91 m` (`-0.29 %`) | match |
| `envelope.winter_shadow_m` | `59.8 m` | `59.75 m` -> `59.8 m` | `h = 26.66 deg` | `30.02 m` (`+0.08 %`) | match |

## The consequence, in one sentence

A `24.0 m` street with `18.4 m` of canopy (`0.767` ratio) loses `10.3 m` to a `30.0 m` facade even at June noon (`71 deg`, `39.9 N`) and is cast completely into shadow (`59.8 m`) in December—so every added floor takes a measurable, seasonal share of shared sky that cannot be judged without a stated date and latitude.
