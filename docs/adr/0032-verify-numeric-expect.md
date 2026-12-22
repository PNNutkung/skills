---
touches:
  - "skills/verify/**"
  - "docs/verify/verify-numeric-expect.md"
  - ".claude-plugin/plugin.json"
  - "README.md"
dod: verify-numeric-expect
---
# 32. Verify numeric expect

Date: 2026-12-22
Status: Accepted

## Context

### Why

a verify expect is text or a /regex/ and cannot check the size of a number; a KPI tile was 85 times too small and a graph merge lost about 90% of nodes with the right output shape

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| plan entries that can fail on a number out of range | 0 (not possible) | possible with a numeric expect | Field, Bounds |
| plan entries that can fail on a drop against a baseline | 0 (not possible) | possible with dropMaxPercent | Baseline, Change |
| existing plans that change result | - | 0 | Compat |
| issue cases rebuilt as fixtures that fail | 0 of 2 | 2 of 2 | Cases, Real |

### If we do nothing

data, migration, report and count bugs pass verify when the output shape is right

### How we know

- O1 (plan entries that can fail on a number out of range): Field, Bounds in docs/verify/verify-numeric-expect.md
- O2 (plan entries that can fail on a drop against a baseline): Baseline, Change in docs/verify/verify-numeric-expect.md
- O3 (existing plans that change result): Compat in docs/verify/verify-numeric-expect.md
- O4 (issue cases rebuilt as fixtures that fail): Cases, Real in docs/verify/verify-numeric-expect.md

Quoted verbatim from the ticket and the specs this decision rests on:

T1: No flag: a new optional field changes nothing for old plans.
T2: Fuzz: random numbers and formats (`1,234`, `1.2e6`, negative) never crash the parser.

## Decision

### A1: Do we do issue #93 (slim verify SKILL.md) first, or inside this PR?

