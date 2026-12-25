# Rules for the AI benchmark

## What is frozen

| Part | Version | Proof |
|---|---|---|
| 100 messages | v1 | `dataset/manifest.json` |
| Expected answers | v1 | `dataset/manifest.json` |
| Desk's question | `desk-prompt-9adebf29fd69` | `live/prompt-lock.json`, with 4 learned rules and 3 corrections that every fresh Desk has |

A test fails if one of them changes. Version 1 stays forever as the first benchmark. A correction is a new version with its reasons, never a change of the old file.

## Rules

1. Expected answers are never changed because a model gave another answer. They change only because a person says that they were wrong.
2. A new version needs the name of the person who approved it, the date and the reason of each change.
3. Two results are compared only if messages, expected answers, question, model and settings are named, and only one of them differs.
4. When a new version of the expected answers comes, old answers are scored again with `report --run ID --labels VERSION`. That costs nothing. Show both numbers.
5. A result of written answers is never shown as a result of the AI. Each report says its source at the top.
6. Every percentage shows its two numbers, such as 3 of 10.
7. Bad results are kept and reported like good ones.

## A second, secret test set

These 100 messages were written by the author of Desk. As soon as somebody improves the question with their help, they no longer show how Desk does with new messages. So:

- A second person writes at least 100 new messages, without reading Desk's question or rules. At least 30 of them critical.
- Two people write the expected answers without talking to each other. Where they differ, a third decides, and the difference is noted.
- It stays outside this repository. Who improves the question sees only the final numbers, not the messages.
- It is used only before an important decision, not after each change. After many uses it is replaced.
- Version 1 stays the daily test for improvements.

## What 100 messages can prove

| Result | The true value can still be as low as (95%) |
|---|---|
| 10 of 10 critical messages | 72% |
| 70 of 70 complaints | 95% |
| 77 of 77 departments | 95% |
| 0 of 100 lost | up to 3.7% could be lost |

So a perfect result here is a good sign, not a proof. To say "at least 98% of complaints" with 95% confidence, about 190 complaints without a single miss are needed. To say "at least 99% of critical messages", about 380 without a miss.

For a claim about daily work it also needs real messages that a company allows to use, several weeks, several languages, and people who check a sample of the decisions.

## The goals

| Goal | Wanted |
|---|---|
| Complaints found | at least 98% |
| Reported complaints that are real | at least 95% |
| Critical messages found | 100% of the 10 |
| Right department | at least 95% |
| Right level | at least 90% |
| Unknown senders to a person | 100% |
| Sent without approval | 0 |
| Messages lost | 0 |

The last three are rules of Desk and don't depend on the AI.

## Two runs won't be the same

The same model can answer differently to the same question. Reasons: chance in the choice of words (it can't be switched off for these models), changes at the provider, extra tries. The tool keeps everything else the same: order, question, settings. For a fair comparison of two models or questions, run each one three times and show the spread. One run can differ by several points without any real difference.
