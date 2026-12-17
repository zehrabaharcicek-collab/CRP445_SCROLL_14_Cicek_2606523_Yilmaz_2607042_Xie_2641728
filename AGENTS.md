# AGENTS.md

## What this is

A scroll-driven data story for CRP445. One page, one argument, one measured number. No framework, no network, no build step.

**Case 14 — Six Floors of Sky** (`Cities and movement`, port `5414`)
**Team:** Zehra Bahar Çiçek (`2606523`), Sudenur Yılmaz (`2607042`), Wanqing Xie (`2641728`)

## Commands

```
node tools/serve.mjs        # serves on http://localhost:5414
node tools/vectors.mjs      # the three card vectors, no browser
node tools/probe.mjs .      # the twelve checks (exit 0 = clean pass)
```

## Non-negotiables

- Never type a story number into `index.html`, `src/app.js`, or `styles/stage.css`. Every printed value comes from `story.json` through `formatClaim()`.
- Never fetch anything at runtime except `story.json`. No CDN, no remote fonts, no external scripts. The page must open with the network off.
- Never let the renderer decide the story. `src/engine.js` resolves (`beatAt`, `resolve`); `src/app.js` displays. No `window.scrollY` or `Math.random()` inside `src/engine.js` or scene painters.
- Never draw a shadow without printing its date, hour, and latitude (`39.9 N`) from `story.json` inside the drawing frame.
- Never leave a beat without a `line`, and never add a second data source outside the Case 14 card.
- Work one phase at a time (`P00`–`P11`). Write the dated entry in `prompts/PROMPTS.md` before running a prompt, read the diff, run the gate, and commit with the phase prefix.
- If you do not know what phase we are in, read `context/ANTI_AMNESIA.md` first.

## Where the truth lives

| Question | File |
|---|---|
| what is this project | this file |
| what are we doing now | `context/PLAN.md` |
| why did we decide that | `context/LEDGER.md` |
| what did we learn about this machine | `context/MEMORY.md` |
| how do I do a specific task | `context/SKILLS.md` |
| what did we ask an agent, and what happened | `prompts/PROMPTS.md` |
| I am lost | `context/ANTI_AMNESIA.md` |
| the argument itself | `story.json` |
| the card's boundary | `docs/SPEC.md` |
| who drives and reviews each phase | `docs/TEAM.md` |
