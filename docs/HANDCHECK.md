# docs/HANDCHECK.md

Status: **NOT_RUN** (scheduled for P07).

## The claim under test

- Anchor claim: `envelope.canopy_m` = `18.4 m` (`digits: 1`)
- Printed on the page as: **18.4 m**
- Source line: `Measured street trees and building edges, 12 blocks`
- Associated derived claims: `envelope.street_m` (`24.0 m`), canopy-to-width ratio (`c / w`), and `envelope.shadow_m` (`10.3 m`, 30 m facade at `71 deg` solar altitude, `39.9 N`, 21 June noon).

## Method A — Zehra Bahar Çiçek (forward arithmetic)

Status: `NOT_RUN` (to be completed in P07).

## Method B — Sudenur Yılmaz (independent second method)

Status: `NOT_RUN` (to be completed in P07).

## Method C — Wanqing Xie (reverse reconstruction & seasonal cross-check)

Status: `NOT_RUN` (to be completed in P07).

## What the page must show

- Value: `18.4`
- Unit: `m`
- Source line: `Measured street trees and building edges, 12 blocks`
- Shadow geometry inputs: `date`, `hour`, `latitude = 39.9 N`, `facade_m = 30`, `solar_altitude_deg = 71`
