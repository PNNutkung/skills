---
touches:
  - "skills/gather-facts/**"
  - "hooks/facts-*.mjs"
  - "hooks/hooks.json"
  - "skills/dev-workflow/**"
  - "skills/definition-of-done/**"
  - "skills/verify/**"
  - "lib/**"
  - "rules/**"
  - "README.md"
  - ".claude-plugin/*.json"
  - "docs/adr/**"
  - "docs/verify/gather-facts.md"
  - "docs/retro/**"
  - "docs/wiki/**"
dod: gather-facts
---
# 41. Gather facts before work: a skill, a checked facts file and a hook

Date: 2026-12-24
Status: Accepted

## Context

### Why

An agent can change code before it knows what the code does, so a fix can hit the wrong place or repeat code that exists; the only facts gate accepts any text like "10:30" and works only inside dev-workflow

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| kinds of work with a facts gate (feature, bug, security, verify) | 1 of 4, only inside dev-workflow | 4 of 4 | Guard, Kinds, Verify |
| cited file:line references that code checks | 0 | all | Refs |
| product edits before facts in the real trial runs | measured in the same trial with the hook off | 0 | Guard, Remind |
| real runs in which the agent finds and uses the planted reusable code | measured in the same trial without the skill | 3 of 3 | Kinds, Refs |

### If we do nothing

Each piece of work depends on whether the agent decides to look first, and duplicate code keeps growing

### How we know

- O1 (kinds of work with a facts gate (feature, bug, security, verify)): Guard, Kinds, Verify in docs/verify/gather-facts.md
- O2 (cited file:line references that code checks): Refs in docs/verify/gather-facts.md
- O3 (product edits before facts in the real trial runs): Guard, Remind in docs/verify/gather-facts.md
- O4 (real runs in which the agent finds and uses the planted reusable code): Kinds, Refs in docs/verify/gather-facts.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: Where is the hook on?

