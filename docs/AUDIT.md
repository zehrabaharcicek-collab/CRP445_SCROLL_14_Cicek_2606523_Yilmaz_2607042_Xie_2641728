# docs/AUDIT.md

Status: **NOT_RUN** (scheduled for P09; auditor will not be the P09 driver).

## Pass one — the text route only (`#story-text`)

| question | answer |
|---|---|
| what is the claim? | NOT_RUN |
| what is the unit? | NOT_RUN |
| where does the source line say it came from? | NOT_RUN |
| what does the last beat answer? | NOT_RUN |
| is there a counter-argument, and what is it? | NOT_RUN |

## Pass two — motion on, keyboard only

| check | result |
|---|---|
| the first Tab reaches the skip link | NOT_RUN |
| the skip link reaches the text route | NOT_RUN |
| every interactive control is reachable | NOT_RUN |
| focus is always visible | NOT_RUN |
| Escape returns from the text route to the scroll | NOT_RUN |
| nothing traps the focus | NOT_RUN |

## Pass three — 375 px, one thumb

| check | result |
|---|---|
| no horizontal scroll (`scrollWidth <= innerWidth`) | NOT_RUN |
| the chapter title does not clip | NOT_RUN |
| the claim (`18.4 m`) is legible without zoom | NOT_RUN |
| the text route is usable one-handed | NOT_RUN |
| the six captures at 375 px are readable | NOT_RUN |

## Pass four — the numbers (`story.json` vs rendered page)

| printed on the page | claim key | value matches | unit matches | source present |
|---|---|---|---|---|
| NOT_RUN | `envelope.canopy_m` | NOT_RUN | NOT_RUN | NOT_RUN |
| NOT_RUN | `envelope.street_m` | NOT_RUN | NOT_RUN | NOT_RUN |
| NOT_RUN | `envelope.shadow_m` | NOT_RUN | NOT_RUN | NOT_RUN |

## Verdict

NOT_RUN — scheduled for P09.
