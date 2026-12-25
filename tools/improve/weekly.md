# The weekly task

Schedule: Monday 08:49, Thai time (`49 1 * * 1` in UTC). It is **on** since 2026-12-25: 2 rounds have a page in `docs/wiki/experiments/`, and Nut said yes on one condition: the task asks before money goes to an exam. A scheduled task of the project starts it, and nothing in this repo does.

The text of the task, without the line about the private memory of the project:

> Weekly run of the skill loop. In the repo PNNutkung/skills, on a fresh main, use the skill `improve` (`.claude/skills/improve/SKILL.md`) for at most one round.
>
> 1. Run `node tools/improve/improve.mjs next`. When it gives no `pick`, end with no message.
> 2. When an earlier round is still open (an open pull request from a `loop/` branch, or an open exam pull request for a practice case), start nothing. Tell Nut in one line what it waits for, and end.
> 3. Check with the proof links and the current `SKILL.md` if a merged pull request already solved the problem.
> 4. Before any paid exam, ask Nut with one decision card, in Thai: the problem, how often it was seen, the skill, if it looks solved already, and a budget in USD for the whole round (a practice case and its baseline when they are missing, the check of the last merged loop pull request, try and final). The last round took about 5.20 USD for the exams, without the new case. Recommend one option. Then end the turn and wait.
> 5. Only after Nut approves, ask the exam session for the exam work, and give it the budget. Do not write a practice case yourself, and never read hidden cases or the thread of that session.
>
> Never merge without Nut's own approval of that pull request. Never edit `evals/`, `tools/`, `rules/` or a setting. Never start a second round.
