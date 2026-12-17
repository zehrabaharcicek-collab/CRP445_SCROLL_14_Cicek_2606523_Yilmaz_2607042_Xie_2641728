# docs/TEAM.md

## Members

This project is carried out by a three-member team (folder name follows the two-name automated regex in `tools/probe.mjs` Check 1; all three members share full ownership, rotation, and demo defence):

| | name | student ID | GitHub handle |
|---|---|---|---|
| A | ÇİÇEK, Zehra Bahar | 2606523 | zehrabaharcicek-collab |
| B | YILMAZ, Sudenur | 2607042 | sudenurylmz61-art |
| C | XIE, Wanqing | 2641728 | xiewanqing2004 |

## Roles

Each member drives 4 phases and independently reviews/gates at least 4 phases. The reviewer reads the diff and runs the gate command before the commit.

| phase | driver (writes) | reviewer (reads diff & runs gate) | door |
|---|---|---|---|
| P00 setup | Zehra Bahar Çiçek | Sudenur Yılmaz, Wanqing Xie | App (Antigravity) |
| P01 spine | Zehra Bahar Çiçek | Sudenur Yılmaz | CLI (Terminal) |
| P02 stage | Sudenur Yılmaz | Wanqing Xie | App (Antigravity) |
| P03 data | Wanqing Xie | Zehra Bahar Çiçek | CLI (Terminal) |
| P04 type | Zehra Bahar Çiçek | Wanqing Xie | App (Antigravity) |
| P05 motion | Sudenur Yılmaz | Zehra Bahar Çiçek | CLI (Terminal) |
| P06 craft | Wanqing Xie | Sudenur Yılmaz | App (Antigravity) |
| P07 claim check | Zehra Bahar Çiçek (A) + Sudenur Yılmaz (B) + Wanqing Xie (C) | Cross-checked by all three | CLI (Terminal) |
| P08 performance | Sudenur Yılmaz | Wanqing Xie | App (Antigravity) |
| P09 accessibility | Wanqing Xie | Zehra Bahar Çiçek | CLI (Terminal) |
| P10 harden | Zehra Bahar Çiçek | Sudenur Yılmaz | App (Antigravity) |
| P11 package | Sudenur Yılmaz | Zehra Bahar Çiçek, Wanqing Xie | CLI (Terminal) |

## Doors used

| door | phases | which agent tool |
|---|---|---|
| app | P00, P02, P04, P06, P08, P10 | Antigravity Desktop App |
| CLI | P01, P03, P05, P07, P09, P11 | Terminal CLI |

Both doors are planned for 6 phases each (exceeding the minimum of 2 doors × 3 phases).

## The demo (4 minutes, no notes)

| part | who speaks |
|---|---|
| the claim, scroll, and counter-argument (0:00–2:20) | Zehra Bahar Çiçek |
| the live edit on stage and text route (2:20–3:20) | Sudenur Yılmaz |
| the hand check and jury questions (3:20–3:50) | Wanqing Xie (all three answer questions) |

## What each of us can explain without notes

| topic | A (Bahar) | B (Sude) | C (Wanqing) |
|---|---|---|---|
| why the claim (`18.4 m`) is load-bearing | ready (`0.767` ratio + `10.3 m` shadow) | ready | ready |
| how `resolve()` decides the beat | ready (`beatAt` half-open intervals) | ready | ready |
| where the reduced-motion route comes from | ready (`#story-text` from `story.json`) | ready | ready |
| what check nine actually reads | ready (`auditClaims` on `story.json` + P03 discipline) | ready | ready |
| the one decision we rejected (*Firewatch* & unlabelled shadow) | ready (`LEDGER.md` entry 1 & 2) | ready | ready |
