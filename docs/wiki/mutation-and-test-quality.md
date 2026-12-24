---
type: topic
title: Mutation and test-quality gates
summary: What each gate checks, when it runs, how the score works, and what to do with a mutant that survives.
covers: ["skills/mutation/SKILL.md", "skills/test-quality/SKILL.md", "skills/dev-workflow/gates.md"]
checked: 3bdb69360
hash: bb753f0e3197
---

## How it works now

- The **mutation gate** changes the code one line at a time and needs a test that fails. A surviving mutant shuts the gate, whatever the score, unless a judge marked it equivalent ([ADR 11](../adr/0011-mutation-gate.md), [gates.md](../../skills/dev-workflow/gates.md)).
- Score = (killed + timeout) / all mutants that are not marked equivalent. A skipped, inconclusive or unverifiable mutant counts as not killed. The minimum is 100 by default ([ADR 11 A1](../adr/0011-mutation-gate.md), [README.md](../../README.md)).
- `WORKFLOW_MUTATION_SCORE_MIN` only helps with skipped, inconclusive and unverifiable mutants. It never lets a survivor pass ([gates.md](../../skills/dev-workflow/gates.md)).
- In dev-workflow, `next` runs the engine itself out of review. The agent never gives a score ([gates.md](../../skills/dev-workflow/gates.md)).
- Each mutant runs against the changed tests and each test file whose imports reach the changed source ([ADR 11 A21](../adr/0011-mutation-gate.md)).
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

- A test file must work in a `git archive` copy with no `.git`. If it does not, all its mutants survive ([gates.md](../../skills/dev-workflow/gates.md)).
- Do not change the behaviour of the code only to remove a mutant: that made a real bug once. Add a test that kills it. If no test can, a judge that is not the author marks it equivalent with a reason ([#137](https://github.com/PNNutkung/skills/issues/137), [gates.md](../../skills/dev-workflow/gates.md)).
- `// allow: <check> <id>` must end after the id. Put the reason on the line above. The id must be in the ADR that covers the file ([test-design.md](../../rules/test-design.md)).
- The gate can take hours. A stopped gate loses the results that it had ([#142](https://github.com/PNNutkung/skills/issues/142)).
- Kill can blame a good test of a function that has no mutant. The likely cause (not proven yet): a mutant on a line that runs when the file loads counts as reached by each test ([#138](https://github.com/PNNutkung/skills/issues/138)).
- A test with a computed `import()` in its import graph is linked to every source file. So the gate runs too many tests and can take hours ([#123](https://github.com/PNNutkung/skills/issues/123)).
- Files with a name such as `fixture.test.mjs` are skipped by the gate ([#91](https://github.com/PNNutkung/skills/issues/91)).
- A commit of source code after the gate is not mutated again ([#77](https://github.com/PNNutkung/skills/issues/77)).
- With no branch records in the lcov file the check fails (NoData). Fix the cover command ([test-design.md](../../rules/test-design.md)).

## Open work

- Stryker and mutmut as other engines ([#53](https://github.com/PNNutkung/skills/issues/53)).
- Save each mutation result while the gate runs ([#142](https://github.com/PNNutkung/skills/issues/142)).
- The low findings of the test-quality review ([#97](https://github.com/PNNutkung/skills/issues/97)).
