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
