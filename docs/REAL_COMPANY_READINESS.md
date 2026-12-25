# What Desk needs for a real company

A plan for later. **Nothing in here is built, and none of it is a defect of the simulation.** Defects are in [KNOWN_ISSUES.md](KNOWN_ISSUES.md). The numbers under "Needs first" refer to this list.

My advice for the order: 6, 15 and 8 first, because everything else rests on sign-in, a real database and separated customers. Then 1 to 4, read-only at the beginning. Sending comes last.

## 1. Real Gmail integration

- **Today in the simulation:** All emails come from the virtual company. A message leaves Desk only as a note to the page around it.
- **Needed in a real company:** Read and send through the official Gmail API with the smallest permissions. Every sent message keeps Desk's own message number, so a lost answer never causes a second email.
- **Why it matters:** Without it, Desk helps nobody in a real working day.
- **Needs first:** 6, 8 and 13. Approval by the company's IT.
- **Done when:** In a test mailbox, 100 messages with forced network errors: none lost, none sent twice, none to a person who wasn't chosen.

## 2. Real Salesforce integration

- **Today in the simulation:** A small imitation answers at once and keeps every approval number.
- **Needed in a real company:** Create and read cases through the API. An external ID field holds the approval number, so Salesforce itself refuses a double.
- **Why it matters:** Tickets reach the real departments.
- **Needs first:** 6, 7 and 19. Fields agreed with the Salesforce team.
- **Done when:** In a sandbox: 500 approvals with repeated and lost answers give exactly 500 cases.

## 3. Trusted CRM contact associations

- **Today in the simulation:** One contact per customer, written in the code.
- **Needed in a real company:** People, roles and accounts come from the CRM, with their start and end. Former contacts lose access at once.
- **Why it matters:** A former employee must not get confidential answers.
- **Needs first:** 2.
- **Done when:** A contact removed in the CRM can't be chosen in Desk after the next sync.

## 4. Email sender authentication

- **Today in the simulation:** A known address counts as the known person.
- **Needed in a real company:** Check SPF, DKIM and DMARC for each email. A failed check goes to Needs Review.
- **Why it matters:** A forged address could start a ticket or learn something.
- **Needs first:** 1.
- **Done when:** Forged test emails with a known address never count as verified.

## 5. Verified communication channels

- **Today in the simulation:** The CSM says how the identity was checked. Desk writes it down.
- **Needed in a real company:** A list of allowed ways, such as a call to the number in the CRM. A number from the doubtful email itself never counts.
- **Why it matters:** Calling the number of a fraudster proves nothing.
- **Needs first:** 3.
- **Done when:** The check can't be finished with data from the message itself.

## 6. Individual employee authentication

- **Today in the simulation:** Whoever opens the page is the CSM. The name comes from the settings.
- **Needed in a real company:** Company sign-in with two factors. Each decision belongs to a signed-in account.
- **Why it matters:** "Approved by" must be proof, not a text.
- **Needs first:** IT of the company.
- **Done when:** No approval without a session. A name can't be typed in.

## 7. Role-based authorization

- **Today in the simulation:** Everybody can do everything.
- **Needed in a real company:** Roles, such as CSM, stand-in, team lead and auditor. The server checks each action.
- **Why it matters:** A new colleague shouldn't close another team's critical ticket.
- **Needs first:** 6.
- **Done when:** Each forbidden action is refused by the server, not only hidden on the page.

## 8. Customer account isolation

- **Today in the simulation:** The rule is in the code of the page. Tests S-08 and S-18 check it.
- **Needed in a real company:** The database itself separates customers. Each request says which customer it is for.
- **Why it matters:** Law departments' data in the wrong hands is the worst case.
- **Needs first:** 7 and 15.
- **Done when:** Requests for another customer's data get nothing, also when the page is manipulated.

## 9. Organization-level data isolation

- **Today in the simulation:** There is one organization.
- **Needed in a real company:** Each organization has its own space, keys and backups.
- **Why it matters:** Needed as soon as a second company uses Desk.
- **Needs first:** 8.
- **Done when:** A full test with two organizations finds no shared record.

## 10. Suspicious request indicators

- **Today in the simulation:** An unknown sender goes to Needs Review. Desk shows a different answer address and never uses it.
- **Needed in a real company:** Point out new bank details, pressure, new addresses and similar-looking domains. A person decides.
- **Why it matters:** Stops typical fraud before money moves.
- **Needs first:** 4 and 5.
- **Done when:** A set of invented fraud emails: each one is marked before anybody can approve.

## 11. Financial request confirmation

