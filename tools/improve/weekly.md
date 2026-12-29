# The weekly task

Schedule: Monday 08:49, Thai time (`49 1 * * 1` in UTC). It is **on** since 2026-12-25: 2 rounds have a page in `docs/wiki/experiments/`, and Nut said yes on one condition: the task asks before money goes to an exam. A scheduled task of the project starts it, and nothing in this repo does.

The text of the task, without the line about the private memory of the project:

> Weekly run of the skill loop. In the repo PNNutkung/skills, on a fresh main, use the skill `improve` (`.claude/skills/improve/SKILL.md`) for at most one round.
>
> 1. Run `node tools/improve/improve.mjs next` and read `turn`, `fixes` and `needsCode`. When a problem in `needsCode` has a `why`, 2 merged fixes came back: tell Nut in one line and ask what comes next, also when `turn` is `null`. Do not tell the same one again in a later week. When `turn` is `null`: end with no message. `turn` decides, also when `pick` is `null`.
> 2. When an earlier round is still open (an open pull request from a `loop/` branch, or an open exam pull request), start nothing. Tell Nut in one line what it waits for, and end.
> 3. Get ready for the kind of the turn:
>    - `refresh`: read which skills need a new case, and their problems. The exam session does all of the work, so no skill changes in this run.
>    - `cut`: read the `SKILL.md` of the skill. Look for rules that say the same, fight, or do no work. At least 5% of the bytes must go: `start` prints `bytesMax`.
>    - `problem`: check with the proof links and the current `SKILL.md` if a merged pull request already solved the problem.
> 4. Before any paid exam, ask Nut with one decision card, in Thai: the state of each fix that is new since last week (solved or came back), the kind of the turn, why it is due, the skills, and a budget in USD for the whole turn. For a problem, also say how often it was seen, the minutes and tokens it cost, and if it looks solved already. The budget holds the check of the last merged loop pull request, a missing practice case, old baseline rows, try and final. A refresh of 5 skills costs about 15 USD, a cut or a problem about 5.20 USD without a new case or row. Recommend one option. Then end the turn and wait.
> 5. Only after Nut approves, ask the exam session for the exam work, and give it the budget. For a refresh, give it the `skills` of the turn: it writes one new hidden case for each, Nut approves each case, and it follows "Refresh the cases" in `tools/exam/README.md`. When `start` prints `replace`, the old fix did not help: write a new rule in the place of these lines, do not add one more. Do not write a case yourself, and never read hidden cases or the thread of that session.
> 6. In a cut, the skill `improve` has 2 extra steps. Run `candidate --commit <sha> --cut-case <skill>/<case>` with the practice case that tests the cut text, and give the same case to the exam session. Write the rules that no practice case tests into a file outside the repo, one a line, at most 10, and add `--untested <file>` to `report`: the next refresh of that skill reads them.
> 7. When Nut says no:
>    - to a refresh: go on with `next --skip refresh` and `start --skip refresh`. This holds for this week only.
>    - to a cut or a problem: run `report --stopped "<reason of Nut>"` on a branch from `origin/main`, and open a pull request with only the page. With `--skip refresh` when that was in use. The cut comes back when the text of that skill changes, the problem when there is new proof.
>
> Never merge without Nut's own approval of that pull request. Never edit `evals/`, `tools/`, `rules/` or a setting. Never start a second round.
