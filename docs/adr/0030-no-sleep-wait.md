---
touches:
  - "hooks/wait-guard*.mjs"
  - "hooks/hooks.json"
  - "lib/wait-for/**"
  - "skills/verify/ci.mjs"
  - "skills/verify/SKILL.md"
  - "skills/dev-workflow/SKILL.md"
  - "rules/tool-discipline.md"
  - "rules/enforcers.json"
  - "rules/checks/flag-defaults-e2e.mjs"
  - "README.md"
  - ".claude-plugin/plugin.json"
  - "skills/test-quality/blank.test.mjs"
  - "skills/test-quality/kill.test.mjs"
  - ".ratchet.json"
  - "rules/flaky-tests.md"
  - "rules/README.md"
  - "rules/checks/fixed-wait.test.mjs"
  - "skills/verify/ci.test.mjs"
  - "skills/dev-workflow/docs.test.mjs"
dod: no-sleep-wait
---
# 30. No sleep wait

Date: 2026-12-17
Status: Accepted

## Context

### Why

agents in skill sessions wait with a fixed sleep; the work often ends long before the sleep, and the session waits for nothing

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| shell sleep calls that run in a Bash call during a session with the plugin | not counted (A13) | 0 | Deny, Inline, E2e |

### If we do nothing

each fixed wait loses the gap between the real end and the sleep end (for example sleep 300 for CI that ends at 90 s loses 210 s)

### How we know

- O1 (shell sleep calls that run in a Bash call during a session with the plugin): Deny, Inline, E2e in docs/verify/no-sleep-wait.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: Which waits must stop using sleep?

