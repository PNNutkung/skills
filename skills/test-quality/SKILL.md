---
name: test-quality
description: "Checks that added or edited tests check behavior: finds tautologies (an assert on a test-local constant or literal), an imported constant pinned or copied as a literal, tests with no assert, added skip/only/todo marks, asserts a catch swallows, a mock of the module under test, UI tests that assert section order or do no user action, HTTP smoke tests that check only the status, uncovered branches on changed source lines from lcov, conditions that never ran as true or as false, tests that still pass with every imported source stubbed (blank run), and added tests that kill no mutant. Reads JS/TS (node --test, jest, vitest, Playwright, Cypress) and Python (pytest) with its own parser, no npm dependency. The shared code that paired-agent-tdd, dev-workflow and qa-sweep call; use alone for 'are my new tests real', 'check my tests for cheats', 'which branches have no test'."
---

# test-quality

Reads the tests a branch adds or edits and fails on each test that can pass without checking behavior. Design: [ADR 0028](../../docs/adr/0028-test-quality-guard.md). Rule text: [rules/test-design.md](../../rules/test-design.md).

**Reply style:** each technical term in English, then a short note in brackets in the user's language; ASD-STE100 sentences; Kigou layout ([rule](../../rules/reply-style.md)).

## Run it

```bash
node skills/test-quality/tq.mjs check --repo . --base main --test-cmd 'node --test {file}' \
  --cover-cmd 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} {files}' \
  [--stage static,branch,condition,blank,kill] [--mutation <mutation.json>] [--branch-min N] [--adr <file>]...
```

It reads the change set `git diff <base>...HEAD` plus the work tree (uncommitted edits, untracked files): only tests the branch adds or edits (a line deleted inside a test edits it) and changed source lines are checked (Scope). It prints one JSON line `{ok, findings, skipped, notChecked, notes, branch: {pct, min}, condition: {total, ran}}` and lists each finding on stderr as `TQ <check> <file>:<line> <message>; fix: <fix>`. Every finding fails (no warn-only).

| Exit | Meaning |
|---|---|
| 0 | no finding |
| 1 | one or more findings |
| 2 | usage error: a missing or bad flag (named in `error`), a base that is not a ref, an unreadable `--adr` or `--mutation`, the mutation skill missing for the kill stage |

