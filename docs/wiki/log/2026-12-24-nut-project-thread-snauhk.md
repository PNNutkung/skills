---
type: note
branch: nut/project-thread-snauhk
written: "2026-12-24T05:23Z"
commit: 7b721379f
code: e8042c05baf2
state: open
lessons: ""
---

## Goal

- PR 1 of the LLM wiki ([ADR 0038](../../adr/0038-llm-wiki.md), [#130](https://github.com/PNNutkung/skills/pull/130)): the tool, 3 hooks and the workflow step.

## Done

- The `wiki` skill, its hooks and the gate out of retro → tests in `skills/wiki/`, `hooks/wiki-hooks.test.mjs`, `skills/dev-workflow/wiki.test.mjs`.
- The user approved the interface.
- Review round 1: 15 findings, all fixed, each with a test.

## Tried, and it failed

- A stamp with the commit only → a squash merge removes the commit from main, so a page also has a hash of its files.
- `git add -A` in a copy of the index to read the disk → it writes objects into `.git` and stops at a nested repo; now `ls-files` and `hash-object`.
- To read only the first branch of a push → `git push origin main feat/x` passed; now each target is checked.
- `dod.mjs adr` run again → it resets the title of ADR 38 and its index line; fix both by hand.

## Left, and the next step

1. Review round 2, then the mutation gate (`workflow.mjs next`).
2. A real trial with 2 Claude sessions, `docs/verify/llm-wiki.md`, retro.
3. PR 2: about 10 topic pages, a test with 10 questions, exam cases of this skill.

## Skills to use

- dev-workflow (run `llm-wiki`), wiki, verify, retro
