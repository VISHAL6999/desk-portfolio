# Baseline

The state of Desk and the virtual company before any repair. Later steps change Desk, so this page describes the tag, not the newest version. What was repaired since is in [KNOWN_ISSUES.md](KNOWN_ISSUES.md).

| | |
|---|---|
| Tag | `desk-baseline-v1.0.0` |
| Commit | `2fe5a5af9bb39b38c8333e998f0af0feb3409de6` |
| Date | December 23, 2026 |
| Branch | `main` |
| Files | 55 originals: 44 in `virtual-company/`, 11 in `csm-request-desk/`, plus `.gitignore` |
| Checksums | [baseline-files.sha256](baseline-files.sha256) |
| Same as the page on claude.ai | Yes. All 19 files of the page have the same checksum |
| Desk can be rebuilt from its source | Yes, byte for byte |

## Which files count

- **Source of the company:** `people.js`, `problems.js`, `engine.js`, `exam.js`, `check.js`, `index.html`.
- **Source of Desk:** `desk-src/` and `csm-request-desk/`. The files `rules.js` and `report.js` have their source in `csm-request-desk/`, not in `desk-src/`.
- **Generated:** everything in `desk/`. It is in the repository, because the page needs it to run.

## Backup

A zip with 64 files (these 55, an earlier separate demo and the audit reports) was made before the repository existed. It was unpacked into another folder, and all 64 checksums matched. See [RECOVERY.md](RECOVERY.md).

**Not in the backup:** the saved days on claude.ai (76 small documents when this was written) and what a browser has saved for itself.

## What works

"Protected" means that a passing test watches it. All tests use scripted AI answers.

| Workflow | State | Test |
|---|---|---|
| 1. Startup | Protected | B-01 |
| 2. Start of the virtual company | Protected | B-02 |
| 3. 50 customers load | Protected | B-03 |
| 4. Navigation | Protected | B-04, `nt4` |
| 5. Dashboard | Protected | B-05 |
| 6. Customer profile | Protected | B-06 |
| 7. New complaint | Protected | B-07 |
| 8. Known customer is recognized | Protected. An unknown sender is defect D-02 | B-08 |
| 9. Draft of a ticket | Protected | B-09 |
| 10. Approval | Protected | B-10 |
| 11. Rejection | Protected. The reason is not kept, see D-10 | B-11 |
| 12. Change before approval | Protected | B-12 |
| 13. Department, and move to another one | Protected | B-13 |
| 14. Ticket status | Protected, except back to New, defect N-04 | B-14 |
| 15. Solved and closed | Protected | B-15 |
| 16. History of a customer | Protected, except wrong order, defect N-02 | B-16 |
| 17. Search and filters | Protected | B-17, `nt4` |
| 18. Daily briefing | Protected with scripted answers | B-18 |
| 19. Weekly report | New, finished and per day are protected. The estimates are not | B-19 |
| 20. Start, pause, continue, end | Protected. A reload in the middle changes the day, see V-02 | B-20 |

Also protected: whole days with nothing missing or doubled (B-23 to B-25), the same start gives the same day (B-21, B-23), alerts for silent departments (B-27), code in emails doesn't run (B-28), accessibility rules (`ax4`).

**Not tested:** the real Claude, the page on claude.ai itself, two windows at once, and the first Desk in `csm-request-desk/`.

## Pictures

`tests/baseline/screens/` holds 69 pictures: 23 screens at 1440 x 900, 1024 x 768 and 390 x 844. They show the visible part of each screen, not the part below. Two runs gave identical files. The project folder adds a small label of origin (content credentials) to each picture it stores. The image itself is unchanged, so compare the image, not the file.

Seen on them, not changed:

- No screen is wider than the window, no page errors, no broken images.
- On desktop and tablet, long problem titles end with "…" in the lists.
- On a phone, the header of the virtual company takes almost a third of the screen.
- The pages of the virtual company (20 to 25) are shown with a replacement font, because their fonts, Inter and Space Grotesk, are not in the repository and the internet is blocked. The Desk pages use the right fonts.
- An empty search, an offline note, a loading and an error state exist (checked by `nt4`), but have no picture.
