---
touches:
  - "skills/verify/**"
  - "skills/dev-workflow/SKILL.md"
  - "README.md"
  - "rules/checks/flag-defaults-e2e.mjs"
  - "docs/wiki/verify.md"
dod: verify-real-run
---
# 52. Verify runs the product for real, reads tests from CI and profiles each run

Date: 2026-12-30
Status: Accepted

## Context

### Why

the verify step mostly runs the tests again (555 of 692 proofs) and never shows a slower flow or a failure with many users

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| items that a user can see, proved by a test run | 80% of all proofs are test runs | 0 in a new verify run | Real, Inside |
| local real runs with time, CPU and memory next to the old code | 0 | all, or a written reason | Measure, Once, Slower |
| shared flows tried with 1, 5 and 20 users at once | 0 | all | Users, Down, Alone |

### If we do nothing

a slower flow or a crash with many users can reach main, and verify keeps repeating what CI already ran

### How we know

- O1 (items that a user can see, proved by a test run): Real, Inside in docs/verify/verify-real-run.md
- O2 (local real runs with time, CPU and memory next to the old code): Measure, Once, Slower in docs/verify/verify-real-run.md
- O3 (shared flows tried with 1, 5 and 20 users at once): Users, Down, Alone in docs/verify/verify-real-run.md

Quoted verbatim from the ticket and the specs this decision rests on:

T1: Old verify files stay valid.

## Decision

In short:

- An item that a user can see is proved by a real command. Tests are read from CI. An item that no user can see may point to a CI job, with a reason (A1, D7).
- Each real run is measured against the code before the change. Flows that people share also run with 1, 5 and 20 users at once (A2, D1, D2).
- A slower time and a failure with many users stop the work until a fix or the user's answer (A3, D3, D13).
- Finds outside the DoD become issues, bugs of this change too. An item of the DoD that fails is still fixed in the same pull request (A4, D15).
- It is part of `verify`, with no outside tool (A5).

### A1: How strict is the rule that proof comes from a real run?

