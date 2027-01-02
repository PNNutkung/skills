# Verify: reference

Detail moved out of [SKILL.md](./SKILL.md) to keep it under its size cap ([ADR 0022](../../docs/adr/0022-skill-size-caps.md)). SKILL.md has the short rule; this file has the fields and the section lines.

## Presets

- **Presets.** For `node --test`, `pytest -v`, `vitest`, `jest` and `go test -v` (also through `npx` / `npm exec`) code fills the expect: no failures, at least one test passed, and a passing test credits the item: its title has a `// <Id> / <kind>` tag (`#` in python) on the line above it (ADR 0019), or its name contains the id as a word (older tests; `go test` has no tags). Group tests by scenario or flow and keep the id out of the name:
  ```js
  describe('export a report', () => {
    // AC1 / happy
    it('should export rows when asked', () => { /* ... */ });
  });
  ```

The whole title must stand on a pass line. Tags come from the test files or folders the command names (not globs), or the test files the branch changed since the default branch when it names none, so an old test whose tag reuses a short id credits nothing; a `# SKIP` or `# TODO` line never credits; a bad tag or a named file that cannot be read is a `warning:` on stderr and in the output's `warnings`, never a credit. An expect you add to a preset command must hold too.

- **Verdict lines.** An output with `verdict:` lines (a real-run log that keeps every run) passes only when its last `verdict:` line says `pass`, whatever the expect matched earlier in the file.
- **Real runs.** The target of a before/after real run (for example `claude -p` on a branch) must not be the branch under test, and must not hold its ADR or its diff: the before side would copy the new behaviour. Use a scratch branch made from the base.

## Outcomes

When the ADR has an `### Expected outcome` table with a `Proven by` column (ADR 0012), every write also puts `## Outcomes: met or not` at the end of the file, under a marker: each outcome is `not met` when an item failed, else `not met (accepted)` when one was accepted with `missed: true`, else `met` when all passed or were accepted, else `not run` (`lib/outcome`).

## Image (seen)

**Image.** `image:` is a repo path that a `run` entry makes (not remote, ci or accepted), with `want:`: one line that says what the image must show. The item fails when the image is not there or has 0 bytes. Else it is `result: waiting` (exit 1, `needsSeen`) until you open the image with the Read tool and run `seen` (step 4).

**Seen** (ADR 0027): for each `needsSeen` item, open the image with the Read tool (the `verify-read` hook starts on every Read; it records a Read of a planned image, with its hash, only while a run is open; the guard denies any other write of `reads.jsonl`), then `node "$SK/verify.mjs" seen --id AC5 --text "<what you see: numbers, labels, layout>"`. It refuses a bare word, under 20 characters, the `want:` text, or no Read of the current file in this session. It writes `seen:` and `result: pass`. When the image changes, `status` puts the item back to `waiting` (`staleSeen`).

## Perf

**Perf.** A `run` entry may add `perf` to check wall time (ADR 0014): `target` (seconds; the median of the counted runs must be at or below it), `claim` (`faster` or `notSlower`, against a before side), or both; `runs` (`VERIFY_PERF_RUNS_MIN` or more, at most 50); `limiter` (what limits the time) and `matters` (why it matters end to end), each a sentence, not a bare word. The before side is `before` (a second command, run in the repo root) or, by default, the same command in a git worktree of `base` (default: the merge base of HEAD with the default branch: the first that exists of `origin/HEAD`, `origin/main`, `origin/master`, `main`, `master`, then `develop` and `trunk` in the same way; no fetch) in the run folder, removed afterwards; give `before` or `base`, not both, and only with a `claim`; an entry with `flag` cannot have `perf`. `run` runs perf entries one at a time after every other entry: one warm-up per side (not counted), then the counted runs in ABBA order (before, after, after, before, ...) so neither side always runs second, each judged by its exit and expect; a failed run is left out of the timings and fails the item (`N of M runs failed`). A difference is measurable only when the exact one-sided Mann-Whitney U test gives p below `VERIFY_PERF_P_MAX`: `faster` passes only then, `notSlower` fails only when the after side is measurably slower (when both one-sided p are below the limit, the smaller one names the direction). `close` removes any worktree a killed run left in the run folder. The section adds `perf: faster by` / `slower by` / `no measurable difference` with the median gap in s and %, p and the run counts, a `target:` line, `before:`/`after:` (or `runs:`) lines with median, min, max, runs, errors and `warm-up: 1`, and the `limiter:`/`matters:` text. `plan` refuses a perf entry with no target and no claim, missing notes, too few runs, or run counts that can never reach the p limit (it names the count that can); and, while `VERIFY_PERF_CHECK_ENABLED` is `true`, a DoD item whose text sets a wall-time target (`<= 80 s`) with no perf entry or accepted answer, or with a perf entry whose `target` is missing or above that time.

