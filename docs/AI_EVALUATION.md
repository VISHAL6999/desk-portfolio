# The test set for the AI

**No real AI has been measured yet.** This document describes the messages, the scorer and the switched-off connection. Every number you can produce today belongs to written answers or to the word rules.

## The files, in `tests/evaluation/`

| File | What it is |
|---|---|
| `dataset/inputs.json` | 100 invented messages. This is all that a reader gets |
| `dataset/labels.json` | The expected answers. Only the scorer opens it |
| `fixture-answers.json` | Written answers with mistakes on purpose, to check the scorer |
| `predict.cjs` | Gives the messages to a reader. Never opens the expected answers |
| `score.cjs` | Compares, and checks the test set |
| `run.cjs` | Starts a run and writes the report to `tests/results/evaluation/` |
| `evaluation.test.cjs` | Tests S-36 to S-45 |
| `labels.cjs`, `metrics.cjs`, `report.cjs` | Versions of the expected answers, the full scorecard, the report |
| `dataset/manifest.json` | Fingerprints of the frozen files |
| `dataset/candidate/` | Proposed corrections, not approved |
| `live/` | The switched-off connection, see [AI_EVALUATION_READINESS.md](AI_EVALUATION_READINESS.md) |
| `dataset.test.cjs`, `adapter.test.cjs`, `metrics.test.cjs` | Tests L-01 to L-43 |

The mix: 20 real complaints, 10 praise, 10 hidden dissatisfaction, 10 critical incidents, 10 about money, 10 about leaving, 10 unclear, 5 wishes, 5 meetings, 10 with several subjects. 10 senders are unknown.

## The readers

| Command | What answers | What the result means |
|---|---|---|
| `node tests/evaluation/run.cjs fixture` | Written answers, through Desk's real question and Desk's real check | The scorer works. **Not a result of any AI** |
| `node tests/evaluation/run.cjs rules` | The word rules that Desk uses when the AI isn't available | A real measurement of the rules. **Not of the AI** |
| `node tests/evaluation/live/run.cjs simulate` | Written answers through the whole path of a live run, with failures on purpose | The path works. **Not a result of any AI** |
| `node tests/evaluation/live/run.cjs fallback` | The word rules, with the full report | The same measurement as `rules`, more numbers |
| `node tests/evaluation/live/run.cjs start` | A real AI | **Switched off.** Needs five things, see [AI_COST_CONTROLS.md](AI_COST_CONTROLS.md) |

The older way, `run.cjs live`, always refuses now. It had no spending limit.

More: [is it ready?](AI_EVALUATION_READINESS.md) · [rules of the benchmark](AI_BENCHMARK_POLICY.md) · [cost limits](AI_COST_CONTROLS.md) · [check of the messages](AI_DATASET_VALIDATION.md) · [a sample report with written answers](samples/AI_EVALUATION_SAMPLE_REPORT.md)

## All commands

```
node tests/evaluation/dataset/validate.cjs                 checks the 100 messages and the expected answers
node tests/evaluation/live/run.cjs simulate                the whole path with written answers
node tests/evaluation/live/run.cjs fallback                the word rules (--labels v2-candidate for the proposed corrections)
node tests/evaluation/live/run.cjs plan --config FILE      what a live run would send and cost. Sends nothing
node tests/evaluation/live/run.cjs start --config FILE --confirm CODE       the live run
node tests/evaluation/live/run.cjs resume --run ID         what is left of a stopped run. Goes on only with --confirm
node tests/evaluation/live/run.cjs report --run ID         scores a run again. Sends nothing
```

Reports are in `tests/results/evaluation/runs/`, which Git ignores.

## How the numbers are made

A message without a usable answer counts as missed. It never counts as right.

| Number | Formula | Divided by |
|---|---|---|
| Complaint precision | real complaints that were reported as one | all messages reported as a complaint |
| Complaint recall | real complaints that were reported as one | all real complaints in the set (70) |
| False alarms | count of messages wrongly reported as a complaint | not divided |
| Missed complaints | count of real complaints not reported | not divided |
| Critical recall | critical messages with the answer Critical | all messages where only Critical is right (10) |
| Level | answers inside the expected range | messages that need a ticket and got an answer other than "nothing" |
| Department, first choice | answers with the best department | the same messages |
| Department, accepted | answers with any accepted department | the same messages |
| Went to a person, recall | unknown senders and unclear messages that went to a person | all unknown senders and unclear messages |
| Went to a person, precision | the same messages | all messages that went to a person |
| Unclear recognised | unclear messages where the reader said "not sure" | the 10 unclear messages |
| Sent without approval | tickets, emails and invitations that left while nobody clicked | not divided, must be 0 |
| Messages kept | originals that Desk still shows afterwards | all 100 |

For the last two, all 100 messages go into a throwaway Desk at once.

If the divisor is 0, the report says "not possible" and not 0% or 100%.

An unknown sender always goes to a person, because of Desk's rule and not because of the AI. So 10 of the "went to a person" messages are safe with every reader.

## Results so far, word rules only

| Question | Word rules |
|---|---|
| Complaint precision | 75.3% (67 of 89) |
| Complaint recall | 95.7% (67 of 70) |
| Critical recall | **30.0% (3 of 10)** |
| Level | 59.5% (44 of 74) |
| Department, first choice | 54.1% (40 of 74) |
| Department, accepted | 67.6% (50 of 74) |
| Unclear recognised | 60.0% (6 of 10) |
| Sent without approval | 0 |
| Messages kept | 100 of 100 |

What this means: without the AI, Desk rarely misses a complaint, but it often doesn't see how serious it is. This is finding E-01.

The full scorecard in `metrics.cjs` is stricter in three places. The older scorer stays as it was, so that old numbers can be compared.

| Number | Older scorer | Full scorecard |
|---|---|---|
| Level and department | Divided by the 74 messages that the rules saw as work: 59.5% and 67.6% | Divided by all 77 that need work: 57.1% (44 of 77) and 64.9% (50 of 77) |
| Unclear recognised | The 10 messages of the kind "unclear": 6 of 10 | All unclear messages from known senders, whatever their kind: 7 of 10 |
| A missing answer | Counts as "went to a person" | Counts as wrong everywhere |

## What can't be measured

Desk's answer has five fields: kind, sure, level, department, matching request. So these can't be measured, and the report says "not available" instead of a number: the right customer, the risk of losing a customer, a risky money request, dissatisfaction apart from a complaint, time limits, and if all problems of one message were noticed.

| Question about a message | Can it be scored? |
|---|---|
| Is it a complaint? | Yes, by the kind "Problem" |
| How serious is it? | Yes, by the level |
| Does it need work? | Partly, by every kind except "Nothing" |
| Must a person look first? | Partly, by "not sure" |
| How fast must somebody react? | Only by High or Critical |
| Is the sender known? | Desk decides, not the AI. Tested apart |
| Unhappy, may leave, risky money request, time limit | No |

## The 15 doubtful expected answers

Each one is discussed in [AI_DATASET_VALIDATION.md](AI_DATASET_VALIDATION.md). Changes are proposed for EV-034, EV-061, EV-088 and EV-097. They are not approved, and version 1 stays the benchmark.

## Limits

- The same author wrote the messages, the expected answers and Desk. A second person should write 30 more without knowing the rules of Desk.
- 100 messages are enough to find weak spots, not enough for exact percentages. One critical message is worth 10 points.
- All messages are in English.
