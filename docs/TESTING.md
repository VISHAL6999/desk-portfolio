# Testing

## What you need

- Node.js 22 or newer, Google Chrome, and [Playwright](https://playwright.dev) (1.63.0 was used). Python 3 for the build test.
- `axe-core` (4.14.1 was used) for the older accessibility script `ax4` and for R-30 and three tests in `tests/approval/access`, which are skipped without it.

The repository doesn't install anything. Playwright and axe-core are looked for in `node_modules/`, in the global npm folder, in `NODE_PATH`, or in the folder you name:

| Setting | Meaning |
|---|---|
| `DESK_NODE_MODULES` | Folder that holds `playwright` and `axe-core` |
| `CHROME_PATH` | Chrome program, if it isn't found by itself |
| `DESK_TEST_PORT` | Fixed port. Tests then run one after the other |
| `DESK_TEST_JOBS` | How many test files run at once, normally 3 |

## Commands

| Command | What it runs | Expected today |
|---|---|---|
| `node tests/run.cjs baseline` | What works today, 29 tests | All pass |
| `node tests/run.cjs browser` | The 24 of them that use a browser | All pass |
| `node tests/run.cjs known-defects` | The ten known defects | D-02, D-03 and N-01 pass, **the other seven fail** |
| `node tests/run.cjs review` | Unknown people, unreadable messages and Needs Review (Step 03A), 42 tests | All pass |
| `node tests/run.cjs approval` | Identity, the rules without the AI, approval, history and the journeys (Step 03B), 63 tests | All pass |
| `node tests/run.cjs safety` | Recipients, one ticket, delivery, notifications, older demo and the code review (Step 03B.1), 73 tests | All pass |
| `node tests/run.cjs evaluation` | The test set for the AI, its scorer, and the switched-off live connection, without any AI (Steps 03B.1 and 03B.2A), 45 tests | All pass |
| `node tests/run.cjs sync` | The test helper itself: slow, missing, wrong, old and repeated messages (ORCH-05A), 16 tests | All pass |
| `node tests/evaluation/run.cjs rules` | The word rules on the 100 messages | A table, see [AI_EVALUATION.md](AI_EVALUATION.md) |
| `node tests/evaluation/live/run.cjs simulate` | The whole path of a live run with written answers | A report marked SCRIPTED FIXTURE |
| `node tests/run.cjs original` | The older scripts in `virtual-company/desk-src/tests/` | 6 pass, 2 are obsolete |
| `node tests/run.cjs screens` | 69 pictures into `tests/results/screens/` | All made |
| `node tests/run.cjs all` | Everything | |

Results are in `tests/results/`, which is not committed. After each run, the runner compares the app files with their state before.

## Three results for a known defect

- **FAIL:** the defect is still there. The test says what should happen instead.
- **PASS:** the defect is gone.
- **BLOCKED:** the test itself didn't work. This says nothing about the defect.

Never make a check weaker to get a PASS. When a repair is done and its test passes, the test stays.

## The tests of Step 03A

| File in `tests/review/` | What it checks |
|---|---|
| `unknown-senders` | R-01 to R-31: unknown senders, batches, repeated deliveries, unreadable records, a save that fails, matching, decisions and their history |
| `unknown-colleagues` | R-05 to R-26: unknown owners, note writers, departments and customers on tickets |
| `reviewed-code` | C-01 to C-07: what the code review found. Each failed before its repair |

On the version before Step 03A, none of the first 32 passes. Some of them fail there only because Needs Review didn't exist, so the original tests D-02 and N-01 are the better proof of the repair.

## The tests of Step 03B

| File in `tests/approval/` | What it checks |
|---|---|
| `identity` | Scenarios 01 to 11 |
| `fallback` | Scenarios 12 to 20 |
| `approval` | Scenarios 21 to 31 |
| `trace` | Scenarios 32 to 50, and an older save |
| `journeys` | Journeys A to G in the complete page with the simulated Salesforce, and the old look |
| `access` | Accessibility rules in light and dark at three sizes, and the keyboard |
| `review-findings` | CR-1 to CR-4 of the code review. CR-5 is in `journeys` |

Older tests that had to change are listed in [STEP-03B.md](STEP-03B.md).

## The tests of Step 03B.1

| File in `tests/safety/` | What it checks |
|---|---|
| `recipient` | S-01 to S-12d: who gets an answer |
| `tickets` | S-13 to S-20c: two reports, one ticket |
| `delivery` | S-21 to S-30d: sending, confirmation, failure, reload |
| `mobile-legacy` | S-31 to S-35: notifications at six sizes, the older demo, the layout |
| `review-findings` | RV-1 to RV-6: what the code review and the pictures showed. Each failed before its repair, except RV-2b, which guards the repair of RV-2 |

S-36 to S-45 are in `tests/evaluation/`. On the version before Step 03B.1, 6 of the first 50 passed, 42 failed, and 2 files ran into the time limit there.

No earlier test had to change.

Step 03B.2A added L-01 to L-43 in the same folder: `dataset` (the messages, leaks, the frozen question), `adapter` (approval, limits, extra tries, diary) and `metrics` (scorecard, report, no effect on Desk). All answers in them are written by hand. An alarm in `live/no-network.cjs` writes down and stops every attempt to open an outside connection.

## Waiting for messages (ORCH-05A)

Desk and the page around it talk by messages. How fast a message arrives depends on the computer: on one Mac it took about 15 ms, and 14 tests looked too early. Now these checks wait for the message itself:

| Helper in `tests/support/desk.cjs` | What it does |
|---|---|
| `sync(what)` | Sends a marker to Desk and waits until it is back, 5 seconds at most. Messages between two windows keep their order, so everything sent before has arrived too |
| `sentOut(kind)` | Waits with `sync`, then gives everything Desk sent. An empty list means that nothing was sent |
| `sentBy(action, kind)` | Only what Desk sent because of this action. Older messages don't count |

`company.cjs` has the same `sync` for the complete page. The marker is answered by the test hook in the served text, never by the files of Desk. `tests/synchronization/` proves that a missing, wrong, old or repeated message is still an error.

After sending something to Desk in a test, use `sync`, not a fixed time.

## Data

Every person and message is invented. Tests deliver their own emails and tickets, or start a day with a fixed number. `tests/fixtures/dump-76.json` is one saved day with 40 tickets and 12 drafts. AI answers are scripted, so these tests say nothing about the quality of the real Claude.

## Rules for the browser

- Only the local server can be reached. Everything else is stopped twice: by a rule for each request, and by the browser itself, which knows no other names. Web sockets and service workers are stopped too. Test B-00 proves it on each run.
- A new, empty browser profile for each test. No saved sessions or passwords.
- The server gives out a throwaway copy of the app. For tests it changes three things in the served text, never in the files: a faster clock, and one line each that lets a test read the state of Desk and of the virtual company.
- The font list of Google is answered from `tests/fixtures/fonts/`.

## The older scripts

They were written for one machine. Now they take their paths from `tests/support/env.cjs`. What they check was not changed. `nt` and `ax` were written for the look before the current one and can't pass: `nt` has 4 wrong checks, the same 4 as before the change. `nt4` and `ax4` replaced them. `h` is a helper.

## Reference pictures

`node tests/screens.cjs --baseline` replaces the pictures in `tests/baseline/screens/`. Do this only when a new look is agreed. Fonts are drawn a little differently on each system, so compare pictures from the same kind of machine.
