# The proposer of the skill loop

A tool of this repo only (ADR 0040). It keeps the problems that the retros found and runs one round at a time that tries to fix one of them.

## After a retro

CI is red when a new row of `docs/retro/log.md` has fewer lines in `docs/retro/signals.jsonl` than findings. After `retro.mjs log`:

1. Write `signals.json` in the folder of the retro run, one entry for each finding:

   ```json
   [{ "finding": "F1", "skill": "verify", "problem": "weak-proof-match", "fix": "text" }]
   ```

   - `skill`: the skill that the problem is about, or `none` for CI, tests and tools.
   - `problem`: a name that is already in the signals file. For a new one, add `"new": true`. A finding that needs no work is `no-problem`.
   - `fix`: `text` when a better `SKILL.md` can solve it, else `code`.
   - `text`: optional, one public sentence of at most 300 characters. Without it, the title of the finding counts.
   - `corrected`: optional, the id of a proposal whose text starts with "Nut corrected this" and that has a yes in `answers.md`.
2. Run `node tools/improve/signals.mjs add --run <folder> --pr <n>`.

A problem that Nut names goes in with `signals.mjs ask`. It comes before the most frequent one, until a round tried it.

## A round

The skill [`improve`](../../.claude/skills/improve/SKILL.md) tells the steps. The commands are in the head of [improve.mjs](improve.mjs), the weekly task is in [weekly.md](weekly.md).

`next` names one kind of `turn` ([ADR 0048](../../docs/adr/0048-rsi-cut-refresh.md)), and `start` opens only that one:

- **refresh**: fewer than 5 skills got a new exam case in this month (UTC). It comes first, and the exam session does it. When Nut says no, `--skip refresh` goes on to the next kind.
- **cut**: the text on main is over its cap, or the last 2 rounds with an exam were not cuts. The code names the largest `SKILL.md` whose text of today had no cut round. At least 5% must go, and `candidate --cut-case <skill>/<case>` names the case that tests the cut text. The rules that no case tests go into the page with `report --untested <file>`: the next refresh of that skill lists them.
- **problem**: the most frequent problem that counts.
