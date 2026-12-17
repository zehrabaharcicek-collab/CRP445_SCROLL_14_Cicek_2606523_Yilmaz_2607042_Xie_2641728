# P00 setup protocol for Case 14 -- Six Floors of Sky

## Our decision to defend

We will build a single true-scale architectural street section (`24.0 m` street width, opposing facades, `18.4 m` measured street canopy) where the shadow polygon is computed deterministically from solar parameters stored in `story.json` (`39.9 N` latitude, `21 June`, `12:00` noon, `71 deg` solar altitude, `30 m` facade -> `10.3 m` shadow) rather than illustrated by hand. Following *The New York Times — Mapping the Shadows* (single-parameter geometric shadow sweep) and explicitly rejecting *Firewatch* (atmospheric illustration), we will cut 3D extruded buildings, photographic street imagery, decorative sky gradients, and any unlabelled shadow drawn without an explicit date, hour, and latitude printed inside the drawing frame.

Copy this file into your student repository as `SETUP_PROMPT.md`, then add one
paragraph of your own before you run it: the decision you intend to defend. The
course package stays in a separate folder. The assistant runs this as a
conversation inside your repository.

## 1. Interview, with the repository held read-only

Ask one question per reply, then wait for the answer. Do not infer a person, a
source, a test or an approval from the files. If an answer is unresolved, record
exactly which claim is blocked.

1. **team** -- who are the two students, and who drives first?
2. **tool** -- which assistant and which environment (IDE, CLI, desktop app)?
3. **claim** -- in your own words, what does `envelope.canopy_m` measure, and why
   does it matter to the question: What does one more floor take from the street?
4. **dataset** -- which part of the named dataset will you actually read, and
   which part will you quote from the card?
5. **scene** -- the card permits this technique: *A section with a sun path and a shadow sweep at a fixed hour.*. How will you
   execute it, and what will you cut?
6. **boundary** -- name your own test case: input, expected result, and the
   independent way you will check it.
7. **rejection** -- which malformed input should the page refuse, and what
   remains visible when it does?
8. **counter-argument** -- what is the strongest objection to your claim, and who
   would make it?

Summarise the eight answers and the destination paths. **Pause for explicit
approval** before creating any file. If files appear before you have answered all
eight, stop and start again.

## 2. Create the working repository, after approval

Create, and nothing else:

```
AGENTS.md
README.md
.gitignore
index.html
src/engine.js
src/app.js
styles/stage.css
story.json
tools/serve.mjs
tools/vectors.mjs
tools/probe.mjs
context/PLAN.md
context/SKILLS.md
context/MEMORY.md
context/ANTI_AMNESIA.md
context/LEDGER.md
prompts/PROMPTS.md
docs/SPEC.md
docs/TEAM.md
docs/HANDCHECK.md
docs/RECOVERY.md
docs/AUDIT.md
reference/case_14.json
docs/screenshots/
docs/evidence/
```

Copy the scaffold files from the course package's `starter/` folder. Then replace
their data with this case's, exactly as printed below.

## 3. This case's data, verbatim

**Question.** What does one more floor take from the street?

**Dataset.** Building envelopes, street widths, and the solar geometry that decides a view.

**Anchor claim.** key `envelope.canopy_m`, value `18.4`,
unit `m`, source `Measured street trees and building edges, 12 blocks`.

**The six beats.** Name, share, start, end, and the line. The spans are
contiguous and the shares sum to 1.000.

| # | name | share | start | end | line |
|---|---|---|---|---|---|
| 1 | Cold open | 13 % | 0.00 | 0.13 | A view before and after one building. |
| 2 | The section | 20 % | 0.13 | 0.33 | Street width against facade height. |
| 3 | The sun | 18 % | 0.33 | 0.51 | Elevation by hour, by season. |
| 4 | The number | 17 % | 0.51 | 0.68 | Eighteen point four metres of canopy. |
| 5 | The trade | 18 % | 0.68 | 0.86 | One more floor costs somebody's afternoon. |
| 6 | Coda | 14 % | 0.86 | 1.00 | Sky is a shared resource with a private price. |

**The three vectors.** Progress resolves to the beat index, numbered from 0:

- progress 0.00 -> beat 0
- progress 0.45 -> beat 2
- progress 1.00 -> beat 5

**The legal scene.** A section with a sun path and a shadow sweep at a fixed hour.

**The trap.** Drawing shadows with no date and no latitude.

## 4. Write the twelve phase drafts

Write one file per phase, `prompts/P01_spine.md` through `prompts/P11_package.md`,
using the phase list in `context/PLAN.md`. Each draft must name its goal, its
writable paths, its gate command and its evidence location. Do **not** write
program code in P00. Do **not** fill in the pair's own boundary case, their
counter-argument, or their hand check: those are the pair's work.

## 5. Verify and stop

Confirm that the expected files exist, and that `node tools/vectors.mjs` ends
with `All vectors pass.` Report the files created, the unresolved facts, and the
exact next prompt. End after P00. The pair reviews the diff and decides when to
start P01.
