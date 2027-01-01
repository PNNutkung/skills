---
type: note
branch: nut/project-thread-x559kz
written: "2027-01-01T12:24Z"
commit: 29b2a2eb8
code: d0867038a521
state: open
lessons: ""
---

## Goal

- #200: one run of definition-of-done or paired-agent-tdd costs less and ends sooner, with the same gates and the same result (ADR 53). Targets: paired-agent-tdd 2.80 USD and 7.5 minutes, definition-of-done 1.45 USD, each the middle of 3 runs.

## Done

- ADR 53 with the DoD (20 items) and the Interface, approved by the user on 2027-01-01.
- The plugin lists its two workflows, so they start by name, and brings 3 agents: `tdd-guide`, `code-reviewer`, `page-translator`.
- A finding on a test goes to the test writer. Before, the fixer got it, could not edit the test, and the run ended with 0 of 51 DoD pairs and a repair by hand.
- Exit 3 names the agent that writes the copy of a page, and code checks the ids of the copy.
- The review found 9 defects, all fixed.

- 3 new real runs: definition-of-done 1.20 USD; paired-agent-tdd 2.43 USD and 5.4 minutes (middle values). 1 of 3 needed a repair by hand: the writer's own gate said ok, the final check was skipped, and a test still killed no mutant. Now the final gate runs again after each change of tests.

## Tried, and it failed

- `scriptPath` from the plugin folder → refused outside the work folder, also through a symlink. The main model then types the script: about 1 USD and 4 minutes.
- To add `total_cost_usd` of each log of a resumed session → wrong: the number is a running total of the session. Take the highest of each session.
- To look for each id of a document as plain words → an ordinary word such as `Name` in a checklist counts as an id. Only ids with a digit or an inner capital, ids with a kind, and ids of an `| ID |` table count.

## Left, and the next step

- New real runs of paired-agent-tdd after this fix, the mutation gate, `verify` (`docs/verify/skill-cost.md`), the retro, then the merge.

## Skills to use

- dev-workflow, verify, retro.
