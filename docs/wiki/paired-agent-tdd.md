---
type: topic
title: paired-agent-tdd
summary: When to use it, how a run goes, what its gates prove, the cost facts behind its speed flags, and how to continue after a failure.
covers: ["skills/paired-agent-tdd/SKILL.md", "skills/paired-agent-tdd/tdd.mjs", "skills/paired-agent-tdd/workflow.js"]
checked: 4cf5df3f0
hash: 0bfdcbdfedb5
---

## How it works now

- Use it for a change of several files with tests, in groups with one owner for each file. Do not use it for one file ([paired-agent-tdd/SKILL.md](../../skills/paired-agent-tdd/SKILL.md)).
- Order: write `plan.json`, `tdd.mjs plan`, the Workflow run, `tdd.mjs verify`, then the full suite once ([paired-agent-tdd/SKILL.md](../../skills/paired-agent-tdd/SKILL.md)).
- Code gates give the facts and agents judge them. No agent grades its own work ([paired-agent-tdd/SKILL.md](../../skills/paired-agent-tdd/SKILL.md)).
- `red` = each new test fails now. `green` = it passes, and fails again when the code of the group is taken back. `final` = all groups together, with every changed line mutated ([paired-agent-tdd/SKILL.md](../../skills/paired-agent-tdd/SKILL.md)).
- Fast mode is the default: one maker pass and one navigator for a group that waits for no other. `PTDD_PIPELINE_MODE=paired` gives the old pairs ([ADR 2 A2](../adr/0002-ptdd-speed.md)).
- In fast mode a `test-writer` writes the tests from the DoD and the ADR Interface, and a `code-driver` writes the code. So the plan needs a `dodFile` with an Interface ([ADR 11 A7](../adr/0011-mutation-gate.md)).
- Only the test writer may change a test after RED. The code driver sends a `testWrong` note ([ADR 11 A8](../adr/0011-mutation-gate.md)).
- A reviewer finding on a test file goes to the test writer of its group, a finding on code to the fixer. The fixer gives a finding back with `test: true` when a test must change, and the writer gets it once ([ADR 53](../adr/0053-skill-cost.md)).
- The plugin brings its own agents `tdd-guide` and `code-reviewer`. A name that is not installed goes to the next name of its list ([ADR 53](../adr/0053-skill-cost.md)).
- A DoD pair counts by the tag `// AC1 / happy` above the test. One test has one tag ([ADR 19](../adr/0019-dod-gate-names.md)).
- More than 25 agents: ask the user first ([paired-agent-tdd/SKILL.md](../../skills/paired-agent-tdd/SKILL.md)).
- After a stop, `tdd.mjs resume --run $RUN` writes `continue.json`; run the Workflow again with it ([paired-agent-tdd/SKILL.md](../../skills/paired-agent-tdd/SKILL.md)).
- The built-in runner works inside the gate process (`PTDD_INPROCESS_RUNNER_ENABLED`), because a Node start for each command cost too much CPU ([ADR 8 A4](../adr/0008-ci-suite-speed.md)).
- The final gate picks tests by coverage. On the 419 mutants of PR 122 it takes 28 minutes on 4 cores; the old rule was estimated at 276 ([trial](../verify/mutation-select-skills.md)).
- After tests change for a finding or a surviving mutant, the final gate always runs again in the workflow, also with `PTDD_COURIER_SKIP_ENABLED`. The group's own gate does not run the Kill check of the final gate, so its ok is not enough ([speed.mjs](../../skills/paired-agent-tdd/speed.mjs)).

## Tried, and it failed

- Shorter prompts to save tokens → they are under 2 % of the tokens ([ADR 2](../adr/0002-ptdd-speed.md)).
- `scriptPath` from the plugin folder → the Workflow tool refuses a path outside the work folder, and the main model typed all 83,000 characters of the script. That was the largest cost of a run: start it by `name` ([ADR 53](../adr/0053-skill-cost.md)).
- GREEN that starts while RED is still checked → dropped: each wrong guess costs about 40,000 tokens, and nobody had numbers ([ADR 2 A18](../adr/0002-ptdd-speed.md)).
- The id in the test name, with a rename at the end → 15 gaps and 13 names that did not exist ([ADR 19](../adr/0019-dod-gate-names.md)).
- A baseline of the mutation run that is used again → it rarely fires here, because the gate already skips the same tree ([ADR 2 A24](../adr/0002-ptdd-speed.md)).

## Traps

- The plan folder must not be in the repo: an extra file fails `final` ([paired-agent-tdd/SKILL.md](../../skills/paired-agent-tdd/SKILL.md)).
- GREEN never edits a test. Do not weaken a test to kill a mutant or to pass ([paired-agent-tdd/SKILL.md](../../skills/paired-agent-tdd/SKILL.md)).
- `SKILL.md` has a size cap of its own in `skill-size.mjs`. Put details in `probes.md` or `plan-json.md` ([ADR 22](../adr/0022-skill-size-caps.md)).
- The graph and the tier table in `SKILL.md` are generated: change `graph.mjs`, then run it with `--write` ([paired-agent-tdd/SKILL.md](../../skills/paired-agent-tdd/SKILL.md)).
- A tag with text after its kind counts for nothing ([#85](https://github.com/PNNutkung/skills/issues/85)).
- `verify` reports a fix that only adds a guard as `unfixed` ([#23](https://github.com/PNNutkung/skills/issues/23)).
- The file fence hook is off by default (`PTDD_GUARD_ENABLED`, [README.md](../../README.md)).
- Change a model or effort only from the numbers in `runs.md` ([paired-agent-tdd/SKILL.md](../../skills/paired-agent-tdd/SKILL.md)).

## Open work

- 3 test files go over the 20 s warn level on slow runners, up to 24.3 s ([#61](https://github.com/PNNutkung/skills/issues/61)).
- Ignore tags inside template strings ([#85](https://github.com/PNNutkung/skills/issues/85)).
