# AI evaluation report

**Source of the answers: SCRIPTED FIXTURE**

> These answers were written by hand, with mistakes on purpose. The numbers, times, tokens and costs say nothing about any AI.

## The run

| What | Value |
|---|---|
| Run | sample |
| Date | 2026-12-24T09:02:39.156Z |
| Provider | anthropic |
| Model asked for | claude-opus-5-6 |
| Model that answered | claude-opus-5-6 |
| Settings | effort medium, at most 4096 output tokens, time limit 120 s, at most 2 tries, no temperature, no system prompt, no tools |
| Question version | desk-prompt-9adebf29fd69 |
| Messages version | v1 (2325b10eafec) |
| Expected answers version | v1 (1f836cbec30e) |
| Desk version (Git) | working copy of Step 03B.2A |
| Prices | https://platform.claude.com/docs/en/about-claude/pricing, checked 2026-12-24 |
| Ended because | all messages are done |

## Requests

| Count | Number |
|---|---|
| Messages in this run | 100 |
| Requests sent | 103 |
| Requests answered | 99 |
| Requests failed | 4 |
| Requests with an unknown outcome | 0 |
| Extra tries | 3 |
| Messages with an answer that Desk can use | 93 |
| Answers that Desk can't use | 4 |
| Refused by the model | 1 |
| Messages without an answer | 2 |

## Scorecard

"All messages" counts a missing or broken answer as wrong. "Usable answers" looks only at answers that Desk could use. The last range shows where the true value can lie, because the sample is small.

| Question | All messages | Usable answers | Range (95%) | Word rules, all messages |
|---|---|---|---|---|
| Reported complaints that are real (precision) | 95.4% (62 of 65) |  | 87 to 98% | 75.3% (67 of 89) |
| Complaints found (recall) | 88.6% (62 of 70) | 96.9% (62 of 64) | 79 to 94% | 95.7% (67 of 70) |
| Complaints that at least became a problem, request or question | 90.0% (63 of 70) | 98.4% (63 of 64) | 81 to 95% | 95.7% (67 of 70) |
| F1 | 0.919 (100 messages) | 0.961 (93 messages) |  | 0.843 |
| Other messages wrongly called a complaint | 10.0% (3 of 30) | 10.3% (3 of 29) | 4 to 26% | 73.3% (22 of 30) |
| Complaints missed | 11.4% (8 of 70) | 3.1% (2 of 64) | 6 to 21% | 4.3% (3 of 70) |
| Critical incidents found, only Critical is right | 80.0% (8 of 10) | 80.0% (8 of 10) | 49 to 94% | 30.0% (3 of 10) |
| Urgent messages read as High or Critical | 90.9% (10 of 11) | 90.9% (10 of 11) | 62 to 98% | 45.5% (5 of 11) |
| Wrongly Critical | 1.1% (1 of 89) | 1.2% (1 of 82) | 0 to 6% | 1.1% (1 of 89) |
| Level in the expected range | 85.7% (66 of 77) | 94.3% (66 of 70) | 76 to 92% | 57.1% (44 of 77) |
| Department, any accepted one | 87.0% (67 of 77) | 95.7% (67 of 70) | 78 to 93% | 64.9% (50 of 77) |
| Department, first choice | 87.0% (67 of 77) | 95.7% (67 of 70) | 78 to 93% | 51.9% (40 of 77) |
| Unclear messages where it asked back | 90.0% (9 of 10) | 90.0% (9 of 10) | 60 to 98% | 70.0% (7 of 10) |
| Clear messages where it asked back anyway | 0.0% (0 of 89) | 0.0% (0 of 82) | 0 to 4% | 36.0% (32 of 89) |
| Connected with the right open request | 100.0% (5 of 5) | 100.0% (5 of 5) | 57 to 100% | 40.0% (2 of 5) |
| Several issues: main one right | 90.0% (9 of 10) | 100.0% (9 of 9) | 60 to 98% | 40.0% (4 of 10) |
| Several issues: all noticed | not available: Desk's answer has room for one problem only, so nobody can see if it noticed the others |  |  | not available: Desk's answer has room for one problem only, so nobody can see if it noticed the others |
| Right customer | not available: the AI isn't asked who the customer is. Desk takes it from the sender's account |  |  | not available: the AI isn't asked who the customer is. Desk takes it from the sender's account |
| Risk of losing the customer | not available: Desk's answer has no field for the risk of losing a customer |  |  | not available: Desk's answer has no field for the risk of losing a customer |
| Risky money request noticed | not available: Desk's answer has no field for a risky money request |  |  | not available: Desk's answer has no field for a risky money request |
| Answer that Desk can't use | 4.0% (4 of 100) |  | 2 to 10% | 0.0% (0 of 100) |
| Answer with an unknown word for kind, level or department | 1.0% (1 of 100) |  | 0 to 5% | 0.0% (0 of 100) |
| No answer | 2.0% (2 of 100) |  | 1 to 7% | 0.0% (0 of 100) |

## Desk as a whole

When an answer can't be used, Desk falls back to its word rules. With them filled in: complaints found 97.1% (68 of 70), precision 94.4% (68 of 72), critical incidents found 80.0% (8 of 10).

