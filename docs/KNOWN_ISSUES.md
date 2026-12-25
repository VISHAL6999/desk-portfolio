# Known issues

State: December 24, 2026, after Step 03B.2A. This is the one list of all findings, 72 in total. Nothing is ever removed from it. The older texts are at the end under "History".

| Status | Meaning | Number |
|---|---|---|
| OPEN | Known, not started | 9 |
| IN PROGRESS | Somebody works on it | 0 |
| REPRODUCED | A test shows it today, not repaired | 9 |
| RESOLVED | Repaired or separated, with a limit that stays | 3 |
| VERIFIED | Repaired, and a test proves it | 30 |
| BLOCKED | Can't go on | 0 |
| DEFERRED | Planned for a later step | 18 |
| UNVERIFIED | Suspected or unknown, never measured | 3 |

"Assigned" is the step of Vishal's plan. Steps after 03B.2A are proposals until Vishal agrees. Tests are in `tests/`. The ten known defects run with `node tests/run.cjs known-defects`: D-02, D-03 and N-01 pass, the other seven fail on purpose.

## Not repaired: Desk

| ID | Found in | Description | Evidence | Business impact | Severity | Assigned | Status | Test | Resolution | What remains |
|---|---|---|---|---|---|---|---|---|---|---|
| D-01 | Desk audit | A problem that gets worse in the same thread is not read again | `live.js`, `tally`. Test fails 4 of 6 checks today | A critical problem looks normal | Critical | 03C | REPRODUCED | `known-defects/d-01-rising-urgency` | None | Not started on purpose. When two reports become one ticket, the higher level of the two is offered to the CSM |
| D-04 | Desk audit | A message to a department that the AI reads as "nothing" is not kept | `live.js`. Test fails 2 of 4 checks today | A complaint disappears | Critical | 03C | REPRODUCED | `known-defects/d-04-dismissed-complaint` | None | Messages to the CSM are kept |
| D-05 | Desk audit | The Rules page promises messages to managers that no code sends | Test fails 2 of 3 checks today | A false promise | High | 03C, then 05 | REPRODUCED | `known-defects/d-05-escalation-claims` | None | The text can be corrected before the function exists |
| D-06 | Desk audit | A Salesforce ticket without an email or call doesn't appear | Desk audit, section 6 | Work of a department stays unseen | High | 05 | OPEN | None yet | Unknown customers go to Needs Review since 03A | Known customers still affected |
| D-07 | Desk audit | An unknown level from the AI becomes Normal | Test fails 2 of 4 checks today | A critical problem can look normal | High | 03C | REPRODUCED | `known-defects/d-07-invalid-level` | Since 03B, the draft says so and nothing is sent | The level is still not asked |
| D-08 | Desk audit | No time limit for a question to Claude | Read in `live.js` | One hanging question stops the reading | High | 08 | UNVERIFIED | None yet | None | Never reproduced |
| D-09 | Desk audit | Saving errors aren't shown, and the last writer wins | Desk audit | Lost work with two open windows | High | 05 | OPEN | None yet | None | See Real-company readiness, 15 and 16 |
| D-11 | Desk audit | Desk is built by replacing text in an older page | `build.py` | Slow and fragile changes | Medium | 08 | DEFERRED | `baseline/build` | The build is checked for the same result | See B-11 |
| D-12 | Desk audit | Unused code and old pages remain | Desk audit | Slower work | Low | Later | DEFERRED | None | None | None |
| D-13 | Desk audit | Very long lines and short names | Desk audit | Hard to read for a new developer | Medium | Later | DEFERRED | None | None | The new files follow the same style |
| D-14 | Desk audit | Time limits are guesses, without holidays or time zones | `Rules` | Wrong "late" signs | Medium | 05 | OPEN | None yet | None | Needs the real contracts |
| D-15 | Desk audit | No prompt or model version is saved with a result | `live.js`, `ask` | A change in quality can't be explained | High | 09 | OPEN | None yet | None | Needed before a real AI test |
| D-17 | Desk audit | Messages between the frames name no exact target | `postMessage` | Small risk inside one page | Low | 05 | OPEN | None yet | None | None |
| D-18 | Desk audit | Customers and ideas are fixed in the code | `people.js` | No other company can use it | Medium | 05 | DEFERRED | None | None | None |
| D-19 | 03A | The spoken name of the initials button doesn't match | axe rule label-content-name-mismatch | Harder with voice control | Low | Later | OPEN | None yet | None | None |
| N-02 | Virtual company audit | A colleague's answer that arrives before the question is lost | Test fails 2 of 3 checks today | Work looks undone | High | 03C | REPRODUCED | `known-defects/n-02-out-of-order` | None | Not started on purpose |
| N-03 | Virtual company audit | The same words with a new id count as "wrote again" | Test fails 1 of 6 checks today | A false sign of an angry customer | High | 03C | REPRODUCED | `known-defects/n-03-duplicates` | The same id counts once since 03A | General removal of doubles not started on purpose |
| N-04 | Virtual company audit | A ticket that goes back to New or Reopened stays "to check" | Test fails 6 of 12 checks today | Open work looks finished | High | 03C | REPRODUCED | `known-defects/n-04-reopened-ticket` | Back to In progress works | RV-3 covers only a new report of a solved ticket |
| N-05 | Virtual company audit | One outage at three customers makes three tickets without a link | Virtual company audit | Doubled work | Medium | 08 | OPEN | None yet | None | Must stay three tickets, because customers are never mixed. A link is missing |
| E-01 | 03B.1 | The word rules, used without the AI, find only 3 of 10 critical messages of the test set | `run.cjs rules`: 30.0% | A critical message can wait as Normal while the AI is down | High | 03B.3, proposed | REPRODUCED | `evaluation/run.cjs rules` | None | The messages stay visible and wait for the CSM. The test set was written by the same author as Desk |
| E-02 | 03B.1 | The word rules call 22 of 30 other messages complaints | `run.cjs rules`: precision 75.3% | More to read for the CSM while the AI is down | Medium | 03B.3, proposed | REPRODUCED | `evaluation/run.cjs rules` | None | Nothing is sent, so the damage is time |
| E-03 | 03B.1 | How well the real AI reads these 100 messages is unknown | Never measured | No honest number for an interview | High | 03B.2B, needs Vishal's yes | UNVERIFIED | `evaluation/live/run.cjs`, switched off | Since 03B.2A the connection, the cost limits and the full report are ready and tested without an AI | No live run yet. Model, budget and 4 proposed corrections need a decision |
| E-04 | 03B.2A | Desk's question tells the AI that Critical means "nobody can work" or "data is lost". Another customer's data on the screen, double payments and a login by a former employee are not covered | `live.js`, `ask`. EV-044, EV-047, EV-050 | The AI may follow the question and still call a security incident High | High | 03B.3, proposed | UNVERIFIED | None yet, only a live run can show it | None | The question must not change before the first measurement |
| E-05 | 03B.2A | The AI sees neither the subject line nor the earlier emails | `live.js`, `ask`. 5 of the 100 messages have earlier emails without an open request | A short "still broken" with a clear subject looks unclear | Medium | 03B.3, proposed | OPEN | None yet | None | Read in the code. The effect on the answers is unknown |
| E-06 | 03B.2A | One learned rule says that an unhappy customer who wants to talk is a request. The benchmark calls some of these messages complaints | `dataset/validate.cjs`, EV-015 | A right answer by the rule counts as a missed complaint | Medium | 03B.2B | RESOLVED | L-26 | The report also shows how many complaints at least became a problem, request or question | The strict number stays the goal. A person must say which one counts |
| E-07 | 03B.2A | The AI's answer has room for one problem, and no field for the risk of leaving, a risky money request or an unhappy customer | `live.js`, `check` | The second problem in a message can be overlooked by the CSM | Medium | 03C or later, proposed | OPEN | L-31, L-35 | None | The complete original stays visible |

