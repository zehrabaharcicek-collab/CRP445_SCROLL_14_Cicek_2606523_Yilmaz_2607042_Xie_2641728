# context/MEMORY.md

## The machine

| item | value |
|---|---|
| OS | Windows (PowerShell 5.1) |
| Node | `v26.13.1` |
| Python | `3.11.9` |
| Git | `2.56.1.windows.1` |
| browser used for the captures | Chrome (via DevTools / headless capture, to be recorded in P06) |
| agent tool(s) | Antigravity (Desktop App door) and Terminal (CLI door) |

## 2026-12-17  repo_setup.py leaves Case 01 shares inside docs/SPEC.md

Running `python 04_TOOLS/repo_setup.py --case 14` generated the correct Case 14 `story.json` and `reference/case_14.json`, but `03_TEMPLATES/docs/SPEC.md` had hardcoded Case 01 shares (`14%, 20%, 18%, 16%, 18%, 14%`) and vector (`0.64 -> 3`). We verified every span against `reference/case_14.json` and corrected `docs/SPEC.md` to Case 14 (`13%, 20%, 18%, 17%, 18%, 14%` and `0.45 -> 2`) during P00 before committing.

## 2026-12-17  probe.mjs Check 1 enforces ASCII two-student folder naming

`tools/probe.mjs` line 58 matches `^CRP445_SCROLL_(\d{2})_[A-Za-z-]+_\d{5,10}_[A-Za-z-]+_\d{5,10}$`. Non-ASCII characters (`Ç`, `ı`) or a third `Surname_ID` segment cause Check 1 to fail. We used ASCII `CRP445_SCROLL_14_Cicek_2606523_Yilmaz_2607042` and documented all three team members in `docs/TEAM.md`, `README.md`, and `context/LEDGER.md`.

## 2026-12-17  overflow-x: hidden broke sticky stage and headless Chrome scroll capture

Starter `styles/stage.css` had `overflow-x: hidden` on `body` and `position: sticky` on `.stage`, causing scrolled captures in headless Chrome (`--headless=new --screenshot`) to clip at y=0 as a blank black frame. Switching `body` to `overflow-x: clip`, pinning `.stage` with `position: fixed; inset: 0` (overridden back to `position: relative` under `@media (prefers-reduced-motion: reduce)`), and reading `?p=` before initial `resize()` made every beat capture deterministic and sharp at `1440x900`.
