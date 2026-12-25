---
type: note
branch: nut/project-thread-3xvop3
written: "2026-12-25T00:55Z"
commit: 6de7d4075
code: 2a25fbcdb13f
state: closed
lessons: ["ci.md", "retro-and-exam.md"]
---

## Goal

- PR 3b of the RSI loop ([ADR 0040](../../adr/0040-rsi-propose.md)): the signals of the retros and the proposer. PR 3a was [#141](https://github.com/PNNutkung/skills/pull/141).

## Done

- `docs/retro/signals.jsonl` holds one line for each finding; CI checks it → `tools/improve/signals.mjs check --base origin/main`.
- The proposer is `.claude/skills/improve/SKILL.md`; `tools/improve/improve.mjs` picks, starts and reports a round → `tools/improve/*.test.mjs`.

## Tried, and it failed

- A round that trusts the words "pass" of a result file → a made-up file passed; now the scores are judged again.
- One test file with all tests of a command → over 30 s where each git call is slow; keep one file for each subject.
- Tests that share a finding id → the second line was dropped; give each signal its own id.

## Left, and the next step

1. The retro lines of this work, with `signals.mjs add` (the user still has one proposal to answer).
2. An exam pull request with the cases of the proposer and of issue 102; it sets the text cap again.
3. The first real round, then the weekly task after 2 good rounds.

## Skills to use

- dev-workflow (run `rsi-propose`), verify, retro, wiki
