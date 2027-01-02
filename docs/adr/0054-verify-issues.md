---
touches:
  - "skills/verify/**"
  - "skills/wiki/repo.mjs"
  - "skills/wiki/default-branch*.mjs"
  - "rules/checks/default-branch*.mjs"
  - "skills/definition-of-done/claims.mjs"
  - "skills/definition-of-done/default-branch.mjs"
  - "skills/review-page/answers.mjs"
  - "skills/test-quality/conditions.mjs"
  - "skills/test-quality/parse.mjs"
  - "rules/checks/copies.mjs"
dod: verify-issues
---
# 54. Fix eight verify issues: the right base, a short Cases section, clear messages

Date: 2027-01-02
Status: Accepted

## Context

### Why

verify can blame a branch for the work of others, its Cases section is too long to read and can go missing unseen, two of its messages do not say what is wrong, the condition check is wrong in six rare shapes of code, and answers that are saved at the same time are refused

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| cases of files that the branch did not change, with a local main 5 commits behind | over 1,000 | 0 | OldMain, OneLookup |
| copies of `defaultBranch` with code of their own | 3 | 1 | OneLookup |
| lines of cases that the file of #192 shows | 1,822 | 244 | ShortCases, OldFiles, OpenShut |
| entries for 97 cases of one file with one reason | 97 | 1 | OneReason, CaseCount |
| missing Cases section that `status` names | 0 of 1 | 1 of 1 | NoCases |
| messages that name the failed assert when a Node test is red | 0 | all | RedReason |
| plans with both keys whose message says to take one out | 0 | all | NotBoth |
| wrong "never" in 6,633 random programs | 4 | 0 | RareShapes, NotTold |
| answers saved when 20 commands start at once on one file | 15 or 16 of 20 | 20 of 20 | LockWait, DeadLock |

### If we do nothing

agents write reasons for cases that are not in the change, nobody reads the long list of reasons, and a missing test or a slower time can stay unseen

### How we know

