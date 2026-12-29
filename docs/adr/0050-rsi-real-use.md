---
touches:
  - "tools/improve/**"
  - "docs/retro/**"
  - "docs/adr/**"
dod: rsi-real-use
---
# 50. The loop checks a merged fix in real work, and ranks problems by cost

Date: 2026-12-29
Status: Accepted

## Context

### Why

Two rounds are merged, but nothing looks if the problem still happens in real work, and the queue does not know what a problem costs

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| merged fixes with a state from real work | 0 of 2 | 2 of 2 | FixState, Real |
| new problems of a retro with measured minutes and tokens | 0 | 1 or more | CostRead, Real |

### If we do nothing

the loop can pay for rules that do not help, and never see it

### How we know

- O1 (merged fixes with a state from real work): FixState, Real in docs/verify/rsi-real-use.md
- O2 (new problems of a retro with measured minutes and tokens): CostRead, Real in docs/verify/rsi-real-use.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: Does the data of another computer come in this pull request?

Context: source: you wrote that you use the plugin on another computer too. Sessions here cannot see it
Options considered (the agent's analysis when the question was asked):
- (A) Two steps: this repo first, the other computers next
  - detail: **PR 5**: the check and the ranking, with the data that is already here
  - detail: **PR 6**: a summary on the other computer
  - pro: the loop gets better before the privacy work is done
  - pro: a small review each time
  - con: for some time the data comes only from work on this repo
- (B) All in one pull request
  - pro: the other data counts from the first day
  - con: a large review, and the check waits for the privacy part
Recommended: A, the data of 45 finished works is here already
Answer: A (Two steps: this repo first, the other computers next)
Trade-off accepted: for some time the data comes only from work on this repo

### A2: When does a problem count as solved?

Context: source: 2 rounds are merged. Nothing checks yet if they helped in real work
Options considered (the agent's analysis when the question was asked):
- (A) It depends on how often the problem came before
  - detail: Wait for **3 times** the old gap between two cases, at least 5 works
  - detail: **Example**: once in 2.4 works means 8 quiet works
  - pro: only about 5% of the results are luck
  - con: a rare problem stays under watch for weeks or months
- (B) 10 finished works for all problems
  - pro: simple, about 1 week at the speed of today
  - con: a rare problem looks solved by luck
- (C) 30 days for all problems
  - pro: easy to remember
  - con: a quiet month proves nothing
Recommended: A, watching costs nothing, and a problem that comes back is seen at once
Answer: A (It depends on how often the problem came before)
Trade-off accepted: a rare problem stays under watch for weeks or months

### A3: What happens when the problem comes back?

Context: source: today the loop tries it again, but does not know that the last rule did not help
Options considered (the agent's analysis when the question was asked):
- (A) One more round, then stop and ask you
  - detail: The second round must **replace** the old rule, not add one more.
  - detail: After 2 failed rounds the problem moves to the list that needs code.
  - pro: at most 2 rounds of exam money for each problem
  - con: the weak rule stays in the skill until the second round
- (B) Take the change back at once
  - pro: the text gets short again
  - con: one bad case can remove a rule that helped in others
- (C) Only show it, you decide each time
  - pro: full control
  - con: one more question for each case
Recommended: A, it has a clear end, and you still approve each merge
Answer: A (One more round, then stop and ask you)
Trade-off accepted: the weak rule stays in the skill until the second round

### A4: How do we measure the cost of one problem?

Context: source: the retro log has the tokens of a whole work only. The time of one problem is saved nowhere
Options considered (the agent's analysis when the question was asked):
- (A) The retro marks start and end, code counts
  - detail: The agent names the first and the last line of the lost work in the session record.
  - detail: Code reads the minutes and tokens between them. Long pauses do not count.
  - detail: Only the 2 numbers go into the repo, no text.
  - pro: the number is measured, not guessed
  - con: the agent still chooses the 2 lines
- (B) The agent writes an estimate
  - pro: quick, also for work with no session record
  - con: nobody can check the number
- (C) Share the tokens of the work between its findings
  - pro: no new step in the retro
  - con: a small problem in a big work looks expensive
Recommended: A, code can check the lines and the numbers
Answer: A (The retro marks start and end, code counts)
Trade-off accepted: the agent still chooses the 2 lines

### A5: How do time and tokens become one order?

Context: source: you asked for time and tokens. Today only the number of pull requests counts
Options considered (the agent's analysis when the question was asked):
- (A) Both count the same
  - detail: Score = its share of all lost time + its share of all lost tokens
  - detail: The cost of all cases of a problem is added, so many small ones count too.
  - pro: fits what you asked
  - con: the score has no unit, so the page shows minutes and tokens too
- (B) Time first, tokens only for a tie
  - pro: follows your waiting time
  - con: work that burns tokens fast comes late
- (C) Tokens first, time only for a tie
  - pro: follows your usage limit
  - con: slow CI is never picked
Recommended: A, you named both. A problem that you name yourself still comes first
Answer: A (Both count the same)
Trade-off accepted: the score has no unit, so the page shows minutes and tokens too

### A6: What about the old problems with no cost?

Context: source: `docs/retro/signals.jsonl` has 120 lines, none with a cost. The old session records are gone
Options considered (the agent's analysis when the question was asked):
- (A) Use the middle cost of the measured ones
  - detail: The page marks it as **not measured**.
  - detail: Until 5 cases are measured, the count decides as today.
  - pro: old problems stay in the queue
  - con: the number is not exact
- (B) Old problems go last
  - pro: only real numbers decide
  - con: a problem with 19 cases waits behind one small new one
- (C) Estimate all old lines now
  - pro: every line has a number
  - con: 120 guesses that nobody can check
Recommended: A, it never hides a frequent problem
Answer: A (Use the middle cost of the measured ones)
Trade-off accepted: the number is not exact

### A7: What may leave the other computer? (for PR 6)

Context: source: your question in the project chat: how do we get the data of real use?
Options considered (the agent's analysis when the question was asked):
- (A) Numbers only, and you carry them
  - detail: The plugin writes a file on that computer: skill, version, problem name, count, minutes, tokens.
  - detail: No code, prompt, file name or project name. The plugin sends nothing.
  - detail: You read the summary and paste it here. It never goes into the public repo.
  - pro: data from your real work
  - con: first check that you may share it, and paste it by hand
- (B) Nothing leaves
  - pro: no risk
  - con: the loop learns only from work on this repo
- (C) You tell me the problems in your own words
  - pro: works today, nothing to build
  - con: no minutes or tokens, and small problems are forgotten
Recommended: A, you see each number before it leaves. Choose B when you are not sure that you may share it
Answer: A (Numbers only, and you carry them)
Trade-off accepted: first check that you may share it, and paste it by hand

### A8: Does the frame stay the same as in PR 4b?

Context: source: the definition of done needs your word on these points
Options considered (the agent's analysis when the question was asked):
- (A) The same frame as PR 4b
  - detail: **Feature flag**: none, a tool of this repo only
  - detail: **Old behavior**: old lines and pages stay valid, plugin users see no change
  - detail: **Tests**: unit, e2e and fuzz in CI, and one real run in the cloud on the 2 merged rounds
  - detail: **Not in this work**: the other computers, a merge without you, a change of a skill or rule, a paid exam
  - detail: **If we do nothing**: the loop can pay for rules that do not help, and never see it
  - pro: no exam money
  - con: the first real cost numbers come with the next retro
- (B) Change something, written in the note
  - pro: fits your wish
  - con: one more round of questions
Recommended: A, nothing here needs another frame
Answer: A (The same frame as PR 4b)
Trade-off accepted: the first real cost numbers come with the next retro

### A9: Where do you see the result of the check?

Context: source: this is the design question. The weekly task runs `improve.mjs next` each Monday
Options considered (the agent's analysis when the question was asked):
- (A) `next` works it out each time
  - detail: It reads the merged rounds, the retro log and the problem list. No new file.
  - detail: It prints each fix as **watching**, **solved** or **came back**.
  - pro: it can never be old
  - con: the text of each fix is read again on every run
- (B) A new command with its own state file
  - pro: quick to read, also on GitHub
  - con: one more file to keep right, and two sessions can write it at once
Recommended: A, all the data is in the repo already
Answer: A (`next` works it out each time)
Trade-off accepted: the text of each fix is read again on every run

## Interface

All of it is for this repo only. `gate.mjs` and the exam commands do not change.

```mermaid
flowchart TD
  r["retro: signals.json with 2 lines of the session record"] --> a["signals.mjs add"]
  a -->|"minutes, tokens, base"| s["docs/retro/signals.jsonl"]
  s --> n["improve.mjs next"]
  l["docs/retro/log.md: finished works"] --> n
  p["pages of the merged rounds"] --> n
  n -->|"no case yet"| w["watching"]
  n -->|"quiet long enough"| d["solved"]
  n -->|"a new case"| b["came back"]
  b -->|"1st time"| q["back in the queue, the next round replaces the old rule"]
  b -->|"2nd time"| u["needs code, Nut decides"]
```

### Files

| File | Job |
|---|---|
| `tools/improve/fixes.mjs` | new, pure: the state of each merged fix |
| `tools/improve/cost.mjs` | new: the minutes and tokens between 2 lines of a session record |
| `tools/improve/choose.mjs` | the order by cost; no pick of a problem that is watched or solved |
| `tools/improve/format.mjs` | 3 new optional fields of a signal |
| `tools/improve/signals.mjs` | `add` reads the 2 lines and saves the numbers |
| `tools/improve/improve.mjs` | `next`, `start`, `candidate` and `report` as below |
| `tools/improve/README.md`, `tools/improve/weekly.md` | the steps |

### Commands

Each prints one JSON line. Exit 0 ok, 1 refused, 2 usage error.

| Command | Does | Refuses |
|---|---|---|
| `signals.mjs add --run DIR --pr N` | as before. Each entry of `signals.json` also has `"lost": ["<record>:<first line>", "<record>:<last line>"]`, or `"lost": "unknown"`. Prints also `measured` | new: a problem with no `lost`; lines that cannot be read, are of 2 records or are in the wrong order; 2 findings that share lines |
| `improve.mjs next` | as before, and `rankBy`: `"count"` or `"cost"`, and `fixes`: `[{ problem, skill, pr, state, quiet, needed, proof? }]`. Each problem also has `cost`: `{ minutes, tokens, notMeasured }` | as before |
| `improve.mjs start` | as before. After a fix that came back also `replace`: `{ pr, lines }` | as before |
| `improve.mjs candidate --commit SHA` | as before | new: the text still has a line of `replace` |
| `improve.mjs report ...` | as before. The page has a row for the lost minutes and tokens | as before |

### New fields of a signal

| Field | Value |
|---|---|
| `minutes`, `tokens` | 2 whole numbers, always together |
| `base` | the commit of main where the work began, 40 characters |

### Rules

- **Work:** one row of the retro log. **Case:** a work with a line of that problem.
- **Merged fix:** a page of a round with `verdict: pass` that is on main. A cut round is not a fix.
- **After the fix:** `base` has the commit of the fix in its history. An old line has no `base`: then the day of the work must be later than the day of the fix.
- **`needed`:** 3 x works before the fix / cases before the fix, rounded up, at least 5. A problem with no case in the log counts as 1 case.
- **Came back** wins over solved: a case after the fix is enough, also after many quiet works.
- **`replace`:** the lines that the merged fix added to the `SKILL.md` and that main still has.
- **Failed twice:** the problem leaves the needs-code list when Nut names it again with `signals.mjs ask`.
- **Minutes:** the time between the 2 lines. A pause of more than 30 minutes counts as 0.
- **Tokens:** a weighted sum, because most raw tokens are cheap reads of the cache. Input 1, output 5, cache write 1.25 (5 minutes) or 2 (1 hour), cache read 0.05. These are the price steps of the models we use, from the public price page on 2026-12-29.
- **Helper agents:** their tokens between the 2 times count too. Their time does not count again.
- **Order:** from 5 measured cases on, share of the lost minutes + share of the lost tokens. A case with no cost gets the middle value of the measured cases.

## Consequences

Trade-offs we accepted:

- A1: for some time the data comes only from work on this repo
- A2: a rare problem stays under watch for weeks or months
- A3: the weak rule stays in the skill until the second round
- A4: the agent still chooses the 2 lines
- A5: the score has no unit, so the page shows minutes and tokens too
- A6: the number is not exact
- A7: first check that you may share it, and paste it by hand
- A8: the first real cost numbers come with the next retro
- A9: the text of each fix is read again on every run

What this check cannot see:

- A session uses the skill text that was installed when it began. That can be older than its branch.
- A quiet work proves less when it had no chance to show the problem.
- A branch that is used again on the day of its last retro, a branch that starts with a merge of an old branch, or a retro of the last days, can give a `base` that is too old. Then a case is missed. When main is merged in on the day of the last retro, a work that began with the old text can count as one with the fix.
- A finished work with no finding has no `base`: there the day decides.
- `replace` compares words. The same rule in other words passes. After a rebase merge with more than one commit of text, it knows only the lines of the last one; this repo merges with squash.
- The agent of the retro names the problem. A wrong name hides a case.

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:61c2fb99a4c2d18b -->

- [ ] FixState (happy, fail, edge): next prints each merged fix of a problem as watching, solved or came back, with the number of quiet works and the number it needs; it reads only main and writes no state file (A9)
- [ ] Quiet (happy, fail, edge): a fix is solved after 3 times the old gap between two cases, rounded up, and at least 5 finished works with no case (A2)
- [ ] OldText (happy, fail, edge): a work that began before the fix was on main counts neither as a quiet work nor as a case after the fix (A2)
- [ ] Stop (happy, fail, edge): a problem that is watched or solved is not picked again, also when its old cases are many; one that Nut names again is picked (A2)
- [ ] Replace (happy, fail, edge): in the round after a fix that came back, start prints the lines that the old fix added, and candidate refuses, before any exam money, a text that still has one of them (A3)
- [ ] TwoFails (happy, fail, edge): after 2 merged fixes that came back, the problem is in the needs-code list with that reason, start does not open a round for it, and the weekly task tells Nut (A3)
- [ ] CostRead (happy, fail, edge): signals.mjs add reads the minutes and the tokens between 2 lines of a session record; a pause of more than 30 minutes does not count, and the tokens of helper agents in that time do (A4)
- [ ] CostAsk (happy, fail, edge): signals.mjs add refuses a new problem that names neither the 2 lines nor that they are unknown, 2 lines that cannot be read, and 2 problems that share lines (A4)
- [ ] Private (happy, fail, edge): only the 2 numbers and the commit where the work began go into the repo: no path, line number or text of a session record, also not in an error (A4)
- [ ] Score (happy, fail, edge): from 5 measured cases on, the order is the share of all lost minutes plus the share of all lost tokens, with the costs of all cases of a problem added; a problem that Nut names comes first (A5)
- [ ] NotMeasured (happy, fail, edge): a case with no cost gets the middle cost of the measured ones, and next says how many cases of a problem are not measured; with fewer than 5 measured cases the count decides as today (A6)
- [ ] CostPage (happy, fail, edge): the page of a round shows the minutes and the tokens that the problem cost before the round (A5)
- [ ] OldSame (happy, fail, edge): old lines of the signals file and old pages stay valid, and the fields that next, start, candidate and report have today stay (A8)
- [ ] CiFree (happy, fail, edge): CI tests all of this with no model and no exam money (A8)
- [ ] Docs (happy, fail, edge): the README and the weekly task page tell how to name the 2 lines, what each state means and what to do when a fix came back (A9)
- [ ] Real (happy, fail, edge): in the cloud, next on the real main prints a state for both merged rounds, and the retro of this work saves the first measured cost (A8)

- feature flag: none: a tool of this repo only, users never get it (A8)
- backward compat: no change for plugin users; old lines and old pages stay valid (A8)
- non-goals: the summary of another computer (PR 6), a merge without Nut, any change of a skill or a rule, a paid exam (A8)
- verify env: [cloud] one real run on the 2 merged rounds; [ci] CI green with no model (A8)
- test tiers: unit, integration, e2e, fuzz (A8)