Context: source: a test run counts as proof today (skills/verify/expect.mjs:12); 80% of the proofs are test runs
Options considered (the agent's analysis when the question was asked):
- (A) Real run for each item that a user can see; tests come from CI
  - detail: The plan is refused when it proves such an item with a test
  - detail: An item that no user can see may point to a CI job, with a written reason
  - pro: verify finds things that the tests do not
  - pro: tests do not run twice
  - con: the agent must build a real scene for each item, so planning takes longer
- (B) Real run for every item, with no exception
  - pro: the simplest rule
  - con: an internal item, such as random input, gets a proof made only for show
- (C) Only warn when an item is proved by a test
  - pro: no work is stopped
  - con: an agent can skip a warning, and verify stays as it is today
Recommended: A, it does what you asked and leaves a way out only for items that cannot be seen
Answer: A (Real run for each item that a user can see; tests come from CI)
Trade-off accepted: the agent must build a real scene for each item, so planning takes longer

### A2: How much do we measure in each piece of work?

Context: source: verify measures time only when the DoD names a time (docs/adr/0014-verify-perf.md:10); it never measures memory or many users
Options considered (the agent's analysis when the question was asked):
- (A) Measure every real run, and try many users on flows that people share
  - detail: Time, CPU and memory, compared with the code before the change
  - detail: Flows with a shared file, database or server also run with 1, 5 and 20 users
  - detail: When it is slower, a CPU profile names the function that takes the time
  - pro: finds a slowdown that nobody thought of
  - con: verify takes longer, because timed runs cannot run in parallel
- (B) Measure only the flows that the DoD names
  - pro: faster verify
  - con: a slowdown in another flow is not seen, which is the case you worry about
- (C) Measure everything, with many users on every item
  - pro: the widest cover
  - con: much slower, and useless for an item that only one person uses
Recommended: A, it covers what you worry about and spends time only on flows that are shared
Answer: A (Measure every real run, and try many users on flows that people share)
Trade-off accepted: verify takes longer, because timed runs cannot run in parallel

### A3: What happens when the flow gets slower, or fails with many users?

Context: source: a failed verify item stops the work today; no rule covers a slowdown that the DoD does not name
Options considered (the agent's analysis when the question was asked):
- (A) Both stop the work until fixed, or until you accept them
  - pro: nothing gets through without your decision
  - con: you can get a question about a slowdown that is worth its price
- (B) A failure with many users stops the work; a slowdown is only shown
  - pro: fewer stops
  - con: small slowdowns add up over many pull requests
- (C) Both are only shown on the page
  - pro: never stops the work
  - con: easy to miss
Recommended: A, you asked to know first, and one answer from you lets the work go on
Answer: A (Both stop the work until fixed, or until you accept them)
Trade-off accepted: you can get a question about a slowdown that is worth its price

### A4: What do we do with a bug or a use case that a real run finds?

Context: source: verify may not change product code (skills/verify/SKILL.md:98), and it has no place for things found outside the DoD
Options considered (the agent's analysis when the question was asked):
- (A) Fix a bug of this change in the same pull request; you choose the use cases
  - detail: An older bug that is not from this change becomes an issue
  - detail: New use cases are a short list on the verify page, and you pick
  - pro: the change is right before the merge
  - pro: you control the scope
  - con: a fix needs a new review and a new run of that part
- (B) Write everything as issues
  - pro: the pull request ends sooner
  - con: a known bug goes into main
- (C) Fix and build everything in the same pull request
  - pro: all done at once
  - con: the pull request grows with no limit
Recommended: A, a known bug does not reach main, and new scope stays your choice
Answer: B (Write everything as issues)
Trade-off accepted: a known bug goes into main

### A5: Where do we build this?

Context: source: verify already has a serial before/after timer to reuse (skills/verify/perfrun.mjs:105)
Options considered (the agent's analysis when the question was asked):
- (A) Extend the `verify` skill
  - pro: one plan, one command and one result page
  - pro: uses the timer that is there
  - con: `verify` gets larger, so details move to a second file
- (B) A new `profile` skill next to `verify`
  - pro: can be used alone, without a DoD
  - con: two plans and two results, and an agent can forget the second
- (C) Use an outside load tool such as k6
  - pro: strong for web servers
  - con: each machine must install it, and it does not measure a command-line tool
Recommended: A, the real run is measured where it happens, so no step can be forgotten
Answer: A (Extend the `verify` skill)
Trade-off accepted: `verify` gets larger, so details move to a second file

### D1: How many users at once?

Options considered:
- (A) 1, 5 and 20, unless the DoD names a number
- (B) Ask you in each piece of work
Decided for the user: A (1, 5 and 20, unless the DoD names a number), the three steps show where it starts to bend, and a DoD can ask for more

### D2: When does a run with many users pass?

Options considered:
- (A) No errors, the data is right, and the system still answers after the run
- (B) Only the time is good
Decided for the user: A (No errors, the data is right, and the system still answers after the run), a fast system that loses data is worse than a slow one

### D3: How much slower counts as slower?

Options considered:
- (A) Statistics confirm it, and it is over 20% and over 50 ms
- (B) Any difference that statistics confirm
Decided for the user: A (Statistics confirm it, and it is over 20% and over 50 ms), a user does not feel a few milliseconds, and such a stop wastes your time

### D4: Who checks that a user can understand an error?

Options considered:
- (A) Code refuses a stack trace, and the real message is on the page with what the user must do next
- (B) A second AI reads and scores each message
Decided for the user: A (Code refuses a stack trace, and the real message is on the page with what the user must do next), it costs no extra AI run and you can read the real text

### D5: Where may a run with many users go?

Options considered:
- (A) This machine, or a test system that you approved; never production
- (B) Production too, when you approve
Decided for the user: A (This machine, or a test system that you approved; never production), a load run can bring production down

### D6: What does the agent try outside the DoD?

Options considered:
- (A) At least 3 tries, such as wrong input, the same command twice, and a stop in the middle
- (B) The agent decides if it tries anything
Decided for the user: A (At least 3 tries, such as wrong input, the same command twice, and a stop in the middle), a free choice becomes no try at all

### D7: When do the tests on CI have to be green?

Options considered:
- (A) Real runs start at once, and CI must be green before verify ends
- (B) Wait for CI before the real runs
Decided for the user: A (Real runs start at once, and CI must be green before verify ends), both run at the same time, so you wait less

### D8: How do we turn it off?

Options considered:
- (A) Two flags, on by default: `VERIFY_REAL_RUN_ENABLED` and `VERIFY_PROFILE_ENABLED`
- (B) Off by default
Decided for the user: A (Two flags, on by default: `VERIFY_REAL_RUN_ENABLED` and `VERIFY_PROFILE_ENABLED`), you asked for this, and `false` gives the behaviour of today

### D9: What about older verify files?

Options considered:
- (A) They stay valid; the rule holds only for new runs
- (B) Run them all again
Decided for the user: A (They stay valid; the rule holds only for new runs), finished work does not change

### D10: Which projects does it cover?

Options considered:
- (A) Every project that uses the plugin: web, API and command-line tools
- (B) Only this repo
Decided for the user: A (Every project that uses the plugin: web, API and command-line tools), many users at once matters most in your real projects

### D11: How do we prove that it works?

Options considered:
- (A) A sample server that really goes down with 20 users, and the tools of this repo
- (B) Tests only
Decided for the user: A (A sample server that really goes down with 20 users, and the tools of this repo), this work must follow its own rule

### D12: How do we know that it helped?

Options considered:
- (A) All items that a user can see have a real run; today 80% of proofs are test runs
- (B) No number
Decided for the user: A (All items that a user can see have a real run; today 80% of proofs are test runs), code can count it in `docs/verify`

### D13: Which number can stop the work?

Options considered:
- (A) Only the time; CPU and memory are shown next to the old code
- (B) Time, CPU and memory
Decided for the user: A (Only the time; CPU and memory are shown next to the old code), you asked about a slower flow, and memory moves up and down without harm

### D14: What about a command that cannot run many times?

Options considered:
- (A) It runs once with a written reason, and the page says so
- (B) It is always repeated
Decided for the user: A (It runs once with a written reason, and the page says so), some commands cost money or change data

### D15: Which finds become issues?

Options considered:
- (A) Each bug or use case found outside the DoD; a DoD item that fails is still fixed here
- (B) Failing DoD items too
Decided for the user: A (Each bug or use case found outside the DoD; a DoD item that fails is still fixed here), work that does not meet its own DoD is not done

### D16: For which languages does the page name the slow function?

Options considered:
- (A) Node now; another language gets the numbers and a note
- (B) Python and others in this work too
Decided for the user: A (Node now; another language gets the numbers and a note), Node needs nothing extra, and each other language needs its own tool

## Interface

**Plan fields.** `plan.json` keeps its form. With the two flags on, it takes these new fields.

```json
{"items": [
  {"id": "AC1", "env": "cloud", "run": "node cli.mjs export", "expect": "/^wrote \\d+ rows$/m", "alone": "each person exports to their own file"},
  {"id": "AC2", "env": "cloud", "run": "node cli.mjs export --to /nope", "exit": 1, "expect": "cannot write /nope", "next": "choose a folder that exists", "alone": "the same command as AC1"},
  {"id": "AC3", "env": "cloud", "run": "curl -fsS localhost:$PORT/save?user=$VERIFY_USER", "expect": "saved",
   "service": {"run": "PORT=4010 node server.mjs", "ready": "curl -fsS localhost:4010/health"},
   "users": {"levels": [1, 5, 20], "reset": "rm -f data.json", "check": "node count.mjs --is $VERIFY_USERS", "alive": "curl -fsS localhost:4010/health"}},
  {"id": "AC4", "env": "ci", "ci": "node 24 on ubuntu-latest", "inside": "random input into a parser; no user types it"}],
 "tries": [
  {"id": "T1", "kind": "wrong", "run": "node cli.mjs export --rows abc", "want": "a message that names --rows"},
  {"id": "T2", "kind": "twice", "run": "node cli.mjs export && node cli.mjs export", "want": "the second run changes nothing"},
  {"id": "T3", "kind": "stop", "run": "timeout -s KILL 0.2 node cli.mjs export; node cli.mjs export", "want": "the second run is complete"}],
 "ci": {"notCounted": {"exam-gate": "it waits for a person on each pull request"}}}
```

| Field | Where | Meaning |
|---|---|---|
| `inside` | a `ci` entry | one sentence: why no user can see this item. Needed |
| `next` | a must-fail entry (`exit` not 0) | words of the message that tell the user what to do. Needed |
| `alone` / `users` | a `run` entry | exactly one of them. `alone` is one sentence |
| `users.levels` | | numbers of users, rising; default 1, 5, 20; at most 200 |
| `users.check`, `users.alive`, `users.reset` | | commands: the data is right (needed), the system still answers (needed with `service`), clean up before each level |
| `service` | a `run` entry | `run` starts a server in its own process group; `ready` is tried until it exits 0, at most 30 s |
| `profile` | a `run` entry | `{ "before": "<command>" }` for a command that has another form on the old code; `{ "prepare": "<command>" }` runs first in the old tree; `{ "once": "<reason>" }`: no repeat |
| `accept` | a `run` entry | `{ "slower": "A7" }` and/or `{ "users": "A8" }`: the user's answer |
| `tries` | the plan | 3 or more, with 3 or more different kinds of `wrong`, `twice`, `stop`, `other` |
| `ci.notCounted` | the plan | a job name and a reason. A job that failed always counts |

Each user gets `VERIFY_USER` (1, 2, ...) and `VERIFY_USERS` (how many at once) in the environment.

**Commands.** The ones of today stay. New or changed:

| Command | What it does |
|---|---|
| `plan` | refuses what the table above calls needed, a test runner as `run`, and `users` in an environment named `production`, `prod` or `live` |
| `run` | order: normal entries, then profiles one at a time, then users, then tries, then the `Tests` section from the check runs of HEAD |
| `find --id T1 --none \| --bug TEXT \| --use-case TEXT [--issue URL]` | the verdict of a try, written into its section |
| `status`, `close` | exit 1 also while a CI job is red or not done, a try has no verdict, or a find has no issue. `close` still closes |

**Sections in `docs/verify/<slug>.md`**, all inside the hashed body:

```
profile: time 60 ms -> 62 ms (no measurable difference); cpu 55 ms -> 56 ms; memory 47 MB -> 47 MB; 5 + 5 runs
slow functions: before parse 12 ms, read 8 ms; after parse 340 ms, read 8 ms
users: 1: p50 58 ms, p95 63 ms, 47 MB, errors 0 | 5: ... | 20: ..., errors 4
```

An item that fails has `why: 20 users: 4 of 20 got an error: another session is saving ...`. `## Tests` lists the CI jobs. `## Try T1` holds `want:`, `verdict:` and `issue:`. These headings are not DoD items, so the gate of dev-workflow reads the file as today.

**Rules of the measurement**

- Time: the wall time, in ABBA order, one warm-up for each side and `VERIFY_PERF_RUNS_MIN` counted runs. CPU: user and system time of the command and its children. Memory: the highest sum over the process group, read every 50 ms, so a shorter peak can be missed.
- Slower means: p below `VERIFY_PERF_P_MAX`, more than 20% and more than 50 ms on the medians. Only the time can fail an item.
- The old code is a git worktree of the merge base. A command that fails there gives `before: none (<first line of the error>)`.
- Function names: a Node command that is slower runs once more on each side with `--cpu-prof`.
- An entry with `flag` or `perf` keeps its own runs and gets no profile. A `remote` entry is not measured.

**Modules** (all in `skills/verify/`)

| Module | New or changed | Input and output |
|---|---|---|
| `real.mjs` | new, pure | `isTestRun(cmd)`, `checkReal(entry)`, `checkTries(plan)`, `stackTrace(output)` -> errors |
| `meter.mjs` | new | `meter(cmd, opts)` -> the result of `runCommand` plus `cpuMs` and `peakMb` |
| `profile.mjs` | new | `runProfile(entry, deps)` -> `{ pass, why, extra }`; `slower(before, after, pMax)`; `hotFunctions(cpuprofile)` |
| `users.mjs` | new | `runUsers(entry, deps)` -> `{ pass, why, extra }`; `withService(entry, fn)` |
| `tries.mjs` | new | `trySection(try, result)`, `withVerdict(text, verdict)`, `openTries(md)` |
| `ci.mjs` | changed | `ciAll({ sha, notCounted })` -> every check run and what is open |
| `perfrun.mjs`, `plan.mjs`, `expect.mjs`, `flags.mjs`, `verify.mjs` | changed | the worktree helper is shared; the checks and the flags are wired in |

**Flags.** `VERIFY_REAL_RUN_ENABLED` (default `true`): real runs, `inside`, `next`, tries, finds and the `Tests` section. `VERIFY_PROFILE_ENABLED` (default `true`): profile, `alone` and `users`. `open` saves that the run is of the new kind; a run without that mark keeps the old rules.

**Errors**

- `AC1: "node --test x.test.mjs" runs tests, and CI runs them already: give the command that a user runs, or ci with inside: "<why no user can see it>"`
- `AC1: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"`
- `AC2: the message does not tell the user what to do: "choose a folder that exists" is not in the output`
- `AC2: the user would see a stack trace: "at main (/x/cli.mjs:12:3)"`

**Known limits.** A script that hides a test runner inside is not seen. Code checks that the message holds the words of `next`; the user judges on the page if they are clear. In a repo with no CI, `Tests` says so and does not block.

```mermaid
flowchart LR
  plan["plan.json"] --> check["plan: real run, alone or users, tries"]
  check --> items["run: items"]
  items --> profile["profile: old code and new code"]
  profile --> users["users: 1, 5, 20 at once"]
  users --> tries["tries outside the DoD"]
  tries --> file["docs/verify/slug.md"]
  ci["check runs of HEAD"] --> file
  tries -->|"bug or use case"| issue["issue"]
  file --> close["status, close"]
```

## Consequences

Trade-offs we accepted:

- A1: the agent must build a real scene for each item, so planning takes longer
- A2: verify takes longer, because timed runs cannot run in parallel
- A3: you can get a question about a slowdown that is worth its price
- A4: a known bug goes into main
- A5: `verify` gets larger, so details move to a second file

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:1d11e03efaba1dd2 -->

- [ ] Real (happy, fail, edge): `verify.mjs plan` refuses an item whose command starts a test runner or a test script, and names the two ways on: a real command, or a CI job with a reason (A1)
- [ ] Inside (happy, fail, edge): an item may point to a CI job only with `inside`: one sentence that says why no user can see it; the sentence is in the section of the item (A1)
- [ ] Tests (happy, fail, edge): the verify file has a `Tests` section with every CI job of the commit; while a job is red or not done, `status` and `close` exit 1 and name it; the real runs do not wait for CI (D7)
- [ ] Errors (happy, fail, edge): a check that must fail needs `next`: the words of the real message that tell the user what to do; the item fails when these words are not there or when the output holds a stack trace (D4)
- [ ] Measure (happy, fail, edge): each local real run gets its wall time, CPU time and peak memory, next to the same command on the code before the change; a command that does not work there is measured alone and the section says so (A2)
- [ ] Slower (happy, fail, edge): an item fails when its time is slower by the statistics and by more than 20% and more than 50 ms; a smaller or unproved difference passes (D3)
- [ ] Function (happy, fail, edge): when a Node command is slower, the section names the functions that take the most CPU time before and after; for another language it says that no function can be named (D16)
- [ ] Once (happy, fail, edge): a command that cannot be repeated runs once with a written reason, and the section shows the reason (D14)
- [ ] Users (happy, fail, edge): an entry with `users` runs its command for 1, 5 and 20 users at once, or for the numbers that the plan gives, and the section shows p50, p95, peak memory and errors for each number (D1)
- [ ] Down (happy, fail, edge): the item fails at the first number of users where a user gets an error, the data check fails, or the system does not answer after the run; the section names that number and the first error (D2)
- [ ] Alone (happy, fail, edge): `plan` refuses an entry with neither `users` nor `alone` (one sentence: why one person at a time uses it), so nobody can forget the choice (A2)
- [ ] Service (happy, fail, edge): the plan can name a server to start and a command that says it is ready; verify starts it before the item and stops only what it started, also after a failure (A2)
- [ ] Place (happy, fail, edge): an entry with `users` runs on this machine or on a system that the user approved; `plan` refuses an environment named production (D5)
- [ ] Accept (happy, fail, edge): a slowdown or a failure with many users passes only with the answer id of the user, and the section says that it was accepted (A3)
- [ ] Tries (happy, fail, edge): the plan needs at least 3 tries outside the DoD of different kinds (wrong input, twice, stopped in the middle, other); each runs for real and its output is in the verify file (D6)
- [ ] Finds (happy, fail, edge): each try gets a verdict: nothing found, a bug or a use case; a bug or a use case needs the link of its issue, and `status` and `close` exit 1 until every try has a verdict and every find has its issue (A4)
- [ ] Off (happy, fail, edge): `VERIFY_REAL_RUN_ENABLED=false` and `VERIFY_PROFILE_ENABLED=false` each give the plan rules and the sections of today for their part; a value that is not true or false stops the command with the fix (D8)
- [ ] Old (happy, fail, edge): an old verify file still passes the gate of dev-workflow, and a verify run that an older version opened goes on with the old rules (D9)
- [ ] Docs (happy, fail, edge): the verify skill, its reference, the README and the wiki page describe the new plan fields, and SKILL.md stays under its size cap (A5)

- feature flag: VERIFY_REAL_RUN_ENABLED, default true; VERIFY_PROFILE_ENABLED, default true; false gives the behaviour of today (D8)
- backward compat: old verify files stay valid; a run opened by an older version goes on; with both flags false every plan of today works; the plugin gets the next minor version (T1)
- non-goals: a load run on production, names of slow functions for languages other than Node, a fix of the finds outside the DoD (they become issues), an outside load tool, timing of remote and flag entries (D5)
- verify env: [cloud] this container: a sample server that goes down with 20 users, and the real tools of this repo; [ci] GitHub Actions on Ubuntu and macOS (D11)
- test tiers: unit, fuzz, integration, e2e (D11)