- O1 (cases of files that the branch did not change, with a local main 5 commits behind): OldMain, OneLookup in docs/verify/verify-issues.md
- O2 (copies of `defaultBranch` with code of their own): OneLookup in docs/verify/verify-issues.md
- O3 (lines of cases that the file of #192 shows): ShortCases, OldFiles, OpenShut in docs/verify/verify-issues.md
- O4 (entries for 97 cases of one file with one reason): OneReason, CaseCount in docs/verify/verify-issues.md
- O5 (missing Cases section that `status` names): NoCases in docs/verify/verify-issues.md
- O6 (messages that name the failed assert when a Node test is red): RedReason in docs/verify/verify-issues.md
- O7 (plans with both keys whose message says to take one out): NotBoth in docs/verify/verify-issues.md
- O8 (wrong "never" in 6,633 random programs): RareShapes, NotTold in docs/verify/verify-issues.md
- O9 (answers saved when 20 commands start at once on one file): LockWait, DeadLock in docs/verify/verify-issues.md

Quoted verbatim from the ticket and the specs this decision rests on:

T1: In a repo with no `origin/HEAD` and an old local `main`, `verify.mjs run` lists only the cases of the branch.
T2: `status` and `close` stay shut while a case has no run and no reason.
T3: An old verify file with the full list must still pass.
T4: One entry with a file or a range of lines covers its cases, and the `Cases` section still lists each case it covers.
T5: keep the number of cases it covered
T6: With the section taken out, `verify.mjs status` exits 1 and names `Cases`.
T7: The message names the reason, such as `Expected values to be strictly equal`.
T8: A plan with both keys gets a message such as `AC1: give users or alone, not both`.
T9: The random programs of `conditions.fuzz.test.mjs` hold these shapes and find no wrong verdict.
T10: V8 does not count how often that side was reached
T11: `node docs/verify/verify-real-run/scene.mjs answers` prints `20 of 20: saved`.
T12: A lock that stays, because a run died, must still give the message of today.

## Decision

In short:

- Verify finds the default branch as the other skills do, origin first, from one shared source (A2, D2).
- The `## Cases:` section shows what a reader must judge, and a file in the run folder holds the rest (A1, D4).
- One reason can cover many cases, with a number that a later change cannot pass unseen (D5, D6).
- A missing section, a red test and a wrong plan item each get a message that says what to do (D7, D8).
- The condition check is right in the six rare shapes, and says `cannot be told` where V8 does not count (D10).
- Saving answers waits for the lock (D9).

### A1: How should the short `## Cases:` section look?

Context: source: the file of #192 shows 1,822 lines of cases, and only 244 of them need a reader (docs/verify/verify-real-run.md:3679)
Options considered (the agent's analysis when the question was asked):
- (A) Group by reason
  - detail: A line with the reason and the number of cases comes first
  - detail: The places that it covers are below it
  - pro: a weak reason is easy to see, because it is written one time
  - pro: you see how many cases one reason covers
  - con: the cases of one file can be in two groups
- (B) One line for each case, in the order of the files
  - detail: Each line repeats its reason, as it does today
  - pro: it is easy to find one line of code
  - con: 97 cases with one reason give 97 equal sentences
- (C) Only the reasons and their numbers, with no places
  - pro: the shortest section
  - con: you cannot see which cases a reason covers without the full list
Recommended: A, each reason is read one time and no case is hidden
Answer: A (Group by reason)
Trade-off accepted: the cases of one file can be in two groups

### A2: Where does the one shared way to find the default branch live?

Context: source: three skills each have their own `defaultBranch` (skills/verify/perfrun.mjs:22, skills/definition-of-done/claims.mjs:24, skills/wiki/repo.mjs:50)
Options considered (the agent's analysis when the question was asked):
- (A) One source file, with copies that CI compares byte by byte
  - detail: The source is in `wiki`; `verify` and `definition-of-done` get an equal copy
  - detail: The repo does this already for `tags.mjs` and `testlines.mjs`
  - pro: each skill still works when a person installs it alone
  - pro: CI is red when a copy differs
  - con: a change needs a copy step to two places
- (B) One file in `lib/` that the three skills import
  - pro: really one file, with no copy
  - con: a skill installed alone with `npx` crashes, which is the open bug #116
- (C) Fix only `verify`, and leave three different functions
  - pro: the smallest change
  - con: the next change can miss one of them again, as it did here
Recommended: A, one source that CI guards, and no skill breaks when it is installed alone
Answer: A (One source file, with copies that CI compares byte by byte)
Trade-off accepted: a change needs a copy step to two places

### D1: Does this work get a new flag?

Options considered:
- (A) No new flag; `VERIFY_CASES_CHECK_ENABLED` and `WORKFLOW_CONDITION_CHECK_ENABLED` still turn the checks off
- (B) A new flag for each change
Decided for the user: A (No new flag; `VERIFY_CASES_CHECK_ENABLED` and `WORKFLOW_CONDITION_CHECK_ENABLED` still turn the checks off), these are bug fixes, and nobody needs the wrong result back

### D2: Which order finds the default branch?

Options considered:
- (A) `origin/HEAD`, `origin/main`, `origin/master`, then the local `main` and `master`, then `develop` and `trunk`
- (B) Fetch from the network first
Decided for the user: A (`origin/HEAD`, `origin/main`, `origin/master`, then the local `main` and `master`, then `develop` and `trunk`), it needs no network, and a repo with no remote still uses its local branch

### D3: What happens to verify files that exist already?

Options considered:
- (A) They stay valid, also with the full list of cases
- (B) Write them again in the new form
Decided for the user: A (They stay valid, also with the full list of cases), finished work does not change

### D4: Where is the full list of cases?

Options considered:
- (A) `cases.txt` in the run folder; the section names it, and the output of `run` gives its whole path
- (B) A second file in the repo
Decided for the user: A (`cases.txt` in the run folder; the section names it, and the output of `run` gives its whole path), the full list is for a search during the work, and the repo stays small

### D5: How does one reason name many cases in the plan?

Options considered:
- (A) `at` is a file or a range of lines, and `count` says how many open cases it covers
- (B) `at` is a pattern such as `src/**`
Decided for the user: A (`at` is a file or a range of lines, and `count` says how many open cases it covers), a pattern can hide a file that nobody thought of

### D6: What if a later change adds a case under such a reason?

Options considered:
- (A) The run fails and says the old and the new number, so a person looks again
- (B) The reason covers the new case too
Decided for the user: A (The run fails and says the old and the new number, so a person looks again), a reason must not cover a case that nobody read

### D7: What does `status` say when the `## Cases:` section is gone?

Options considered:
- (A) It exits 1 with `Cases: the cases were not checked: verify.mjs run`, and `close` stays shut
- (B) It only warns
Decided for the user: A (It exits 1 with `Cases: the cases were not checked: verify.mjs run`, and `close` stays shut), a missing `## Tests:` section works the same way today

### D8: What does the message about a red test show?

Options considered:
- (A) The first line of the reason, and the next line too when the first one ends with a colon
- (B) The whole output
Decided for the user: A (The first line of the reason, and the next line too when the first one ends with a colon), you see `Expected values to be strictly equal: 1 !== 2` and no long text

### D9: How long does a save of answers wait for the lock?

Options considered:
- (A) Up to 5 seconds, looking again every few milliseconds; after that the message of today
- (B) Without a limit
Decided for the user: A (Up to 5 seconds, looking again every few milliseconds; after that the message of today), a save takes milliseconds, and a run that died must not hold others for ever

### D10: What does the condition check say when V8 (the engine of Node) does not count a place?

Options considered:
- (A) `cannot be told`, and it does not block
- (B) A guess
Decided for the user: A (`cannot be told`, and it does not block), a wrong "ran" hides a missing test, and a wrong "never" blocks for no reason

### D11: Do other skills that find the base branch change too?

Options considered:
- (A) No; `dev-workflow` and `retro` read `origin/main` first already
- (B) Yes, all of them in this pull request
Decided for the user: A (No; `dev-workflow` and `retro` read `origin/main` first already), they give the right answer today, and a wider change has more risk

### D12: Which tests does each issue get?

Options considered:
- (A) The unit, integration and e2e test that the issue lists, and random input for the condition check
- (B) Unit tests only
Decided for the user: A (The unit, integration and e2e test that the issue lists, and random input for the condition check), the issues name these three levels, as you asked in #192

### D13: Where do we verify?

Options considered:
- (A) [cloud] this container for the real runs, and [ci] for the tests
- (B) Your computer too
Decided for the user: A ([cloud] this container for the real runs, and [ci] for the tests), all eight bugs happen in this container, so the fix can be seen here

### D14: What is not in this work?

Options considered:
- (A) #202, #203, #204 and #116; only one small correction of docs/retro/log.md comes along
- (B) Also #204
Decided for the user: A (#202, #203, #204 and #116; only one small correction of docs/retro/log.md comes along), they are in other skills and would make this pull request harder to review

### D15: Which version does the plugin get?

Options considered:
- (A) 2.49.0
- (B) 2.48.1
Decided for the user: A (2.49.0), the plan takes a new field and the `## Cases:` section has a new form

## Interface

```mermaid
flowchart LR
  src["wiki/default-branch.mjs (source)"] -->|byte copy| vc["verify/default-branch.mjs"]
  src -->|byte copy| dc["definition-of-done/default-branch.mjs"]
  copies["rules/checks/copies.mjs (CI)"] -.compares.-> vc
  copies -.compares.-> dc
  vc --> base["perfrun.baseRef, tagmap"]
  base --> run["verify.mjs run"]
  plan["plan.json cases"] --> run
  run --> sec["## Cases: (short)"]
  run --> full["run folder: cases.txt (all)"]
  sec --> gate["status, close"]
```

### `default-branch.mjs` (source in wiki, copies in verify and definition-of-done)

- `defaultBranchOf(root, { remote = false })` gives `{ name, ref }` or `null`.
- `name` is such as `main`. `ref` is the whole name, such as `refs/remotes/origin/main` or `refs/heads/main`.
- The order: `origin/HEAD`, `origin/main`, `origin/master`, `main`, `master`, `origin/develop`, `origin/trunk`, `develop`, `trunk`. A ref that does not exist is passed over, also an `origin/HEAD` that points to a branch that is gone.
- `remote: true` reads only the branches of origin. definition-of-done uses it for free numbers.
- It never uses the network, and it never throws: outside a git repo it gives `null`.
- With no branch at all, verify says: `perf base: no default branch on origin or in this clone to take the merge base with: set perf.base`.

### `plan.json` of verify: `cases`

| Entry | Covers |
|---|---|
| `{ "at": "src/a.mjs:12", "case": "true", "why": "..." }` | that one place and side, as today |
| `{ "at": "src/a.mjs", "count": 97, "why": "..." }` | each open case of the file |
| `{ "at": "src/a.mjs:10-40", "count": 5, "why": "..." }` | each open case of these lines; `"case"` can narrow it to one side |

An entry of one place counts first. An entry for a file or a range then covers the open cases that are left, in the order of the plan. Each error below makes the section fail:

- `cases: src/a.mjs covers 97 open cases: read them, then write "count": 97` (no count)
- `cases: src/a.mjs says 97 cases and covers 98 now: read the new ones, then write "count": 98`
- `cases: src/a.mjs covers no open case: remove the entry`
- `cases: src/a.mjs needs why (3 words or more)`

### The `## Cases:` section

````
## Cases:
result: pass
commit: <sha>
ran: 1578 of 1822 cases had a real run (all cases: cases.txt in the run folder)
```
src/c.mjs:3 "full" true: no real run and no reason
97 cases, no real run: only Windows comes here, and no Windows machine is booked
  src/a.mjs:10 "win" true
  ...
2 cases cannot be told from the run counts
  src/b.mjs:7 "x" false
```
````

- A case with no run and no reason comes first. Its line keeps the end that it has today, so `status` and `close` read new and old files in one way.
- `cases.txt` has one line for each case with the runs that reached it, in the form of today. Only the owner can read it. `verify.mjs run` gives its path as `casesFile`.

### Messages

- `status` and `close`, with no section: `Cases: the cases were not checked: verify.mjs run`. Only a run whose plan was made with the cases check on asks for it.
- A red test: the reason in the block under `error: |-`, and the next line too when the first ends with a colon: `Expected values to be strictly equal: 1 !== 2`.
- `users` and `alone` together: `AC1: give users or alone, not both: take out the one that does not fit`.

### `saveAnswers(file, answers, time, { waitMs = 5000 })`

- While another run holds the lock it looks again every few milliseconds, up to `waitMs`. Then it gives the message of today, `another session is saving answers to <file>: run the command again`.
- A lock older than 10 seconds is from a dead run and is removed, as today.

### The condition check (`conditionsOf`, `caseCounts`, `tokenize`)

The names, inputs and outputs do not change. New results:

- A function does not own its first character or its computed name: the code around it runs these.
- A condition after a `return`, `throw`, `break` or `continue` in the same block ran 0 times.
- The right side of `??=`, `&&=` and `||=` is `cannot be told`, unless a counter inside it shows that it ran.
- `tokenize` knows which `}` ends a block, so a `/` after it starts a regular expression. After an object or a function expression it is still a division.

## Consequences

Trade-offs we accepted:

- A1: the cases of one file can be in two groups
- A2: a change needs a copy step to two places

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:cf9ef81bda354e2f -->

- [ ] OldMain (happy, fail, edge): verify compares with `origin/main` when `origin/HEAD` is missing and the local `main` is old: the cases, the time before and the changed test files are those of the branch only; a repo with no remote still uses its local branch (T1)
- [ ] OneLookup (happy, fail, edge): the lookup of the default branch has one source, `skills/wiki/default-branch.mjs`; verify and definition-of-done hold a byte copy, and CI is red when a copy differs (A2)
- [ ] ShortCases (happy, fail, edge): the `## Cases:` section lists each case with no real run under its reason, each case that cannot be told, and one line with the number of cases that ran; `cases.txt` in the run folder holds every case, and the output of `run` gives its path (A1)
- [ ] OpenShut (happy, fail, edge): `status` and `close` stay shut while a case has no run and no reason (T2)
- [ ] OldFiles (happy, fail, edge): a verify file that an earlier version wrote, with the full list of cases, still passes, and a plan entry of today (`at`, `case`, `why`) still works (T3)
- [ ] OneReason (happy, fail, edge): one entry of `plan.cases` with a file or a range of lines covers each open case in it; an entry that covers no open case is refused (T4)
- [ ] CaseCount (happy, fail, edge): such an entry holds the number of cases it covers; the run fails and says the old and the new number when the number is not right any more (T5)
- [ ] NoCases (happy, fail, edge): `status` exits 1 and `close` stays shut with `Cases: the cases were not checked: verify.mjs run` when the section is missing; with `VERIFY_CASES_CHECK_ENABLED=false` a missing section is right (T6)
- [ ] RedReason (happy, fail, edge): the message about a red test shows the failed assert, such as `Expected values to be strictly equal: 1 !== 2`, and never `error: |-` (T7)
- [ ] NotBoth (happy, fail, edge): a plan item with `users` and `alone` gets a message that says to give one of them, not both (T8)
- [ ] RareShapes (happy, fail, edge): the condition check gives no wrong verdict for a loop body that holds only a function, code after a jump, a regular expression after a `}`, a method with a computed name, and a body that starts with an arrow function (T9)
- [ ] NotTold (happy, fail, edge): a condition on the right side of `??=`, `&&=` or `||=` is `cannot be told` when V8 does not count it, and that does not block (T10)
- [ ] LockWait (happy, fail, edge): saving answers waits for the lock of another run, up to 5 seconds: 20 commands at once on one file save 20 answers, and a person who saves alone does not wait (T11)
- [ ] DeadLock (happy, fail, edge): a lock that stays still gives the message of today (T12)
- [ ] Documents (happy, fail, edge): the skill files, the reference and the wiki pages describe the new plan field, the new section and the new order; the one wrong number in docs/retro/log.md is corrected (D14)

- feature flag: no new flag; VERIFY_CASES_CHECK_ENABLED and WORKFLOW_CONDITION_CHECK_ENABLED (both default true) still turn the checks off (D1)
- backward compat: verify files and plans of today stay valid; plugin 2.49.0 (D3)
- non-goals: #202, #203, #204 and #116, the other lookups of a base branch (dev-workflow, retro, branch-summary): they read origin first already, no fetch from the network (D14)
- verify env: [cloud] this container for the real runs; [ci] the tests (D13)
- test tiers: unit, integration, e2e, random input for the condition check (D12)
