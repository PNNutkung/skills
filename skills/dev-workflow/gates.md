# The checks `next` runs out of steps 4 and 5, and the merge check

Read this before the first `next` out of step 4, and when one of these checks shuts a gate. `RUN` is the run folder that `workflow.mjs open` printed. The quick checks run out of step 4 (TDD) and again out of step 5 (Review); the mutation gate and the kill check run only out of step 5, once the review record and the quick checks are clean (ADR 0034).

| Check | Out of | Needs | Result |
|---|---|---|---|
| pull request body | 4 and 5 | `--pr <url>` or `--pr-body <file>` | an error for a missing section |
| time per test file | 4 and 5 | `--test-cmd` | an error over the cap, a note over the warn level |
| test quality: static, branch, condition, blank | 4 and 5 | `--test-cmd`, `--cover-cmd` | `RUN/test-quality.json` |
| mutation gate | 5 | `--test-cmd` | `RUN/mutation.json` |
| test quality: kill | 5, after the mutation gate | `RUN/mutation.json` | joins `RUN/test-quality.json` |

`next` keeps each command in the run, so give it once.

## Quick checks

**Test quality** (ADR 0028). `next` runs the sibling [test-quality](../test-quality/SKILL.md) skill (`TEST_QUALITY_DIR` overrides; a missing skill shuts the gate with the install command) on the tests the branch adds or edits. Give the cover command once, `next --cover-cmd 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out}'`: it writes lcov with branch records to `{out}`, and `{files}` is the changed test files; without it `next` exits 2. Every finding (`TQ <check> <file>:<line> ...; fix: ...`) keeps the step. `WORKFLOW_BRANCH_COVERAGE_MIN` (0-100, default `100`) is the branch target. `WORKFLOW_CONDITION_CHECK_ENABLED` (default `true`, ADR 0052): each condition on a changed JS/TS line ran as true and as false in the cover run, whatever the branch target; `Condition` names the case that never ran, `// allow: Condition <id>` leaves one out. `WORKFLOW_TEST_QUALITY_CHECK_ENABLED=false` turns the check off, kill too.

**Time per test file.** `next` runs the test files the branch adds or changes with the test command, side by side, and times a file that failed or was slow there again alone (ADR 0043). It refuses one over the CI per-file cap (`CHECKS_TEST_FILE_SECONDS_MAX`, 30 s) and notes one over `CHECKS_TEST_FILE_WARN_SECONDS_MAX` (20 s; [rules/checks/test-time.mjs](../../rules/checks/test-time.mjs)).

**A result is used again.** These two checks take minutes on a large branch, so `next` keeps a clean result as `RUN/quick-checks.json` and uses it while nothing it depends on changed: the commit, the merge base, the commands, the flags and limits, the environment variables (not the ones of the shell, the terminal or Claude, nor one with `SESSION` in its name), the Node version, and the scripts of the checks. The note `quick checks: used the result of <time> again` says so. `next` runs them again when a file is not committed or is untracked, when git is told to ignore changes in a file (`assume-unchanged`, `skip-worktree`, so in a sparse checkout too), when the last result had a finding, or when the kept file is not the one `next` wrote. Files that git ignores (`node_modules`, `.env`) are not compared: after a change there, delete `RUN/quick-checks.json`.

## Mutation gate

`next` runs [mutation](../mutation/SKILL.md) (ADR 0011) on the branch's committed source changes since the merge base (against `origin/HEAD`, else `origin/main`, `main` or `master`), with the changed tests plus every existing test whose imports reach a changed source. The closest tests run first. The first run of the gate runs each of these test files once with coverage; a mutant then runs only against the test files that ran its line (ADR 0042). Survivors are checked at the end, all at once, against the files that were left out.