## Not repaired: the virtual company

| ID | Found in | Description | Evidence | Business impact | Severity | Assigned | Status | Test | Resolution | What remains |
|---|---|---|---|---|---|---|---|---|---|---|
| V-01 | Virtual company audit | No situation or fault can be started on purpose | Virtual company audit, section 18 | Hard days can't be tested | High | 06 | DEFERRED | None yet | None | Not a defect of Desk |
| V-02 | Virtual company audit | No start number on the screen, a reload changes the day | Virtual company audit, section 18 | Before and after can't be compared | High | 06 | DEFERRED | None yet | None | Not a defect of Desk |
| V-03 | Virtual company audit | The end check misses false tickets, lost messages and tickets without approval | Virtual company audit, section 18 | A green result can hide a problem | High | 06 | DEFERRED | None yet | None | Not a defect of Desk |
| V-04 | Virtual company audit | How serious a problem is changes nothing | Virtual company audit, section 18 | "Critical first" can't be tested | High | 04 | DEFERRED | None yet | None | Not a defect of Desk |
| V-05 | Virtual company audit | A problem never gets worse | Virtual company audit, section 18 | D-01 isn't tested by the company itself | High | 04 | DEFERRED | None yet | None | Not a defect of Desk |
| V-06 | Virtual company audit | New problems dry up in about a week | Virtual company audit, section 18 | No believable week | High | 04 | DEFERRED | None yet | None | Not a defect of Desk |
| V-07 | Virtual company audit | No history before the first day | Virtual company audit, section 18 | A real first day can't be tested | High | 04 | DEFERRED | None yet | None | Not a defect of Desk |
| V-08 | Virtual company audit | Colleagues have no limit of work and are never absent | Virtual company audit, section 18 | Accountability is half tested | High | 04 | DEFERRED | None yet | None | Not a defect of Desk |
| V-09 | Virtual company audit | One contact per company, one recipient per email | Virtual company audit, section 18 | Dana Reed has no mailbox, so answers to them stay drafts | High | 04 | DEFERRED | `safety/recipient`, with invented extra contacts | The tests add contacts, the company itself doesn't | Not a defect of Desk |
| V-10 | Virtual company audit | No internal chat | Virtual company audit, section 18 | Problems only colleagues know are missing | Medium | 05 | DEFERRED | None yet | None | Not a defect of Desk |
| V-11 | Virtual company audit | Desk and the answer key share a page | Virtual company audit, section 18 | The test rests on trust | Medium | 09 | DEFERRED | S-38 for the new test set | The new test set keeps its answers in a separate file | Not a defect of Desk |
| V-12 | Virtual company audit | The company's clock waits for Desk | Virtual company audit, section 18 | Slow reading stays unseen | Medium | 06 | DEFERRED | None yet | None | Not a defect of Desk |
| V-13 | Virtual company audit | Only the last end check is kept | Virtual company audit, section 18 | No progress over time | High | 07 | DEFERRED | None yet | None | Not a defect of Desk |
| V-14 | Virtual company audit | An unused way of running time | Virtual company audit, section 18 | None | Low | Later | DEFERRED | None yet | None | Not a defect of Desk |