| Stage | What it does | Needs |
|---|---|---|
| `static` | `checkStatic` on each changed JS/TS or Python test file: Taut, Pin, Copy, NoAssert, Trivial, Skip, Swallow, SelfMock, Order, UiState, Smoke, AllowId, AllowTag | - |
| `branch` | runs the cover command once (`{out}` = a temp lcov path, `{files}` = the changed test files) and checks the branches on changed source lines: Branch, NoData, Ignore | `--cover-cmd` |
| `condition` | reads the run counts of Node (`NODE_V8_COVERAGE`) from the same run of the cover command: each condition on a changed JS/TS line must run as true and as false, each loop with rounds, each `case` once (ADR 0052): Condition. lcov misses these: an `if` that was only ever true counts as 100%. A Python file, or one with no counts: a note | `--cover-cmd` |
| `blank` | runs each changed test file again with every imported source module stubbed (exports throw `TQ_STUB`); each test that still passes is a Blank finding | `--test-cmd` with `{file}` |
| `kill` | each test file runs with a per-test report, narrowed to its added or edited tests with no kill yet, once per killed mutant of the sources it imports (with node --test only the mutants on lines the tests ran), until each test failed once; an old test that checks the same as before (only its name, its comments or the call that sets up its fixture changed) is left out with a note; a test that ran a mutant line and killed none: a Kill finding; a test that ran no mutant line (or whose sources have no killed mutant): a note, not checked | `--test-cmd`, `--mutation` (the mutation gate's Result JSON), the mutation skill beside this one (`MUTATION_DIR` overrides) |

Default stages: `static,branch,condition,blank`, plus `kill` when `--mutation` is given. `--branch-min` (0-100, default 100) is the branch target; the callers pass their `<SKILL>_BRANCH_COVERAGE_MIN`.

- `notChecked`: changed test files in a language the parser does not read (Lang).
- `skipped`: files the dynamic stages skip: a test that takes a browser or app fixture (`page`, `request`, `cy`, `browser`, `context`; `request` in JS/TS only, as pytest's own `request` fixture drives no browser) is `e2e: dynamic checks skipped` (E2eSkip; the static checks still apply); a jest or vitest command whose config cannot be extended (a TypeScript jest config, a `--config` file that does not exist) skips the blank run, with the reason.
- `notes`: a runner with no per-test report (blank decides by exit code) or no name filter (kill runs the whole file); a test the kill run skipped; `<file>:<line> <name>: no mutant on the lines it ran; not checked by Kill`; `<file>:<line> <name>: not checked by Kill (allow: Kill <id>)`; `<file>:<line> <name>: an old test that checks the same as before; not checked by Kill`.

Stubs: Node gets `NODE_OPTIONS=--import=<stub-loader.mjs>` with `TQ_STUB_ROOT=<repo>` (`stub-loader.mjs`, `module.registerHooks`; `require` too); Python gets `stub/` first on `PYTHONPATH` (`sitecustomize.py`, a meta-path finder). jest and vitest get a temp config that extends the user's (`runner-stub.mjs`): jest a `resolver` (the user's own resolver is chained), vitest a `tq-stub` plugin; each maps a relative import of a repo source to a stub file. Tests, test helpers (in test folders), fixtures, `node_modules`, site-packages and tool config files (`*.config.*`) load as they are; a source under `helpers/` or with config in its name is a stub. `TQ_STUB_FILES` limits the stubs to the listed files. The repo is never edited: reports, lcov and kill trees go under `os.tmpdir()`.

## Modules

| Module | Call | Gives |
|---|---|---|
| `parse.mjs` | `parseTests(source, lang)`; `lang` is `js`, `ts`, `jsx`, `tsx`, `mjs`, `cjs` or `py` | tests (name, lines, asserts, actions, fixtures, marks, catches, mocks), imports, literal constants, helpers; never throws: bad text gives `error: {line, message}` |
| `static.mjs` | `checkStatic({file, parsed, changed, sourceConsts, allow})` | findings `{check, file, line, message, fix}` for Taut, Trivial, Pin, Copy, NoAssert, Skip, Swallow, SelfMock, Order, UiState, Smoke (and AllowId, Parse) |
| `allow.mjs` | `validIds(adrTexts)`, `allowTags(parsed)`, `allowedAt`, `badTags` | the DoD item ids and `A<n>` answer ids an ADR makes valid; the `// allow: <check> <id>` tags |
| `branch.mjs` | `parseLcovBranches(text)`, `branchFindings({lcov, changed, min, ignores, noData, allow})`, `ignoreComments(text, lang)`, `noDataTags(text, lang)` | `{pct, findings}`: Branch per uncovered branch on a changed line under the target, NoData, Ignore |
| `conditions.mjs` | `conditionsOf(source, lines, lang)`, `caseCounts(cases, reports)`, `readReports(dir, files)`, `conditionFindings({file, cases, counts, allow, tags})` | the cases of the conditions, how often each ran, the findings; the verify skill uses them too |
| `results.mjs` | `testResults(text, 'junit' \| 'jest-json')` | `[{name, file, status}]` |
| `select.mjs` | `selectChanges({repo, base})` | `{tests: [{file, lang, lines}], sources: Map(file -> lines), notChecked}` |
| `select.mjs` | `baseTexts({repo, base, files})` | Map(file -> its text at the merge base; a moved file at its old path) |
| `kept.mjs` | `keptTests(before, after)` | the Set of tests that are old ones and check the same as before |
| `blank.mjs` | `blankRun({repo, file, lang, testCmd, changed})` | `{findings, passed, exit, note?}` or `{skipped: 'e2e'}`, `{skipped: 'runner', reason}` |
| `runner-stub.mjs` | `runnerSetup({repo, cmd, dir})` | the jest or vitest command with `--config <temp config>`, or `{error}` |
| `kill.mjs` | `killCheck({added, mutation, runFile, runOne, reaches})`, `makeRunner({repo, testCmd, mutation})` | `{findings, notes}` |
| `cli.mjs` / `tq.mjs` | `main(argv, {cwd, env})` | `{code, out, lines}` |

`changed` is the set of added or edited lines (`null` = every line); only tests that touch it are checked. `sourceConsts` is `{spec: {NAME: value}}` of the imported source modules (from `parseTests(source).consts`). `allow` is the set from `validIds` of the ADRs whose `touches` cover the file.

## Opting out

A pattern a DoD item asks for (a sorted table, a fixed API version) takes `// allow: <check> <id>` (`# allow: ...` in Python) in the comment block above the test or the line. The id must be a DoD item id or an answer id of the ADR: the `--adr` files, else every `docs/adr/*.md` whose front-matter `touches` globs match a changed file. Any other id is a finding (AllowId). Keep the tag bare: a tag of a known check with more after the id (`allow: NoData A30 (reason)`) or no id is ignored and is a finding (AllowTag); put the reason on its own comment line. So is a `Kill` tag with no test right under it, for example above a loop. The rules behind each check: [rules/test-design.md](../../rules/test-design.md).

## Callers

| Caller | When | Stages | Cover command | Flags |
|---|---|---|---|---|
| paired-agent-tdd `tdd.mjs` | each full GREEN gate; final after its mutation run | static, branch, condition, blank; kill | `plan.cover` (required while the check is on) | `PTDD_TEST_QUALITY_CHECK_ENABLED`, `PTDD_BRANCH_COVERAGE_MIN`, `PTDD_CONDITION_CHECK_ENABLED` |
| dev-workflow `workflow.mjs next` | out of tdd and out of review | static, branch, condition, blank at both; kill after the mutation gate, out of review | `next --cover-cmd` (kept in the run) | `WORKFLOW_TEST_QUALITY_CHECK_ENABLED`, `WORKFLOW_BRANCH_COVERAGE_MIN`, `WORKFLOW_CONDITION_CHECK_ENABLED` |
| qa-sweep `findings.mjs` | before the report | static on every written test; branch, blank, kill on the unit ones when `findings.json` has `cover` | `findings.json` `cover` | `QA_TEST_QUALITY_CHECK_ENABLED`, `QA_BRANCH_COVERAGE_MIN` |

Each caller finds this skill beside it or at `$TEST_QUALITY_DIR`; a missing one fails the caller with the install command, never a skip. Each flag defaults to on and a 100 % branch target; any other value stops the caller with the fix.