## Number

A `run`, `remote` or `perf` entry may add `number` (ADR 0032); `plan` refuses it on flag, ci and accepted entries. No flag turns it on or off: an entry without `number` runs as before.

```json
{"id": "Merge", "env": "cloud", "run": "node merge.mjs --count", "expect": "nodes:",
 "number": {"from": "/nodes: ([\\d,]+)/", "min": 6000, "baseline": {"run": "node source.mjs --count"}, "dropMaxPercent": 2,
            "why": "the merge keeps every source node; the source has about 6,348"}}
```

- **Fields.** `from`: a `/regex/flags` with one capture group (`(?: )` for any other); the group of the last match is the value (a log that keeps several runs counts its newest). A last match whose group did not take part fails the item; an older match is never used. `min`, `max`: inclusive; `min` = `max` is an exact count. `dropMaxPercent`, `riseMaxPercent`: how far the value may fall or rise against the baseline, in percent of the baseline (0 or more). `baseline`: a number, or `{"run": "<command>"}` whose output is read with the same `from`. `why`: a sentence, not a bare word (one word under 20 characters), on where the expected size comes from (`3 months at about 600k a day is about 55M`); `plan` prints it with the bounds.
- **Formats.** An optional sign, digits with `,` or `_` between groups of three (`1,234`, `1_234`) or plain digits, optional `.` decimals and an optional exponent (`1.2e6`). Anything else fails the item: `number: "55.8M" is not a number`; capture `55.8` and write the bounds in millions. No match fails the item too; colour codes between the label and the digits are a common cause, so turn colours off.
- **Whole number.** The group must capture the whole number. `/total: (\d+)/` on `total: 1,234` fails with `captured "1" is only a part of "1,234"`, and so does a capture that leaves out decimals, an exponent or a minus sign. A unit is not a part (`12` of `12ms` and `55.8` of `55.8M` are fine). In CSV, a value next to a three-digit value looks the same as a group (`5,100`): print it with another separator.
- **Baseline command.** It runs during `run`, in the repo root, just before the entry's own command, so the command can make the change and then count. It is tried up to 3 times in total, again only after a non-zero exit, a timeout or no match; a baseline of 0 (`baseline is 0: percent not defined`) or a match that is not a number gives the same result every time and is not tried again. A remote entry takes a number baseline only: a command would run on this machine, not where the output was made.
- **Section.** The `expect:` line adds `number /…/ in [min, max]; drop <= 5% vs baseline …; why: …`. A `number:` line shows the value, and with a baseline the baseline and the change in % (`number: 587; baseline 6,348; change -90.75%`); a `baseline:` line lists every try (`baseline: try 1 exit 1; try 2 6,348`) or `6,348 (plan)`. Both lines are inside the hashed body.
- **Perf.** Every counted run on both sides is judged with `number` too, so a run out of bounds is a failed run that fails the item. A baseline is read once before the warm-up. A claim with a change limit and no `baseline` takes the before side's counted runs as the baseline: they must all print the same value, else the item fails (`before side counts differ: 6,348, 6,350`); give a `baseline` when the before side's count moves. The section adds `number: before <min>..<max>; after <min>..<max>` (`runs` with no claim).
- **Lint.** `plan` refuses: `from` that is not a /regex/ or does not have exactly one capture group; an unknown field (a typo would drop the check); no bound (no `min`, `max` or change limit); `min` above `max`; a change limit with no baseline (outside a perf claim); a baseline with no change limit; a percent below 0; a bound, baseline or percent that is not a finite number; a missing or bare-word `why`.

## Shared runs

`run` starts a command that several items share once (ADR 0043). So give items that one test command proves the same `run` text.

- The `run` text must be the same, byte for byte. An item with `flag`, `image`, `perf` or `number.baseline` always runs alone.
- Code judges each item alone on that output, with its own `exit`, `expect`, `number` and preset. A command that times out fails each item of its group.
- The section of each item says `shared: one run for AC1, AC2`, and the JSON has `shared: [{run, ids}]`.
- Nothing is kept between two `run` commands: each one starts the command again.
- `VERIFY_SHARED_RUN_ENABLED=false` gives one run for each item.

## Commit line

Each section that `run` writes names the code it ran on: `commit: <sha>`, or `commit: <sha> with uncommitted changes` when a file outside `docs/verify/` is not in a commit. dev-workflow's `merge-check` reads it: an item counts for the merge only when that commit has the same product code as HEAD, and a line with uncommitted changes never counts (ADR 0044). A section with no such line (an older file, one written by hand, or an item of another machine that `record` wrote) stays valid for the verify step, but `merge-check` asks the user about it.

## Real runs