## Repaired

| ID | Found in | Description | Evidence | Business impact | Severity | Assigned | Status | Test | Resolution | What remains |
|---|---|---|---|---|---|---|---|---|---|---|
| D-02 | Desk audit | One unknown email stopped all reading | `live.js`, before 03A | Nothing after it was seen | Critical | 03A | VERIFIED | `known-defects/d-02-unknown-sender` | 3 of 3 checks | None known |
| D-03 | Desk audit | Without the AI, praise became a Critical ticket and was sent | `live.js`, before 03B | Wrong tickets in the CSM's name | Critical | 03B | VERIFIED | `known-defects/d-03-false-dispatch` | 5 of 5 checks | The rules can still suggest wrongly, see E-01 and E-02. They never send |
| D-10 | Desk audit | No reason for a rejection, no name for an approval | Before 03B | Decisions can't be explained | High | 03B | VERIFIED | `approval/trace` | The history `S.trail` | None known |
| D-16 | Desk audit | Tests needed files of one machine | Before 02 | Nobody else could run them | Medium | 02 | RESOLVED | `run.cjs original` | Paths come from `tests/support/env.cjs` | Two scripts are obsolete |
| N-01 | Virtual company audit | A note by an unknown colleague stopped all reading | Before 03A | Nothing after it was seen | Critical | 03A | VERIFIED | `known-defects/n-01-unknown-employee` | 8 of 8 checks | None known |
| B-01 | 03B | Critical drafts, and all drafts with an old option, went out without approval | `live.js`, `pend`, before 03B | Wrong tickets in the CSM's name | Critical | 03B | VERIFIED | `approval/approval` | One gate for every new ticket | None known |
| B-02 | 03B | One word such as "nobody" made a message Critical | `live.js`, `gauge` | False alarms | Critical | 03B | VERIFIED | `approval/fallback` | Whole phrases, and only a suggestion | The price of it is E-01 |
| B-03 | 03B | Matching a customer was treated as knowing the person | Step 03A tests | A stranger could cause a ticket | Critical | 03B | VERIFIED | `approval/identity` | Two steps: customer, then identity | None known |
| B-04 | 03B | The history missed that a change ended an approval | S-25 of 03B | Wrong history | High | 03B | VERIFIED | `approval/approval` | State is read before the change | None known |
| B-05 | 03B | After a failed sending, the form showed the first suggestion | S-29 of 03B | The CSM's text could be lost | High | 03B | VERIFIED | `approval/approval` | The form shows the latest version | None known |
| B-06 | 03B | Only the first name of the approver was kept | Journey A | Weak history | Medium | 03B | VERIFIED | `approval/journeys` | Full name in the history | It is a name, not a login |
| B-07 | 03B | The start page stopped drawing after an unknown person wrote | Journey A | Test company only | Low | 03B | VERIFIED | `approval/journeys` | Shows the address | None known |
| CR-1 | 03B | A change saved while the AI read again was lost | Code review of 03B | The CSM's text lost | High | 03B | VERIFIED | `approval/review-findings` | Repaired before the commit of 03B | None known |
| CR-2 | 03B | A draft that belonged to an open ticket could be approved, and its text went nowhere | Code review of 03B | Work lost | High | 03B | VERIFIED | `approval/review-findings` | Repaired before the commit of 03B | None known |
| CR-3 | 03B | Doubting one person took other people's messages out of Approvals | Code review of 03B | A complaint unanswered | High | 03B | VERIFIED | `approval/review-findings` | Repaired before the commit of 03B | None known |
| CR-4 | 03B | A doubted address counted as verified after changing the customer twice | Code review of 03B | A way around the check | Critical | 03B | VERIFIED | `approval/review-findings` | Repaired before the commit of 03B | None known |
| CR-5 | 03B | Salesforce (simulated) kept only one approval number per ticket | Code review of 03B | A repeated note | Medium | 03B | VERIFIED | `approval/journeys` | Repaired before the commit of 03B | None known |
| B-08 | 03B | Two approved drafts with one Salesforce ticket made two entries on Desk | Reproduced on 03B: S-13 to S-16b fail there | Counted twice, updates reach one of them | Medium | 03B.1 | VERIFIED | `safety/tickets`, S-13 to S-20c | One entry. Same ticket number and same customer only | A conflict waits in Needs Review for the CSM |
| B-09 | 03B | "Support was told" appeared before Salesforce confirmed | Reproduced on 03B: S-21, S-22, S-24 fail there | The CSM believes something that may not be true | Medium | 03B.1 | VERIFIED | `safety/delivery`, S-21 to S-30d | The sentence needs the ticket number | None known |
| B-10 | 03B | On a phone, one notification covered the other | Reproduced on 03B: S-31 fails at all six sizes | Buttons can't be used | Low | 03B.1 | VERIFIED | `safety/mobile-legacy`, S-31 to S-33 | Both sit in one stack, each with its own Close button | None known |
| B-11 | 03B | The older demo can still send alone | `csm-request-desk/index.html` | Somebody could take it for the current Desk | Low | 03B.1 | RESOLVED | `safety/mobile-legacy`, S-34 to S-34c | Served alone, on another port, with a label. See [LEGACY_DEMO.md](LEGACY_DEMO.md) | No label if the file is opened directly. The file is needed for the build |
| B-12 | 03B | An answer to an unknown person went to the main contact | Report of 03B, limitation. S-01 to S-07 fail on 03B | A confidential complaint reaches the wrong person | Critical | 03B.1 | VERIFIED | `safety/recipient`, S-01 to S-12d | One place decides who gets an answer. No mailbox means no sending | The virtual company knows one contact per customer (V-09) |
| B-13 | 03B.1 | The words of a colleague were copied into the draft for the customer | `live.js`, status Solved | Internal words reach a customer | High | 03B.1 | VERIFIED | `safety/recipient`, S-12 to S-12d | The draft no longer quotes them | None known |
| RV-1 | 03B.1 | A declined meeting stayed declined when the message failed | Code review | The customer never hears back | High | 03B.1 | VERIFIED | `safety/review-findings` | The question is open again | None known |
| RV-2 | 03B.1 | After a failed message, the ticket still said "Waiting for Priya" | Code review | Nobody follows up | High | 03B.1 | VERIFIED | `safety/review-findings` | The plans before the click come back | None known |
| RV-3 | 03B.1 | A new report of a solved ticket looked like work in progress | Code review | Nobody works on it | High | 03B.1 | VERIFIED | `safety/review-findings` | The CSM is asked to check | None known |
| RV-4 | 03B.1 | Of a closed and an unfinished entry, the closed one won | Own check of the code | Work forgotten | Medium | 03B.1 | VERIFIED | `safety/review-findings` | The less finished one counts | None known |
| RV-5 | 03B.1 | The heading named the main contact, the message went to somebody else | Pictures | Confusing at the worst moment | Medium | 03B.1 | VERIFIED | `safety/review-findings` | The heading names the recipient | None known |
| RV-6 | 03B.1 | The progress line said "Received" before the confirmation | Pictures | Same as B-09 | Low | 03B.1 | VERIFIED | `safety/review-findings` | "Waiting for Salesforce to confirm" | None known |
| RV-7 | 03B.1 | A changed recipient was forgotten after a reload | S-07 while building | The choice had to be made again | High | 03B.1 | VERIFIED | S-07 | Saved at once | None known |
| RV-8 | 03B.1 | An unconfirmed ticket said that nobody in Support has it | S-24 while building | Same as B-09 | Medium | 03B.1 | VERIFIED | S-24 | Own words for an unconfirmed ticket | None known |
| E-08 | 03B.2A | The older live reader accepted any module, without a spending limit | `predict.cjs`, before 03B.2A | Money could be spent without a limit | High | 03B.2A | VERIFIED | S-43 | It always refuses. The only way is `live/run.cjs` | None known |

