---
type: note
branch: nut/project-thread-snauhk
written: "2026-12-24T09:15Z"
commit: 1b360fe52
code: db0ca50626be
state: open
lessons: ""
---

## Goal

- PR 1 of the LLM wiki ([ADR 0038](../../adr/0038-llm-wiki.md), [#130](https://github.com/PNNutkung/skills/pull/130)): the tool, 3 hooks and the workflow step.

## Done

- The `wiki` skill, its hooks and the gate out of retro → tests in `skills/wiki/`, `hooks/wiki-hooks.test.mjs`, `skills/dev-workflow/wiki.test.mjs`.
- The user approved the interface.
- Review rounds 1 to 3: 34 findings, all fixed with tests; each line of the tool is mutation-tested.

## Tried, and it failed

- A stamp with the commit only → a squash merge removes the commit from main, so a page also has a hash of its files.
- `git add -A` in a copy of the index to read the disk → it writes objects into `.git` and stops at a nested repo; now `ls-files` and `hash-object`.
- `cpSync` of a test repo while `git maintenance` runs → ENOENT on macOS; the test repos turn it off.
- To read only the first branch of a push → `git push origin main feat/x` passed; now each target is checked.
- `dod.mjs adr` run again → it resets the title of ADR 38 and its index line; fix both by hand.

## Left, and the next step

1. The mutation gate (`workflow.mjs next`), run in the background: it can take more than 2 hours.
2. `docs/verify/llm-wiki.md`, retro, then the merge after #128 and #129.
3. PR 2: about 10 topic pages, a test with 10 questions, exam cases of this skill.

## Skills to use

- dev-workflow (run `llm-wiki`), wiki, verify, retro