`VERIFY_REAL_RUN_ENABLED` (ADR 0052). `open` marks the run as the new kind; a run that an older version opened keeps its rules until it is closed.

- **A test runner as `run` is refused** (`node --test`, `pytest`, `jest`, `npm test`, `playwright test`, `make test`, a `*.test.*` file). A script that hides one inside is not seen.
- **`inside`** (a `ci` entry): one sentence of 3 words or more: why no user can see this item.
- **`next`** (`exit` above 0): words of the message that tell the user what to do. The item fails when they are not in the output, or when the output has a stack trace of JavaScript, Python, Java or Go. Code checks the words; you and the user judge if they are clear.
- **`tries`**: `id` `T<n>`, `kind`, `run`, `want`, and `service` when it needs a server. `## Try:T1` keeps the output and waits for `find`. A try that gives the same result again keeps its verdict.
- **`## Tests:`** lists each CI job of HEAD; `status` reads them again after a new commit. A job is fine when it is success, neutral or skipped. `"ci": {"notCounted": {"<job>": "<reason>"}}` leaves out a job that waits for a person; when it fails, it counts. GitLab is read with `glab`. A repo with no CI: the section says so and does not block.

## Profile and users

`VERIFY_PROFILE_ENABLED` (ADR 0052). For a `run` item with no `flag` and no `perf`, after it passed.

- **Profile.** The same command in a git worktree of the merge base and here: one warm-up each, then `VERIFY_PERF_RUNS_MIN` runs each, in ABBA order. `slower` needs p below `VERIFY_PERF_P_MAX`, more than 20% and more than 50 ms on the medians, in two rounds: when the first round is slower, all its runs are done once more and the second round counts (so the command can run twice as often); only the time can fail an item. CPU is the user and system time of the command and its children; memory is the highest sum of its process group, read every 50 ms (more often at the start), so a shorter peak can be missed. A slower Node command runs once more with `--cpu-prof` and names its functions.
- **`profile`**: `{"before": "<command>"}` when the old code has another form of it (it runs in the old tree); `{"prepare": "<command>"}` runs first in the old tree (an install); `{"once": "<reason>"}` for a command that cannot run again. A command that fails on the old code gives `before: none (<first line>)`.
- **`users`**: `check` (needed) shows that the data is right, `alive` (needed with `service`) that the system still answers, `reset` cleans up before each level (before the server starts), `levels` (default `[1, 5, 20]`, at most 200). Each user gets `VERIFY_USER` and `VERIFY_USERS`. It stops at the first level that fails. Never in an environment named `production`, `prod` or `live`.
- **`service`**: `run` starts a server in its own process group, `ready` is tried until it exits 0 (at most 30 s). It must fail before the start: an answer then comes from another server, and the item fails. It gets 2 s there, so let it answer at once: one that needs longer hides another server. Start the server in the foreground (no `setsid`, no daemon option): verify stops only that group, also when verify itself is stopped.
- **`accept`**: `{"slower": "A7", "users": "A8"}`: the user's answers. The numbers stay in the section.

## Cases

`VERIFY_CASES_CHECK_ENABLED` (ADR 0052). The untimed runs write the run counts of Node (`NODE_V8_COVERAGE`); the [test-quality](../test-quality/SKILL.md) skill next to this one works out both sides of each condition on a changed line. The section lists what a reader must judge (ADR 0054): the open cases, the cases with no real run under their reason, and the ones that cannot be told. `ran: 40 of 52 cases` counts the rest. `cases.txt` in the run folder (`casesFile` in the output of `run`) has every case: `src/a.mjs:12 "a" false: T1` says which run reached it.

- `cannot be told`: the counts do not show it, for example if a loop was ever skipped or a default value was needed. It does not block.
- `"cases"` in the plan gives the reason for a case that no real run can reach. An entry that covers no open case is refused.

```json
{"cases": [
  {"at": "src/a.mjs:30", "case": "true", "why": "only Windows gives this value"},
  {"at": "src/b.mjs", "count": 97, "why": "the old file is only moved here"},
  {"at": "src/c.mjs:10-40", "count": 5, "why": "the disk is never full here"}]}
```

- `at` with a file or a range of lines covers each open case in it, and `"case"` can narrow it to one side. Entries of one place count first. `count` is the number of cases that you read; when a later change adds one, `run` says both numbers and fails, so read the new one and then change `count`. A case that takes the place of another one keeps the number, so read the list of an old entry again after a change.
- With no `## Cases:` section `status` and `close` say `Cases: the cases were not checked: verify.mjs run`, unless `plan` ran with the flag off.
- Counts of another version of a file do not count: after a change, run all items again.
- Other languages: `"cover": "out.lcov"` in the plan names an lcov file with branch records; single conditions are not counted, and the section says so.
- A server writes its counts when verify stops it. A server that ends in another way than its own handler or this signal gives none.