Context: skills/verify/SKILL.md is 15,762 B; the cap is 16,000 B (rules/checks/skill-size.mjs:23), so 238 B are left. Issue #93 asks to move the image seen and perf sections to a reference file before #88. The numeric expect needs about 600-900 B of new text in SKILL.md, so CI fails without the move.
Options considered (the agent's analysis when the question was asked):
- (A) do #93 inside this PR, as its own first commit (a pure move, no behavior change); the PR closes #88 and #93
  - pro: one PR, one CI round, one retro; the move commit is easy to review alone
  - con: the PR has a refactor next to a feature, which #93 asked to avoid
- (B) a separate small PR for #93 first; start #88 code after it merges
  - pro: each PR has one purpose, as #93 says
  - con: one more PR cycle (CI, review, merge) before #88 can land; #93 alone has no DoD, so it skips the workflow or needs its own
- (C) skip #93; put the numeric expect text in a new reference file only and keep SKILL.md under the cap with a one-line link
  - pro: smallest change
  - con: SKILL.md still has 238 B left minus the link; the next change hits the same wall
Recommended: A, the move is pure text and docs.test.mjs checks the links; a separate commit keeps review clean and saves a full PR cycle
Answer: A (do #93 inside this PR, as its own first commit (a pure move, no behavior change); the PR closes #88 and #93)
Trade-off accepted: the PR has a refactor next to a feature, which #93 asked to avoid

### A2: What shape does the new plan field take?

Context: today an expect is text or /regex/ (skills/verify/expect.mjs:71-77). The issue proposes `"number": {"from": "/total: ([\\d,]+)/", "min": 50000000, "max": 60000000}`. checkPlan does not refuse unknown keys (plan.mjs:62).
Options considered (the agent's analysis when the question was asked):
- (A) a new `number` object next to `expect`: `from` (a /regex/ with one capture group), plus bounds; both `expect` and `number` must hold
  - pro: clear; `expect` stays as it is; easy to lint
  - con: one number per entry; a second number needs a second entry (the command runs again)
- (B) `number` is an object or an array of objects (several numbers from one output)
  - pro: one run checks several numbers (rows and nodes, for example)
  - con: more code and more lint cases now
- (C) put it in the expect string, for example `/total: ([\d,]+)/ in 50e6..60e6`
  - pro: no new field
  - con: a mini language inside a string; hard to lint and to read
Recommended: A, it is what the issue proposes and the smallest contract; an array can be added later without breaking an object
Answer: A (a new `number` object next to `expect`: `from` (a /regex/ with one capture group), plus bounds; both `expect` and `number` must hold)
Trade-off accepted: one number per entry; a second number needs a second entry (the command runs again)

### A3: Which match counts when `from` matches more than once?

Context: judge() reads the whole output (expect.mjs:127-141). A real-run log can keep several runs; for `verdict:` lines only the last one counts (expect.mjs:118-123, retro P7).
Options considered (the agent's analysis when the question was asked):
- (A) the first match
  - pro: simple; matches how a plain regex test works today
  - con: in a log with several runs, an old run's number is checked
- (B) the last match
  - pro: the same rule as `verdict:` lines; the newest run counts
  - con: a report that prints the total first and details after needs a tighter regex
- (C) every match must be inside the bounds
  - pro: strictest; nothing out of range can hide
  - con: a log with an old failed run never passes
Recommended: B, it matches the verdict rule the repo already uses for logs with several runs
Answer: B (the last match)
Trade-off accepted: a report that prints the total first and details after needs a tighter regex

### A4: Which number formats does the parser read?

Context: the issue asks the fuzz test to cover `1,234`, `1.2e6` and negative numbers. The repo has no thousands-separator parser (only \d+ in expect.mjs:22). The KPI case in the issue showed 646,418 and about 55.8M.
Options considered (the agent's analysis when the question was asked):
- (A) optional sign, digits with `,` or `_` between groups of three, optional `.` decimals, optional exponent (`1.2e6`); anything else fails with `why: "<text>" is not a number`
  - pro: covers the formats in the issue; no unit guessing
  - con: `55.8M` needs the regex to capture `55.8` and the bounds in millions
- (B) A plus suffixes K, M, B (thousand, million, billion)
  - pro: reads dashboard numbers as shown
  - con: M can mean million or mega or month; a wrong guess passes a wrong value
- (C) only what JavaScript Number() reads (no separators)
  - pro: no new parser
  - con: `1,234` fails; most report output has separators
Recommended: A, it covers the issue's formats without guessing units; the bounds can be written in the same unit as the capture
Answer: A (optional sign, digits with `,` or `_` between groups of three, optional `.` decimals, optional exponent (`1.2e6`); anything else fails with `why: "<text>" is not a number`)
Trade-off accepted: `55.8M` needs the regex to capture `55.8` and the bounds in millions

### A5: Which absolute bounds are there?

Context: the issue proposes `min` and `max`, and says lint must refuse a numeric expect with no bound.
Options considered (the agent's analysis when the question was asked):
- (A) `min` and/or `max`, both inclusive; at least one bound (absolute or vs baseline) is required
  - pro: simple; exact value is min = max
  - con: no strict less-than (rarely needed)
- (B) A plus `equals`
  - pro: reads better for an exact count
  - con: two ways to say the same thing
Recommended: A, one way to write each check; min = max covers an exact count
Answer: A (`min` and/or `max`, both inclusive; at least one bound (absolute or vs baseline) is required)
Trade-off accepted: no strict less-than (rarely needed)

### A6: Where does the baseline come from?

Context: the issue proposes `baseline: "<command or value>"` and "recorded at open (or given in the plan)". verify `open` records no numbers today (verify.mjs:105-128). perf already has a before side: a `before` command or the same command in a git worktree of `base` (perfrun.mjs:28-33, 74-78).
Options considered (the agent's analysis when the question was asked):
- (A) a number in the plan only (`baseline: 6348`)
  - pro: simple; no extra run
  - con: the agent types it; it can be wrong or made up
- (B) a number, or a command (`baseline: {"run": "<cmd>"}`) whose output is read with the same `from`
  - pro: a live count; works for data that is not in git
  - con: one more command per entry; it can fail
- (C) B plus the same command in a git worktree of a base ref, as perf does
  - pro: compares to the old code with no extra command
  - con: data and services are usually not in git; more code from perfrun
Recommended: B, it covers both cases in the issue; a git base rarely holds the data a count reads
Answer: B (a number, or a command (`baseline: {"run": "<cmd>"}`) whose output is read with the same `from`)
Trade-off accepted: one more command per entry; it can fail

### A7: When does a baseline command run?

Context: the issue says "recorded at open". A migration may change the data before verify runs. perf runs its before side at run time (verify.mjs:364-369).
Options considered (the agent's analysis when the question was asked):
- (A) at `run`, just before the entry's own command
  - pro: simple; the entry's command can do the change itself (migrate then count)
  - con: if the change already happened before verify, the baseline is the new state
- (B) at `verify.mjs open`, saved in the run folder, used at `run`
  - pro: catches a change made between open and run
  - con: verify usually opens after the code change; the order is easy to get wrong
- (C) a new command `verify.mjs baseline --id <id>` the agent runs at the right time; `run` fails the item if none is saved
  - pro: the agent picks the moment; the value is recorded by code, never typed
  - con: one more step to remember
Recommended: A, the entry's command can hold the change (do the change, then count), and it needs no new step; C can come later if a real case needs it
Answer: A (at `run`, just before the entry's own command)
Trade-off accepted: if the change already happened before verify, the baseline is the new state

### A8: Which direction of change does the baseline check?

Context: the issue proposes `dropMaxPercent` only. Its two cases are drops (85 times too small; 90% of nodes lost). A join that duplicates rows makes a count rise.
Options considered (the agent's analysis when the question was asked):
- (A) `dropMaxPercent` only
  - pro: what the issue asks; small
  - con: duplicated rows pass
- (B) `dropMaxPercent` and `riseMaxPercent`, each optional, at least one with a baseline
  - pro: catches loss and duplication
  - con: one more field
- (C) one `changeMaxPercent` for both directions
  - pro: one field
  - con: a growth that is expected (new data) needs a wide limit that also hides drops
Recommended: B, duplication is a common count bug and each side keeps its own limit
Answer: B (`dropMaxPercent` and `riseMaxPercent`, each optional, at least one with a baseline)
Trade-off accepted: one more field

### A9: What happens when the baseline cannot be used?

Context: a percent is not defined when the baseline is 0. A baseline command can exit non-zero, time out or print no match.
Options considered (the agent's analysis when the question was asked):
- (A) fail the item with a why that names the baseline problem (`baseline: exit 1`, `baseline: no match for /.../`, `baseline is 0: percent not defined`)
  - pro: nothing passes without the check
  - con: a flaky baseline command fails the item
- (B) skip the change check, keep the min/max check, add a warning
  - pro: fewer failures
  - con: the drop check silently does nothing
Recommended: A, a silent skip is the failure mode the issue is about
Answer: A: ทำให้ไม่ flaky ได้ไหม?
Trade-off accepted: none recorded (the answer picks no single option)

### A10: How does the plan show where the bounds come from?

Context: the agent writes the bounds in plan.json. The report case: the agent did not think about the expected size. perf entries must give `limiter` and `matters` sentences (perf.mjs:146-176). Issue #92 asks the grill how evidence can be faked: here, a range set wide after seeing the output passes anything.
Options considered (the agent's analysis when the question was asked):
- (A) a required `why` sentence on `number` (for example "3 months at about 600k a day is about 55M"); `plan` refuses a bare word or a missing why, and shows it with the bounds
  - pro: forces the size reasoning the report missed; the reviewer sees it
  - con: one more field
- (B) no note; `plan` prints the bounds and the user reviews them
  - pro: less to write
  - con: nothing makes the agent reason about size
- (C) bounds must quote a DoD item or an answer
  - pro: strongest link to the user
  - con: many sizes are worked out, not quoted; too strict
Recommended: A, it is the same pattern as perf notes and targets the exact gap in the report
Answer: A (a required `why` sentence on `number` (for example "3 months at about 600k a day is about 55M"); `plan` refuses a bare word or a missing why, and shows it with the bounds)
Trade-off accepted: one more field

### A11: Which entries can have `number`?

Context: judge() runs for run entries (verify.mjs:271-292; flag entries run 3 times), remote entries with recorded output (verify.mjs:424-440) and each perf run (perfrun.mjs:86-89). lintExpect runs for run and remote only (plan.mjs:55).
Options considered (the agent's analysis when the question was asked):
- (A) run and remote entries; refuse it on flag and perf entries and on ci and accepted entries
  - pro: covers normal and other-machine output; flag and perf runs are about other things
  - con: a perf run cannot also check a count
- (B) everywhere `judge` runs, including each flag run and each perf run
  - pro: the most uniform
  - con: a flag run with the flag off may print a different number; confusing results
Recommended: A, it matches where expect lint runs today and avoids odd flag-off results
Answer: A: ทำให้ perf run ตรวจจำนวนพร้อมกันได้ด้วย
Trade-off accepted: none recorded (the answer picks no single option)

### A12: What does the verify file show for a number check?

Context: a section has `expect:` (describeExpect, expect.mjs:106-114) and `why:` only on a fail (verify.mjs:294-298).
Options considered (the agent's analysis when the question was asked):
- (A) the `expect:` line also names the check (`number /total: (...)/ in [50,000,000, 60,000,000]; drop <= 5% vs baseline`), and a new `number:` line shows the value found, the baseline and the change in %
  - pro: the value is visible on pass and fail
  - con: one more line per section
- (B) only the `expect:` line, and the number only in `why:` on a fail
  - pro: smaller file
  - con: a pass hides the value
Recommended: A, seeing the value on a pass is the point of the issue
Answer: A (the `expect:` line also names the check (`number /total: (...)/ in [50,000,000, 60,000,000]; drop <= 5% vs baseline`), and a new `number:` line shows the value found, the baseline and the change in %)
Trade-off accepted: one more line per section

### A13: Which plan lint rules refuse a weak or broken number check?

Context: the issue asks lint to refuse a numeric expect with no bound. lintExpect refuses weak expects today (expect.mjs:83-101).
Options considered (the agent's analysis when the question was asked):
- (A) refuse: `from` not a /regex/ or with no capture group; no bound; min > max; a percent limit with no baseline; a baseline with no percent limit; a percent below 0; a bound or baseline that is not a finite number; a missing or bare-word `why`
  - pro: catches every broken shape we know
  - con: many rules to test
- (B) A plus a "weak range" rule (for example min 0 with no max)
  - pro: catches a range that passes almost anything
  - con: false alarms on real checks such as "at least 1 row"
Recommended: A, the why note (Q10) covers weak ranges without false alarms
Answer: A (refuse: `from` not a /regex/ or with no capture group; no bound; min > max; a percent limit with no baseline; a baseline with no percent limit; a percent below 0; a bound or baseline that is not a finite number; a missing or bare-word `why`)
Trade-off accepted: many rules to test

### A14: Is there a feature flag?

Context: the issue says no flag: a new optional field changes nothing for old plans. Nut's rule: each skill owns its flags; ENABLED for toggles (flag-naming). Old plans with no `number` key give the same results.
Options considered (the agent's analysis when the question was asked):
- (A) no flag; the field is opt-in, so old plans are not changed
  - pro: nothing to configure; no dead switch
  - con: no way to turn the check off except removing the field from the plan
- (B) `VERIFY_NUMBER_ENABLED` (default true); false ignores `number` with a warning
  - pro: a quick off switch
  - con: a switch that only weakens checks the agent chose to write
Recommended: A, the field is opt-in, so the plan itself is the switch
Answer: A (no flag; the field is opt-in, so old plans are not changed)
Trade-off accepted: no way to turn the check off except removing the field from the plan

### A15: Should `plan` ask for a number check when a DoD item names a count?

Context: perf has this: with VERIFY_PERF_CHECK_ENABLED, `plan` refuses a DoD item with a wall-time target and no perf entry (perf.mjs:179). A count in prose ("about 6,348 nodes") is harder to spot: ids, versions and years are numbers too.
Options considered (the agent's analysis when the question was asked):
- (A) no; a non-goal for this PR; SKILL.md tells the agent to use `number` for counts and sizes
  - pro: no false alarms; small PR
  - con: the agent can still forget
- (B) yes, with a new flag `VERIFY_NUMBER_CHECK_ENABLED`: an item whose text has a count word plus a number needs a `number` entry or an accepted answer
  - pro: the agent cannot forget
  - con: false alarms on versions and ids; needs its own grill
Recommended: A, detection in prose is noisy; it can be a follow-up issue if the field is used too little
Answer: A (no; a non-goal for this PR; SKILL.md tells the agent to use `number` for counts and sizes)
Trade-off accepted: the agent can still forget

### A16: What are the non-goals?

Context: from Q2-Q15.
Options considered (the agent's analysis when the question was asked):
- (A) not in this PR: units or suffixes (K, M, %); several numbers per entry; a git base worktree baseline; a baseline saved at open; detecting counts in DoD prose; numbers on flag, perf or ci entries; a ratio between two numbers of one output
  - pro: matches the recommended answers above
  - con: each needs its own issue later if wanted
- (B) the same list, but a follow-up issue is opened now for each
  - pro: nothing is forgotten
  - con: issues with no evidence of need
Recommended: A, the retro can open an issue when a real case appears
Answer: A (not in this PR: units or suffixes (K, M, %); several numbers per entry; a git base worktree baseline; a baseline saved at open; detecting counts in DoD prose; numbers on flag, perf or ci entries; a ratio between two numbers of one output)
Trade-off accepted: each needs its own issue later if wanted

### A17: Where do we verify, and with which tests?

Context: verify is pure Node with no OS-specific code (expect.mjs, plan.mjs). #87 used [cloud] for local runs and [ci] for CI green. The issue lists unit tests, a baseline test, a backward compatibility test and fuzz.
Options considered (the agent's analysis when the question was asked):
- (A) [cloud] unit, fuzz, integration (verify.mjs plan and run on a fixture repo) and one real run: a real plan whose command prints the issue's wrong sizes (587 vs 6,348; 646,418 vs 55.8M) and fails, then the right sizes and passes; [ci] CI green
  - pro: covers the issue's tests and the two real bug shapes
  - con: no run on your machine
- (B) A plus one run on your WSL machine [nut-wsl]
  - pro: one more OS
  - con: needs your machine; no OS-specific code to test
Recommended: A, the change has no OS-specific code and CI already covers Ubuntu and macOS
Answer: A ([cloud] unit, fuzz, integration (verify.mjs plan and run on a fixture repo) and one real run: a real plan whose command prints the issue's wrong sizes (587 vs 6,348; 646,418 vs 55.8M) and fails, then the right sizes and passes; [ci] CI green)
Trade-off accepted: no run on your machine

### A18: Do the why, outcome and cost from the issue stand?

Context: the issue: Why = 646,418 vs about 55.8M (85 times) and 587 vs 6,348 nodes, both with the right shape; outcomes: plan entries that can fail on a number out of range 0 -> possible, on a drop 0 -> possible, existing plans that change result -> 0; cost: data, migration, report and count bugs pass verify.
Options considered (the agent's analysis when the question was asked):
- (A) keep them as the issue says
  - pro: already agreed when the issue was filed
  - con: "possible" is a yes/no target, not a number
- (B) keep them, and add: the two issue cases rebuilt as fixtures both fail (2 of 2)
  - pro: a measurable target tied to the real bugs
  - con: one more outcome row
Recommended: B, it turns "possible" into a count we can show in verify
Answer: B (keep them, and add: the two issue cases rebuilt as fixtures both fail (2 of 2))
Trade-off accepted: one more outcome row

### A19: Which paths does the change touch?

Context: from the facts: expect.mjs, plan.mjs, verify.mjs, section.mjs, SKILL.md, a new reference file, README.md flag table (no new flag with Q14 A), tests.
Options considered (the agent's analysis when the question was asked):
- (A) `skills/verify/**`, `docs/verify/verify-numeric-expect.md`, `.claude-plugin/plugin.json`, `README.md`
  - pro: covers code, docs, version bump
  - con: `skills/verify/**` is broad
- (B) only the files listed in the context
  - pro: exact
  - con: a new helper file needs an ADR edit
Recommended: A, the verify folder is one unit and later moves stay covered
Answer: A (`skills/verify/**`, `docs/verify/verify-numeric-expect.md`, `.claude-plugin/plugin.json`, `README.md`)
Trade-off accepted: `skills/verify/**` is broad

### A20: How do we keep the baseline command from being flaky?

Context: A9 "A: ทำให้ไม่ flaky ได้ไหม?" (fail on an unusable baseline, and make it not flaky). A baseline command reads a live system (a database count, an API). It can fail once from a network blip or a timeout. Some failures are not random: a baseline of 0, or text that is not a number, gives the same result every time. The verify perf phase already runs commands many times and lists every failed run (skills/verify/perfrun.mjs:84-89).
Options considered (the agent's analysis when the question was asked):
- (A) retry the baseline command up to 3 tries in total, only on exit not 0, timeout or no match; never retry a 0 baseline or a value that is not a number (same result every time); the section lists every try (`baseline: try 1 exit 1; try 2 6,348`)
  - pro: a blip does not fail the item; a real failure still fails after 3 tries; nothing is hidden
  - con: a slow baseline command can take 3 times as long before the item fails
- (B) A, and keep the first good baseline value in the run folder; `run --only <id>` again reuses it instead of a new read
  - pro: a rerun of the entry needs no second read of a flaky system
  - con: the saved value can be old when the data changed for a good reason; one more file to clear
- (C) no retry; tell the agent in SKILL.md to give a number baseline when the command is flaky
  - pro: simplest; no hidden time cost
  - con: the check still fails by chance, which is what you asked to stop
Recommended: A, it stops chance failures, keeps every try visible and never retries a failure that is the same every time
Answer: A (retry the baseline command up to 3 tries in total, only on exit not 0, timeout or no match; never retry a 0 baseline or a value that is not a number (same result every time); the section lists every try (`baseline: try 1 exit 1; try 2 6,348`))
Trade-off accepted: a slow baseline command can take 3 times as long before the item fails

### A21: How does a perf entry check a number?

Context: A11 "A: ทำให้ perf run ตรวจจำนวนพร้อมกันได้ด้วย" (allow `number` on perf entries too). A perf entry runs one warm-up per side, then N counted runs in ABBA order; each counted run is judged by exit and expect, and a failed run is left out of the timings and fails the item (perfrun.mjs:80-100). With a claim there is a before side (old code or a `before` command).
Options considered (the agent's analysis when the question was asked):
- (A) every counted run on both sides is judged with `number` too (the same judge as today, so a run out of bounds is a failed run and fails the item); the section shows the lowest and highest value per side
  - pro: one rule, the same as expect today; a wrong count on any run fails
  - con: if the old code (before side) was wrong, the entry fails and you need a `before` command or no claim
- (B) only the after side (the new code) is checked; the before side is timed only
  - pro: an old wrong count does not block a fix that is also faster
  - con: two judge rules in perf, more code and tests
- (C) only the last counted run on the after side is checked
  - pro: fewer checks
  - con: a count that changes from run to run can hide
Recommended: A, it reuses the judge every perf run already calls, so the rule stays one rule; a bug in the old code is rare when the work is a speed change
Answer: A (every counted run on both sides is judged with `number` too (the same judge as today, so a run out of bounds is a failed run and fails the item); the section shows the lowest and highest value per side)
Trade-off accepted: if the old code (before side) was wrong, the entry fails and you need a `before` command or no claim

### A22: In a perf entry with a claim, where does the baseline come from?

Context: Q6 B gives `baseline` as a number or a command. A perf claim already runs the old code (a git worktree of `base`) or a `before` command (perfrun.mjs:74-78). That side prints the same count for the old code.
Options considered (the agent's analysis when the question was asked):
- (A) a perf entry with a claim may leave out `baseline`: the before side's counted runs give it; all of them must print the same value (else the item fails with `before side counts differ: 6,348, 6,350`)
  - pro: no extra command; the baseline is the old code's real output
  - con: a before side whose count moves (live data) fails; then give a `baseline` instead
- (B) a perf entry uses `baseline` like a run entry; the before side is only timed
  - pro: one baseline rule for all entries
  - con: the old count is read twice (by the before side and by the baseline command)
Recommended: A, the before side is the natural baseline for a speed change, and the equal-value rule stops a moving count from passing silently
Answer: A (a perf entry with a claim may leave out `baseline`: the before side's counted runs give it; all of them must print the same value (else the item fails with `before side counts differ: 6,348, 6,350`))
Trade-off accepted: a before side whose count moves (live data) fails; then give a `baseline` instead

### A23: The non-goals change: is this list right?

Context: Q16 A listed "numbers on flag, perf or ci entries" as a non-goal. A11 now allows numbers on perf entries.
Options considered (the agent's analysis when the question was asked):
- (A) non-goals: units or suffixes (K, M, %); several numbers per entry; a git base worktree baseline for run entries; a baseline saved at open; detecting counts in DoD prose; numbers on flag and ci entries; a ratio between two numbers of one output
  - pro: matches A11 and Q20-Q22
  - con: none found
- (B) A, and also drop "a git base worktree baseline for run entries" from the list (do it now for run entries too)
  - pro: run and perf entries get the same baseline sources
  - con: more scope; Q6 B chose number or command for run entries
Recommended: A, it only removes perf from the list and keeps Q6 B as you chose it
Answer: A (non-goals: units or suffixes (K, M, %); several numbers per entry; a git base worktree baseline for run entries; a baseline saved at open; detecting counts in DoD prose; numbers on flag and ci entries; a ratio between two numbers of one output)
Trade-off accepted: none found

### A24: Which design do we build the number check with?

Context: judge() is the one place that decides pass or fail for run, remote and perf runs (expect.mjs:127; verify.mjs:274, 437; perfrun.mjs:87). expect.mjs is about 160 lines today. The baseline command needs up to 3 tries (A20) and the perf before side can give the baseline (A22).
Options considered (the agent's analysis when the question was asked):
- (A) new pure number.mjs (parse, lint, check, describe) called by judge; baseline.mjs runs the baseline command with retry
  - pro: one judge path, so run, remote and perf all check the number the same way; pure functions are easy to unit and fuzz test
  - con: two new files and wiring in verify.mjs and perfrun.mjs
- (B) put parse, lint and check inside expect.mjs; baseline loop inside verify.mjs
  - pro: fewer files
  - con: expect.mjs about doubles and mixes text and number rules; the retry loop is harder to test alone
- (C) keep judge as it is; a separate number step after judge in verify.mjs and in perfrun.mjs
  - pro: judge is not touched
  - con: two places check the number, so a caller can forget it; perf needs its own copy
Recommended: A, it keeps one judge path for every kind of run and puts the new rules in small pure files
Answer: A (new pure number.mjs (parse, lint, check, describe) called by judge; baseline.mjs runs the baseline command with retry)
Trade-off accepted: two new files and wiring in verify.mjs and perfrun.mjs

### A25: Do you approve the Interface section of ADR 0032?

Context: docs/adr/0032-verify-numeric-expect.md `## Interface`: new pure number.mjs (parseNumber, lastCapture, lintNumber, checkNumber, describeNumber, sameValues), new baseline.mjs (readBaseline with up to 3 tries, baselineLine), and changes to judge, checkPlan, runLocal, record, runPerf and SKILL.md (move to reference.md).
Options considered (the agent's analysis when the question was asked):
- (A) approve as written
  - pro: TDD can start now
  - con: none found
- (B) change it (say what)
  - pro: the design fits your view
  - con: one more round before TDD
Recommended: A, it follows the board answer A24 and every DoD item has a place in it
Answer: A (approve as written)
Trade-off accepted: none found

### A26: Can a remote entry use a baseline command?

Context: a remote entry runs on another machine and its output is recorded with `verify.mjs record` (verify.mjs:424-440). A baseline command would run on this machine, not on the machine that made the output. The DoD (Kinds) allows number on remote entries but does not say where its baseline comes from.
Options considered (the agent's analysis when the question was asked):
- (A) a remote entry takes a number baseline only; plan refuses `baseline.run` on a remote entry
  - pro: no wrong-machine reads; small
  - con: the user types the remote baseline value
- (B) `record` takes a second file: the baseline command's output from the same machine
  - pro: a live baseline on the remote machine
  - con: more to record by hand; more code
Recommended: A, remote entries are rare and a typed baseline with the why sentence is reviewable
Answer: A (a remote entry takes a number baseline only; plan refuses `baseline.run` on a remote entry)
Trade-off accepted: the user types the remote baseline value

### A27: How do we update issue #88 and #93?

Context: the DoD skill rewrites the linked ticket with the DoD as a checklist (step 6). In #87 we posted a comment that links the ADR instead of a body rewrite (A19 of that thread). #93 is closed by the same PR (A1).
Options considered (the agent's analysis when the question was asked):
- (A) a comment on #88 that links ADR 0032 and lists the 21 items; a comment on #93 that says the move is the first commit of the #88 PR
  - pro: the original issue text stays; quick
  - con: the checklist is in a comment, not the body
- (B) rewrite the #88 body with the DoD checklist (render, ticket-check, your approval of the exact text)
  - pro: the body is the checklist
  - con: one more approval step before TDD
Recommended: A, it worked for #87 and keeps your original issue text
Answer: A (a comment on #88 that links ADR 0032 and lists the 21 items; a comment on #93 that says the move is the first commit of the #88 PR)
Trade-off accepted: the checklist is in a comment, not the body

## Interface

New pure module `skills/verify/number.mjs` (no IO):

| Name | Input | Output | Errors |
|---|---|---|---|
| `parseNumber(text)` | captured text | `{ value }` | `{ error: '"<text>" is not a number' }` for anything but sign, digits with `,`/`_` between groups of three, `.` decimals, exponent |
| `lastCapture(from, output)` | `/regex/flags` string, output | `{ text }` of the last match's group 1, or `null`; `{ text, whole }` when the text is only a part of a longer number (`1` of `1,234`) | - |
| `captureNumber({ text, whole })` | the result above | `{ value }` | `{ error }` when the text is not a number or only a part of one |
| `lintNumber(entry, kind)` | plan entry, its kind | `[error]` (A13 list; refuses more than one capture group and unknown fields; refuses `number` on flag, ci and accepted entries; `baseline.run` on a remote entry) | - |
| `checkNumber(spec, output, { baseline })` | `entry.number`, output, `{ value }` / `{ error }` / undefined | `{ value, why[], line }`; `line` is the `number:` line | never throws |
| `describeNumber(spec)` | `entry.number` | text for the `expect:` line (`number /…/ in [min, max]; drop <= 5% vs baseline`) | - |
| `sameValues(values)` | before-side values of a perf entry | `{ value }` or `{ error: 'before side counts differ: a, b' }` | - |

New module `skills/verify/baseline.mjs`:

| Name | Input | Output | Errors |
|---|---|---|---|
| `readBaseline(spec, { run, cwd, env, timeoutSec })` | `entry.number`, a runner (default `runCommand`) | `{ value, tries: [{ exit, timedOut, text }] }` | `{ error, tries }` after 3 failed tries; a 0 or a non-number baseline returns at once with no retry |
| `baselineLine(result)` | the result above | `baseline: try 1 exit 1; try 2 6,348` | - |

Changed:

- `judge(entry, run, { titles, baseline })` (expect.mjs): when `entry.number` is set, adds `checkNumber`'s why lines; returns `numberLine` too. Every caller (run, remote `record`, each perf run) goes through it.
- `checkPlan` (plan.mjs): calls `lintNumber`; `describeExpect` adds `describeNumber` to the expect line.
- `runLocal` (verify.mjs): a `{run}` baseline is read with `readBaseline` just before the entry's command; the section gets the `number:` and `baseline:` lines (`renderSection` takes them as extra lines, inside the hashed body).
- `record` (verify.mjs): a remote entry takes a number baseline only (no command runs on this machine for another machine's output).
- `runPerf` (perfrun.mjs): a `{run}` or number baseline is read once before the warm-up; with a claim and no baseline, every counted run checks the range, and after the runs `sameValues(before)` gives the baseline for the change limits; the section shows `number: before <min>..<max>; after <min>..<max>`.
- `skills/verify/SKILL.md`: the image seen and perf paragraphs move to `skills/verify/reference.md` (first commit, no behavior change); a short `number` paragraph links there for detail.

```mermaid
flowchart LR
  plan[plan.mjs checkPlan] --> lint[number.mjs lintNumber]
  run[verify.mjs runLocal] --> rb[baseline.mjs readBaseline x3 tries]
  run --> cmd[runner.mjs runCommand]
  rb --> judge[expect.mjs judge]
  cmd --> judge
  rec[verify.mjs record remote] --> judge
  perf[perfrun.mjs runPerf] --> judge
  perf --> same[number.mjs sameValues before side]
  judge --> chk[number.mjs checkNumber]
  judge --> sec[section.mjs renderSection: expect, number, baseline lines]
```

## Summary

A verify plan entry (`run`, `remote` or `perf`) may carry a `number` check. Code reads the last number its `from` regex captures, checks it against inclusive `min`/`max`, and against a baseline with `dropMaxPercent`/`riseMaxPercent`. The baseline is a number, a command run just before the entry (up to 3 tries, only after a non-zero exit, a timeout or no match), or, in a perf entry with a claim, the before side's counted runs. A required `why` sentence says where the expected size comes from. The value is shown in the verify file on pass and on fail. Issue #93 (move the image seen and perf text out of `skills/verify/SKILL.md`) is the first commit of the same pull request. No flag: the field is opt-in.

Example plan entry:

```json
{"id": "Cases", "env": "cloud", "run": "node merge.mjs --count",
 "number": {"from": "/nodes: ([\\d,]+)/", "min": 6000, "baseline": {"run": "node source.mjs --count"}, "dropMaxPercent": 2,
            "why": "the merge keeps every source node; the source has about 6,348"}}
```

## Consequences

Trade-offs we accepted:

- A1: the PR has a refactor next to a feature, which #93 asked to avoid
- A2: one number per entry; a second number needs a second entry (the command runs again)
- A3: a report that prints the total first and details after needs a tighter regex
- A4: `55.8M` needs the regex to capture `55.8` and the bounds in millions
- A5: no strict less-than (rarely needed)
- A6: one more command per entry; it can fail
- A7: if the change already happened before verify, the baseline is the new state
- A8: one more field
- A10: one more field
- A12: one more line per section
- A13: many rules to test
- A14: no way to turn the check off except removing the field from the plan
- A15: the agent can still forget
- A16: each needs its own issue later if wanted
- A17: no run on your machine
- A18: one more outcome row
- A19: `skills/verify/**` is broad
- A20: a slow baseline command can take 3 times as long before the item fails
- A21: if the old code (before side) was wrong, the entry fails and you need a `before` command or no claim
- A22: a before side whose count moves (live data) fails; then give a `baseline` instead
- A23: none found
- A24: two new files and wiring in verify.mjs and perfrun.mjs
- A25: none found
- A26: the user types the remote baseline value
- A27: the checklist is in a comment, not the body

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:037db66215787c73 -->

- [ ] Slim (happy): skills/verify/SKILL.md has at least 2,000 B of room under its cap: the image seen and perf sections move to a reference file linked from SKILL.md, in a first commit with no behavior change; docs.test.mjs link checks pass (A1)
- [ ] Field (happy, fail, edge): a plan entry may have a number object: from (a /regex/ with one capture group), min/max, baseline, dropMaxPercent/riseMaxPercent and why; a run passes only when exit, expect and number all hold (A2)
- [ ] Last (happy, fail, edge): when from matches the output more than once, the last match is the value checked (A3)
- [ ] Parse (happy, fail, edge): the captured text parses with an optional sign, , or _ between groups of three digits, optional . decimals and an optional exponent (1,234 / 1_234 / -2.5 / 1.2e6); any other text fails the item with why naming the text as not a number (A4)
- [ ] Bounds (happy, fail, edge): min and max are inclusive; a value outside them fails the item with a why that names the value and the range; no match for from fails the item (A5)
- [ ] Baseline (happy, fail, edge): baseline is a number or {"run": "<command>"}; a command's output is read with the same from (last match) (A6)
- [ ] BaseTime (happy, fail, edge): a baseline command runs during run, just before the entry's own command (A7)
- [ ] Change (happy, fail, edge): dropMaxPercent fails the item when the value is lower than the baseline by more than that percent; riseMaxPercent fails it when higher by more than that percent; the why names value, baseline and change (A8)
- [ ] BaseFail (happy, fail, edge): an unusable baseline fails the item with a why that names the problem: the command's exit, timeout or no match, a baseline of 0 (percent not defined) or a baseline that is not a number (A9)
- [ ] Retry (happy, fail, edge): a baseline command is tried up to 3 times in total, again only after a non-zero exit, a timeout or no match; a 0 or non-number baseline is not retried; the section lists every try (A20)
- [ ] Why (happy, fail, edge): number needs a why sentence on where the expected size comes from; plan refuses a missing why or a bare word, and prints the why with the bounds (A10)
- [ ] Kinds (happy, fail, edge): number is allowed on run, remote and perf entries; plan refuses it on flag, ci and accepted entries (A11)
- [ ] Remote (happy, fail, edge): a remote entry takes a number baseline only; plan refuses baseline.run on a remote entry, and record checks the recorded output against the number baseline (A26)
- [ ] Perf (happy, fail, edge): in a perf entry every counted run on both sides is judged with number too, so a run out of bounds is a failed run that fails the item; the section shows the lowest and highest value per side (A21)
- [ ] PerfBase (happy, fail, edge): a perf entry with a claim and change limits but no baseline uses the before side's counted runs as the baseline; when they do not all print the same value the item fails with why before side counts differ and the values (A22)
- [ ] Section (happy, fail, edge): the expect: line names the number check (regex, range, change limits) and a number: line shows the value found, and the baseline and change in percent when there is a baseline, on pass and on fail (A12)
- [ ] Lint (happy, fail, edge): plan refuses: from that is not a /regex/ or has no capture group; no bound; min > max; a percent limit with no baseline (outside a perf claim); a baseline with no percent limit; a percent below 0; a bound, baseline or percent that is not a finite number; a missing or bare-word why (A13)
- [ ] Compat (happy, fail, edge): a plan with no number field gives the same plan output and the same results as before this change (T1)
- [ ] Fuzz (happy, edge): random numbers and formats (separators, exponents, signs, junk text) never crash the parser, plan or judge, and never pass a value outside its bounds (T2)
- [ ] Cases (happy, fail, edge): the two issue cases rebuilt as fixtures fail: 646,418 against a range near 55.8M, and 587 nodes against a baseline of 6,348 with a drop limit (A18)
- [ ] Real (happy, fail, edge): one real run in this session: a real plan whose command prints the issue's wrong sizes fails, then with the right sizes passes, through verify.mjs plan and run (A17)
- [ ] Ci (happy): the pull request CI is green on Node 22/24/26 (Ubuntu and macOS) (A17)

- feature flag: no flag: number is an opt-in plan field, so the plan itself is the switch (A14)
- backward compat: plans without number give the same results; no flag (T1)
- non-goals: units or suffixes (K, M, %), several numbers per entry, a git base worktree baseline for run entries, a baseline saved at open, detecting counts in DoD prose, numbers on flag and ci entries, a ratio between two numbers of one output (A23)
- verify env: [cloud] unit, fuzz, integration and one real run with the issue's wrong sizes; [ci] pull request CI green (A17)
- test tiers: unit, fuzz, integration, e2e (A17)