Context: no skill text tells the agent to sleep; the fixed waits are the agent's own Bash calls during a skill run (facts.md). About 25 test files also use sleep, mostly a child process that a timeout must kill.
Options considered (the agent's analysis when the question was asked):
- (A) only the agent's waits: Bash calls during a skill run
  - pro: fixes the time Nut loses, small change
  - con: test code keeps its own sleeps
- (B) the agent's waits and every fixed sleep in test code
  - pro: also removes waits from the suite
  - con: many test sleeps are legit (a child to kill); big change and flake risk
- (C) only text: tell the agent in SKILL.md and rules, no code
  - pro: smallest change
  - con: the agent can still sleep; nothing enforces it
Recommended: A, the lost time is in the agent's waits; test sleeps are mostly a child that a timeout must kill, not a wait
Answer: B: ใช้เป็น timeout แทนได้ไหม?
Trade-off accepted: none recorded (the answer picks no single option)

### A2: How do we stop a sleep wait?

Context: hooks/hooks.json has 7 PreToolUse guards on Bash; none looks at sleep (hooks/zt-guard.mjs:949 lists sleep as harmless). Nut's rule: hooks are hard guardrails, rules are soft guidance (hooks-vs-rules-audit).
Options considered (the agent's analysis when the question was asked):
- (A) a new PreToolUse hook denies the Bash call and names the next step (background run, Monitor until-loop, wait script)
  - pro: hard stop, the agent learns the right tool at the moment it needs it
  - con: one more node process per Bash call (about 10 ms)
- (B) a rule in rules/tool-discipline.md only
  - pro: no runtime cost
  - con: soft; the agent can ignore it
- (C) the hook allows the call but adds a warning
  - pro: never blocks real work
  - con: the sleep still runs, so the time is still lost
Recommended: A, only a deny saves the time; the cost is one short node start like the other guards
Answer: A (a new PreToolUse hook denies the Bash call and names the next step (background run, Monitor until-loop, wait script))
Trade-off accepted: one more node process per Bash call (about 10 ms)

### A3: Which sleep counts as a fixed wait?

Context: a sleep inside an until or while loop that checks a state is polling, which is what we want. A bare `sleep 300 && gh api ...` is a fixed wait.
Options considered (the agent's analysis when the question was asked):
- (A) deny a sleep of 2 s or more that is not inside a loop body (alone, or joined with &&, ;, ||, |)
  - pro: polling loops still work; short pauses (under 2 s) pass
  - con: a sleep 1 repeated by hand passes
- (B) deny every sleep, also inside loops
  - pro: simplest rule
  - con: blocks good polling; the agent has no way to poll in Bash
- (C) deny only a sleep of 30 s or more
  - pro: very few false denies
  - con: sleep 20 and sleep 25 waits still waste time
Recommended: A, it denies the long blind wait and keeps the poll loop that observes the state
Answer: B (deny every sleep, also inside loops)
Trade-off accepted: blocks good polling; the agent has no way to poll in Bash

### A4: Do we add a wait script that ends as soon as the state is reached?

Context: the agent needs an easy way to wait on a state: CI check runs done (skills/verify/ci.mjs reads them through gh REST), a file to appear, a process to end.
Options considered (the agent's analysis when the question was asked):
- (A) add lib/wait-for/wait-for.mjs: --ci <sha> (all check runs completed), --file <path>, --pid <n>, --cmd '<shell test>', with --timeout; poll every few seconds; the agent runs it in the background or in Monitor
  - pro: ends as soon as the state is reached; one tested tool for all skills
  - con: a new script to keep up
- (B) no script; the hook message shows an until-loop example
  - pro: nothing new to keep up
  - con: each agent writes its own loop; CI wait needs a long gh line
- (C) a script for CI only
  - pro: covers the most common wait
  - con: files and processes still need a hand loop
Recommended: A, CI, files and processes are the three waits seen in skill runs, and one tested tool is cheaper than many hand loops
Answer: A (add lib/wait-for/wait-for.mjs: --ci <sha> (all check runs completed), --file <path>, --pid <n>, --cmd '<shell test>', with --timeout; poll every few seconds; the agent runs it in the background or in Monitor)
Trade-off accepted: a new script to keep up

### A5: What does verify do with a CI check that is not done yet?

Context: skills/verify/ci.mjs:24 fails the item with "not completed: run again when it ends", so the agent guesses a sleep.
Options considered (the agent's analysis when the question was asked):
- (A) keep the fail; the message names the wait command (wait-for.mjs --ci <sha>) to run in the background, then run verify again
  - pro: verify stays fast and does not block
  - con: two steps for the agent
- (B) verify run waits itself until the check ends (upper limit by a new flag)
  - pro: one step
  - con: verify run can block for many minutes in the foreground; one more flag
Recommended: A, verify stays short and the wait happens in the background where the agent is woken at the end
Answer: A (keep the fail; the message names the wait command (wait-for.mjs --ci <sha>) to run in the background, then run verify again)
Trade-off accepted: two steps for the agent

### A6: What replaces "set a reminder" for CI reruns in dev-workflow?

Context: skills/dev-workflow/SKILL.md:97 says to set a reminder for when a rerun should end: a fixed wait by time.
Options considered (the agent's analysis when the question was asked):
- (A) run wait-for.mjs --ci in the background (or subscribe to PR events where the host has them) and start the next rerun when it ends
  - pro: wakes at the real end
  - con: needs the wait script (Q4)
- (B) keep the reminder text
  - pro: no change
  - con: the fixed wait stays
Recommended: A, it is the same fix as Q5 for the same kind of wait
Answer: A (run wait-for.mjs --ci in the background (or subscribe to PR events where the host has them) and start the next rerun when it ends)
Trade-off accepted: needs the wait script (Q4)

### A7: Feature flag and its default?

Context: Nut's flag rules: *_ENABLED=true|false, the skill owns its flag, a bad value is a hard error (flag-naming).
Options considered (the agent's analysis when the question was asked):
- (A) WAIT_GUARD_ENABLED, default true
  - pro: on by default like the other guards; easy to turn off
  - con: a session that really needs a fixed sleep must turn it off
- (B) WAIT_GUARD_ENABLED, default false
  - pro: nothing changes for anyone until they opt in
  - con: Nut's sessions keep losing time unless the flag is set
Recommended: A, the time loss is the problem; the other guards are also on by default
Answer: A (WAIT_GUARD_ENABLED, default true)
Trade-off accepted: a session that really needs a fixed sleep must turn it off

### A8: Is there a way to allow one sleep on purpose?

Context: a real need can exist, for example a rate-limit pause that the API asks for.
Options considered (the agent's analysis when the question was asked):
- (A) no escape in the command; turn the flag off, or use a poll loop that checks the state
  - pro: no way to hide a wait; simple
  - con: a real pause needs a loop or the flag
- (B) allow a sleep with a marker comment `# wait-ok: <reason>` on the same line
  - pro: a real pause is one comment away
  - con: the agent can add the marker to any sleep
Recommended: A, a rate-limit pause can be a loop that checks Retry-After; a marker is easy to misuse
Answer: A (no escape in the command; turn the flag off, or use a poll loop that checks the state)
Trade-off accepted: a real pause needs a loop or the flag

### A9: Backward compatibility and where the hook lives?

Context: hooks/hooks.json lists each guard as its own file; zt-guard.mjs is 900+ lines.
Options considered (the agent's analysis when the question was asked):
- (A) a new file hooks/wait-guard.mjs with its own entry in hooks.json; nothing else changes
  - pro: small, owned by one flag, no change to other guards
  - con: one more hook process per Bash call
- (B) add the check inside zt-guard.mjs
  - pro: no new process
  - con: mixes two jobs; zt-guard runs only in its own mode
Recommended: A, one guard per job like the others, and its flag owns it alone
Answer: A (a new file hooks/wait-guard.mjs with its own entry in hooks.json; nothing else changes)
Trade-off accepted: one more hook process per Bash call

### A10: Non-goals?

Context: from Q1 and Q3
Options considered (the agent's analysis when the question was asked):
- (A) not in scope: test code sleeps, a sleep inside a script file that a command runs, waits in other tools (MCP, Agent), and timeouts that kill a child
  - pro: clear and small
  - con: a hidden sleep in a .sh file passes
- (B) also scan script files that the command runs
  - pro: catches hidden sleeps
  - con: slow and easy to get wrong
Recommended: A, the waste Nut sees is the direct Bash sleep; a scan of files is much more work for rare cases
Answer: A (not in scope: test code sleeps, a sleep inside a script file that a command runs, waits in other tools (MCP, Agent), and timeouts that kill a child)
Trade-off accepted: a hidden sleep in a .sh file passes

### A11: Where do we verify?

Context: the hook reads a JSON payload on stdin, so it runs the same anywhere.
Options considered (the agent's analysis when the question was asked):
- (A) [cloud] hook and wait script runs with real payloads in this container; [ci] CI green
  - pro: no work on Nut's machine
  - con: no real Claude Code session on Nut's machine
- (B) A plus [nut-wsl] one real session on Nut's machine
  - pro: proof in the real tool
  - con: needs Nut's time and machine
Recommended: A, the hook is plain stdin to stdout and the cloud run is the same code; a real run adds little
Answer: A ([cloud] hook and wait script runs with real payloads in this container; [ci] CI green)
Trade-off accepted: no real Claude Code session on Nut's machine

### A12: Test tiers?

Context: other guards have unit tests plus an e2e that runs the hook as a process.
Options considered (the agent's analysis when the question was asked):
- (A) unit (the sleep parser), e2e (the hook and wait script as processes), fuzz (random shell lines never crash the parser)
  - pro: covers the parser edges and the real process
  - con: more tests to write
- (B) unit and e2e, no fuzz
  - pro: less work
  - con: a strange shell line can crash the hook
Recommended: A, a shell parser meets odd input, and a hook crash would block every Bash call
Answer: A (unit (the sleep parser), e2e (the hook and wait script as processes), fuzz (random shell lines never crash the parser))
Trade-off accepted: more tests to write

### A13: Why, outcome and cost of doing nothing?

Context: Nut: work often ends long before the sleep ends. We have no count of sleeps from past sessions here.
Options considered (the agent's analysis when the question was asked):
- (A) metric: fixed sleeps of 2 s or more that run during a skill session; today: not counted (notMeasurable, Nut's report); target: 0, proven by the hook tests. Cost of doing nothing: each wait loses the gap between the real end and the sleep end (for example sleep 300 for CI that ends at 90 s loses 210 s)
  - pro: no extra work to measure
  - con: no baseline number
- (B) first count sleeps in Nut's past transcripts on Nut's machine, then set the target
  - pro: a real baseline
  - con: needs Nut's machine and time
Recommended: A, the target is 0 whatever the baseline, and the hook tests prove 0
Answer: A (metric: fixed sleeps of 2 s or more that run during a skill session; today: not counted (notMeasurable, Nut's report); target: 0, proven by the hook tests. Cost of doing nothing: each wait loses the gap between the real end and the sleep end (for example sleep 300 for CI that ends at 90 s loses 210 s))
Trade-off accepted: no baseline number

### A14: Which paths does the change cover?

Context: from Q2-Q9
Options considered (the agent's analysis when the question was asked):
- (A) hooks/wait-guard*.mjs, hooks/hooks.json, lib/wait-for/**, skills/verify/ci.mjs, skills/verify/SKILL.md, skills/dev-workflow/SKILL.md, rules/tool-discipline.md, rules/enforcers.json, rules/checks/flag-defaults-e2e.mjs, README.md, .claude-plugin/plugin.json
  - pro: all places the change needs
  - con: a long list
- (B) only hooks/** and lib/wait-for/**
  - pro: short
  - con: the verify and workflow text changes are not tied to the ADR
Recommended: A, each file in the list changes in this PR
Answer: A (hooks/wait-guard*.mjs, hooks/hooks.json, lib/wait-for/**, skills/verify/ci.mjs, skills/verify/SKILL.md, skills/dev-workflow/SKILL.md, rules/tool-discipline.md, rules/enforcers.json, rules/checks/flag-defaults-e2e.mjs, README.md, .claude-plugin/plugin.json)
Trade-off accepted: a long list

### A15: How do the test-code sleeps change? (A1 B: "can we use a timeout instead?")

Context: Yes, a timeout is the right tool for a wait. The test sleeps are of 3 kinds. (1) About 20 are a slow child that a timeout kills (`sleep 30` with `--timeout 1`, for example skills/verify/runner.test.mjs:15): the test already ends at the timeout (1 s), not at the sleep end, so they already use a timeout. (2) About 7 make slow work on purpose to measure time (rules/checks/test-time.test.mjs:320 sleep 0.4, skills/paired-agent-tdd/tdd.time.test.mjs:7 sleep 1.2, skills/dev-workflow/workflow.mutation.test.mjs:299 sleep 1.2, skills/paired-agent-tdd/tdd.mut-green.test.mjs:28 sleep 0.5, skills/zero-trust-review/sandbox-run.test.mjs:295 sleep 2 between two outputs, skills/paired-agent-tdd/direct-run.inproc.test.mjs:52,96 sleep 0.1 and 0.2 to split output). (3) Three are a fixed wait for a state: skills/test-quality/blank.test.mjs:161 (100 ms, then check that the process group is gone), skills/test-quality/blank.test.mjs:132 (200 ms to see that no late error comes), skills/test-quality/kill.test.mjs:87 (30 ms so one run ends last).
Options considered (the agent's analysis when the question was asked):
- (A) change only kind 3: poll until the state, with a timeout (blank.test.mjs:161 polls until the group is gone, at most 5 s; blank.test.mjs:132 waits for the hard-kill timer to fire; kill.test.mjs:87 orders the runs with a promise, not 30 ms). Keep kind 1 and kind 2.
  - pro: removes the real fixed waits and their flake risk; the sleeps that are the work itself stay
  - con: small time gain (about 0.3 s)
- (B) A, and also shorten kind 1 and kind 2 (sleep 30 to sleep 5, sleep 1.2 to sleep 0.5)
  - pro: looks like fewer sleeps
  - con: no time gain for kind 1 (the timeout already ends them); a shorter child can end before the timeout and pass for the wrong reason; kind 2 gaps under 1 s are flaky on macOS (rules/flaky-tests.md:10)
Recommended: A, only kind 3 waits for a state; kind 1 and kind 2 sleeps are the work that the test measures or kills
Answer: A (change only kind 3: poll until the state, with a timeout (blank.test.mjs:161 polls until the group is gone, at most 5 s; blank.test.mjs:132 waits for the hard-kill timer to fire; kill.test.mjs:87 orders the runs with a promise, not 30 ms). Keep kind 1 and kind 2.)
Trade-off accepted: small time gain (about 0.3 s)

### A16: A1 B and A10 A disagree. Which one wins?

Context: A10 A listed "test code sleeps" as a non-goal. A1 B puts them in scope.
Options considered (the agent's analysis when the question was asked):
- (A) A1 B wins: drop "test code sleeps" from the non-goals; the other non-goals stay (a sleep inside a script file, waits in other tools, timeouts that kill a child)
  - pro: matches your latest answer
  - con: a little more work (Q15)
- (B) A10 A wins: test code stays out of scope
  - pro: smaller PR
  - con: the three fixed waits in tests stay
Recommended: A, A1 B is your choice for scope, and A10 was written before it
Answer: A (A1 B wins: drop "test code sleeps" from the non-goals; the other non-goals stay (a sleep inside a script file, waits in other tools, timeouts that kill a child))
Trade-off accepted: a little more work (Q15)

### A17: How do we keep new fixed waits out of test code?

Context: rules/flaky-tests.md:6 (rule poll-start) already says "poll, do not wait a fixed time", but rules/enforcers.json:16 says no check enforces it. .ratchet.json counts lines that match a regex, and the count can only go down.
Options considered (the agent's analysis when the question was asked):
- (A) a ratchet entry that counts lines in *.test.mjs with `setTimeout(r, N)` or `sleep(N)` (N >= 10 ms) and no `while` or `for` on the same line; poll-start becomes partial in rules/enforcers.json
  - pro: cheap; stops new fixed waits
  - con: a line check misses a wait split over lines, and can count a legit kind 2 line (the count then holds it)
- (B) the rule text only, as today
  - pro: no new check
  - con: nothing stops a new fixed wait
Recommended: A, it is the same ratchet style the repo already uses, and the count only has to go down
Answer: A (a ratchet entry that counts lines in *.test.mjs with `setTimeout(r, N)` or `sleep(N)` (N >= 10 ms) and no `while` or `for` on the same line; poll-start becomes partial in rules/enforcers.json)
Trade-off accepted: a line check misses a wait split over lines, and can count a legit kind 2 line (the count then holds it)

### A18: Where does polling go now that the hook denies every sleep (A3 B)?

Context: with A3 B the agent cannot write `until ...; do sleep 2; done` in Bash. The Monitor tool runs its own until-loop and wakes the agent when the condition is true. hooks/hooks.json matchers name tools, so a Bash matcher does not see Monitor.
Options considered (the agent's analysis when the question was asked):
- (A) the hook checks Bash only: poll with wait-for.mjs (its loop is in node, no sleep command) or the Monitor tool; the deny message names both
  - pro: Monitor is the observe tool you asked for; wait-for covers hosts with no Monitor
  - con: a Monitor loop can still hold a sleep inside it (but it ends when the state is reached)
- (B) the hook also checks Monitor; a Monitor command must call wait-for.mjs
  - pro: one way to poll everywhere
  - con: more rules; Monitor's own loop is already state-based
Recommended: A, Monitor ends at the state, which is the goal; the waste is only in Bash
Answer: A (the hook checks Bash only: poll with wait-for.mjs (its loop is in node, no sleep command) or the Monitor tool; the deny message names both)
Trade-off accepted: a Monitor loop can still hold a sleep inside it (but it ends when the state is reached)

### A19: Which sleep forms does the hook deny? (A3 B)

Context: a sleep can hide: `cd x && sleep 5`, `sleep 5 &`, `$(sleep 5)`, `bash -c 'sleep 5'`, `timeout 60 sleep 5`, `sleep 0`, or `python -c 'time.sleep(5)'`.
Options considered (the agent's analysis when the question was asked):
- (A) every `sleep` command word the parser can see: after `&&`, `;`, `||`, `|`, `&`, inside `$( )` and backticks, inside a `bash -c` or `sh -c` string, after `timeout`, `nice`, `env`; any number, also `sleep 0`. Not in scope: sleep calls inside another language (`time.sleep`, `setTimeout`)
  - pro: covers the shell forms; no false deny on the word "sleep" in a text or a file name
  - con: `python -c 'time.sleep(5)'` gets through
- (B) A, and also `time.sleep(` and `setTimeout(` inside `-c` and `-e` strings
  - pro: catches more
  - con: a test command that runs inline code with setTimeout gets denied by mistake
Recommended: A, the waste seen is shell sleep; inline code waits are rare and B denies real test commands
Answer: B (A, and also `time.sleep(` and `setTimeout(` inside `-c` and `-e` strings)
Trade-off accepted: a test command that runs inline code with setTimeout gets denied by mistake

### A20: Add the new paths to touches?

Context: Q15 and Q17 add files that Q14 did not list.
Options considered (the agent's analysis when the question was asked):
- (A) Q14 A list plus skills/test-quality/blank.test.mjs, skills/test-quality/kill.test.mjs, .ratchet.json, rules/flaky-tests.md
  - pro: complete
  - con: a longer list
- (B) keep the Q14 A list
  - pro: shorter
  - con: the test and ratchet changes are not tied to this ADR
Recommended: A, each added file changes in this PR
Answer: A (Q14 A list plus skills/test-quality/blank.test.mjs, skills/test-quality/kill.test.mjs, .ratchet.json, rules/flaky-tests.md)
Trade-off accepted: a longer list

### A21: Do you confirm the DoD (16 items)?

Context: dod.mjs check passed; page https://claude.ai/artifact/LwzuvV7SudbbckHZ2GyqEs
Options considered (the agent's analysis when the question was asked):
- (A) approved
  - pro: we move to the concept board
  - con: a later change needs a new answer
- (B) correct items first
  - pro: the DoD matches what you want
  - con: one more round
Recommended: A, every item quotes one of your answers
Answer: approved
Trade-off accepted: none recorded (the answer picks no single option)

### A22: How does wait-guard read the shell command?

Context: hooks/zt-guard.mjs:96 has a full shell parser, parse(src), not exported; it splits a command into segments with quotes removed and $( ) as own segments. It handles heredocs, escapes and arithmetic.
Options considered (the agent's analysis when the question was asked):
- (A) reuse the zt-guard parser: add export to parse(); wait-guard imports it and walks each segment, and parses each bash -c / -c / -e string again
  - pro: one tested parser; no second parser to keep in step
  - con: one word added to zt-guard.mjs; a few ms to load the module on each Bash call
- (B) move parse() into lib/shell-parse/parse.mjs; both guards import it
  - pro: a clean shared module
  - con: a large move inside zt-guard; bigger PR and review
- (C) a small tokenizer of its own in hooks/wait-guard.mjs
  - pro: zt-guard untouched; fast
  - con: a second shell parser; misses forms the zt parser handles
Recommended: A, it reuses a parser that is already tested, for one added word
Answer: A (reuse the zt-guard parser: add export to parse(); wait-guard imports it and walks each segment, and parses each bash -c / -c / -e string again)
Trade-off accepted: one word added to zt-guard.mjs; a few ms to load the module on each Bash call

## Interface

The hook reads the command with the zero-trust parser (A22 A). The wait script holds every poll loop in node, so no shell `sleep` is needed to wait.

```mermaid
flowchart LR
  call[Bash call<br/>PreToolUse payload] --> wg[hooks/wait-guard.mjs<br/>WAIT_GUARD_ENABLED]
  wg --> parse[parse from hooks/zt-guard.mjs<br/>export only, no behavior change]
  parse --> scan[scan: segments + -c / -e strings again]
  scan -->|sleep, time.sleep or setTimeout| deny[deny + next step]
  scan -->|none| allow[allow]
  deny -.-> wf[lib/wait-for/wait-for.mjs]
  ci[skills/verify/ci.mjs<br/>check run not completed] -.why line.-> wf
  dw[dev-workflow SKILL.md<br/>CI reruns] -.-> wf
  wf -->|state reached: exit 0| agent[agent wakes]
  wf -->|--timeout: exit 1| agent
```

### Modules

| Module | Input | Output | Errors |
|---|---|---|---|
| `hooks/zt-guard.mjs` `export function parse(src)` | a shell command | `[{words, redirs, reads, term, scope, fork, first}]`, as today | as today; only the `export` keyword is added (Hooks) |
| `hooks/wait-guard.mjs` `findWaits(command)` | the Bash `command` string | `[{form, text}]`; `form` is `sleep` (a segment whose command word, after `timeout`, `nice`, `env`, `command`, `exec`, `nohup` and their options, is `sleep`), `inline` (`time.sleep(` or `setTimeout(` in the code string after `-c` or `-e`) or `nested` hits from a `bash -c` / `sh -c` / `zsh -c` string parsed again (depth up to 3) | never throws: a parse error returns `[]` (Fuzz) |
| `hooks/wait-guard.mjs` `respond(raw, env)` | the PreToolUse JSON and the environment | `''` (allow) or one JSON line `{hookSpecificOutput: {hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason}}` | a tool other than Bash: `''` (BashOnly); bad JSON: `''`; `WAIT_GUARD_ENABLED` not `true`/`false`/unset: deny with the fix `set WAIT_GUARD_ENABLED to true or false` (Flag) |
| `hooks/wait-guard.mjs` CLI | stdin | stdout of `respond`; always exit 0 | none |
| `lib/wait-for/wait-for.mjs` `waitFor({file, pid, cmd, ci, timeout, every, cwd, gh})` | one state; `timeout` seconds (default 600); `every` seconds between checks (default 2, `--ci` 15) | `{ok: true, state, seconds}` as soon as the state is reached, or `{ok: false, why}` at the timeout | no state or two states: usage error; `--ci` reads `repos/{owner}/{repo}/commits/<sha>/check-runs` through `gh api` (the REST call ci.mjs uses); a check run list that stays empty counts as not done |
| `lib/wait-for/wait-for.mjs` CLI | `--file <path>` \| `--pid <n>` \| `--cmd '<shell test>'` \| `--ci <sha>`, `[--timeout S] [--every S] [--cwd DIR]` | one JSON line | exit 0 reached, 1 timeout, 2 usage, 3 unexpected error |

The deny reason (Next): `wait-guard: a fixed sleep waits after the work ends (ADR 0030). Wait on the state instead: run node <plugin>/lib/wait-for/wait-for.mjs --ci <sha> | --file <path> | --pid <n> | --cmd '<test>' --timeout <s> in the background (Bash run_in_background), or use the Monitor tool with an until-loop. WAIT_GUARD_ENABLED=false turns this check off.` A `# wait-ok` comment changes nothing (NoEscape): comments are not words to the parser.

### Other changes

- `hooks/hooks.json`: one new PreToolUse entry, matcher `Bash`, `node "${CLAUDE_PLUGIN_ROOT}/hooks/wait-guard.mjs"`, timeout 5 (Hooks).
- `skills/verify/ci.mjs`: the why line of a not-completed check run becomes `check run is <status>, not completed: run node <plugin>/lib/wait-for/wait-for.mjs --ci <sha> in the background, then verify run again` (VerifyMsg).
- `skills/dev-workflow/SKILL.md` step 5: CI reruns wait with `wait-for.mjs --ci` in the background or the host's PR events; the reminder text goes (Workflow).
- `skills/test-quality/blank.test.mjs` and `kill.test.mjs`: the 3 fixed waits poll the state with a timeout (TestWaits).
- `.ratchet.json` entry `fixed-wait-in-tests`; `rules/enforcers.json` `flaky-tests/poll-start` becomes `partial`; `rules/tool-discipline.md` gets rule `tool-discipline/no-sleep-wait` (Ratchet).
- README flags table row `WAIT_GUARD_ENABLED`; `rules/checks/flag-defaults-e2e.mjs` `OWNERS.WAIT = 'hooks'` (Flag). Plugin 2.29.0 (PR #99 holds 2.28.0).

## Consequences

Trade-offs we accepted:

- A2: one more node process per Bash call (about 10 ms)
- A3: blocks good polling; the agent has no way to poll in Bash
- A4: a new script to keep up
- A5: two steps for the agent
- A6: needs the wait script (Q4)
- A7: a session that really needs a fixed sleep must turn it off
- A8: a real pause needs a loop or the flag
- A9: one more hook process per Bash call
- A10: a hidden sleep in a .sh file passes
- A11: no real Claude Code session on Nut's machine
- A12: more tests to write
- A13: no baseline number
- A14: a long list
- A15: small time gain (about 0.3 s)
- A16: a little more work (Q15)
- A17: a line check misses a wait split over lines, and can count a legit kind 2 line (the count then holds it)
- A18: a Monitor loop can still hold a sleep inside it (but it ends when the state is reached)
- A19: a test command that runs inline code with setTimeout gets denied by mistake
- A20: a longer list
- A22: one word added to zt-guard.mjs; a few ms to load the module on each Bash call

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:5ef87327016217db -->

- [ ] Deny (happy, fail, edge): with WAIT_GUARD_ENABLED unset or true, hooks/wait-guard.mjs denies a Bash call that has a shell sleep command word anywhere the parser can see: alone, after &&, ;, ||, |, &, inside a loop body, inside $( ) or backticks, inside a bash -c or sh -c string, after timeout, nice or env; any number, also sleep 0 (A19)
- [ ] Inline (happy, fail, edge): it also denies a Bash call whose -c or -e code string (python -c, node -e and the like) has time.sleep( or setTimeout( (A19)
- [ ] NoFalse (happy, fail, edge): a call where sleep is only text is allowed: inside a quoted argument of a command other than bash -c / sh -c / -c / -e (echo "sleep 5", grep sleep, git commit -m "no sleep"), or part of a longer word or a file name (sleepy, sleep.log) (A19)
- [ ] Next (happy, fail, edge): the deny reason names the next step: run lib/wait-for/wait-for.mjs (in the background) or the Monitor tool to wait on the state (A18)
- [ ] BashOnly (happy, fail, edge): the hook checks Bash calls only; a Monitor call or another tool with sleep in its input is allowed (A18)
- [ ] NoEscape (happy, fail, edge): a marker comment such as # wait-ok on the line does not allow a sleep (A8)
- [ ] Flag (happy, fail, edge): WAIT_GUARD_ENABLED=false allows every call; a value other than true or false stops the hook with an error that names the fix; the flag is in the README flags table and its owner in rules/checks/flag-defaults-e2e.mjs (A7)
- [ ] Hooks (happy, fail, edge): hooks/hooks.json has one new PreToolUse entry for hooks/wait-guard.mjs on Bash; the other guards and their tests are unchanged (A9)
- [ ] WaitFor (happy, fail, edge): lib/wait-for/wait-for.mjs waits on --file <path> (exists), --pid <n> (ended), --cmd '<shell test>' (exits 0) or --ci <sha> (every check run on the commit completed); it exits 0 as soon as the state is reached and non-zero with a message at --timeout (A4)
- [ ] VerifyMsg (happy, fail, edge): verify: a ci entry whose check run is not completed still fails, and its why line names wait-for.mjs --ci <sha> to run in the background, then verify run again (A5)
- [ ] Workflow (happy, fail, edge): dev-workflow SKILL.md: for CI reruns the agent runs wait-for.mjs --ci in the background (or PR events where the host has them) and starts the next rerun when it ends; no reminder by time (A6)
- [ ] TestWaits (happy, fail, edge): the 3 fixed waits for a state in skills/test-quality/blank.test.mjs (two) and skills/test-quality/kill.test.mjs (one) wait for the state with a timeout as the upper limit; slow-child and timing sleeps stay (A15)
- [ ] Ratchet (happy, fail, edge): .ratchet.json counts lines in *.test.mjs with a fixed wait (setTimeout(r, N) or sleep(N), N >= 10) and no while or for on the line; the count can only go down; rules/enforcers.json marks flaky-tests/poll-start partial (A17)
- [ ] Fuzz (happy, fail, edge): fuzz: random shell lines never crash the sleep parser (it returns allow or deny) (A12)
- [ ] E2e (happy, fail, edge): e2e: the hook runs as a process with real PreToolUse payloads, and wait-for.mjs runs as a process for file, pid, cmd and timeout (A12)
- [ ] Ci (happy, fail, edge): the pull request CI is green (A11)

- feature flag: WAIT_GUARD_ENABLED, default true (A7)
- backward compat: a new hook file with its own hooks.json entry; no other guard changes; WAIT_GUARD_ENABLED=false restores the old behavior (A9)
- non-goals: a sleep inside a script file that a command runs, waits in other tools (Monitor, MCP, Agent), timeouts that kill a child, slow-child and timing sleeps in tests (A16)
- verify env: [cloud] hook and wait script runs with real payloads in this container; [ci] CI green (A11)
- test tiers: unit, e2e, fuzz (A12)
