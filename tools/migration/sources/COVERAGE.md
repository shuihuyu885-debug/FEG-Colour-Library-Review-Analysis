# Coverage: extension rules and the fix list

Every rule in the Theme Preview extension (v3.46.0, `build/build.py`) and where it is covered in `02_DEV-FIXES.md`. Rules marked "Extension mechanics" make the preview work (selectors, brand switch, diagnostic) and need no development work. "Proposal only" rules are not in the shipped extension. R3-21 and R3-22 were tried and removed (see the extension's change history).

Checked automatically on 3 Dec 2026: 45 rule IDs, all mapped (45 of 45), and every referenced item exists in DEV-FIXES.

| Extension rule | Covered by | Owner |
|---|---|---|
| R2-I01 | M-15 | Mapper |
| R2-M01 | M-1 | Mapper |
| R2-F02 | M-9 | Mapper |
| R2-M02 | M-2 | Mapper |
| R2-M03 | M-3 | Mapper |
| R2-F04 | M-9 | Mapper |
| R2-M04 | M-4, O-5 | Mapper, SB Offer FE |
| R2-D05 | Proposal only (not shipped) | n/a |
| R2-F05 | Proposal only (not shipped) | n/a |
| R2-I05 | T-1 (stale production token file; the extension supplies current Figma values) | Token build |
| R2-M05 | M-5 | Mapper |
| R2-F06 | M-9 | Mapper |
| R2-M06 | Proposal only (not shipped) | n/a |
| R2-M07 | M-6 | Mapper |
| R2-F08 | Proposal only (not shipped) | n/a |
| R2-M08 | M-8, T-3 | Mapper, token build |
| R3-01 | Extension mechanics (selectors) | n/a |
| R3-06 | Preview fallback values only, see T-1 and M-4 | n/a |
| R3-07 | For information: library change (FTN Light filled offer badge) | Design system |
| R3-08 | M-7, B-2 | Mapper, SB Betting |
| R3-10 | B-1 | SB Betting |
| R3-11b | O-1 (older label of the odds button gradient rule) | SB Offer FE |
| R3-12 | O-1 | SB Offer FE |
| R3-13 | O-2 | SB Offer FE |
| R3-14 | O-4 | SB Offer FE |
| R3-15 | O-3 | SB Offer FE |
| R3-16 | A-1 | Ticket Arena FE |
| R3-17 | O-2 | SB Offer FE |
| R3-19 | O-6 | SB Offer FE |
| R3-20 | O-7 | SB Offer FE |
| R3-23 | B-3 | SB Betting |
| R3-24 | C-1 | Community |
| R3-25 | U-1 | User profile |
| R3-26 | M-11 | Mooncake |
| R3-27 | M-12 | Mooncake |
| R3-28 | S-1 | Swipe & Bet |
| R3-29 | U-2 | User profile |
| R3-30 | Q-1 | MatchMaster |
| R3-31 | L-1 (content/secondary from 3.45.0, PA-16923) | Login dialog |
| R3-32 | M-13 | Mapper |
| R3-33 | M-14 | Mooncake |
| R3-34 | L-2 | Login dialog |
| R3-35 | L-3 (PA-16922) | Login dialog |
| R3-36 | I-1 (PA-16924), preview of the patched illustration | Icon assets |
| R3-37 | L-6 (PA-16924), preview: Reset password "Send link via" row on tokens | Login dialog |
