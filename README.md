# Desk
**AI-powered Customer Success & Operations Intelligence Platform for proactive issue detection, cross-functional accountability and workflow automation.**

[Run locally](#start-it-on-your-computer) · [Testing](docs/TESTING.md) · [Known issues](docs/KNOWN_ISSUES.md)

![Desk dashboard with a queue of customer issues](tests/baseline/screens/01-dashboard-desktop.png)

## Try the workflow

Start the virtual company, advance its clock and open Desk. Follow a customer issue from the original message to the approval queue. Check the sender and the proposed recipient before approving the ticket, then inspect the ticket history.

**Prototype in development.** This public snapshot uses simulated data. The local demo uses rules and scripted messages. Live AI accuracy has yet to be established. The screenshot shows the original baseline.

Desk is a prototype for one customer success manager (CSM). It shows every customer problem on one screen, whether the customer wrote to the CSM or to another department. The virtual company around it sends emails, tickets, calls and meeting requests, so Desk can be tested without real customers.

**Everything here is a simulation.** All people, companies and messages are invented. There is no real mailbox, no real Salesforce, no server and no sign-in.

## Why it exists

A CSM can't read every mailbox and every ticket all day. Desk catches each problem, prepares a ticket, waits for the CSM's approval and shows the progress. The virtual company checks at the end of each day if Desk missed something.

## How it is built

| Part | Files | What it does |
|---|---|---|
| Virtual company | `people.js`, `problems.js` | 50 customers, 9 colleagues, 18 problem types with the right answers |
| | `engine.js` | Decides who does what, and when |
| | `index.html` | The page: mailboxes, tickets, calendar, clock, saving, connection to Desk |
| | `check.js`, `exam.js` | The check after a day, and the AI test with 50 messages |
| Desk | `desk/new.html` | The current Desk. **Generated, never edit it by hand** |
| | `desk/index.html`, `desk/*.js` | The look before, also generated |
| Source of Desk | `desk-src/live.js`, `live-data.js` | Connection, reading of messages, tickets |
| | `desk-src/gate.js` | The one place that decides if a new ticket may go out, and the history of every decision |
| | `desk-src/trace.js` | Shows the original complaint, the person, the identity check and the history |
| | `desk-src/review.js` | Needs Review: what Desk couldn't place, for the CSM to decide |
| | `desk-src/ui/`, `look.css` | Screens and design |
| | `desk-src/build.py`, `look.py` | Build Desk from the source |
| First version | `csm-request-desk/` | The finished first Desk. The build starts from it |

Paths without a folder start at `virtual-company/`. Technology: HTML, CSS and JavaScript without a framework, and Python 3 for the build. On claude.ai, Claude writes the emails and reads them for Desk.

```
customers and colleagues (engine.js)  ->  emails, tickets  ->  Desk (live.js)  ->  CSM approves  ->  back to the company
```

To rebuild Desk after a change in `desk-src/`: `python3 build.py`, then `python3 look.py`, both inside `virtual-company/desk-src/`.

## Start it on your computer

```
node tests/serve.cjs
```

Then open http://localhost:4173. You need Node.js 22 or newer. Outside claude.ai there is no Claude: the people use prepared texts, and Desk uses simple word rules.

## Test it

```
node tests/run.cjs baseline        what works today
node tests/run.cjs known-defects   ten regression cases, including seven open defects
node tests/run.cjs review          unknown people and Needs Review
node tests/run.cjs approval        identity, approval and history
node tests/run.cjs safety          recipients, one ticket, delivery, phone
node tests/run.cjs evaluation      the test set for the AI and the switched-off connection, without any AI
node tests/run.cjs sync            the test helper: slow, missing and wrong messages
node tests/run.cjs browser         only the tests in the browser
```

Tests run on a throwaway copy, with invented data and scripted AI answers. The test browser can't reach the internet. Never point these tests at a real account. More in [docs/TESTING.md](docs/TESTING.md).

## Known limits

- Seven of the ten known defects in Desk are still open, see [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md).
- Passing tests prove the workflow. They don't prove how well the real Claude reads messages.
- Data is saved in one browser, or in the document store of the claude.ai page. This repository doesn't hold that data.

[Baseline](docs/BASELINE.md) · [Testing](docs/TESTING.md) · [Recovery](docs/RECOVERY.md) · [Known issues](docs/KNOWN_ISSUES.md) · [Step 03B.1](docs/STEP-03B1.md) · [AI test set](docs/AI_EVALUATION.md) · [Is the live AI test ready?](docs/AI_EVALUATION_READINESS.md) · [Older demo](docs/LEGACY_DEMO.md) · [For a real company](docs/REAL_COMPANY_READINESS.md)

## Snapshot scope

This December 24, 2026 snapshot includes the application, simulator, build sources and tests. Historical tags and recovery instructions refer to the original development repository. An unused legacy image and its checksum are excluded from this public copy. The development orchestrator is maintained separately.
