# Is the live AI test ready?

State: December 24, 2026, Step 03B.2A. **The tool is ready. No live request was ever sent, and no key was used.** What is missing is a decision by a person: which model, how much money, and the open points of the expected answers.

## How Desk asks the AI today

| Step | Where | What happens |
|---|---|---|
| 1 | `desk-src/live.js`, `ask` | Builds one text: the task, the levels, the departments, up to 12 learned rules, up to 6 corrections, the message, the customer's open requests |
| 2 | The page around Desk, `virtual-company/index.html` | Calls claude.ai's own function `sample.json(text, {cache: false})` |
| 3 | claude.ai | Adds its own frame and its own hint for a machine-readable answer, picks the model, uses the account of the person who has the page open |
| 4 | `desk-src/live.js`, `check` | Turns away an answer that isn't one of the known words. Then the word rules answer |

Desk doesn't ask for a temperature, a limit of the answer, a tool or a second try.

## Which model is it?

**Unknown, and not visible from Desk.** The page asks for no particular model, so claude.ai uses its normal middle one. The answer doesn't say which model wrote it. claude.ai may change it at any time.

So there are three different tests, and their numbers must never be mixed:

| Test | What it measures | Possible? |
|---|---|---|
| A. Desk exactly as it runs on claude.ai | The real product, hidden frame included | Only inside claude.ai, with the account of the person who opens the page. Not from outside |
| B. The same question over the provider's API | Desk's question with one named model | Yes, this is what the tool here does |
| C. Another model or another question | Comparison | Later, with the same tool |

B is not a proof for A. The question is word for word the same, but the frame of claude.ai is missing, and the model may be another one.

## What the tool does

```
questions (no expected answers) -> limits and approval -> one request at a time -> diary on disk
                                                                                       |
expected answers (opened only now) -> scorer <- Desk's own check of each answer <------+
```

| File in `tests/evaluation/live/` | Task |
|---|---|
| `source.cjs`, `prompt-lock.json` | Take the question from Desk's source and prove that it is the frozen one |
| `payloads.cjs` | Let Desk build the 100 questions in a throwaway browser. Mix the order, use neutral numbers |
| `leaks.cjs` | Look for expected answers in what would be sent |
| `guard.cjs` | Decide if a run may start. Count the highest possible cost |
| `transport.cjs` | The connection, and the stand-in for tests |
| `runner.cjs` | One question after the other, extra tries, stops |
| `ledger.cjs` | The diary. It is written before and after each request |
| `run.cjs` | The commands |
| `simulate.cjs` | The whole path with written answers |

The answers can't do anything. There is no way from here to a ticket, an email or Desk's saved data.

## What must be true before a live run

- [ ] A person decided which model is tested.
- [ ] A person decided the spending limit.
- [ ] A person read the 15 doubtful expected answers ([AI_DATASET_VALIDATION.md](AI_DATASET_VALIDATION.md)).
- [ ] A key exists for a separate workspace with its own spending limit at the provider.
- [ ] The prices in `provider.json` were checked in the last 30 days.
- [x] The question is the frozen one, the test set is the frozen one, no expected answer leaks.
- [x] Every stop was tested with a stand-in.

## What stays unknown until then

- If the provider accepts the requests exactly as they are built. They follow its documentation, but nobody has sent one.
- How many tokens an answer really needs. The plan assumes 1,000.
- If failed or late requests are charged. The documentation doesn't say, so the tool counts them at their highest price.
- How good the AI is.