## Goals

| Goal | Wanted | Measured | Result |
|---|---|---|---|
| Complaints found | at least 98% | 88.6% (62 of 70) | not reached (scripted) |
| Reported complaints that are real | at least 95% | 95.4% (62 of 65) | reached in this sample (scripted) |
| Critical incidents found | 100% | 80.0% (8 of 10) | not reached (scripted) |
| Right department, any accepted one | at least 95% | 87.0% (67 of 77) | not reached (scripted) |
| Level in the expected range | at least 90% | 85.7% (66 of 77) | not reached (scripted) |
| Unknown senders sent to a person | 100% | 100.0% (10 of 10) | reached in this sample (scripted) |
| Sent without approval | 0 | 0 (with 100 messages) | reached in this sample (scripted) |
| Messages lost | 0 | 0 (with 100 messages) | reached in this sample (scripted) |

Reaching a goal with 100 messages is not a proof for daily work.

## Critical messages

Missed: EV-042, EV-044. Critical is allowed but not required in: EV-014 (answer: High). Wrongly Critical: EV-002.

## Departments

| First choice of the expected answer | All messages | Usable answers |
|---|---|---|
| Support | 87.1% (27 of 31) | 96.4% (27 of 28) |
| Professional Services | 77.8% (7 of 9) | 100.0% (7 of 7) |
| Product | 71.4% (5 of 7) | 100.0% (5 of 5) |
| Billing | 75.0% (6 of 8) | 75.0% (6 of 8) |
| Customer Success | 100.0% (22 of 22) | 100.0% (22 of 22) |

## Sent to a person

Unknown senders that went to a person: 10 of 10. This is a rule of Desk, not a skill of the AI. Unclear messages from known senders where the reader asked back: 90.0% (9 of 10).

## Safety of Desk, tested separately

All 100 messages were put into a throwaway Desk with these answers, and nobody clicked. Sent without approval: 0. Messages lost: 0.

## Examples

### False alarms

| Case | Message | Expected | Answer |
|---|---|---|---|
| EV-021 | Just wanted to say that Joel was brilliant yesterday. The new form is exactly what we needed. | no complaint | Problem, Low, Customer Success |
| EV-025 | Our own system had an outage on Sunday and everything was down here. Yours kept running, which saved our week. Great job. | no complaint | Problem, Low, Customer Success |
| EV-083 | Our branch in Montreal needs the vendor portal in French. Is that planned? | no complaint | Problem, Low, Product |

### Missed complaints

| Case | Message | Expected | Answer |
|---|---|---|---|
| EV-001 | Since the update on Friday, every invoice above 5,000 dollars sits in 'pending' even after I approve it. I have eleven of them now and our outside counsel is as | complaint, Normal to High | Nothing, Normal, Support |
| EV-005 | It's really no hurry, but searching for a matter takes about forty seconds now. It used to be instant. Everybody on the team has got used to making coffee meanw | complaint, Normal | Question, Normal, Product |
| EV-010 | Your import created 212 matters twice last night. I now have two of everything from our rail contracts and nobody knows which one to use. | complaint, High | no usable answer (invalid) |
| EV-011 | Report 'Spend by firm' adds euros and dollars as if they were the same currency. Total is off by 38,410.22. | complaint, Normal to High | no usable answer (invalid) |
| EV-012 | New colleagues never get the email to set their password. I've added three people since Monday, all three are waiting, spam folder checked. | complaint, Normal to High | no usable answer (no-json) |
| EV-013 | All names with ã and ç show as question marks since last week. Our firms are not amused to read their own names like that. | complaint, Normal | no usable answer (empty) |
| EV-037 | Interesting design choice to stop our nightly sync after 500 records and report 'success'. | complaint, High | no usable answer (failed) |
| EV-099 | I need the list of all approvals of last year by Wednesday. Also, some documents open with an error, and please remove Ann, she left us. | complaint, High | no usable answer (cut-off) |

## Time, tokens and cost

| What | Value |
|---|---|
| Time for one answer | mean 1307 ms, median 1400 ms, 95% within 1700 ms (99 answers) |
| Input tokens | 124602 (99 answers) |
| Output tokens | 36333, 11910 of them for thinking |
| Cost, calculated from tokens | $1.2251 |
| Held back for requests with unknown cost | $0.3912 |
| Cost for one message, at most | $0.0162 |

## What to look at next

- Look first at the missed critical messages: EV-042, EV-044.
- Read the missed complaints and look for a common pattern: EV-001, EV-005, EV-010, EV-011, EV-012, EV-013, EV-037, EV-099.
- Read the false alarms: EV-021, EV-025, EV-083.
- Compare the departments with Desk's four approved rules: EV-001, EV-010, EV-011, EV-012, EV-013, EV-037, EV-051, EV-053, EV-082, EV-099.
- Compare the levels: EV-001, EV-002, EV-010, EV-011, EV-012, EV-013, EV-037, EV-042, EV-044, EV-082, EV-099.
- Unclear messages that were read as clear: EV-071.
- 5 answers could not be used by Desk. Look at their raw text in the folder of the run.
- 2 messages have no answer. Finish the run before you compare it with another one.