Context: source: you chose "Skill + hook"; the card did not say which repos
Options considered (the agent's analysis when the question was asked):
- (A) on in every git repo, default true; false turns it off
  - pro: every piece of work is covered, as you asked
  - pro: the same default as workflow-guard
  - con: each user of the plugin meets it after the update
- (B) off by default; you turn it on for each repo
  - pro: no change for other users
  - con: easy to forget, and then nothing is enforced
Recommended: A, you asked for this before every piece of work
Answer: A (on in every git repo, default true; false turns it off)
Trade-off accepted: each user of the plugin meets it after the update

### A2: When does the facts step start?

Context: source: your order is ticket, new branch, caveman, ponytail, brainstorming, grill-with-docs, dev-workflow; the last skill is the only one that is ours
Options considered (the agent's analysis when the question was asked):
- (A) remind at the start of a session and after a new branch, and deny the first product edit without facts
  - pro: early, and also enforced
  - pro: works with skills of other people, because the reminder tells the agent to do facts first
  - con: brainstorming without facts is only reminded, not blocked
- (B) only deny the first product edit
  - pro: simpler
  - con: the design can be chosen before the facts
Recommended: A, it is the only option that comes before brainstorming
Answer: A (remind at the start of a session and after a new branch, and deny the first product edit without facts)
Trade-off accepted: brainstorming without facts is only reminded, not blocked

### A3: What about very small work, such as a typo?

Context: source: dev-workflow has a short path only when you say so with a reason
Options considered (the agent's analysis when the question was asked):
- (A) docs, tests and files outside the repo need no facts; for the rest, you can skip in words with a reason, and it is recorded
  - pro: one clear rule, and only you can skip
  - con: a one-line code change needs a short facts file or your skip
- (B) also skip changes below a line limit, for example 10 lines
  - pro: faster for small fixes
  - con: a small bug fix in the wrong place is the case you want to stop
Recommended: A, many wrong fixes are small
Answer: A (docs, tests and files outside the repo need no facts; for the rest, you can skip in words with a reason, and it is recorded)
Trade-off accepted: a one-line code change needs a short facts file or your skip

### A4: What must the facts file hold?

Context: source: your message names bugs, security and normal development; today facts.md has no required content
Options considered (the agent's analysis when the question was asked):
- (A) a common part (code involved, code to reuse, earlier ADRs, unknowns) plus a part for each kind: bug = how to reproduce and root cause; security = where outside input enters and all places with the same weakness; verify = environment, flags, commands that work
  - pro: each kind gets what it needs
  - con: 4 forms to maintain
- (B) one list for all work
  - pro: simple
  - con: parts that do not apply get filler text
Recommended: A, it matches the 3 kinds of work in your message
Answer: A (a common part (code involved, code to reuse, earlier ADRs, unknowns) plus a part for each kind: bug = how to reproduce and root cause; security = where outside input enters and all places with the same weakness; verify = environment, flags, commands that work)
Trade-off accepted: 4 forms to maintain

### A5: How strictly does code check the facts?

Context: source: skills/dev-workflow/io.mjs:22 accepts any text like "10:30" as a fact
Options considered (the agent's analysis when the question was asked):
- (A) each section is there, each file:line exists, a quoted line matches the file, and "nothing to reuse" must list the words searched
  - pro: catches invented references
  - pro: free and fast, no model
  - con: code cannot judge if the root cause is right
- (B) A, plus a second agent that tries to prove the facts wrong
  - pro: also catches a wrong conclusion
  - con: more tokens and time for each piece of work
- (C) only check that the sections are there
  - pro: simplest
  - con: invented facts pass
Recommended: A, the independent review later in dev-workflow already checks the conclusions
Answer: A (each section is there, each file:line exists, a quoted line matches the file, and "nothing to reuse" must list the words searched)
Trade-off accepted: code cannot judge if the root cause is right

### A6: What may an agent do before it knows the root cause of a bug?

Context: source: to find a cause, an agent often adds a test or a log line, and that is an edit
Options considered (the agent's analysis when the question was asked):
- (A) tests and files outside the repo are free; product code waits for the root cause. If the bug cannot be reproduced, the file says what was tried and you decide
  - pro: no guessed fixes in product code
  - con: a temporary log line in product code must go in a copy or a worktree outside the repo
- (B) product code opens as soon as the bug is reproduced; the root cause may be a guess, marked as a guess
  - pro: faster
  - con: the fix can still hit the symptom
Recommended: A, you want the fix to hit the right spot
Answer: A (tests and files outside the repo are free; product code waits for the root cause. If the bug cannot be reproduced, the file says what was tried and you decide)
Trade-off accepted: a temporary log line in product code must go in a copy or a worktree outside the repo

### A7: How does verify use facts?

Context: source: the verify skill plans from the DoD items at once; it has no facts step
Options considered (the agent's analysis when the question was asked):
- (A) verify refuses to run until the verify part is there: the environment answers, the flags exist in the code, the commands exist
  - pro: an error shows before the long run
  - con: one more step before each verify
- (B) verify only warns
  - pro: never stops the work
  - con: a warning is easy to ignore
Recommended: A, you named verify in your request
Answer: A (verify refuses to run until the verify part is there: the environment answers, the flags exist in the code, the commands exist)
Trade-off accepted: one more step before each verify

### A8: When are facts too old?

Context: source: a branch can live for days while main changes
Options considered (the agent's analysis when the question was asked):
- (A) when main brings in a change to a file that the facts cite; only the facts of that file are checked again
  - pro: small and exact
  - con: other changes in main are not seen
- (B) after a fixed time, for example 24 hours
  - pro: simple
  - con: repeats work when nothing changed, and misses a change made after 1 hour
Recommended: A, it follows the real change, not the clock
Answer: A (when main brings in a change to a file that the facts cite; only the facts of that file are checked again)
Trade-off accepted: other changes in main are not seen

### A9: Where does the facts file live?

Context: source: dev-workflow and definition-of-done each ask for facts today, in 2 different folders outside git; the wiki (PR #130) is in git
Options considered (the agent's analysis when the question was asked):
- (A) one file for each branch in a cache folder outside git; dev-workflow, definition-of-done and verify read it; lasting lessons go to the wiki as they do today
  - pro: no extra files in your pull requests
  - con: a new machine or a new cloud container has to gather again
- (B) commit it in docs/facts/
  - pro: survives a new machine, and you can read it in the PR
  - con: one more file in each PR, and it gets old in main
Recommended: A, the ADR and the wiki already keep what must last
Answer: A (one file for each branch in a cache folder outside git; dev-workflow, definition-of-done and verify read it; lasting lessons go to the wiki as they do today)
Trade-off accepted: a new machine or a new cloud container has to gather again

### A10: What do we do about GateGuard of the ECC plugin?

Context: source: GateGuard is a similar hook, and it stopped a command in this session. It asks for facts in the chat before the first edit of each file
Options considered (the agent's analysis when the question was asked):
- (A) build ours and leave GateGuard alone; the README says how they differ and how to turn GateGuard off
  - pro: ours checks references with code, and keeps a file that other skills read; GateGuard does neither
  - pro: works for users without ECC
  - con: with both on, the agent is asked 2 times
- (B) build no hook; use GateGuard, and only write the skill
  - pro: less code
  - con: depends on another plugin, and it does not know our facts file, bugs or verify
Recommended: A, GateGuard keeps no file that the grill, dev-workflow and verify can read
Answer: A (build ours and leave GateGuard alone; the README says how they differ and how to turn GateGuard off)
Trade-off accepted: with both on, the agent is asked 2 times

### A11: Who gathers the facts?

Context: source: dev-workflow and definition-of-done already send a low-tier subagent (a cheaper model that only reads)
Options considered (the agent's analysis when the question was asked):
- (A) a low-tier subagent collects references; the main session decides the root cause and what to reuse
  - pro: saves context in the main session
  - pro: same split as today
  - con: one handover
- (B) the main session does all of it
  - pro: no handover
  - con: uses much context before the work starts
Recommended: A, your project goal asks for subagents to keep the main context small
Answer: A (a low-tier subagent collects references; the main session decides the root cause and what to reuse)
Trade-off accepted: one handover

### A12: Which code parser does the new hook use?

Context: source: a hook must read shell commands to see file changes. That parser has at least 7 copies in our hooks and skills
Options considered (the agent's analysis when the question was asked):
- (A) make one shared module, use it in the new hook, and open an issue to move the other 7
  - pro: no new copy, and a small PR
  - con: the old copies stay for now
- (B) move all copies in this PR
  - pro: the problem is gone at once
  - con: a large PR that touches every guard
- (C) copy it again
  - pro: fastest
  - con: an 8th copy
Recommended: A, no new duplicate, and low risk for the guards that work today
Answer: A (make one shared module, use it in the new hook, and open an issue to move the other 7)
Trade-off accepted: the old copies stay for now

### A13: What happens to work that is already open on the day of the update?

Context: source: backward compatibility is a rule of this project
Options considered (the agent's analysis when the question was asked):
- (A) a branch that already has product commits gets one warning; a new branch is held to the rule
  - pro: work in progress continues
  - pro: also covers a new cloud container, where the facts file is gone
  - con: facts are not enforced on a branch that already has commits
- (B) hold every branch to the rule at once
  - pro: no exceptions
  - con: you must gather facts in the middle of work
Recommended: A, it keeps old work running
Answer: A (a branch that already has product commits gets one warning; a new branch is held to the rule)
Trade-off accepted: facts are not enforced on a branch that already has commits

### A14: Which results show that this works?

Context: source: the ticket has proposed targets, and you have not confirmed them
Options considered (the agent's analysis when the question was asked):
- (A) 4 of 4 kinds of work have a facts gate; every cited file:line is checked; 0 product edits before facts in the trial runs
  - pro: all 3 can be measured
  - con: they do not measure if there is less duplicate code
- (B) A, plus a trial with planted reusable code: with the skill, the agent finds and uses it in 3 of 3 runs
  - pro: tests the result that you want
  - con: costs tokens for real runs, and the result can vary
Recommended: B, less duplicate code is the reason for this work
Answer: B (A, plus a trial with planted reusable code: with the skill, the agent finds and uses it in 3 of 3 runs)
Trade-off accepted: costs tokens for real runs, and the result can vary

### A15: Where do we verify, and with which tests?

Context: source: the DoD needs a booked environment and test tiers
Options considered (the agent's analysis when the question was asked):
- (A) cloud with real agent runs for each kind of work, plus CI on Ubuntu and macOS; unit, fuzz, integration and E2E tests
  - pro: needs nothing from your machine
  - con: your own setup with caveman and ponytail is not tested
- (B) A, plus one real run on your WSL machine
  - pro: tests your real order of skills
  - con: waits for you
Recommended: A, you can try it on your machine after the merge
Answer: A (cloud with real agent runs for each kind of work, plus CI on Ubuntu and macOS; unit, fuzz, integration and E2E tests)
Trade-off accepted: your own setup with caveman and ponytail is not tested

### A16: What is out of scope?

Context: source: the DoD needs a list of what we will not do
Options considered (the agent's analysis when the question was asked):
- (A) we do not edit skills of other people, do not block reading or commands that change nothing, do not judge if a root cause is right, and do not move the old parser copies
  - pro: small and clear
  - con: these stay open for later
- (B) also build an automatic search for duplicate code in the diff
  - pro: catches a copy after it is written
  - con: a second tool, and zero-trust-review already has a check for duplicates in the diff
Recommended: A, prevent first, then measure if more is needed
Answer: A (we do not edit skills of other people, do not block reading or commands that change nothing, do not judge if a root cause is right, and do not move the old parser copies)
Trade-off accepted: these stay open for later

### A17: What if 2 sessions write the facts of one branch at the same time?

Context: source: answer Q9 A gives one file for each branch, and you often run several sessions
Options considered (the agent's analysis when the question was asked):
- (A) each save adds or replaces only its own part (common, bug, security, verify); if the same part changed since it was read, the save is refused and the agent reads it again
  - pro: nothing is lost, and there is no lock to clean up
  - con: the agent sometimes saves 2 times
- (B) one session holds a lock
  - pro: simple to understand
  - con: a session that dies leaves the lock behind
Recommended: A, a lost session cannot block the next one
Answer: A (each save adds or replaces only its own part (common, bug, security, verify); if the same part changed since it was read, the save is refused and the agent reads it again)
Trade-off accepted: the agent sometimes saves 2 times

### A18: What about edits directly on the default branch, such as main?

Context: source: answer Q9 A ties facts to a branch, but main never ends, so its facts would pass forever
Options considered (the agent's analysis when the question was asked):
- (A) facts on the default branch count until the next commit there; a repo with no commits is free, because there is no code to look at
  - pro: works for small repos where you use only main
  - con: each new piece of work on main needs its own facts, also after a small commit
- (B) always refuse, and ask for a new branch first
  - pro: matches your usual order
  - con: forces branches on every repo of every user
Recommended: A, it does not force a way of working on other repos
Answer: B (always refuse, and ask for a new branch first)
Trade-off accepted: forces branches on every repo of every user

### A19: How is the new tool built?

Context: source: step 2 of the workflow: you choose the design before code is written
Options considered (the agent's analysis when the question was asked):
- (A) a new skill gather-facts with facts.mjs: the agent writes facts.json, code checks it and writes facts.md for reading
  - pro: exact checks, with no guess about the layout of the text
  - pro: the other skills call one small module
  - con: 2 files, but code makes the second
- (B) the same skill, but the agent writes facts.md with fixed headings, and code reads the Markdown
  - pro: one file
  - con: a small change in the text breaks the check, or slips past it
- (C) no new skill: put the checks inside dev-workflow
  - pro: fewer files
  - con: bug fixes and verify outside dev-workflow must install and call dev-workflow
Recommended: A, the check must not depend on how the text is written
Answer: A (a new skill gather-facts with facts.mjs: the agent writes facts.json, code checks it and writes facts.md for reading)
Trade-off accepted: 2 files, but code makes the second

### A20: Does the definition of done match what you want?

Context: source: the DoD draft page; it joins your answers Q1 to Q16 and the recommended Q17 to Q19
Options considered (the agent's analysis when the question was asked):
- (A) approve the DoD, with my answers to Q17 to Q19
  - pro: work goes on at once
  - con: a later change means a new round
- (B) change it: write what in the note
  - pro: the DoD fits before code is written
  - con: one more round
Recommended: A, each item comes from an answer of yours
Answer: A (approve the DoD, with my answers to Q17 to Q19)
Trade-off accepted: a later change means a new round

## Interface

### Files

| File | Job |
|---|---|
| `skills/gather-facts/SKILL.md` | the steps: who searches, who judges, what each kind of work needs |
| `skills/gather-facts/facts.mjs` | the command line below |
| `skills/gather-facts/format.mjs` | pure: the parts, `validate(part, body) -> [error]`, `renderMarkdown(facts)` |
| `skills/gather-facts/refs.mjs` | checks each `file:line` and its quote against the file on disk |
| `skills/gather-facts/store.mjs` | the file of a branch, the write with a version check, the stale check, `state(root, branch)` |
| `skills/gather-facts/shell.mjs` | pure: `writeTargets(line)` and `newBranch(line)`, the one shared parser |
| `skills/gather-facts/flags.mjs` | `FACTS_GUARD_ENABLED` |
| `hooks/facts-guard.mjs` | PreToolUse on Edit, Write, MultiEdit, NotebookEdit and Bash |
| `hooks/facts-remind.mjs` | SessionStart, and PostToolUse on Bash |

- **Reuse:** the root, the branch and the default branch come from `skills/wiki/repo.mjs`. `shell.mjs` takes over the code of `writeTargets` from `hooks/workflow-guard.mjs`, which then imports it. So the number of copies does not grow.
- **Install alone:** `gather-facts` needs the `wiki` skill next to it. Without it, the command exits 2 and prints the install line.

### Commands

`node facts.mjs <command>` prints one JSON line. Exit 0 ok, 1 a finding or a refusal, 2 a usage or flag error.

| Command | Input | Output and errors |
|---|---|---|
| `status` | none | `{ branch, state, kinds, missing, stale, skip, file }`; `state` is `none`, `incomplete`, `stale`, `skipped` or `ok` |
| `template` | `--part`: `common`, `bug`, `security` or `verify` | an empty JSON body of this part |
| `save` | `--part P --body FILE --rev N` | checks the body, then writes `facts.json` and `facts.md`; prints the new `rev` of the part. Exit 1: a missing field, a bad reference, or `rev` is not the current one |
| `recheck` | `--part P --rev N` | the agent read the stale facts again and they are still right: checks the references, then takes the new base |
| `skip` | `--words "<words of the user>" --reason "<why>"` | records a skip for this branch. Exit 1: empty words or reason, or the default branch |
| `use` | `--from BRANCH` | copies the facts of another branch of this repo, for a worktree or a branch on top of a branch |

### The facts file

`~/.cache/gather-facts/<repo>-<hash>/<branch>/facts.json` (`$XDG_CACHE_HOME` when set). The hash comes from the common git folder, so all worktrees of a repo share it. `facts.md` is next to it, and code writes it.

| Part | Fields |
|---|---|
| `common` | `kind` (`feature`, `bug` or `security`), `goal`, `code` (references), `reuse` (references, or `none` with `searched`: the words), `decisions` (ADRs, or `none` with `searched`), `unknowns` |
| `bug` | `reproduce` (command and output) or `notReproduced` (`tried` and `answer`: the words of the user), `cause` (text and references) |
| `security` | `entry` (where outside input enters), `same` (all places with the same weakness, or `none` with `searched`) |
| `verify` | `envs` (`name`, and a `probe` command or `remote: true`), `flags` (names), `commands` |

- **A reference** is `{ "at": "src/a.mjs:12", "quote": "text of that line", "why": "..." }`. The file must exist in the repo, the line too, and the line must hold the quote.
- **References are checked at `save` and `recheck` only.** Later edits of the branch move lines, and that must not close the gate.
- **`verify`:** code runs each `probe` with a limit of 30 s and saves the exit code. It looks for each flag name in the tracked files, and for each command in the repo or on `PATH`. A remote environment is recorded, not probed.
- **Stale:** `save` stores the content hash of each cited file at the merge base with the default branch. When a merge or rebase moves the merge base and that hash changed, the part is stale.

### What the guard does

| Case | Result |
|---|---|
| no git repo, no known default branch, or a detached HEAD | silent |
| the file is in `docs/`, a Markdown file in the root, a test file, or outside the repo | allowed |
| a product file on the default branch | denied: "make a new branch first". Facts or a skip do not open it |
| a product file, and `state` is `ok` or `skipped` | allowed |
| a product file, no facts, and the branch has product commits | allowed, with one warning for the branch |
| a product file, and `state` is `none`, `incomplete` or `stale` | denied; the reason names the missing part and the command |

- **A test file:** a file in a folder `test`, `tests`, `__tests__`, `spec` or `e2e`, or with a name such as `a.test.ts`, `a.spec.js`, `test_a.py` or `a_test.go`.
- **A repo with no commits yet** is on its default branch, so the same rule applies: make a new branch first.
- **A path with a variable** (`> $OUT/x`): code cannot read it, so the guard lets it pass. `workflow-guard` refused such a write to a folder outside the repo during this design.
- **The reminder** adds at most 2 lines: at session start on a branch with no passing facts, and after a command that makes a new branch.

### Flags

| Flag | Default | When it is on |
|---|---|---|
| `FACTS_GUARD_ENABLED` | `true` | the guard and the reminder |
| `VERIFY_FACTS_CHECK_ENABLED` | `true` | `verify.mjs run` needs a passing `verify` part. New since the DoD, because each skill owns its flags |

A value that is not `true` or `false`: the tool exits 2, the guard denies with the fix, the reminder prints the fix.

### Changes in other skills

| Skill | Change |
|---|---|
| `dev-workflow` | the gate out of intake needs `state` `ok` or `skipped`. A run opened before the update keeps its old gate |
| `definition-of-done` | step 2 reads `facts.md` and asks only for what is missing |
| `verify` | `open` marks the run; `run` refuses until the `verify` part passes. A run opened before the update goes on |

When `gather-facts` is not installed next to them, all three work as today.

### How the parts connect

```mermaid
flowchart TD
  ticket[ticket] --> branch[new branch] --> remind[facts-remind]
  remind --> search[subagent searches] --> judge[main session judges]
  judge --> save[facts.mjs save]
  save --> ok{references right?}
  ok -- no --> search
  ok -- yes --> file[facts.md]
  file --> grill[brainstorming, grill, DoD]
  grill --> edit[first product edit]
  edit --> guard{facts-guard: facts pass?}
  guard -- no --> search
  guard -- yes --> code[code]
  code --> vfacts[verify part] --> verify[verify.mjs run]
```

### Added while building

- `skills/gather-facts/paths.mjs` holds `realPathLoose` and `isInside`, which `workflow-guard` had. Both guards use them now.
- A file that git ignores is free too: it is never committed, so it is not product code.
- The guard judges only the repo where the session works. A clone in another folder is not its job.
- `save` works on the default branch, so `verify` can run there. A skip and a product edit stay refused.
- `status` prints `revs` (the current `rev` of each part) and `verify` (`none`, `skipped` or `ok`) too.
- `gather-facts` needs the `verify` skill next to it to save a `verify` part: it runs each probe with the runner of that skill.
- `save` looks for a flag name in all files that git does not ignore, except `docs/` and Markdown. A new file counts before its first commit.
- A quote has 8 characters or more, or it is the whole line. A file inside `.git/` is not a source.
- `shell.mjs` reads a line character by character, as bash splits it. It follows `( )`, `$( )`, `bash -c`, `eval`, `find -exec` and wrappers such as `sudo`.
- "Product commits" are commits that no default branch has, neither the local one nor the one on `origin`.
- A `verify` part alone does not start the facts of the code. An old branch keeps its one warning.
- A cited file stays fresh when the default branch has the same content that a commit of the branch made. This is the case after a squash merge.
- A damaged part file counts as not there. The save before it is used.
- A `dev-workflow` run that was opened on the default branch, or on no branch, reads the facts of the branch that is checked out. It takes that branch when `next` opens the gate.

### Limits

- The hooks see Claude Code only, and they read the text of a command. A write inside a script is not seen.
- The guard does not see `rm`, the source of `mv`, `git mv`, `git apply`, `patch`, or files that `xargs` gets from a pipe.
- It also does not see other programs that write files, such as `rsync`, `curl -o`, `tar` or a script of the repo.
- After the default branch took the work of a branch by a merge commit or a fast-forward, a cited file that the branch changed counts as stale. `recheck` opens it again.
- A `cd` inside `{ }` that stands in a pipe is read as a `cd` of the whole line.
- In a command, a path with a variable is not known, so it passes. The file tools are always checked.
- A branch made on top of another feature branch has the commits of that branch. It gets the warning, not the denial.
- The cache folder needs a file system with hard links.
- Code checks that a reference exists, not that the conclusion is right. The review reads that.
- The agent chooses `kind`. If it calls a bug a feature, code does not ask for the root cause.
- Code cannot prove that the words of a skip come from the user. The skip shows in `status`.

## Consequences

Trade-offs we accepted:

- A1: each user of the plugin meets it after the update
- A2: brainstorming without facts is only reminded, not blocked
- A3: a one-line code change needs a short facts file or your skip
- A4: 4 forms to maintain
- A5: code cannot judge if the root cause is right
- A6: a temporary log line in product code must go in a copy or a worktree outside the repo
- A7: one more step before each verify
- A8: other changes in main are not seen
- A9: a new machine or a new cloud container has to gather again
- A10: with both on, the agent is asked 2 times
- A11: one handover
- A12: the old copies stay for now
- A13: facts are not enforced on a branch that already has commits
- A14: costs tokens for real runs, and the result can vary
- A15: your own setup with caveman and ponytail is not tested
- A16: these stay open for later
- A17: the agent sometimes saves 2 times
- A18: forces branches on every repo of every user
- A19: 2 files, but code makes the second
- A20: a later change means a new round

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:638fc0272117eeb7 -->

- [ ] Remind (happy, fail, edge): a hook adds a short reminder to gather facts first at the start of a session on a branch with no facts, and after a command that makes a new branch; it says to do so before brainstorming or a grill (A2)
- [ ] Guard (happy, fail, edge): a hook denies the first edit of product code (edit tools and shell commands that write files) on a branch with no passing facts, and the reason names the command to run (A2)
- [ ] Free (happy, fail, edge): docs/, Markdown files in the repo root, test files and files outside the repo need no facts; reading and commands that write nothing are never denied (A3)
- [ ] Skip (happy, fail, edge): the agent can record a skip for the branch only with the words of the user and a reason; the skip shows in status; there is no skip by number of lines (A3)
- [ ] Kinds (happy, fail, edge): facts have a common part (code involved, code to reuse, earlier ADRs, unknowns) and a part for each kind: bug (how to reproduce, root cause), security (where outside input enters, all places with the same weakness), verify (environment, flags, commands); a missing part is refused by name (A4)
- [ ] Refs (happy, fail, edge): code refuses a file:line that does not exist and a quoted line that differs from the file; "nothing to reuse" must list the words searched, and "10:30" is no reference (A5)
- [ ] Cause (happy, fail, edge): for a bug, product code stays denied until the root cause cites evidence; when the bug cannot be reproduced, the file lists what was tried and needs an answer of the user (A6)
- [ ] Verify (happy, fail, edge): verify.mjs refuses to run until the verify part passes: a probe command of each local environment answers, each flag is in the code, each command exists (A7)
- [ ] Stale (happy, fail, edge): when a merge or rebase from the default branch changes a cited file, status names the facts of that file, and the gate stays closed until they are checked again; other facts stay valid, and own edits of the branch do not count (A8)
- [ ] Shared (happy, fail, edge): one facts file for each branch in a cache folder outside git; dev-workflow, definition-of-done and verify read it, and neither asks for a second facts file (A9)
- [ ] Readme (happy, fail, edge): the README says how this hook differs from GateGuard of the ECC plugin and how to turn GateGuard off; nothing of GateGuard is changed (A10)
- [ ] Roles (happy, fail, edge): SKILL.md sends the search to a low-tier read-only subagent and keeps the root cause and the choice of code to reuse in the main session (A11)
- [ ] Parser (happy, fail, edge): one shared module reads shell commands for the new hook, with no new copy; an issue lists the old copies to move (A12)
- [ ] Old (happy, fail, edge): a branch that already has product commits and no facts gets one warning and is not denied; a dev-workflow run opened before the update passes its old facts gate (A13)
- [ ] Same (happy, fail, edge): 2 sessions that save different parts lose nothing; a save on a part that changed since it was read is refused (A17)
- [ ] Main (happy, fail, edge): on the default branch the hook always denies edits of product code, and the reason says to make a new branch first; facts or a skip do not open it (A18)

- feature flag: FACTS_GUARD_ENABLED, default true; false turns the hook off; any other value is an error with the fix (A1)
- backward compat: branches with product commits and open dev-workflow runs go on as before, with one warning (A13)
- non-goals: edit skills of other people, block reading or commands that change nothing, judge if a root cause is right, move the old parser copies, search for duplicate code in the diff (A16)
- verify env: [cloud] tests and real agent runs for each kind of work; [ci] CI green on Ubuntu and macOS (A15)
- test tiers: unit, fuzz, integration, e2e (A15)