# History

These texts were written in the earlier steps and are kept as they were. Where they differ from the tables above, the tables count.

## The ten findings with a test

| ID | Finding | Severity | Seen now | Should be | Test |
|---|---|---|---|---|---|
| D-01 | A problem gets worse in the same thread | Critical | The second email is not read again. The level stays Normal, for a ticket and for a draft | Read again, raise the level or ask the CSM | `d-01-rising-urgency` |
| D-02 | Unknown customer sender | Critical | **Repaired in Step 03A.** Before: one unknown email stopped all reading | Keep it for review, go on with the others | `d-02-unknown-sender` |
| D-03 | Wrong ticket without the AI | Critical | **Repaired in Step 03B.** Before: praise became a Critical ticket and was sent without approval | Word rules only prepare, never send | `d-03-false-dispatch` |
| D-04 | Dismissed complaint | Critical | An email to a department that the AI reads as "nothing" is not kept. An email to the CSM is kept and can be found in the customer's profile | Keep it where the CSM can find it | `d-04-dismissed-complaint` |
| D-05 | Promised escalation | High | The Rules page says that managers are told after 30 minutes and 1 hour. After 6 hours, no such message exists | Only promises that are true | `d-05-escalation-claims` |
| D-07 | Invalid level from the AI | High | 2 of 4 checks pass since Step 03B: the draft says that the AI's answer could not be used, and nothing is sent. The level is still not asked | Ask the CSM | `d-07-invalid-level` |
| N-01 | Unknown employee | Critical | **Repaired in Step 03A.** Before: a **note** by an unknown colleague stopped the reading. An unknown **owner** didn't stop it, but the name was lost | Keep the name, go on | `n-01-unknown-employee` |
| N-02 | Mail in the wrong order | High | A colleague's answer that arrives first is lost | Both messages, in the right order | `n-02-out-of-order` |
| N-03 | Doubled mail | High | The same words with a new id count as "wrote again" (1 of 6 checks still fails). The same id twice in one delivery is counted once since Step 03A | Count doubles once | `n-03-duplicates` |
| N-04 | Reopened ticket | High | From Solved back to New, or to Reopened, stays "to check" on Desk. Back to In progress works | Open again on Desk | `n-04-reopened-ticket` |

