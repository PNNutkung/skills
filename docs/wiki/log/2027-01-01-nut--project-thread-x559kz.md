---
type: note
branch: nut/project-thread-x559kz
written: "2027-01-01T12:20Z"
commit: 0611e4a1c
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
- `measure.mjs` knows test-writer, code-driver and judge. `vreal/compare.mjs` compares old and new runs.
- The review found 9 defects, all fixed: the id check took an id in a source ref `(D1)` for the decision itself, a finding that the fixer does not mention was lost, and a regression named by a test file never reached the fixer with `rounds: 1`.

## Tried, and it failed

- `scriptPath` from the plugin folder → refused outside the work folder, also through a symlink. The main model then types the script: about 1 USD and 4 minutes.
- To add `total_cost_usd` of each log of a resumed session → wrong: the number is a running total of the session. Take the highest of each session.
- To look for each id of a document as plain words → an ordinary word such as `Name` in a checklist counts as an id. Only ids with a digit or an inner capital, ids with a kind, and ids of an `| ID |` table count.

## Left, and the next step

- The review, 3 old and 3 new real runs (`docs/verify/skill-cost.md`), the retro, then the merge.

## Skills to use

- dev-workflow, verify, retro.
