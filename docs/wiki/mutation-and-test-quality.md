---
type: topic
title: Mutation and test-quality gates
summary: What each gate checks, when it runs, how the score works, and what to do with a mutant that survives.
covers: ["skills/mutation/SKILL.md", "skills/test-quality/SKILL.md", "skills/dev-workflow/gates.md"]
checked: e0fc7718a
hash: 63dc3995c866
---

## How it works now

- The **mutation gate** changes the code one line at a time and needs a test that fails. A surviving mutant shuts the gate, whatever the score, unless a judge marked it equivalent ([ADR 11](../adr/0011-mutation-gate.md), [gates.md](../../skills/dev-workflow/gates.md)).
- Score = (killed + timeout) / all mutants that are not marked equivalent. A skipped, inconclusive or unverifiable mutant counts as not killed. The minimum is 100 by default ([ADR 11 A1](../adr/0011-mutation-gate.md), [README.md](../../README.md)).
- `WORKFLOW_MUTATION_SCORE_MIN` only helps with skipped, inconclusive and unverifiable mutants. It never lets a survivor pass ([gates.md](../../skills/dev-workflow/gates.md)).
- In dev-workflow, `next` runs the engine itself out of review. The agent never gives a score ([gates.md](../../skills/dev-workflow/gates.md)).
- The gate first runs the changed tests and each test file whose imports reach a changed source, once, with coverage. A mutant then runs only against the test files that ran its line. At the end all survivors are checked at once against the files left out ([ADR 42](../adr/0042-mutation-speed.md)).
- A stopped gate goes on: each verdict is saved. A survivor runs again only against test files that changed ([ADR 42 A5](../adr/0042-mutation-speed.md), [gates.md](../../skills/dev-workflow/gates.md)).
- Coverage misses a test that copies the source to another folder and runs it there. The check of all survivors at the end finds these: 9 on one real commit ([ADR 42](../adr/0042-mutation-speed.md)).
- paired-agent-tdd and `mutate.mjs` (reviews, qa-sweep) pick tests the same way. In `mutate.mjs` the last check covers every given test file, not only the linked ones ([ADR 46](../adr/0046-mutation-select-skills.md)).
- Their time budget starts again up to 4 times (`PTDD_MUTATION_ROUNDS_MAX`, `ZT_MUTATION_ROUNDS_MAX`). A survivor that was not checked against all its files is `skipped` ([ADR 46 A10](../adr/0046-mutation-select-skills.md)).
- A test run that a signal stopped is `stopped`, never a result: no gate file or cache is written ([ADR 46 A6](../adr/0046-mutation-select-skills.md)).
- In paired-agent-tdd, GREEN samples 12 mutants a group, and the final gate runs every changed line ([ADR 11 A6](../adr/0011-mutation-gate.md)).
- **Test quality** has static checks (tautology, no assert, new skip and others), branch coverage of the changed lines (100 %), a blank run, and a kill check ([test-design.md](../../rules/test-design.md)).
- Blank = the test must fail when each source that it imports throws. Kill = an added test must kill a mutant that it reaches ([test-design.md](../../rules/test-design.md)).
- The checks read only tests that the branch adds or edits, and each finding fails the gate ([ADR 28 A8](../adr/0028-test-quality-guard.md), [test-design.md](../../rules/test-design.md)).
- Static, branch and blank run before the mutation gate. Kill runs after it, because it needs the killed mutants ([gates.md](../../skills/dev-workflow/gates.md)).
- A code file that no mutator covers (such as `.sh`) also shuts the paired-agent-tdd gate, unless the user accepted it by an answer id ([ADR 11 A4](../adr/0011-mutation-gate.md)).

## Tried, and it failed

- A sample of 12 mutants only → on one merged commit it found 4 survivors; every changed line found 70 of 323 (score 78 %, [ADR 11](../adr/0011-mutation-gate.md)).
- One agent that writes both the tests and the code → less independent, so a separate test writer is the default ([ADR 11 A7](../adr/0011-mutation-gate.md)).
- `[a-z0-9]` against `[a-z0-10]` as an "equivalent" example → it was not equivalent. The skip list is empty, and a pattern joins it only with a proof test ([ADR 11 A20](../adr/0011-mutation-gate.md)).
- An optional off switch in the plan → an agent could turn the gate off alone. Now it needs the id of a user's answer ([ADR 11 A3](../adr/0011-mutation-gate.md)).

## Traps

- Run `mutation/cli.mjs` on each new source file while you write its tests. The first full gate of PR 152 took 118 minutes for 60 live mutants ([ADR 42](../adr/0042-mutation-speed.md)).
- A test file must work in a `git archive` copy with no `.git`. If it does not, all its mutants survive ([gates.md](../../skills/dev-workflow/gates.md)).
- Do not change the behaviour of the code only to remove a mutant: that made a real bug once. Add a test that kills it. If no test can, a judge that is not the author marks it equivalent with a reason ([#137](https://github.com/PNNutkung/skills/issues/137), [gates.md](../../skills/dev-workflow/gates.md)).
- `// allow: <check> <id>` must end after the id. Put the reason on the line above. The id must be in the ADR that covers the file ([test-design.md](../../rules/test-design.md)).
- A second `next` while the gate runs is refused. Look at `status` for the progress ([gates.md](../../skills/dev-workflow/gates.md)).
- Kill can blame a good test of a function that has no mutant. The likely cause (not proven yet): a mutant on a line that runs when the file loads counts as reached by each test ([#138](https://github.com/PNNutkung/skills/issues/138)).
- A test with a computed `import()` in its import graph is linked to every source file. With `WORKFLOW_MUTATION_SELECT_MODE=imports` the gate then runs too many tests and can take hours ([#123](https://github.com/PNNutkung/skills/issues/123)).
- An old survivor stays on the list when only a `.md` file that its test reads changed. The note of `next` names the file to delete for a full run ([ADR 42](../adr/0042-mutation-speed.md)).
- The sandbox refuses a mount below `~/.claude`, where the skills live. So the engine copies the Python hook to its scratch folder ([ADR 46](../adr/0046-mutation-select-skills.md)).
- Vitest shows no source file in the coverage, so its tests are picked by their written-out imports ([ADR 42](../adr/0042-mutation-speed.md)).
- The gate skips test files in `fixtures`, `mocks` and `__snapshots__` folders ([code](../../skills/dev-workflow/workflow.mjs)).
- A commit of source code after the gate is not mutated again ([#104](https://github.com/PNNutkung/skills/issues/104)).
- With no branch records in the lcov file the check fails (NoData). Fix the cover command ([test-design.md](../../rules/test-design.md)).

## Open work

- Stryker and mutmut as other engines ([#53](https://github.com/PNNutkung/skills/issues/53)).
- The low findings of the test-quality review ([#97](https://github.com/PNNutkung/skills/issues/97)).
