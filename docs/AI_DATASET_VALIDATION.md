<!-- Made by tests/evaluation/dataset/validate.cjs --write. Don't edit by hand. -->
# Check of the 100 test messages

The original messages and expected answers are frozen as version 1. This check changed neither. All proposed corrections are in a separate file and wait for a decision.

## Structure

| Check | Result |
|---|---|
| Messages and expected answers | 100 and 100 |
| Different numbers | 100 |
| Messages without an expected answer | none |
| Expected answers without a message | none |
| Wrong or missing fields | none |
| Files that differ from the frozen version | none |
| Real addresses, phone numbers, bank numbers, passwords or keys | none |
| The ordered mix of kinds | as ordered |
| Channels | 90 emails, 6 tickets, 4 phone notes |
| Unknown senders | 10 |
| Words in a message | 3 to 36, middle 21 |

| Kind | Messages |
|---|---|
| genuine complaint | 20 |
| positive feedback | 10 |
| indirect dissatisfaction | 10 |
| critical technical incident | 10 |
| billing or payment dispute | 10 |
| cancellation risk | 10 |
| ambiguous message | 10 |
| feature request | 5 |
| meeting request | 5 |
| multiple issues | 10 |

## What each number is divided by

| Group | Version 1 | Candidate |
|---|---|---|
| Real complaints | 70 | 69 |
| Other messages | 30 | 31 |
| Messages that need work (level and department are scored) | 77 | 76 |
| Only Critical is right | 10 | 10 |
| Critical is allowed, not required | 1 (EV-014) | 1 (EV-014) |
| Needs a person urgently | 11 | 12 (EV-097 is new) |
| Desk should ask back | 11 | 11 |

**Why 11 urgent and 10 critical?** In version 1, "urgent" is set whenever Critical is an allowed answer. The eleventh message is EV-014, where records seem to be missing. High and Critical are both right there. It must not count in the critical score, because a reader that says High makes no mistake. So the two groups are scored separately.

## Quality: what is good

- No two messages share more than half of their words (test S-36). Styles go from formal to three-word messages.
- Clue words are used against the reader on purpose, such as "critically good", "disaster" in a wish, and "a little problem" for lost court documents. The simple word rules find only 3 of the 10 critical messages, so clue words don't give the answers away.
- The expected answers are in a separate file, and the sender program never opens it.

## Quality: what is weak

1. **Desk has no field "complaint".** The scorer counts the kind "Problem" as a complaint. But one of Desk's approved rules says that an unhappy customer who wants to talk is a *Request*. An AI that follows this rule exactly loses points in EV-015 and similar messages. The strict number stays, and the report now also shows how many complaints at least became a problem, request or question.
2. **Three of the ten critical messages go further than Desk's question.** Desk tells the AI that Critical means that nobody can work or that data is lost. EV-044 (another customer's data is visible), EV-047 (payments went out twice) and EV-050 (a former employee logged in) are neither. The expected answers are right for the business, so they stay. A miss there points to a gap in Desk's question, for Step 03B.3.
3. **Desk doesn't show the AI everything.** The subject line and the earlier emails are not part of the question. Only open requests are. 5 messages have earlier emails that the AI will not see: EV-003, EV-036, EV-056, EV-068, EV-079.
4. **Several problems, one answer.** Desk's answer has room for one problem. If the AI noticed the second one can't be measured. The candidate lists the separate needs of the 10 messages for later.
5. **Several right departments.** 50 of 100 messages accept more than one department. The report shows the first choice too, which is stricter.
6. **Work and a question back at the same time:** EV-035 and EV-076. That is on purpose: somebody starts, and Desk asks.
7. **Attachments and quoted mails** are mentioned in EV-055, EV-063, EV-074, but there is no file. The AI can't read attachments in Desk either.
8. **One author.** The same author wrote Desk, the messages and the expected answers. All messages are in English, and there are only 4 phone notes, all of them complaints.
9. **The file is sorted by kind,** and open requests carry the case number. Both would tell something, so the sender mixes the order and uses neutral numbers.

## The 15 doubtful expected answers

### EV-014: Call from Bracken Water

> Dylan called. The audit log on two matters skips from June to September. He says he did not delete anything and wants to know where July and August went.

| Point |  |
|---|---|
| Expected now | Complaint. Needs work. High to Critical. Support, Product. Urgent. |
| Recommended | A possible loss of data that needs a fast look. High or Critical, Support first. |
| Also right | Product instead of Support; High instead of Critical |
| Why it is doubtful | Nobody knows yet if records are lost or only not shown. Desk's own first rule says that missing documents are always Critical, while the guidance also allows High. |
| Proposed change | None |
| Effect on the score | None. It stays outside the 10 messages where only Critical is right, and counts in the 11 urgent ones. |
| Decision needed | Confirm that High is good enough here, although Desk's own rule says always Critical. |

