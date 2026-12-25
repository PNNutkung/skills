---
type: topic
title: gather-facts
summary: How the facts of a branch are saved and checked, what the guard denies, and the traps of its shell reader and store.
covers: ["skills/gather-facts/SKILL.md", "skills/gather-facts/store.mjs", "skills/gather-facts/shell.mjs", "hooks/facts-guard.mjs"]
checked: e76f94ac8
hash: 8e4185ba3886
---

## How it works now

- One facts file for each branch, outside git, in 4 parts: `common`, `bug`, `security`, `verify`. The kind of work says which parts product code needs ([format.mjs](../../skills/gather-facts/format.mjs)).
- `facts.mjs save` checks each `file:line` and its quote against the disk. It cannot check that a conclusion is right ([ADR 41](../adr/0041-gather-facts.md)).
- `state` is `none`, `incomplete`, `stale`, `skipped` or `ok`. The guard opens for `skipped` and `ok` only ([store.mjs](../../skills/gather-facts/store.mjs)).
- Free without facts: `docs/`, Markdown in the root, tests, files that git ignores, and other repos ([facts-guard.mjs](../../hooks/facts-guard.mjs)).
- An old branch with product commits and no facts gets one warning, no denial ([ADR 41](../adr/0041-gather-facts.md)).
- Only the user can skip. The skip needs the user's words and a reason ([gather-facts/SKILL.md](../../skills/gather-facts/SKILL.md)).

## Tried, and it failed

- A lock file for the store → it stays behind after a crash. Each save now makes a new file for its `rev` ([store.mjs](../../skills/gather-facts/store.mjs)).
- Regexes on the text of a command → each fix broke another line, such as `[[ a > b ]]`. The reader is now a lexer ([shell.mjs](../../skills/gather-facts/shell.mjs)).

## Traps

- After a change in `shell.mjs`, run the tests of 3 guards: facts, workflow and verify all use it ([shell.mjs](../../skills/gather-facts/shell.mjs)).
- A new kind of shell line gets a piece in `shell.bash.test.mjs`, which compares the reader with the real bash. macOS has bash 3.2 ([shell.bash.test.mjs](../../skills/gather-facts/shell.bash.test.mjs)).
- A write inside a script, `rm`, `git apply` or `rsync` is not seen. The full list is under Limits ([ADR 41](../adr/0041-gather-facts.md)).
- After a merge commit of the own work, a cited file counts as stale. `recheck` opens it again ([ADR 41](../adr/0041-gather-facts.md)).
- The cache is lost with the container, so a new machine gathers again ([ADR 41](../adr/0041-gather-facts.md)).

## Open work

- Move the other guards to the shared shell reader ([#149](https://github.com/PNNutkung/skills/issues/149)).
