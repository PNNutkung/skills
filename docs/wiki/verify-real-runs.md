---
type: topic
title: verify by real runs
summary: Real runs in place of test runs, tries, profile, users at once, condition cases and the tests of a bug.
covers: ["skills/verify/real.mjs", "skills/verify/realrun.mjs", "skills/verify/tries.mjs", "skills/verify/profile.mjs", "skills/verify/users.mjs", "skills/verify/cases.mjs", "skills/verify/bugs.mjs", "skills/test-quality/conditions.mjs"]
checked: b47709013
hash: b9b52a81d55e
---

## How it works now

- A `run:` that starts a test runner is refused in a local env: the command must be the real use. The tests run on CI, and the section `## Tests:` shows that result ([ADR 52](../adr/0052-verify-real-run.md)).
- An item that must fail (`exit` above 0) needs `next`: the words of the message that tell the user what to do. A stack trace in its output fails it ([real.mjs](../../skills/verify/real.mjs)).
- The plan needs 3 `tries` outside the DoD, a `profile` of each flow, and `users` (1, 5 and 20 at once) or a reason why nothing is shared ([reference.md](../../skills/verify/reference.md)).
- `find` files what a real run found: an issue with the test cases to add. A bug that is fixed here needs a test at 3 levels, and a UI bug needs a UI test tool ([bugs.mjs](../../skills/verify/bugs.mjs)).
- `## Cases:` lists each new condition with how often it was true and false in the real runs. `close` waits for a missing one ([cases.mjs](../../skills/verify/cases.mjs)).
- The stage `condition` of test-quality asks the same of the tests, in dev-workflow and paired-agent-tdd (JS/TS only) ([conditions.mjs](../../skills/test-quality/conditions.mjs)).

## Tried, and it failed

- lcov branch coverage as proof of both sides → Node writes no record for an `if` that was only ever true, so 100 % passed. The run counts of V8 show both sides ([ADR 52](../adr/0052-verify-real-run.md)).

## Traps

- A server that is stopped with SIGTERM writes no counts by itself. `flush.mjs` is preloaded for that ([flush.mjs](../../skills/verify/flush.mjs)).
- A try that gives the same result again keeps its verdict; a changed result needs a new one ([realrun.mjs](../../skills/verify/realrun.mjs)).
- The regular expressions that find a test runner must read a text in one way only: an option value that could also be a wrapper (`npx -y npx ...`) took more than 9 minutes on one long command ([real.mjs](../../skills/verify/real.mjs)).
- One busy moment of the machine makes equal code look slower (290 → 619 ms on a macOS runner). A slower time must show in two rounds ([profile.mjs](../../skills/verify/profile.mjs)).
- A test that needs a slow command must burn CPU time, not wait on the clock, and the exact paths use set times: with 20 processes on 4 cores, starting Node took longer than the 600 ms gap ([profile.rounds.test.mjs](../../skills/verify/profile.rounds.test.mjs)).
- The old code comes from the local `main` when `origin/HEAD` is missing. Run `git remote set-head origin main` first ([#195](https://github.com/PNNutkung/skills/issues/195)).
- `run --only <id>` writes the Cases section again from the kept counts of the other items, so new reasons need no full run ([cases.mjs](../../skills/verify/cases.mjs)).
- Load runs with users never go to production ([verify/SKILL.md](../../skills/verify/SKILL.md)).

## Open work

- The condition check reads JS and TS only ([ADR 52](../adr/0052-verify-real-run.md)).
- Node 22 and Node 24 write other ranges for the fields of a class. Run the tests of `conditions.mjs` with both before a push ([conditions.mjs](../../skills/test-quality/conditions.mjs)).
- V8 ends the range after a `return` at the next `||`, `??` or `?`: take the count of the place where the flow split, never of the text itself ([conditions.mjs](../../skills/test-quality/conditions.mjs)).
- Code that jest, vitest or tsx translated is not counted ([conditions.mjs](../../skills/test-quality/conditions.mjs)).
