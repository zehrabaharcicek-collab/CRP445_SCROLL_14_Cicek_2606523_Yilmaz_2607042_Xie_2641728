# Case 14 — Six Floors of Sky

A scroll-driven data story for CRP445 (METU Department of City and Regional Planning), built by a three-member team:
- **Zehra Bahar Çiçek** (`2606523`, `@zehrabaharcicek-collab`)
- **Sudenur Yılmaz** (`2607042`, `@sudenurylmz61-art`)
- **Wanqing Xie** (`2641728`, `@xiewanqing2004`)

**The question.** What does one more floor take from the street?

**The claim.** `envelope.canopy_m` = `18.4 m` (Measured street trees and building edges, 12 blocks; `24.0 m` street width, canopy-to-width ratio `0.767`).

## Run it

```
node tools/serve.mjs        # http://localhost:5414
node tools/vectors.mjs      # the card's three vectors
node tools/probe.mjs .      # the twelve checks
```

## Read it

`docs/SPEC.md` is the card's boundary. `context/PLAN.md` says where we are.
`context/ANTI_AMNESIA.md` says what to read if you are new. `docs/TEAM.md` records our three-person rotation and doors used.

## The rule we do not break

Every number printed on the page comes from `story.json` through `formatClaim()`. There is no second path, and `tools/probe.mjs` check nine knows if there were.
