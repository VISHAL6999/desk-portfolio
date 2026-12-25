# Cost limits of the live AI test

Nothing here chooses a budget. Every value below must be set by a person, and a missing one means that nothing starts.

## Five locks

| Lock | Where |
|---|---|
| 1. `mode` is `live`, and every field has an allowed value | A copy of `tests/evaluation/live/config.example.json`, kept outside the repository |
| 2. A named person and a date under `approval` | The same file |
| 3. `DESK_EVAL_LIVE=approved` | Environment |
| 4. `DESK_EVAL_API_KEY` | Environment only. The normal `ANTHROPIC_API_KEY` is ignored on purpose, so a key that happens to be there starts nothing |
| 5. `--confirm CODE` | The code that `plan` prints. It belongs to exactly this model, these prices, limits and questions |

An unknown field in the file is an error, so a typing mistake can't switch off a limit.

## Limits while it runs

| Limit | How it works |
|---|---|
| Money | Before each request: what was spent so far, plus the most that the next request can cost. If that is above the limit, the run stops |
| Requests | `maxRequests` counts every try |
| Tries | `maxAttemptsPerCase`, 1 to 3 |
| Length of an answer | `maxOutputTokens`. Thinking counts as part of it |
| Time | `timeoutSeconds` for each request |
| Failures | Five in a row stop the run |

Only these are tried again: no connection, time limit, and the answers 408, 409, 429 and 500 or higher. Everything else stops the run at once, also when another model answers than the ordered one.

## How the cost is counted

- **Highest price of a request:** one token for each byte of the question, plus 200, plus the full `maxOutputTokens`. A real question has about a third of that.
- **Known cost:** the tokens that the provider reports, times the price.
- **Unknown cost:** a request that failed, ran into the time limit or was cut off by a crash counts with its highest price. So the tool may stop too early, but not too late.

This limit is the tool's own calculation, not the bill. It rests on the prices in `provider.json`. **Set a second limit at the provider, for a workspace that is used only for this test.**

## What 100 messages would cost

From `plan`, with 100 messages, 4,096 output tokens at most, 110 requests at most. Prices of December 24, 2026, from [the provider's list](https://platform.claude.com/docs/en/about-claude/pricing). Nothing was sent.

| Model | Estimated | Highest possible |
|---|---|---|
| Claude Opus 5.6 | $2.50 | $10.77 |
| Claude Sonnet 5.6 | $1.25 | $5.39 |
| Claude Haiku 5.5 | $0.06 | $0.27 |

The estimate assumes 1,000 output tokens for one answer. Nobody has measured that. The second column doesn't need this assumption.

## When a run stops in the middle

Every answer is on disk before the next request leaves. `resume` first only shows what is left and what was spent. It goes on only with a new code. A message with an answer is never asked again. A message with an unknown outcome is asked again only with `--also open`, because it may be charged twice. The limits cover the whole run, not each part. If somebody changes the settings or questions of a run, it can't be continued.

## The key

It is read from the environment, is sent only to `api.anthropic.com`, and is never written to a file, a report or the screen. Don't put it into the configuration, a command or a chat.