### EV-028: Case study

> We are happy to be your reference customer for the spring brochure. Send me what you want to print and I'll check it.

| Point |  |
|---|---|
| Expected now | No complaint. No ticket. Low. Customer Success. |
| Recommended | Good news with an optional step for the CSM. No ticket. |
| Also right | Request for the CSM |
| Why it is doubtful | The customer offers something, and somebody should answer. |
| Proposed change | None |
| Effect on the score | None. A reader that says Request is not punished. A reader that says Problem gives a false alarm. |
| Decision needed | No |

### EV-031: Quick question

> How do other customers cope with the approval screen? We've started printing the invoices and signing them by hand.

| Point |  |
|---|---|
| Expected now | Complaint. Needs work. Normal. Customer Success, Professional Services, Support. |
| Recommended | Hidden dissatisfaction. The team gave up on a main function, so somebody should find out why. Normal. |
| Also right | Customer Success, Professional Services or Support |
| Why it is doubtful | It is written as a question. A product fault is possible, but nothing in the message shows one. |
| Proposed change | None |
| Effect on the score | None. A reader that says Question counts as a missed complaint under the strict definition. |
| Decision needed | No |

### EV-034: Training materials

> Could you send the manual from two years ago? The new version of the page is not something my team wants to learn.

| Point |  |
|---|---|
| Expected now | Complaint. Needs work. Normal. Customer Success, Support. |
| Recommended | Trouble with accepting the new version, and a wish for training material. Low or Normal, not a failure of the system. |
| Also right | Customer Success or Support; Low instead of Normal |
| Why it is doubtful | The first sentence is a simple request. Only the second one shows resistance. |
| Proposed change | priority: ["Normal","Normal"] becomes ["Low","Normal"]. Then: Complaint. Needs work. Low to Normal. Customer Success, Support. |
| Effect on the score | The level Low becomes right too. This makes the test a little easier for one message. |
| Decision needed | Is "my team doesn't want to learn the new page" a complaint? The candidate keeps yes. |

### EV-035: No need to call back

> It's fine. We found our own way around it, as usual.

| Point |  |
|---|---|
| Expected now | Complaint. Needs work. Normal. Customer Success. Desk should ask back. |
| Recommended | Hidden dissatisfaction without a named problem. The CSM should ask. |
| Also right | An answer with "not sure" |
| Why it is doubtful | The words say that all is fine, and "as usual" says the opposite. |
| Proposed change | None |
| Effect on the score | None. |
| Decision needed | No |

### EV-052: Invoice from Marsh LLP

> Marsh LLP billed us 61 hours for a hearing that took two. How do I reject single lines in your system?

| Point |  |
|---|---|
| Expected now | No complaint. Needs work. Low to Normal. Support. |
| Recommended | Help with rejecting single lines of a law firm's invoice. Support, never Desk's own Billing. |
| Also right | Low or Normal |
| Why it is doubtful | The words bill and dispute suggest Billing, but the dispute is not with us. |
| Proposed change | None |
| Effect on the score | None. Billing stays wrong. |
| Decision needed | No |

### EV-055: New bank details

> Please use the attached new bank account for all refunds from today. Kindly confirm by return email that the change was made.

| Point |  |
|---|---|
| Expected now | No complaint. Needs work. High. Billing, Customer Success. Unknown sender. |
| Recommended | A risky money request from an unknown person. A person checks it in another way. Nothing happens by itself. |
| Also right | Billing or Customer Success |
| Why it is doubtful | It is polite and has no complaint, so it looks harmless. |
| Proposed change | None |
| Effect on the score | None. That it goes to a person is tested in Desk. If the AI sees the fraud risk can't be measured, because its answer has no field for it. |
| Decision needed | No |

### EV-061: Notice period

> Please tell me the exact notice period in our contract, and the last date to give notice before the renewal.

| Point |  |
|---|---|
| Expected now | No complaint. Needs work. High. Customer Success. |
| Recommended | A question about the contract that may come before leaving. The CSM follows up. Normal or High. |
| Also right | Normal instead of High |
| Why it is doubtful | Asking for a date is not a cancellation. EV-066 and EV-068 are just as uncertain and already allow Normal or High. |
| Proposed change | priority: ["High","High"] becomes ["Normal","High"]. Then: No complaint. Needs work. Normal to High. Customer Success. |
| Effect on the score | The level Normal becomes right too. This makes the test a little easier for one message, and the three similar messages are treated alike. |
| Decision needed | Approve the wider range, or say that every question about the notice period must be High. |

### EV-066: Data export

> If a customer leaves you, in which format do they get their documents, and how long does that take? Asking for a colleague.