1. First run each changed test file in a `git archive` extract of HEAD. A file that fails there (it needs a git checkout, say) is not usable for the gate, and all its mutants survive: move the tests of the changed source into a file that needs no checkout.
2. Give the test command once, `next --test-cmd 'node --test {file}'`: `{file}` is one test file; without it `next` exits 2.
3. A surviving mutant always shuts the gate and is listed by id and `file:line`. Add a test that kills it, or have a judge (not the author) mark it equivalent with a reason in `mutation-equivalent.json`. Change the code only when a test shows that its behaviour stays the same: in PR 128 a simpler line that reached 100% broke correct code (#137). `next --ptdd-run <ptdd RUN>` (kept too) reads that paired-agent-tdd run's `mutation-equivalent.json` when it has one, else `RUN/mutation-equivalent.json` of this run is read.

The result is `RUN/mutation.json`, written by `next` only: the agent never supplies a score. A rerun skips the mutants that result killed, while the file is byte for byte as `next` wrote it (its hash is kept in the run state) and the mutated file and the killing test have the same bytes. A survivor runs again only against test files that are new or changed, or whose loaded files or data files (JSON, YAML ...) changed.

**A stopped gate goes on.** Each verdict is saved at once in `RUN/mutation.partial.jsonl`, so after a stop run `next` again: only the first run of the tests repeats. `status` shows `mutation: {running, done, total, survivors}`: fix the first survivors while the gate still runs. A second `next` for the same run is refused and names the process that has the gate.

**Test files with no coverage** (a sandbox, Python without coverage.py) are picked by their imports, and a note counts them. For Python run `pip install coverage` in the Python that runs the tests. A test run stops after 5 times its normal time plus 10 seconds (at least 30, at most 120); a note lists each mutant that hung, so look at them when the machine was busy.

`WORKFLOW_MUTATION_SELECT_MODE=imports` goes back to every test file whose imports reach the source, and to 120 seconds.

`WORKFLOW_MUTATION_SCORE_MIN` (0-100, default `100`) only limits skipped, inconclusive and unverifiable mutants; a file with 0 mutants is ignored. `WORKFLOW_MUTATION_CHECK_ENABLED=false` turns the gate off, kill too.

## Kill

Each added test must fail on at least one killed mutant that it reaches. Left out with a note: a test that runs no line of a mutant, an old test that checks the same as before (only its name, its comments or the call that sets up its fixture changed; any other edit, a row in a table too, is checked), and a test with `// allow: Kill <id>`.

## Merge check

`workflow.mjs merge-check` (ADR 0044) says if the merge may run on the choice that the user gave with the plan. It reads git, the run folder and the server, and changes nothing there. With choice A or B it passes when all of these are true:

1. The run is at `done`, and the head commit of the pull request is HEAD.
2. The DoD section and the Interface of the ADR are the approved ones.
3. Each DoD item has `result: pass`, and its `commit:` line names a commit with the same product code as HEAD. An accepted item (`accepted A9`) is a reason to ask.
4. No finding above low is `accepted` or `refuted`, no review was skipped, and all product code is reviewed.
5. The mutation gate ran and passed, and no product code came after it.
6. The default branch on the server is in HEAD, and no merge or rebase since the approval has a hand-made change in product code.
7. The checks of HEAD have at least one green result, and each one is green or skipped. A check named with `dod.mjs plan --not-counted` may still be pending. With choice B a job that never got a machine in 3 attempts is left out, when all other checks are green.

Choice C, no choice, and all that it cannot read (no network, a lost `plan.json`, an unknown CI) are reasons to ask. `RUN/merge.json` holds the commit that passed: a new commit needs a new check.

**A later yes** (`--answer A<n>`): pass it only when the answer says yes; code does not read its words. It covers the reasons that `merge-check` listed before the user answered. A new reason makes the check refuse again, and the user answers that one too. Condition 1 has no yes: push, or open the pull request again.

**What the check cannot see:**
- An item with no `commit:` line (a hand-written section, or one that `verify.mjs record` wrote for another machine) is always a reason to ask.
- Keep a check that you name with `--not-counted` in a workflow of its own: while it is the only check of its run that waits, the check does not see a job of that run that has not started.
- Run it when CI is over. Just after a push the server may not list every workflow yet.
- On GitLab it reads the last pipeline of the commit only.
- The guard reads the command text and, for a GraphQL call, each file that the command names and that is there at that time. A text that a program makes is not seen, nor is a run folder that someone deleted.
- The guard does not compare the number of the pull request in the command: merge only the one that `merge-check` read.
- A run whose `state.json` cannot be read stops every merge of the repo.
- When the DoD folder of the run is gone, the check reads the copy in `RUN/plan.json`. A `Plan B` that the user gives in a new DoD run is not in that copy: do not merge after it.

`WORKFLOW_EARLY_MERGE_ENABLED=false` turns the check and the merge choice off, and the guard then opens at `done`.
