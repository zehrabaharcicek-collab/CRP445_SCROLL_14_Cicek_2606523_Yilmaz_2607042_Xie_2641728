# docs/RECOVERY.md

Status: **NOT_RUN** (scheduled for P10 — five deliberate failures and cold-start drill).

## Planned five failures to execute in P10

1. Delete a claim's `source` in `story.json` — verify the page refuses to render unattributed numbers.
2. Set the last beat's `end` to `0.98` — verify `vectors.mjs` / `auditClaims()` failure is visible and explicit.
3. Remove `story.json` temporarily — verify the page explains why in readable text.
4. Enable `prefers-reduced-motion` — verify `#story-text` delivers the complete six-beat argument.
5. Rename a claim key in `story.json` only — verify the error names the missing key rather than crashing inside a painter.

## The five-minute cold-start drill

| date | who ran it | claim named | port named | phase named | probe |
|---|---|---|---|---|---|
| NOT_RUN | NOT_RUN | NOT_RUN | NOT_RUN | NOT_RUN | NOT_RUN |