## Finds and bugs

`VERIFY_BUG_TESTS_ENABLED` (ADR 0052).

- **Outside the DoD** (a try): the find is an issue and is not fixed here. The issue of a bug has a `## Test cases` section with `- unit:`, `- integration:` and `- e2e:`, each with a test name; `find` reads it with `gh` or `glab`, or from `--issue-body FILE`. A use case needs an issue only.
- **An item that failed before it passed**: its section says `failed-before: <commit> <why>`. A failure for a slower time alone is not a bug of this kind. A bug needs its tests in the plan:

```json
{"testCmd": "node --test {file}",
 "bugs": [{"id": "AC3", "where": "ui", "tests": {
   "unit": {"file": "src/total.test.mjs", "name": "should keep the total when two users save"},
   "integration": {"file": "test/save.int.test.mjs", "name": "should keep both rows when two saves meet"},
   "e2e": {"file": "e2e/save.spec.ts", "name": "should show both rows when two users press Save", "cmd": "npx playwright test {file}"}}}]}
```

- Each test is added or changed on the branch, fails in a worktree of the commit that failed (and prints its name there), and passes now. `where: "ui"`: the e2e test uses Playwright, Cypress, Puppeteer, Selenium, WebdriverIO, TestCafe, Detox, Appium or Maestro; `"uiTool": "<name>"` names another one. `where: "backend"`: the e2e test calls the real API or command.
- `"without": {"unit": "A9"}`: the user agreed to leave a level out.
- verify does not write the tests or the fix: close the run, fix it test-first (dev-workflow step 4), commit, open again. The history of the failures stays in the run folder.

## Flags

| Flag | Values | Default | What it does |
|---|---|---|---|
| `VERIFY_GUARD_ENABLED` | `true` \| `false` | `true` | the verify-guard hook while a run is open |
| `VERIFY_RUN_TIMEOUT_MAX` | seconds above 0 \| `unlimited` | `unlimited` | a planned command running longer is killed and written as `result: fail` (`timeout after Ns`) |
| `VERIFY_PERF_CHECK_ENABLED` | `true` \| `false` | `true` | `plan` refuses a DoD item with a wall-time target and no perf entry or accepted answer; perf entries work either way |
| `VERIFY_PERF_RUNS_MIN` | a whole number from 3 to 50 | `5` | counted runs per side of a perf entry |
| `VERIFY_PERF_P_MAX` | a number above 0 and below 1 | `0.05` | the p limit: a difference is measurable only below it |
| `VERIFY_PRESET_TAG_ENABLED` | `true` \| `false` | `true` | presets also credit a passing test tagged `// <Id> / <kind>`; `false`: only the id in the name, as before (ADR 0024) |
| `VERIFY_IMAGE_SEEN_ENABLED` | `true` \| `false` | `true` | an image item needs `want:` and a `seen:` after a recorded Read; `false`: the file existing is enough (ADR 0027) |
| `VERIFY_FACTS_CHECK_ENABLED` | `true` \| `false` | `true` | `run` needs the `verify` facts of the branch |
| `VERIFY_SHARED_RUN_ENABLED` | `true` \| `false` | `true` | items with the same command share one run (ADR 0043) |
| `VERIFY_REAL_RUN_ENABLED` | `true` \| `false` | `true` | real runs, `inside`, `next`, tries, finds and the CI jobs (ADR 0052) |
| `VERIFY_PROFILE_ENABLED` | `true` \| `false` | `true` | the profile, `alone` and `users` |
| `VERIFY_CASES_CHECK_ENABLED` | `true` \| `false` | `true` | the `Cases` section |
| `VERIFY_BUG_TESTS_ENABLED` | `true` \| `false` | `true` | three tests for each bug that a real run found |
| `VERIFY_REVIEW_HTML_ENABLED` | `true` \| `false` | `true` | `run` and `record` also write the HTML page of `docs/verify/<slug>.md` in the run folder (`page` in the output; give it to the user, as an Artifact when the host has one); `false`: no page (ADR 0025) |

## Guard

`hooks/verify-guard.mjs` (plugin install), while this session has a run open: edits in the repo are allowed only under `docs/verify/`, a section code wrote cannot be edited, shadowed by a second heading of its id or forged (a hand section with a `result:` line), and Bash cannot write into the repo elsewhere, commit, push or reset (nor through `cd`, `sh -c`, `eval`; inline `python -c`, `node -e`, `perl -e`, `ruby -e` code may not name such a path). The Bash check is pattern matching, best effort; the work-tree snapshot from `open` is the backstop. The run folder is outside the repo and stays writable. `node "$SK/verify.mjs" close` ends it; `VERIFY_GUARD_ENABLED=false` turns it off.