- **Today in the simulation:** A change of bank details is a normal ticket. Case EV-055 of the test set describes one.
- **Needed in a real company:** A second person and a second channel for bank details, refunds and credits.
- **Why it matters:** One email must never move money.
- **Needs first:** 5 and 7.
- **Done when:** Without the second yes, nothing leaves, also when the first person is an admin.

## 12. Permanent identity verification history

- **Today in the simulation:** The history is in the saved state of one browser. Lines are only added, but nothing stops a manipulation.
- **Needed in a real company:** A history on the server that nobody can change, with a time from the server.
- **Why it matters:** Answers the question "who said this was Dana?" a year later.
- **Needs first:** 6 and 15.
- **Done when:** Trying to change an old line fails and is reported.

## 13. Recipient authorization

- **Today in the simulation:** Only people from the directory of the same customer, after an explicit yes. In the virtual company, this is one person.
- **Needed in a real company:** For each contact: which subjects may they see? Checked again at the moment of sending.
- **Why it matters:** A finance contact shouldn't read an HR complaint.
- **Needs first:** 3 and 8.
- **Done when:** A contact without the right is refused, also when it was taken away after the approval.

## 14. Privacy and data retention

- **Today in the simulation:** Only invented data, kept until somebody deletes it.
- **Needed in a real company:** Rules for how long, for deletion and for exports, together with the legal team. Contracts for data processing.
- **Why it matters:** Required by law and by most enterprise customers.
- **Needs first:** Legal team.
- **Done when:** A deletion request removes a person everywhere, backups included, in the agreed time.

## 15. Production persistence

- **Today in the simulation:** The state is one text in the browser or in the page's store.
- **Needed in a real company:** A database with transactions. A message is confirmed only after it is saved.
- **Why it matters:** A closed laptop must not lose a complaint.
- **Needs first:** A server.
- **Done when:** Switch off the server in the middle of 1,000 messages: none is missing.

## 16. Concurrent updates

- **Today in the simulation:** The last writer wins (D-09).
- **Needed in a real company:** Version numbers. The second person sees that something changed.
- **Why it matters:** Two CSMs could overwrite or answer twice.
- **Needs first:** 6 and 15.
- **Done when:** Two people approve the same draft at once: one ticket, and a clear note for the second.

## 17. Production monitoring

- **Today in the simulation:** Errors are seen only by the person at the screen.
- **Needed in a real company:** Alerts for stopped reading, open confirmations and failed sending. No customer text in the logs.
- **Why it matters:** A silent stop is worse than an error.
- **Needs first:** 15.
- **Done when:** A stopped connection is reported within five minutes.

## 18. Backup and disaster recovery

- **Today in the simulation:** Git bundles of the code, restored and tested in each step. Saved days are not in them.
- **Needed in a real company:** Daily backups in another place, and an agreed time to be back.
- **Why it matters:** Trust after an outage.
- **Needs first:** 15.
- **Done when:** A restore twice a year, with measured time and compared data.

## 19. Live integration error handling

- **Today in the simulation:** The tests know refused, late, missing and repeated answers.
- **Needed in a real company:** Also limits per minute, expired permissions, partial outages and long queues.
- **Why it matters:** Gmail and Salesforce will fail one day.
- **Needs first:** 1 and 2.
- **Done when:** One hour without Salesforce: nothing lost, nothing double, honest messages.

## 20. AI provider privacy and cost management

- **Today in the simulation:** The page asks Claude through the viewer's own account. The tests use written answers.
- **Needed in a real company:** A contract that forbids training with the data, an agreed region, a monthly limit and as little text as possible for each question.
- **Why it matters:** Legal text is confidential, and costs grow with each customer.
- **Needs first:** 14.
- **Done when:** The limit stops new questions, and the word rules take over with a visible sign.

## 21. Auditable decision records

- **Today in the simulation:** The history shows message, person, version, approval and sending. The version of the model and of the question is missing (D-15).
- **Needed in a real company:** Store the model, the question's version, the suggestion and the human decision together, with an export for auditors.
- **Why it matters:** Explains each ticket, and shows where the AI is wrong.
- **Needs first:** 12.
- **Done when:** For 20 random tickets, somebody from outside can explain each decision from the export alone.

## 22. Live AI evaluation

- **Today in the simulation:** 100 invented messages, a scorer and a switched-off connection are ready. No real answer has been measured.
- **Needed in a real company:** A run for each new model or question, several times, with a limit that stops a bad version.
- **Why it matters:** "How often is it right?" is the first question of every buyer.
- **Needs first:** 20, a budget, and a check of the 15 doubtful expected answers.
- **Done when:** Three runs with real answers. All critical messages found, or each miss explained, before a pilot.

