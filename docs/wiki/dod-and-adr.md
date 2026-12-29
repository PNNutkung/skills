---
type: topic
title: Definition of done and ADRs
summary: How dod.mjs makes the DoD, the ticket and the ADR, who approves what, and how to change them later without a loss.
covers: ["skills/definition-of-done/SKILL.md", "skills/definition-of-done/dod.mjs", "hooks/dod-guard.mjs"]
checked: 282bd68b7
hash: dbef69a25296
---

## How it works now

- `dod.mjs check` is the gate. It fails while an item has no quoted source, an assumption is not accepted or a question is open ([definition-of-done/SKILL.md](../../skills/definition-of-done/SKILL.md)).
- The facts for the ticket come from the facts file of the branch, made by `gather-facts` ([ADR 41](../adr/0041-gather-facts.md)).
- An unstated behaviour is a question to the user, never a guess ([ask-dont-assume.md](../../rules/ask-dont-assume.md)).
- 5 sections are always needed: feature flag, backward compatibility, non-goals, verify env and test tiers ([definition-of-done/SKILL.md](../../skills/definition-of-done/SKILL.md)).
- Why, outcomes (metric, today, target, proven by) and the cost of doing nothing are needed too, because the user could not see from a ticket why the work existed ([ADR 12](../adr/0012-ticket-why.md)).
- An item with a wall-time target needs a measured `timeFloor` (CPU-seconds and cores, [performance.md](../../rules/performance.md)).
- `dod.mjs adr` writes `docs/adr/NNNN-<slug>.md`. paired-agent-tdd and qa-sweep find it by its `touches` globs ([definition-of-done/SKILL.md](../../skills/definition-of-done/SKILL.md)).
- `dod.mjs adr` takes the number above the highest one that main, the folder and the open pull requests hold, and writes only its own index row. `dod.mjs numbers` shows who holds what ([ADR 50](../adr/0050-free-numbers.md)).
- To find old decisions for a file, run `dod.mjs adrs --touches <file>`, then read only those ADRs ([definition-of-done/SKILL.md](../../skills/definition-of-done/SKILL.md)).
- `## Definition of done` in an ADR has a hash. Change the DoD file and run `adr` again; do not edit it by hand ([definition-of-done/SKILL.md](../../skills/definition-of-done/SKILL.md)).
- `adr` run again keeps only the Interface body and extra `## ` sections ([ADR 23](../adr/0023-adr-keep-interface.md)).
- `questions --board` puts the design choice on the question page, and `plan` puts the DoD, the Interface and the ticket on one page with one approval ([ADR 44](../adr/0044-fewer-waits.md)).
- Only the user approves the plan, or the ticket text and the Interface alone. The agent saves the user's exact line with `approval --line`; a hash ties it to that text ([ADR 33 A23](../adr/0033-question-loop.md)).
- A run expires after 8 h with no use. `open --resume` copies the files to a new run, but not the approvals ([ADR 20](../adr/0020-dod-resume.md)).
- `dod.mjs questions` also refuses a line over 25 words in an open question. The Kigou lines below an option become `- detail:` lines in the ADR ([ADR 47](../adr/0047-kigou-options.md)).
- An item can cite a decision made for the user (`kind: decided`, `ref: D3`). Its quote must be words of the option in force only, so `check` fails after the user changes the decision, until the item follows ([ADR 49](../adr/0049-decided-list.md)).
- `dod.mjs questions` refuses an open question with no `matters:`; `DOD_DECIDED_LIST_ENABLED=false` turns this and the list off ([README.md](../../README.md)).
- `dod-guard` is **off** by default (`DOD_GUARD_ENABLED=false`, [README.md](../../README.md)).

## Tried, and it failed

- `adr` run again before ADR 23 → it wiped the approved Interface (PR 74, [ADR 23](../adr/0023-adr-keep-interface.md)).
- A copy of an expired run by hand → one copy wrote the files to `/`. Use `--resume` ([ADR 20](../adr/0020-dod-resume.md)).
- A test named with the DoD id → it broke the naming rule; a rename then left 6 of 21 pairs covered. Now the id is in a tag above the test ([ADR 19](../adr/0019-dod-gate-names.md)).
- The index written new for each ADR, and moves followed that a merge brought in → a merge changed the ADR and the row of other work (PR 114, [ADR 50](../adr/0050-free-numbers.md)).

## Traps

- `adr` run again resets a title that was changed by hand, and its index line, and also prose of Context, Decision and Consequences. Read `git diff` after it ([ADR 23 A1](../adr/0023-adr-keep-interface.md)).
- One code fence that is not closed turns off the fence check for the whole file, so `adr` can cut the Interface early ([ADR 23](../adr/0023-adr-keep-interface.md)).
- Never write an approval line yourself ([definition-of-done/SKILL.md](../../skills/definition-of-done/SKILL.md)).
- `page.mjs` and `adr.mjs` each read `questions.md` with their own code. Change both, and test that they give the same options: 3 of 8 review findings of PR 187 came from a difference ([PR 187](https://github.com/PNNutkung/skills/pull/187)).
- Two sessions that pick a number before either has pushed can still get the same one. CI fails on the second pull request, and `dod.mjs renumber` repairs it ([ADR 50](../adr/0050-free-numbers.md)).
- `renumber` in a stopped merge stages only the index and the manifest. Run `git add -A` before the merge commit, else the moved ADR is left out ([ADR 50](../adr/0050-free-numbers.md)).
- `dod.mjs questions` stops when the review-page skill is not installed ([ADR 33 A19](../adr/0033-question-loop.md)).
- For each state that the change reads, ask: what if it is empty, and what if 2 sessions use it at once? Review found both late in PR 70 ([definition-of-done/SKILL.md](../../skills/definition-of-done/SKILL.md)).
- For a command that can run twice, ask what run 1 leaves: a folder, a port, a process. A run stops only the processes that it started; another one can belong to the user ([PR 156](https://github.com/PNNutkung/skills/pull/156)).
- A comparison item says which direction fails ("nothing missed"), not only "the same". A better result once failed such an item ([ADR 42](../adr/0042-mutation-speed.md)).
- For each match that gives a pass, ask what must never match (a skipped test, a longer id, [definition-of-done/SKILL.md](../../skills/definition-of-done/SKILL.md)).
- `docs.test.mjs` reads phrases of SKILL.md. Run it after each cut of the file, else only CI sees a lost phrase ([docs.test.mjs](../../skills/definition-of-done/docs.test.mjs)).

## Open work

- Split the skill into one skill for each job ([#48](https://github.com/PNNutkung/skills/issues/48)).
- Ask how an agent can fake the evidence of a guard ([#92](https://github.com/PNNutkung/skills/issues/92)).
