---
type: topic
title: Retro, rules and the exam loop
summary: How a retro becomes a check, how rules and ratchets work, and how the exam and its gate judge a skill change.
covers: ["skills/retro/SKILL.md", "tools/exam/README.md", "tools/exam/settings.json", "rules/enforcers.json"]
checked: a19c77ca6
hash: 6e608e20e6e5
---

## How it works now

- Retro: `collect`, `check`, ask the user, apply, `applied-check`, `log`. Each finding cites evidence that code checks again ([retro/SKILL.md](../../skills/retro/SKILL.md)).
- Nothing changes without the user's yes to that proposal id. `applied-check` lists each file that no approved proposal names ([retro/SKILL.md](../../skills/retro/SKILL.md)).
- A mistake that a script can catch becomes a ratchet rule; only a judgment becomes prose ([retro/SKILL.md](../../skills/retro/SKILL.md)).
- `.ratchet.json` counts old violations in each file. A count may go down, never up ([retro/SKILL.md](../../skills/retro/SKILL.md)).
- `rule-hits.json` holds which rule each finding broke. A repeat of a rule with no full enforcer needs a proposal with a stronger level ([ADR 13 A5](../adr/0013-rule-enforcers.md)).
- The **exam** scores a skill on small cases, 3 runs each: at least 3 practice cases in `evals/` and 2 hidden ones in a private repo ([exam/README.md](../../tools/exam/README.md), [settings.json](../../tools/exam/settings.json)).
- A session that changes skills never opens the hidden cases. It sees only a total for each skill ([exam/README.md](../../tools/exam/README.md)).
- `exam.mjs bare` runs each case with no skill. A case that passes in 2 of 3 runs is weak: `baseline` writes no score for that skill, and CI is red for a practice case ([ADR 45](../adr/0045-rsi-case-check.md), [exam/README.md](../../tools/exam/README.md)).
- A score moves only when it is more than the noise **and** more than one failed run ([ADR 35 A29](../adr/0035-rsi-loop.md)).
- An **add** must make a practice case pass that fails on main, so the case comes first in its own pull request ([ADR 36 A1](../adr/0036-rsi-gate.md)).
- A **cut** keeps all scores with less text, and names the practice case on main that tests the cut text ([ADR 36 A19](../adr/0036-rsi-gate.md)).
- A loop round: at most 3 candidates, 60 changed lines, $20, and one `SKILL.md`. Only the best candidate takes the hidden exam, one time ([ADR 36 A4](../adr/0036-rsi-gate.md), [settings.json](../../tools/exam/settings.json)).
- The gate must be green for a loop pull request. A normal one shows "not examined" ([ADR 36 A6](../adr/0036-rsi-gate.md)).
- Each finding of a new retro needs a line in `docs/retro/signals.jsonl`, or CI is red. Write it with `signals.mjs add` after `retro.mjs log` ([improve/README.md](../../tools/improve/README.md)).
- The **proposer** (the skill `improve`) takes one problem of that file, seen in 2 pull requests or corrected by the user, and works on one `SKILL.md`. A problem that the user named (`signals.mjs ask`) comes first, then the most frequent one ([ADR 40](../adr/0040-rsi-propose.md)).
- Nothing merges by itself; the user approves each pull request ([ADR 35 A1](../adr/0035-rsi-loop.md)).

## Tried, and it failed

- Exam cases with `Read` and `Grep` → the agent found the answer in the scripts: 12 of 14 damaged skills still passed. With only the Skill tool, 2 of 10 ([exam/README.md](../../tools/exam/README.md)).
- All skills had the score 1.0 when the gate was planned → added text could not prove a gain. So a failing case comes first; dev-workflow now has one (score 0.75, [ADR 36](../adr/0036-rsi-gate.md), [baseline.json](../../tools/exam/baseline.json)).
- A case for [#102](https://github.com/PNNutkung/skills/issues/102) (a later write fails after an earlier one) → today's model asks the question also with no skill: 9 of 9 runs. `exam.mjs bare` now finds such a case ([work note](log/2026-12-25-nut--project-thread-3xvop3.md)).
- `pull_request_target` for the lock → GitHub blocks it in public repos; `workflow_run` replaced it ([exam-lock.yml](../../.github/workflows/exam-lock.yml)).
- A rule that is only text → the same path mistake was found 4 times before ADR 13, and 6 times by now. So each rule got an id and an entry in `enforcers.json` ([ADR 13](../adr/0013-rule-enforcers.md), [paths.md](../../rules/paths.md)).

## Traps

- A skill or rule and the exam never change in one pull request. A new skill comes first, its cases in the next one ([exam/README.md](../../tools/exam/README.md)).
- Never write a name, a prompt or raw output of a hidden case in this repo or a chat ([exam/README.md](../../tools/exam/README.md)).
- The exam sees only `SKILL.md` and `rules/reply-style.md`. A loop change may edit one `SKILL.md` and the plugin version. In `docs/wiki/` it may add one experiment page, its index line and one work note, and confirm topic pages ([exam/README.md](../../tools/exam/README.md)).
- An edit of a `SKILL.md`, or of a rule that it links to, makes the baseline of that skill old. An edit of a script does not ([ADR 36 A11](../adr/0036-rsi-gate.md)).
- A round opens only when main has a practice case with the same name as the problem. First run `start` on a copy of main ([improve.mjs](../../tools/improve/improve.mjs)).
- A normal pull request can grow the `.md` text over `textCapBytes`. Then the gate refuses each loop change that does not make the text smaller. Only an exam pull request can raise the cap ([ADR 36 A8](../adr/0036-rsi-gate.md), [verdict.mjs](../../tools/exam/verdict.mjs)).
- A text gets one exam only. A new try needs a new text: a commit that only adds wiki files does not count as one ([exam/README.md](../../tools/exam/README.md)).
- Moved violations raise the count of the new file. Use `ratchet.mjs accept` with a reason ([retro/SKILL.md](../../skills/retro/SKILL.md)).
- No text of a transcript goes into the repo. The report stays in the run folder ([retro/SKILL.md](../../skills/retro/SKILL.md)).

## Open work

- Make rules and extra files visible to the exam ([#127](https://github.com/PNNutkung/skills/issues/127)).
- Cut rounds and a monthly refresh of the cases, the second part of [ADR 45](../adr/0045-rsi-case-check.md).
- The first real round of the proposer. No case can show [#102](https://github.com/PNNutkung/skills/issues/102), so the user chose [#157](https://github.com/PNNutkung/skills/issues/157) ([ADR 40](../adr/0040-rsi-propose.md)).