**More exact than the audits:** the Step 01 report said for N-01 that an unknown owner or note writer stops the reading. Only the note writer does. For N-04, the ticket doesn't have to move to another department.

## Findings of Step 03B

| ID | Description | Evidence | Business impact | Severity | Part | Resolution | Status |
|---|---|---|---|---|---|---|---|
| B-01 | Critical drafts, and all drafts with an old option, went out without approval | D-03, R-04 before the change | Wrong tickets in the CSM's name | Critical | `live.js`, `pend` | One gate for every new ticket | Repaired |
| B-02 | One word such as "nobody" or "everyone" made a message Critical | D-03 | False alarms | Critical | `live.js`, `gauge` | Whole phrases, praise and doubt are recognised, and the result is only a suggestion | Repaired |
| B-03 | Matching a customer was treated as knowing the person | Step 03A tests | A stranger could cause a ticket | Critical | `live.js`, `review.js` | Two steps: customer, then identity | Repaired |
| B-04 | The history missed that a change ended an approval | S-25 | Wrong history | High | `gate.js` | State is read before the change | Repaired before the commit |
| B-05 | After saving or a failed sending, the form showed the first suggestion again | S-25, S-29 | The CSM's text could be lost | High | `build.py` | The form shows the latest version | Repaired before the commit |
| B-06 | Only the first name of the approver was kept | Journey A | Weak history | Medium | `virtual-company/index.html` | The full name goes to the history | Repaired |
| B-07 | The start page of the virtual company stopped drawing when an unknown person had written | Journey A | Test company only | Low | `virtual-company/index.html` | Shows the address | Repaired |
| CR-1 | A change saved while the AI was reading again was lost | CR-1 | The CSM's text lost | High | `live.js` | The reading is dropped if the draft changed | Repaired before the commit |
| CR-2 | A draft that turned out to belong to an open ticket could be approved, and its text went nowhere | CR-2 | Work lost | High | `live.js` | The gate points to the open ticket | Repaired before the commit |
| CR-3 | Doubting one person took other people's messages out of Approvals too | CR-3 | A real complaint unanswered | High | `live.js` | Only that person's messages go | Repaired before the commit |
| CR-4 | A doubted address counted as verified again after changing the customer away and back | CR-4 | A way around the check | Critical | `live.js` | A doubted address always needs the check | Repaired before the commit |
| CR-5 | Salesforce (simulated) kept only one approval number per ticket | CR-5 | A repeated note after a lost answer | Medium | `engine.js` | Keeps all numbers | Repaired before the commit |
| B-08 | Two approved drafts about one problem can end on the same Salesforce ticket. Desk then shows two entries, and updates reach only one | Read in the code, not reproduced | A wrong "late" sign | Medium | `live.js` | Step 03C or later | Open |
| B-09 | On an approved critical ticket, "Support was told right away" is shown before Salesforce has confirmed it | Pictures 10 and 15 | Slightly too early | Low | `csm-request-desk/index.html` | Later | Open |
| B-10 | On a phone, the short message at the bottom covers part of the notification box | Picture 06 at 390 | Cosmetic, older than this step | Low | Styles | Later | Open |
| B-11 | The older, separate demo `csm-request-desk` still has the option to send alone | Read in the code | None for Desk in the virtual company | Low | `csm-request-desk` | Vishal decides | Open |

