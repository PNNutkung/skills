# Verification: ten wiki pages

The pull request adds 10 topic pages to `docs/wiki/` and changes `AGENTS.md`. It has no code.

**Result: 6 of 8 items pass, 1 is missed (tokens), 1 waits for CI (see the pull request).**

The user accepted the missed item on 2026-12-24.

| # | Item | Result | Evidence |
|---|---|---|---|
| 1 | The 10 pages exist | pass | `docs/wiki/*.md`, listed in `docs/wiki/index.md` |
| 2 | Each item has a source | pass | `wiki.mjs check --base origin/main`: no errors, no warnings |
| 3 | An independent agent compares each statement with its source | pass | 262 checked, 26 were wrong or not exact, all 26 corrected |
| 4 | A page is at most 6 KB, the index at most 8 KB | pass | largest page 5.4 KB, index 2.7 KB |
| 5 | No private text, nothing about the hidden exam cases | pass | the private-text check of `wiki.mjs check`, and a read of the pages |
| 6 | At least 9 of 10 answers right, and not fewer than without the wiki | pass in round 2 | round 1: 9 against 10. Round 2: 10 against 10 |
| 7 | At least 50 % fewer tokens with the wiki | **missed** | round 1: 9.9 %. Round 2: 18.7 % |
| 8 | CI is green | see the pull request | |

## The test

- One agent wrote 10 questions with the expected facts before any page existed. The writer of the pages did not read them until round 1 had ended.
- Each question went to a new read-only session, one with the wiki and one without `docs/wiki/` and `AGENTS.md`. Neither had the git history.
- Another session marked each answer. It did not know which arm the answer came from. An answer is right when it has every expected fact and contradicts none.
- Tokens are input, cache writes, cache reads and output of all model calls, summed.

| | Without the wiki | Round 1, with | Round 2, with |
|---|---|---|---|
| Right answers | 10 of 10 | 9 of 10 | 10 of 10 |
| Tokens | 1,218,204 | 1,097,413 | 990,406 |
| Tokens saved | | 9.9 % | 18.7 % |
| Model calls | 37 | 34 | 31 |
| List price | $2.22 | $2.10 | $1.70 |

The whole test cost $7.19 with the marking. The limit was $10.

## What changed between the rounds

- Only `AGENTS.md`: it names the pages, so a session can open one without the index, and it says when a page is enough.
- The pages stayed the same. Their writer had seen the questions by then, so a change to a page could fit the test and not the reader.
- Round 2 ran only the arm with the wiki. The files of the other arm did not change.

## Why the tokens stay high

- Each model call reads about 25,000 tokens of fixed context again (system prompt and tools). This is 75 to 77 % of all tokens in each arm.
- A session without the wiki needs only 3.7 calls for a question. With 3 calls (open the page, check, answer) the saving cannot reach 50 %.
- Sessions still search the code while they open the page, also in round 2.

## Limits

- After the test, two pages changed because main changed (`ci.md`: 3 shards; `retro-and-exam.md`: the new rules of the gate). The test did not run again.
- Each question ran one time in each arm and round, so a difference of one answer can be chance. The same is true for part of the token difference.
- The questions ask for facts. The test does not measure if an agent makes fewer mistakes in real work.
