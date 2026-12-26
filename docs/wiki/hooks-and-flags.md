---
type: topic
title: Hooks and flags
summary: Which hook denies what, which flags are on by default, how a wrong value behaves, and the rules for a new hook or flag.
covers: ["hooks/hooks.json", "rules/checks/flag-defaults-e2e.mjs", "rules/README.md"]
checked: e0fd97b0c
hash: 25f21668c2b8
---

## How it works now

- The full tables: flags in ([README.md](../../README.md)), guards in ([rules/README.md](../../rules/README.md)), the wiring in ([hooks.json](../../hooks/hooks.json)).
- A rule that must never break gets a hook or a code gate. A preference is a guideline in `rules/` and only warns ([rules/README.md](../../rules/README.md)).
- On by default: workflow, verify, facts, ticket-why, wait, wiki push and wiki private guards ([README.md](../../README.md)).
- **Off** by default: `DOD_GUARD_ENABLED`, `PTDD_GUARD_ENABLED`, `ZT_POST_GUARD_ENABLED`, `ZT_SELF_REVIEW_GUARD_ENABLED` ([README.md](../../README.md)).
- The workflow, verify and dod guards act only while a run of that skill is open ([rules/README.md](../../rules/README.md)).
- `wait-guard` denies each `sleep` in a Bash call, also in a loop. Wait for a state with `lib/wait-for/wait-for.mjs` or the Monitor tool ([ADR 30](../adr/0030-no-sleep-wait.md)).
- `facts-guard` denies product code on a branch without facts, and always on the default branch. It needs no open run ([ADR 41](../adr/0041-gather-facts.md)).
- `facts-remind` tells to gather the facts at session start and after a new branch. It denies nothing ([ADR 41](../adr/0041-gather-facts.md)).
- `ticket-why-guard` denies a new issue or pull request whose body does not start with the 4 Why sections. It reads MCP create tools too ([ADR 12](../adr/0012-ticket-why.md)).
- `wiki-push-guard` denies a push of product code that is newer than the work note. It also denies a push with an error of `wiki.mjs check` that the branch made, for example an old page; it reads the commit, not the disk. A push of only docs needs no note ([wiki-push-guard.mjs](../../hooks/wiki-push-guard.mjs), [ADR 38](../adr/0038-llm-wiki.md), [README.md](../../README.md)).
- A flag takes `true` or `false`; a wrong value or an old flag name stops the tool (exit 2), and a hook then denies the calls that it guards ([README.md](../../README.md)).
- Most flags belong to one skill. Some are shared: `REVIEW_PAGE_LANGUAGE`, `REPLY_STYLE_KIGOU_ENABLED`, `CHECKS_TEST_FILE_*` and `ZT_TEST_PROCESS_MAX` ([README.md](../../README.md), [ADR 26 A1](../adr/0026-page-language.md)).
- Each rule bullet has an id, and `enforcers.json` says what enforces it. CI fails when they differ ([ADR 13](../adr/0013-rule-enforcers.md)).
- `verify-read` records each Read of a planned image, and `dod-adr-sync` keeps `touches` right after a file move. They deny nothing ([rules/README.md](../../rules/README.md)).
- `reply-style` puts the writing rule into each session, and `wiki-hint` names the wiki index and the note of the branch ([README.md](../../README.md)).

## Tried, and it failed

- A rule that is only text → the same path mistake was found 4 times before ADR 13, and 6 times by now. So each rule got an id and an entry in `enforcers.json` ([ADR 13](../adr/0013-rule-enforcers.md), [paths.md](../../rules/paths.md)).
- `process.argv[1]` against `import.meta.url` in a hook → on macOS the hook did nothing. Use `realpathSync` on both; `main-realpath.mjs` checks it ([paths.md](../../rules/paths.md)).
- A sleep as a wait → the work often ends long before the sleep ([ADR 30](../adr/0030-no-sleep-wait.md)).
- Allow a sleep in a poll loop → the user chose to deny each sleep; polling moved into `wait-for.mjs` ([ADR 30 A3](../adr/0030-no-sleep-wait.md)).

## Traps

- The Bash checks match patterns. A `sleep` or a push inside a script file is not seen ([ADR 30 A10](../adr/0030-no-sleep-wait.md), [ADR 38 A23](../adr/0038-llm-wiki.md)).
- The shared reader of shell lines is `skills/gather-facts/shell.mjs`. Some guards still have older copies ([#149](https://github.com/PNNutkung/skills/issues/149)).
- `wait-guard` also denies `setTimeout(` inside a `node -e` string, also when it is no wait ([ADR 30 A19](../adr/0030-no-sleep-wait.md)).
- Put `git commit` and `git push` in 2 commands: the push guard reads the note that is committed ([wiki/SKILL.md](../../skills/wiki/SKILL.md)).
- A new flag needs a row in README, and a new flag prefix needs an owner in `OWNERS` ([flag-defaults-e2e.mjs](../../rules/checks/flag-defaults-e2e.mjs)).
- An npx install brings only the skill folder. The hooks need the plugin install ([README.md](../../README.md), [rules/README.md](../../rules/README.md)).
- When a text rule breaks again, more text is not the fix: `retro` asks for a check, ratchet, hook, type or test ([ADR 13 A5](../adr/0013-rule-enforcers.md)).

## Open work

- Each deny names the next step that is allowed ([#89](https://github.com/PNNutkung/skills/issues/89)).
- Deny other file edits by `sed -i`, heredoc or redirect ([#107](https://github.com/PNNutkung/skills/issues/107)).
- The low findings of `wait-guard` ([#106](https://github.com/PNNutkung/skills/issues/106)).
- Move `lib/outcome` and `lib/wait-for` into skills ([#116](https://github.com/PNNutkung/skills/issues/116)).
