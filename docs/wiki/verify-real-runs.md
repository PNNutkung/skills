---
type: topic
title: verify by real runs
summary: Real runs in place of test runs, tries, profile, users at once, condition cases and the tests of a bug.
covers: ["skills/verify/real.mjs", "skills/verify/realrun.mjs", "skills/verify/tries.mjs", "skills/verify/profile.mjs", "skills/verify/users.mjs", "skills/verify/cases.mjs", "skills/verify/bugs.mjs", "skills/test-quality/conditions.mjs"]
checked: 8649a846a
hash: f86bd06581b6
---

## How it works now

- A `run:` that starts a test runner is refused in a local env: the command must be the real use. The tests run on CI, and the section `## Tests:` shows that result ([ADR 52](../adr/0052-verify-real-run.md)).
- An item that must fail (`exit` above 0) needs `next`: the words of the message that tell the user what to do. A stack trace in its output fails it ([real.mjs](../../skills/verify/real.mjs)).
- The plan needs 3 `tries` outside the DoD, a `profile` of each flow, and `users` (1, 5 and 20 at once) or a reason why nothing is shared ([reference.md](../../skills/verify/reference.md)).
- `find` files what a real run found: an issue with the test cases to add. A bug that is fixed here needs a test at 3 levels, and a UI bug needs a UI test tool ([bugs.mjs](../../skills/verify/bugs.mjs)).
- `## Cases:` lists only the sides of a new condition that no real run reached, grouped by reason; `cases.txt` in the run folder has all. `close` waits for an open case, and for a section that is gone ([cases.mjs](../../skills/verify/cases.mjs)).
- One plan entry can give the reason for a whole file or a range of lines. Its `count` must be right, so one more case in a later change fails the run; one in place of another is not seen ([ADR 54](../adr/0054-verify-issues.md)).
- The stage `condition` of test-quality asks the same of the tests, in dev-workflow and paired-agent-tdd (JS/TS only) ([conditions.mjs](../../skills/test-quality/conditions.mjs)).

## Tried, and it failed

- lcov branch coverage as proof of both sides → Node writes no record for an `if` that was only ever true, so 100 % passed. The run counts of V8 show both sides ([ADR 52](../adr/0052-verify-real-run.md)).

## Traps

- A server that is stopped with SIGTERM writes no counts by itself. `flush.mjs` is preloaded for that ([flush.mjs](../../skills/verify/flush.mjs)).
- A try that gives the same result again keeps its verdict; a changed result needs a new one ([realrun.mjs](../../skills/verify/realrun.mjs)).
- The regular expressions that find a test runner must read a text in one way only: an option value that could also be a wrapper (`npx -y npx ...`) took more than 9 minutes on one long command ([real.mjs](../../skills/verify/real.mjs)).
- One busy moment of the machine makes equal code look slower (290 → 619 ms on a macOS runner). A slower time must show in two rounds ([profile.mjs](../../skills/verify/profile.mjs)).
- A test that needs a slow command must burn CPU time, not wait on the clock, and the exact paths use set times: with 20 processes on 4 cores, starting Node took longer than the 600 ms gap ([profile.rounds.test.mjs](../../skills/verify/profile.rounds.test.mjs)).
- A cloud clone can have no `origin/HEAD` and an old local `main`. Never look for the default branch with your own code: use `defaultBranchOf` ([default-branch.mjs](../../skills/wiki/default-branch.mjs)); verify and definition-of-done hold a byte copy.
- `run --only <id>` writes the Cases section again from the kept counts of the other items, so new reasons need no full run ([cases.mjs](../../skills/verify/cases.mjs)).
- `run` checks the plan itself, so the `plan` command may be left out: what `plan` keeps in the run folder must be kept by `run` too ([verify.mjs](../../skills/verify/verify.mjs)).
- A line `feature flag: no new flag; X_ENABLED still ...` in an ADR counts as a new flag X for `plan`. Put its `flag` on an item that has a run, or write the line with no name of a flag ([adr.mjs](../../skills/verify/adr.mjs)).
- The output of a scene ends with a line break: an expected text that ends with `$` needs `\s*$` ([plan.mjs](../../skills/verify/plan.mjs)).
- While a verify session is open, write each path in full: the guard does not read a variable in a path and refuses the command ([verify-guard.mjs](../../hooks/verify-guard.mjs)).
- Load runs with users never go to production ([verify/SKILL.md](../../skills/verify/SKILL.md)).

## Open work

- The condition check reads JS and TS only ([ADR 52](../adr/0052-verify-real-run.md)).
- The right side of `??=`, `&&=` and `||=` has no counter in V8, so a condition there is `cannot be told` ([conditions.mjs](../../skills/test-quality/conditions.mjs)).
- Node 22 and Node 24 write other ranges for the fields of a class. Run the tests of `conditions.mjs` with both before a push ([conditions.mjs](../../skills/test-quality/conditions.mjs)).
- V8 ends the range after a `return` at the next `||`, `??` or `?`: take the count of the place where the flow split, never of the text itself ([conditions.mjs](../../skills/test-quality/conditions.mjs)).
- Code that jest, vitest or tsx translated is not counted ([conditions.mjs](../../skills/test-quality/conditions.mjs)).
- A word such as `get` or `static` in a class can start a member or be a variable. At the end of a line `?` and `>` do not tell which, so a rare wrong verdict is left ([conditions.mjs](../../skills/test-quality/conditions.mjs)).
- Known wrong verdicts: code after a call that throws (#208) and five rare shapes (#209). A swapped case in an entry with a `count` is #207 ([conditions.mjs](../../skills/test-quality/conditions.mjs)).
