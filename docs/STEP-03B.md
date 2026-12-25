# Step 03B: identity, approval and history

## The rule

No new ticket leaves Desk unless `Gate.blocks(draft)` in `virtual-company/desk-src/gate.js` returns an empty list. It asks:

1. Is the customer known?
2. Is every person whose message is in the draft a known contact, or confirmed by the CSM?
3. Is the draft complete, and is Desk sure what it is about?
4. Is there no open ticket for the same problem?
5. Did the CSM approve **this version**?
6. Was it not sent, rejected or decided before?

How serious a problem is, and who read it (AI or rules), changes nothing in this list. Tickets that departments open in Salesforce are only followed and need no approval. When a customer wrote straight to a department and the CSM moves that problem, their click on "Save" is the explicit step, and it is recorded.

## The states

- **Person:** Unverified contact, Customer matched (identity not verified), Verified by CSM, Verified existing contact, Unable to verify, Verification revoked.
- **Draft:** Waiting for approval, Edited, Approved, Sending, Sent, Send failed, Not confirmed, Rejected, Verification pending.

## What is saved

- `S.trail`: the history. Lines are only added. Each has a number, time, person, state before and after, and the numbers of message, draft and ticket.
- `S.review[].idn`: the identity check. `S.pend[].m.msgs`: the original messages. `.a`: the first suggestion. `.e`: the CSM's changes. `.ap`: the approval of one version. `.out`: the sending.
- One draft has one approval number for all attempts. The simulated Salesforce never opens a second ticket for the same number.
- Older saves open without a migration. The old option to send alone is removed. A waiting draft of an unverified person goes back to Needs Review.

## Older tests that had to change

No test was removed. These checked the old behavior that this step forbids.

| Test | Checked before | Why it conflicts | Checks now |
|---|---|---|---|
| R-04 | A critical ticket goes out at once | Every new ticket needs approval | It waits, it is on the first page, the CSM is told, and it goes out only after the approval |
| R-12, R-13, R-13b | Matching the customer prepares a draft | Matching doesn't verify a person | Nothing after the match, a draft after the identity check, "Verified by CSM" |
| R-25, R-28, R-29, R-31 | The same, in one step | The same | Match and verify, with the same final result |
| R-27 | The history has the match | There are two decisions now | The history has the match and the verification |
| C-02, C-02b, C-03, C-05b | Use the match in one step | The same | The helper matches and verifies |
| C-06 | The name keeps "(not verified)" on the draft | The person is verified by then | The name without the mark |

Evidence for the new behavior: `tests/approval/`. The tests of the known defects were not changed.
