---
type: topic
title: verify
summary: How verify.mjs plans, runs and records evidence, what it refuses, and the mistakes that make every item fail.
covers: ["skills/verify/SKILL.md", "skills/verify/verify.mjs", "hooks/verify-guard.mjs"]
checked: 8675596e1
hash: 8285dae86390
---

## How it works now

- The agent writes `plan.json`; code runs each command and writes `docs/verify/<slug>.md`. No result is typed by hand ([ADR 9](../adr/0009-verify-skill.md)).
- Commands: `open`, `claims` (no ADR: lists what the branch adds), `plan`, `run`, `seen`, `find`, `record`, `status`, `close` ([verify/SKILL.md](../../skills/verify/SKILL.md)).
- `run` refuses until the `verify` part of the facts is saved: how to reach each environment, the flags, the commands ([ADR 41](../adr/0041-gather-facts.md)).
- Items with the exact same command share one run, and each is judged alone. Flag, perf, number and image items always run alone. 16 items took 24.4 s before and 4.8 s after ([ADR 43](../adr/0043-verify-shared-run.md), [trial](../verify/verify-shared-run.md)).
- For known test runners (`node --test`, pytest, vitest, jest, `go test -v`) code fills in the expect. A passing test credits an item by the tag `// <Id> / <kind>` above it, or by the id in its name ([ADR 24](../adr/0024-verify-preset-tags.md)).
- Each section says the commit it ran on (`commit:`). `merge-check` of dev-workflow does not count an item of older product code ([ADR 44](../adr/0044-fewer-waits.md)).
- `go test` has no tags: the id must be in the name ([ADR 24 A6](../adr/0024-verify-preset-tags.md)).
- Each new flag runs 3 times: unset, flipped and invalid. There is no switch for this ([ADR 9 A15](../adr/0009-verify-skill.md)).
- A speed claim needs a `perf` entry: 5 runs a side by default, one warm-up, ABBA order, and a one-sided Mann-Whitney U test with p below 0.05. The **median** must meet a target ([ADR 14](../adr/0014-verify-perf.md)).
- A size or count uses `number` with bounds or a baseline, and a `why`. The **last** match of `from` counts ([ADR 32](../adr/0032-verify-numeric-expect.md)).
- An image item stays `waiting` until the agent opens it with Read and writes what it sees with `seen`. A changed image needs a new look ([ADR 27](../adr/0027-verify-image-seen.md)).
- An accepted item says `missed: true` or `false`. With `true` the outcome reads `not met (accepted)` ([ADR 29](../adr/0029-verify-accepted-missed.md)).
- CI is read from the check runs. A check that is not complete fails and names `wait-for.mjs --ci <sha>` ([ADR 30 A5](../adr/0030-no-sleep-wait.md)).
- A run on the user's machine or another remote system needs the user's approval first ([ADR 9 A8](../adr/0009-verify-skill.md)).
- Real runs, tries, users, cases, bug tests: [verify-real-runs](verify-real-runs.md).

## Tried, and it failed

- "The file exists" as proof of an image → a chart that showed 646,418 in place of about 55.8M passed ([ADR 27](../adr/0027-verify-image-seen.md)).
- Text as the only expect → a KPI tile that was 85 times too small passed, because the shape was right ([ADR 32](../adr/0032-verify-numeric-expect.md)).
- The id in the test name → it breaks the should/when naming rule, so tags came ([ADR 24](../adr/0024-verify-preset-tags.md)).
- One lucky run as proof of a speed-up → noise can look like a gain ([ADR 14](../adr/0014-verify-perf.md)).
- Tags of the tests read after a shared command → a command that wrote its own test file passed. They are read before it ([ADR 43](../adr/0043-verify-shared-run.md)).
- Only the time of the second, lone run of a slow test file counted → the file passed when that run failed at once on what the first run left behind. The longer time counts ([ADR 43 A14](../adr/0043-verify-shared-run.md)).

## Traps

- **Commit first, then `open`.** `open` records HEAD and the files. After a later change `run` fails each item with "changed product files". Do `close`, then `open` again ([verify/SKILL.md](../../skills/verify/SKILL.md)).
- Write the trial scripts of `docs/verify/` before the review, together with the code. A script written after the mutation gate makes the work note old, so the push is refused ([PR 167](https://github.com/PNNutkung/skills/pull/167)).
- Never edit product code to make an item pass. A failure goes back to TDD ([ADR 9 A7](../adr/0009-verify-skill.md)).
- While a run is open the guard denies commits, pushes and edits outside `docs/verify/` ([verify-guard.mjs](../../hooks/verify-guard.mjs)).
- Do not edit a section by hand: its hash breaks ([verify/SKILL.md](../../skills/verify/SKILL.md)).
- A proof script of your own must fail when it judged 0 cases, and must refuse an unknown name. Two scripts printed `pass` for an empty run ([PR 152](https://github.com/PNNutkung/skills/pull/152)).
- A bare word such as `ok` or `passed` is refused as an expect ([verify/SKILL.md](../../skills/verify/SKILL.md)).
- `55.8M` is not a number for `number`: capture `55.8` and give the bounds in millions ([ADR 32 A4](../adr/0032-verify-numeric-expect.md)).
- A real before/after run must not use the branch under test as its target: the before side would copy the new behaviour ([verify/SKILL.md](../../skills/verify/SKILL.md)).
- With an npx install alone verify crashes, because it needs `lib/outcome` ([#116](https://github.com/PNNutkung/skills/issues/116)).
- `tags.mjs` and `testlines.mjs` are byte copies of the ones in paired-agent-tdd. Change both ([ADR 24 A2](../adr/0024-verify-preset-tags.md)).
- Perf entries run one at a time after all others, so they take long ([ADR 14 A9](../adr/0014-verify-perf.md)).
- Measure a wall time with nothing else running, also not your own searches: one gate took 30.1 minutes with other work and 28.0 alone, target 30 ([trial](../verify/mutation-select-skills.md)).
- A local clone has no commit that is on no branch: `git fetch` it by sha ([trial.mjs](../verify/mutation-select-skills/trial.mjs)).

## Open work

- Keep the result of an item whose files did not change ([#82](https://github.com/PNNutkung/skills/issues/82)).
- Warn on a tag with text after its kind ([#85](https://github.com/PNNutkung/skills/issues/85)).