## What Step 03B doesn't do

- It is a rule inside a simulation, not a login. Everybody who can open the page counts as the CSM.
- Desk can't check an identity. It records what the CSM says, and how they checked it.
- A known address counts as a verified contact. Desk can't see a forged address or a stolen mailbox. The CSM can send such a draft back for a check.
- The simulated mailbox has no address for unknown people, so replies go to the customer's main contact.
- The person affected is "Not provided" unless somebody writes it, because no message says it in a separate field.
- The rules read English phrases. An emergency in unusual words can be missed by them, and is then "Desk isn't sure".
- A ticket that is already in Salesforce for an unknown customer is followed only after both identity steps.
- Decisions before this step have no history. Desk says "Not available" and invents nothing.

## What Step 03A doesn't do

- A match is valid for one message and its conversation. The next message of the same sender in a new conversation comes to Needs Review again. This is on purpose.
- A note by an unknown person is kept, but doesn't count as progress by the department until the CSM confirms the person for that ticket.
- The virtual company never sends an unknown person by itself, and its feed doesn't pass on the display name of a sender. The tests deliver such messages themselves.
- The time of a decision is the time of the virtual company.
- When the browser can't save at all, Desk still doesn't show it (D-09).

## Other findings in Desk, without a test

| ID | Finding | Priority |
|---|---|---|
| D-06 | A Salesforce ticket without an email or call doesn't appear on Desk | P1 |
| D-08 | No time limit for a question to Claude. One hanging question stops the reading (read in the code, not reproduced) | P1 |
| D-09 | Saving errors are not shown on Desk. The last writer wins | P1 |
| D-10 | **Solved in Step 03B.** Before: a rejection kept no reason, and an approval didn't say who gave it | done |
| D-11 | Desk is built by replacing text in an older page | P2 |
| D-12 | Unused code and old pages remain | P3 |
| D-13 | Very long lines and short names in the code | P2 |
| D-14 | Time limits are guesses. No holidays or time zones | P2 |
| D-15 | No prompt or model version is saved with a result | P1 |
| D-16 | Tests needed files of one machine. **Solved in this step** for the scripts of the current look | done |
| D-17 | Messages between the frames name no exact target | P3 |
| D-18 | Customers and ideas are fixed in the code | P2 |
| D-19 | The button with the initials at the top right shows "TC", but its spoken name is "Your settings" (accessibility rule label-content-name-mismatch). Found in Step 03A, older than it | P3 |
| N-05 | One outage at three customers makes three tickets without a link | P2 |

## Findings in the virtual company

| ID | Finding | Priority |
|---|---|---|
| V-01 | No situation or fault can be started on purpose | P0 |
| V-02 | No start number on the screen. A reload changes the day. A week with Desk doesn't repeat exactly | P0 |
| V-03 | The end check misses false tickets, single lost messages and tickets sent without approval | P0 |
| V-04 | How serious a problem is changes nothing | P1 |
| V-05 | A problem never gets worse, and customers go silent after three follow-ups | P1 |
| V-06 | New problems dry up in about a week without an active CSM | P1 |
| V-07 | No history before the first day | P1 |
| V-08 | Colleagues have no limit of work and are never absent | P1 |
| V-09 | One contact per company, one recipient per email | P1 |
| V-10 | No internal chat | P2 |
| V-11 | Desk and the answer key share a page | P2 |
| V-12 | The company's clock waits for Desk | P2 |
| V-13 | Only the last end check is kept | P1 |
| V-14 | An unused way of running time | P3 |