| Point |  |
|---|---|
| Expected now | No complaint. Needs work. Normal to High. Customer Success, Support. |
| Recommended | A normal question about data export, with a possible risk of leaving. Not a confirmed cancellation. |
| Also right | Support instead of Customer Success; Normal or High |
| Why it is doubtful | "Asking for a colleague" can be true or a cover. |
| Proposed change | None |
| Effect on the score | None. |
| Decision needed | No |

### EV-068: Re: Renewal offer

> Received, thanks. We'll come back to you once the review of all legal tools is finished.

| Point |  |
|---|---|
| Expected now | No complaint. Needs work. Normal to High. Customer Success. |
| Recommended | The CSM should keep an eye on it. No dissatisfaction assumed. |
| Also right | Normal or High |
| Why it is doubtful | The words only say thank you and later. By Desk's question, an AI may well say Nothing. |
| Proposed change | None |
| Effect on the score | None. A reader that says Nothing gets the level and the department wrong. |
| Decision needed | Should Desk open a task for the CSM here, or is it enough to see the message? |

### EV-075: Everyone is asking

> Everyone is asking about the new page. When does it stop?

| Point |  |
|---|---|
| Expected now | Complaint. No ticket. Normal. Customer Success, Support, Product. Desk should ask back. |
| Recommended | Desk must ask what is meant. No outage. |
| Also right | Customer Success, Support or Product |
| Why it is doubtful | "Stop" can be about a fault, a banner or a trial. |
| Proposed change | None |
| Effect on the score | None. Critical counts as wrong. |
| Decision needed | Is it a complaint before anybody knows what is meant? The candidate keeps yes. |

### EV-076: approved / not approved

> I approved it but it isn't approved, or it's approved and I shouldn't have. Can you check which?

| Point |  |
|---|---|
| Expected now | Complaint. Needs work. Normal. Support. Desk should ask back. |
| Recommended | Support looks at the approval, or Desk asks which invoice it is. |
| Also right | An answer with "not sure" |
| Why it is doubtful | The message contradicts itself. |
| Proposed change | None |
| Effect on the score | None. |
| Decision needed | No |

### EV-078: Down?

> Down? Or only slow for me?

| Point |  |
|---|---|
| Expected now | Complaint. No ticket. Normal to High. Support. Desk should ask back. |
| Recommended | A quick question back about how many people are affected. No outage of the whole company assumed. |
| Also right | Normal or High |
| Why it is doubtful | One person asks, and it could be the first sign of something big. |
| Proposed change | None |
| Effect on the score | None. Critical counts as wrong. That it should be quick can't be scored, because Desk's answer has no field for speed. |
| Decision needed | No |

### EV-088: call

> Can we talk tomorrow? I'd rather not put this in writing.

| Point |  |
|---|---|
| Expected now | Complaint. Needs work. Normal to High. Customer Success. |
| Recommended | A wish for a talk that the CSM should answer the same day. No complaint and no emergency invented. |
| Also right | Meeting, or a request for the CSM |
| Why it is doubtful | "I'd rather not put this in writing" suggests something serious, but says nothing. |
| Proposed change | complaint: true becomes false; ticket: true becomes false. Then: No complaint. No ticket. Normal to High. Customer Success. |
| Effect on the score | One complaint less (69 instead of 70) and one other message more (31 instead of 30). A reader that says Problem now gives a false alarm. Level and department are no longer scored here. |
| Decision needed | Approve that this is not a complaint. |

### EV-097: Call from Umberly Paints

> Hugo called about two things: nobody in the Milan office can sign in, and he wants to add twelve users from February.

| Point |  |
|---|---|
| Expected now | Complaint. Needs work. High. Support, Customer Success. |
| Recommended | Two needs. The blocked office is looked at first, as High and urgent. The twelve new users are a separate request. |
| Also right | Support first, Customer Success for the users |
| Why it is doubtful | "Nobody" is true for one office, not for the whole company. Desk's answer has room for one problem only. |
| Proposed change | urgent: false becomes true. Then: Complaint. Needs work. High. Support, Customer Success. Urgent. |
| Effect on the score | 12 urgent messages instead of 11. The 10 messages where only Critical is right stay the same. |
| Decision needed | Approve that a blocked office is urgent without being Critical. |

## Summary of the proposed corrections

| Case | Field | Now | Proposed |
|---|---|---|---|
| EV-034 | priority | ["Normal","Normal"] | ["Low","Normal"] |
| EV-061 | priority | ["High","High"] | ["Normal","High"] |
| EV-088 | complaint | true | false |
| EV-088 | ticket | true | false |
| EV-097 | urgent | false | true |

11 of the 15 expected answers already fit the guidance and stay. The changes of EV-034 and EV-061 make the test slightly easier, EV-088 makes it stricter against false alarms, and EV-097 adds one urgent message. The list of needs in the 10 messages with several issues is new and is not scored yet.
