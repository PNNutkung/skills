---
touches:
  - "skills/verify/**"
  - "README.md"
  - "docs/adr/**"
  - ".claude-plugin/plugin.json"
  - "rules/checks/flag-defaults-e2e.mjs"
dod: verify-perf
---
# 14. Verify perf

Date: 2026-12-01
Status: Accepted

## Context

### Why

this repo makes many speed claims (PR #22, #24, #34, #37) and nothing checks how a number was measured: how many runs, the spread, or errors; a claim from one lucky run can pass review

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| Perf claims in docs/verify with run count, median and range | 0 rules (free text) | every DoD item with a wall-time target | TimeItems, PerfKind, TargetMedian |
| Gaps smaller than run-to-run range reported as a pass | possible | 0: written as "no measurable difference" | MannWhitney, OneSided, Claim |

### If we do nothing

speed-ups may be noise: we can merge a change for a gain that does not exist, and miss a slowdown

### How we know

- O1 (Perf claims in docs/verify with run count, median and range): TimeItems, PerfKind, TargetMedian in docs/verify/verify-perf.md
- O2 (Gaps smaller than run-to-run range reported as a pass): MannWhitney, OneSided, Claim in docs/verify/verify-perf.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

The verify skill (ADR 0009) runs each planned command once and judges its exit code and output. It measures no time (`skills/verify/runner.mjs` returns the timeout, not a duration). `definition-of-done` already asks for a measured CPU floor before a wall-time target (`DOD_TIME_FLOOR_CHECK_ENABLED`), but nothing checks the claim after the work is done. The idea comes from pstack's `benchmark-checklist` (issue #45).

## Decision

In short:

- A plan entry may carry `perf`: a `target` (seconds; the median must be at or below it), a comparison `claim` (`faster` or `notSlower`), or both (A1, A6). The comparison's before side is a git worktree of a base ref in the run folder (default: merge-base with the default branch), or a `before` command when the plan names one (A2).
- `verify.mjs run` keeps one command. It runs the other entries in parallel as today, then the perf entries one at a time: one warm-up run per side, then the counted runs in ABBA order (before, after, after, before, ...) so neither side always runs second (A9, A10, A21, A22).
- Counted runs per side: `VERIFY_PERF_RUNS_MIN` (default 5, at least 3); an entry may ask for more with `runs` (A3). A run with the wrong exit code or an expect that does not match fails the item and is left out of the timings (A7).
- A difference is measurable only when the exact one-sided Mann-Whitney U test, in the claim's direction, gives p below `VERIFY_PERF_P_MAX` (default 0.05) (A4, A15, A16). `faster` passes only then. `notSlower` fails only when the after side is measurably slower. The result stays `pass` or `fail`, so the dev-workflow gate does not change; a `perf:` line says "faster by", "slower by" or "no measurable difference" (A5). No minimum gain: the gap is shown in seconds and percent (A18).
- `plan` refuses: a perf entry with no target and no claim; one without `limiter` and `matters` text (A8); a run count that cannot reach the p limit, naming the count that can (A17); and, while `VERIFY_PERF_CHECK_ENABLED` is `true` (default), a DoD item whose text sets a wall-time target without a perf entry or an accepted answer (A11, A12).
- The statistics live in a new pure module, `skills/verify/perf.mjs` (median, range, exact U distribution, smallest reachable p, verdict). The run loop, the worktree and the section lines are thin IO around it (A21).

How the answers were read:

- A13 listed "statistical tests" as a non-goal, but A4 chose Mann-Whitney U. The non-goal reads "statistical tests other than the one-sided Mann-Whitney U" (shown to Nut with the DoD, A19).
- An independent review (2026-12-01) found gaps that the answers did not cover. The fixes keep every answer:
  - Runs per side are capped at 50 (`perf.runs` and `VERIFY_PERF_RUNS_MIN`), so a huge count cannot hang `plan` or `run`.
  - When `VERIFY_PERF_P_MAX` is 0.5 or more, both one-sided p can be below it; the smaller p names the direction.
  - An entry cannot have both `flag` and `perf`, so the three flag runs always happen (ADR 0009 A15). `before` and `base` need a `claim`.
  - `close` removes worktrees that a killed run left in the run folder, and verify no longer runs a repo-wide `git worktree prune`.
- Retro P6 (Nut, 2026-12-01): A11 now also needs the perf entry of a wall-time item to have a `target` at or below that time; a claim alone no longer satisfies it.

Plan entry and section, as on the concept board:

```json
{"id": "PerfSuite", "env": "cloud", "run": "node rules/checks/run-tests.mjs",
 "perf": {"claim": "faster", "base": "origin/main", "target": 80, "runs": 5,
          "limiter": "the slowest test file on 4 cores", "matters": "CI and every local full run wait for the suite"}}
```

```
perf: faster by 21.4 s (22.1 %), p = 0.004 (Mann-Whitney U, one-sided, 5 + 5 runs)
before: median 96.8 s, min 95.1 s, max 99.0 s, runs 5, errors 0, warm-up: 1
after: median 75.4 s, min 74.2 s, max 77.9 s, runs 5, errors 0, warm-up: 1
```

### A1: What does a perf entry check?

Context: issue #45 asks for both "N times per side, alternated" (a comparison) and "every DoD item with a wall-time target" (an absolute target such as "<= 80 s"). skills/verify/plan.mjs:5 knows run/ci/remote/accepted kinds only; skills/verify/runner.mjs:15 measures no time.
Options considered (the agent's analysis when the question was asked):
- (A) both in one entry: an optional target (median <= N s) and an optional before/after comparison; at least one of them
  - pro: covers both kinds of claim in the repo (PR #24 "<= 80 s", PR #37 "faster than main")
  - con: more fields to validate and test
- (B) target only: N runs, median <= target
  - pro: small and simple
  - con: "X is faster" claims stay unchecked
- (C) comparison only: before vs after, alternated
  - pro: catches noise in speed-up claims
  - con: a DoD target like "<= 80 s" needs a second path
Recommended: A, the repo makes both kinds of claim
Answer: A (both in one entry: an optional target (median <= N s) and an optional before/after comparison; at least one of them)
Trade-off accepted: more fields to validate and test

### A2: Where does the "before" side come from in a comparison?

Context: verify runs every command with bash -c in the repo root (skills/verify/runner.mjs:18). The verify guard allows no repo writes outside docs/verify/, so verify cannot switch branches in the work tree.
Options considered (the agent's analysis when the question was asked):
- (A) verify adds a git worktree of a base ref (default: merge-base with the default branch) in the run folder, and runs the same command there
  - pro: both sides run the same command, so the comparison is fair
  - pro: the work tree is not touched
  - con: a command that needs a build or install must do it itself in the worktree (more time)
- (B) the plan gives a second command for the "before" side
  - pro: any setup is possible (another flag value, another binary)
  - con: the agent can pick an unfair "before" command
- (C) both: base ref by default, a second command when the plan names one
  - pro: fair default, flexible when needed
  - con: two paths to test
Recommended: C, fair default and still flexible (for example "flag off vs flag on")
Answer: C (both: base ref by default, a second command when the plan names one)
Trade-off accepted: two paths to test

### A3: How many runs per side, and what is the flag?

Context: pstack asks for at least 5 runs per side. Flag rule (Nut, 2026-11-22): self-explanatory names, _MAX with unlimited for limits; each skill owns its flags (skills/verify/flags.mjs:6).
Options considered (the agent's analysis when the question was asked):
- (A) VERIFY_PERF_RUNS_MIN, default 5, a whole number 3 or more; a plan entry may ask for more with runs, never fewer
  - pro: the name says it is a minimum
  - pro: a team can raise it for noisy machines
  - con: one more flag
- (B) fixed at 5 in code, a plan entry may ask for more; no flag
  - pro: no new flag
  - con: no way to raise the floor for everyone
- (C) VERIFY_PERF_RUNS, an exact count
  - pro: simple
  - con: a plan cannot ask for more runs on one slow item
Recommended: A, matches the flag rules and pstack's 5
Answer: A (VERIFY_PERF_RUNS_MIN, default 5, a whole number 3 or more; a plan entry may ask for more with runs, never fewer)
Trade-off accepted: one more flag

### A4: When is a difference "measurable"?

Context: issue #45: "a gap smaller than the run-to-run range is written as no measurable difference". No median or range helper exists in the repo today.
Options considered (the agent's analysis when the question was asked):
- (A) only when the two ranges (min to max) do not overlap
  - pro: simple, easy to read in the file, no statistics
  - pro: strict: noise cannot pass
  - con: a real but small gain with one outlier run reads as "no measurable difference"
- (B) when the gap between medians is larger than the wider range of the two sides
  - pro: this is the issue text word for word
  - con: nearly the same as A, harder to explain
- (C) a statistical test (Mann-Whitney U, p < 0.05)
  - pro: a standard method, handles outliers
  - con: the rule is hard to read in the file
Recommended: A, strict and readable; the file shows both ranges
Answer: C (a statistical test (Mann-Whitney U, p < 0.05))
Trade-off accepted: the rule is hard to read in the file

### A5: What does a comparison claim, and how is it judged?

Context: dev-workflow's gate accepts only result: pass or accepted A<n> (skills/dev-workflow/check.mjs:132-137); fail keeps the gate shut.
Options considered (the agent's analysis when the question was asked):
- (A) the entry says faster or notSlower; result stays pass or fail; a perf: line in the section says "faster by X s (median)" or "no measurable difference"
  - pro: the dev-workflow gate does not change
  - pro: "no measurable difference" on a faster claim fails with a clear why
  - con: no third state for "unclear"
- (B) a new result word inconclusive
  - pro: the file shows the third state directly
  - con: the gate and its tests change
Recommended: A, keeps the gate as it is (backward compatible)
Answer: A (the entry says faster or notSlower; result stays pass or fail; a perf: line in the section says "faster by X s (median)" or "no measurable difference")
Trade-off accepted: no third state for "unclear"

### A6: Which number must meet a target like "<= 80 s"?

Context: rules/performance.md reports medians and ranges; CI caps are per run (rules/checks/test-time.mjs:62-71).
Options considered (the agent's analysis when the question was asked):
- (A) the median
  - pro: one slow outlier does not fail the item
  - con: half the runs may be over the target
- (B) every run (the max)
  - pro: strict, like the CI cap
  - con: one noisy run fails the item
Recommended: A, the section still shows the max
Answer: A (the median)
Trade-off accepted: half the runs may be over the target

### A7: What happens when a perf run fails (non-zero exit or the expect does not match)?

Context: pstack asks "did it error" and "did the work really happen". verify already judges exit and expect per run (skills/verify/expect.mjs:96).
Options considered (the agent's analysis when the question was asked):
- (A) any failed run fails the item; the section counts errors; failed runs are not in the timings
  - pro: a fast crash cannot pass as a speed-up
  - con: one flaky run means a rerun
- (B) drop failed runs and run again, up to N extra
  - pro: more tolerant of flakes
  - con: hides a flaky command
Recommended: A, an error is a finding
Answer: A (any failed run fails the item; the section counts errors; failed runs are not in the timings)
Trade-off accepted: one flaky run means a rerun

### A8: What about the questions that code cannot check (what limits it, does it matter end to end)?

Context: issue #45 proposal 3: these go into the plan as text; verify.mjs refuses an empty answer.
Options considered (the agent's analysis when the question was asked):
- (A) the perf entry needs limiter and matters text (not empty, not a bare word); both go into the section
  - pro: the reader sees why the number matters
  - con: the agent can still write weak text
- (B) no text questions; code checks only
  - pro: less to write
  - con: the file shows a number without context
Recommended: A, as the issue proposes
Answer: A (the perf entry needs limiter and matters text (not empty, not a bare word); both go into the section)
Trade-off accepted: the agent can still write weak text

### A9: Do perf runs run in parallel with other items?

Context: verify runs local entries in a pool of availableParallelism() (skills/verify/verify.mjs:259). Nut prefers full CPU when it lowers wall time (2026-11-23).
Options considered (the agent's analysis when the question was asked):
- (A) perf entries run one at a time, after all other entries end; sides alternate A, B, A, B
  - pro: no noise from other work, the numbers are trustworthy
  - con: verify takes longer
- (B) run beside the other entries
  - pro: shorter wall time
  - con: the numbers carry noise from the other work, which defeats the check
Recommended: A, here correctness beats speed
Answer: A (perf entries run one at a time, after all other entries end; sides alternate A, B, A, B)
Trade-off accepted: verify takes longer

### A10: Warm-up runs?

Context: the first run often pays for a cold disk cache or a JIT.
Options considered (the agent's analysis when the question was asked):
- (A) one warm-up run per side, not counted, shown as "warm-up: 1"
  - pro: less bias against the side that runs first
  - con: one more run per side
- (B) no warm-up
  - pro: faster
  - con: the first side pays the cold cache
Recommended: A
Answer: A (one warm-up run per side, not counted, shown as "warm-up: 1")
Trade-off accepted: one more run per side

### A11: Must every DoD item with a wall-time target have a perf entry?

Context: definition-of-done finds a wall-time target in item text (skills/definition-of-done/dodcheck.mjs:188) and asks for timeFloor, but the ADR does not keep timeFloor (definition-of-done/adr.mjs:111-114 writes id, kinds, text, source), so verify cannot tell a speed target from a limit such as a timeout.
Options considered (the agent's analysis when the question was asked):
- (A) yes: plan refuses an item whose text sets a wall-time target unless its entry is perf, or accepted with the user's answer (for a limit such as a timeout)
  - pro: meets the issue target "every DoD item with a wall-time target"
  - con: a timeout item needs one answer from the user
- (B) no: perf is optional, the agent chooses
  - pro: nothing to refuse
  - con: a lucky single run can still pass a speed item
Recommended: A, this is the issue's main goal
Answer: A (yes: plan refuses an item whose text sets a wall-time target unless its entry is perf, or accepted with the user's answer (for a limit such as a timeout))
Trade-off accepted: a timeout item needs one answer from the user

### A12: What does VERIFY_PERF_CHECK_ENABLED turn on, and what is its default?

Context: issue #45 names the flag and leaves the default to the grill. VERIFY_GUARD_ENABLED and WORKFLOW_GUARD_ENABLED default to true.
Options considered (the agent's analysis when the question was asked):
- (A) it turns on only the Q11 refusal; perf entries always work; default true
  - pro: new work is checked at once
  - pro: false is an escape for an old plan with a time item
  - con: a rerun of an old plan with a time item is refused until it gets a perf entry
- (B) same scope, default false (opt-in)
  - pro: nothing old changes
  - con: the check runs only for people who know the flag
- (C) it turns the whole perf kind on and off
  - pro: one switch for everything
  - con: off means a plan with perf entries stops working
Recommended: A, a refusal is the point; false keeps the old behavior
Answer: A (it turns on only the Q11 refusal; perf entries always work; default true)
Trade-off accepted: a rerun of an old plan with a time item is refused until it gets a perf entry

### A13: Non-goals, verify environment, test tiers and touched paths?

Context: ADR 0009 (verify skill) used [cloud] plus [ci]; the CI matrix is Node 22/24/26 on Ubuntu and macOS, with and without asdf.
Options considered (the agent's analysis when the question was asked):
- (A) non-goals: CPU, memory or other metrics (wall time only), statistical tests, comparing two machines, perf runs in CI jobs; verify env: [cloud] e2e on a fixture repo plus dogfood on this ADR, [ci] CI green; tiers: unit, fuzz, integration, e2e; touches: skills/verify/**, README.md, docs/adr/**, .claude-plugin/plugin.json, rules/checks/flag-defaults-e2e.mjs
  - pro: same shape as ADR 0009
  - con: no run on Nut's own machine
- (B) as A, plus one run on Nut's machine (WSL or Mac)
  - pro: real noise from a real laptop
  - con: needs Nut's time and a connected device
Recommended: A, the fixture makes noise on purpose (sleep commands), so the cloud is enough
Answer: A (non-goals: CPU, memory or other metrics (wall time only), statistical tests, comparing two machines, perf runs in CI jobs; verify env: [cloud] e2e on a fixture repo plus dogfood on this ADR, [ci] CI green; tiers: unit, fuzz, integration, e2e; touches: skills/verify/**, README.md, docs/adr/**, .claude-plugin/plugin.json, rules/checks/flag-defaults-e2e.mjs)
Trade-off accepted: no run on Nut's own machine

### A14: Why, expected outcome and cost of inaction?

Context: issue #45 already states them: Why (speed claims in PR #22, #24, #34, #37 with no check of method), outcome table (perf claims with run count, median and range: 0 -> every DoD item with a wall-time target; gaps inside the range reported as a pass: possible -> 0), cost (a change merged for a gain that does not exist, a slowdown missed).
Options considered (the agent's analysis when the question was asked):
- (A) use the issue text as it is
  - pro: already written and reviewed
  - con: none
- (B) change it
  - pro: Nut can sharpen the target
  - con: one more round
Recommended: A
Answer: A (use the issue text as it is)
Trade-off accepted: none

### A15: One-sided or two-sided Mann-Whitney U test?

Context: A4 chose Mann-Whitney U. A5 chose claims faster or notSlower, so each claim has a direction.
Options considered (the agent's analysis when the question was asked):
- (A) one-sided in the claim's direction: faster passes when the after side is lower with p below the limit; notSlower fails only when the after side is higher with p below the limit
  - pro: matches the claim exactly
  - pro: reaches significance with fewer runs (5+5: smallest p = 1/252 = 0.004)
  - con: a change in the other direction is only shown, not tested
- (B) two-sided always
  - pro: one rule for every claim
  - con: needs more runs for the same p (5+5: smallest p = 0.008)
Recommended: A, the claim already says the direction
Answer: A (one-sided in the claim's direction: faster passes when the after side is lower with p below the limit; notSlower fails only when the after side is higher with p below the limit)
Trade-off accepted: a change in the other direction is only shown, not tested

### A16: What p limit, and is it a flag?

Context: flag rule (2026-11-22): limits use _MAX; each skill owns its flags.
Options considered (the agent's analysis when the question was asked):
- (A) 0.05, fixed in code
  - pro: no new flag
  - con: a team cannot make it stricter
- (B) VERIFY_PERF_P_MAX, default 0.05, a number above 0 and below 1
  - pro: a team can make it stricter (0.01)
  - con: one more flag to test
- (C) 0.01, fixed in code
  - pro: fewer false speed-ups
  - con: needs more runs to pass (5+5 one-sided still can: 0.004)
Recommended: B, default 0.05 and a strict team can lower it
Answer: B (VERIFY_PERF_P_MAX, default 0.05, a number above 0 and below 1)
Trade-off accepted: one more flag to test

### A17: What if the run count can never reach the p limit?

Context: A3 allows VERIFY_PERF_RUNS_MIN down to 3. With 3+3 runs the smallest one-sided p is 1/20 = 0.05, so a faster claim can never pass at 0.05; two-sided 3+3 is 0.1.
Options considered (the agent's analysis when the question was asked):
- (A) code computes the smallest p for the planned runs and refuses the plan (or the flag value) when it cannot go below the limit, naming the run count that can
  - pro: no run is wasted on a check that cannot pass
  - pro: works for any p limit
  - con: one more rule to explain
- (B) raise the VERIFY_PERF_RUNS_MIN floor to 5, keep the p limit check out
  - pro: simple
  - con: a stricter p limit (0.001) can still be impossible at 5 runs
Recommended: A
Answer: A (code computes the smallest p for the planned runs and refuses the plan (or the flag value) when it cannot go below the limit, naming the run count that can)
Trade-off accepted: one more rule to explain

### A18: Must a significant gain also be large enough?

Context: with many runs a 1 % gain can be significant. The issue asks only "measurable".
Options considered (the agent's analysis when the question was asked):
- (A) no minimum size; the section shows the median gap in s and %
  - pro: a real gain is a real gain; the reader judges the size from the matters text (A8)
  - con: a tiny gain passes as faster
- (B) a minimum gap flag, for example VERIFY_PERF_GAIN_MIN in %
  - pro: tiny gains do not pass
  - con: one more flag, and the right % differs per item
Recommended: A
Answer: A (no minimum size; the section shows the median gap in s and %)
Trade-off accepted: a tiny gain passes as faster

### A19: Is the DoD right?

Context: dod.mjs check passes with 18 items (verify-perf.md). One wording change: A13 listed "statistical tests" as a non-goal, but A4 chose Mann-Whitney U, so the non-goal now reads "statistical tests other than the one-sided Mann-Whitney U".
Options considered (the agent's analysis when the question was asked):
- (A) approve as written
  - pro: design can start now
  - con: none
- (B) correct items first
  - pro: the DoD matches Nut exactly
  - con: one more round
Recommended: A
Answer: A (approve as written)
Trade-off accepted: none

### A20: Update issue #45 with the DoD?

Context: the work is linked to issue #45; definition-of-done step 6 rewrites the linked ticket with the DoD as a checklist and keeps every original sentence.
Options considered (the agent's analysis when the question was asked):
- (A) render the new issue text, show it to Nut, post only after Nut approves it
  - pro: the issue shows the agreed DoD and later ticks
  - con: one more approval step
- (B) leave the issue as it is; the ADR and PR carry the DoD
  - pro: less work
  - con: the issue and the DoD drift apart
Recommended: A
Answer: A (render the new issue text, show it to Nut, post only after Nut approves it)
Trade-off accepted: one more approval step

### A21: Which design for the perf entry?

Context: concept board (board.json); verify.mjs run today runs all local entries in one pool (skills/verify/verify.mjs:259).
Options considered (the agent's analysis when the question was asked):
- (A) pure stats module + a serial perf phase inside verify.mjs run
  - pro: one command as today; guard and snapshot rules unchanged
  - pro: stats are pure functions, easy to unit and fuzz test
  - con: verify.mjs run grows a second phase
- (B) a separate verify.mjs perf command
  - pro: run stays as it is; a long benchmark can be rerun alone
  - con: two commands; more CLI and guard surface
- (C) a bench.mjs wrapper in run:, judged by the normal expect
  - pro: smallest change to verify core
  - con: plan text can fake the wrapper output; Serial, Reachable and TimeItems still need plan changes
Recommended: A
Answer: A (pure stats module + a serial perf phase inside verify.mjs run)
Trade-off accepted: verify.mjs run grows a second phase

### A22: Change the run order from before-after pairs to before-after-after-before?

Context: CI on macOS node 24 (PR #54, 4a15eca) judged two equal commands faster at p < 0.001: with ABAB the after side always ran second, and all 7 after runs were quicker.
Options considered (the agent's analysis when the question was asked):
- (A) ABBA order (balanced): before, after, after, before, ...
  - pro: each side runs first equally often, so order effects cancel
  - con: the Serial DoD text changes
- (B) keep ABAB, loosen the test
  - pro: the DoD stays as it is
  - con: a faster claim can pass on order bias alone
Recommended: A, the side that always ran second got the edge
Answer: A (ABBA order (balanced): before, after, after, before, ...)
Trade-off accepted: the Serial DoD text changes

## Consequences

Trade-offs we accepted:

- A1: more fields to validate and test
- A2: two paths to test
- A3: one more flag
- A4: the rule is hard to read in the file
- A5: no third state for "unclear"
- A6: half the runs may be over the target
- A7: one flaky run means a rerun
- A8: the agent can still write weak text
- A9: verify takes longer
- A10: one more run per side
- A11: a timeout item needs one answer from the user
- A12: a rerun of an old plan with a time item is refused until it gets a perf entry
- A13: no run on Nut's own machine
- A14: none
- A15: a change in the other direction is only shown, not tested
- A16: one more flag to test
- A17: one more rule to explain
- A18: a tiny gain passes as faster
- A19: none
- A20: one more approval step
- A21: verify.mjs run grows a second phase
- A22: the Serial DoD text changes

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:7d07330c25d87c62 -->

- [ ] PerfKind (happy, fail, edge): a verify plan entry with perf runs one command several times and checks a target (the median at or below a time), a before-after comparison, or both; an entry with neither is refused (A1)
- [ ] BaseSide (happy, fail, edge): the before side of a comparison is, by default, a git worktree of a base ref (default: merge-base with the default branch) in the run folder, running the same command; the plan may name a second before command instead; the work tree is never touched (A2)
- [ ] RunsMin (happy, fail, edge): VERIFY_PERF_RUNS_MIN (whole number, 3 or more, default 5) sets the counted runs per side; an entry may ask for more with runs, and plan refuses fewer (A3)
- [ ] MannWhitney (happy, fail, edge): a before-after difference counts as measurable only when the exact Mann-Whitney U test gives p below the p limit; otherwise the section says no measurable difference (A4)
- [ ] OneSided (happy, fail, edge): the test is one-sided in the claim direction: faster passes only when the after side is lower with p below the limit; notSlower fails only when the after side is higher with p below the limit (A15)
- [ ] Claim (happy, fail, edge): a comparison entry claims faster or notSlower; result stays pass or fail; a perf: line in the section says faster by the median gap, slower by the median gap, or no measurable difference; a faster claim with no measurable difference fails with a why line (A5)
- [ ] TargetMedian (happy, fail, edge): a target is met when the median of the counted runs is at or below it; the section shows runs, median, min and max for each side (A6)
- [ ] RunErrors (happy, fail, edge): a perf run with the wrong exit code or an expect that does not match fails the item; the section shows the error count; failed runs are left out of the timings (A7)
- [ ] Notes (happy, fail, edge): a perf entry needs limiter and matters text (not empty, not a bare word); plan refuses it otherwise; both are written into the section (A8)
- [ ] Serial (happy, fail, edge): perf entries run one at a time after every other entry has ended; after one warm-up pair, their counted runs go in ABBA order (before, after, after, before, ...) so neither side always runs second (A22)
- [ ] Warmup (happy, fail, edge): each side gets one warm-up run that is not counted; the section shows warm-up: 1 (A10)
- [ ] TimeItems (happy, fail, edge): plan refuses a DoD item whose text sets a wall-time target (the definition-of-done pattern) unless its entry is perf, or accepted with the user's answer (A11)
- [ ] CheckFlag (happy, fail, edge): VERIFY_PERF_CHECK_ENABLED (true or false, default true) turns on only the TimeItems refusal; perf entries work with either value; an invalid value stops every command with exit 2 naming the flag (A12)
- [ ] PMax (happy, fail, edge): VERIFY_PERF_P_MAX (a number above 0 and below 1, default 0.05) is the p limit; an invalid value stops every command with exit 2 naming the flag (A16)
- [ ] Reachable (happy, fail, edge): plan refuses a perf comparison whose run counts cannot give a p below the limit (and names the smallest run count that can); the same check refuses a VERIFY_PERF_RUNS_MIN and VERIFY_PERF_P_MAX pair that can never pass (A17)
- [ ] GainShown (happy, fail, edge): a comparison has no minimum gain; the section shows the median gap in seconds and as a percent of the before median (A18)
- [ ] Compat (happy, fail, edge): a plan with no perf entry and no DoD item with a wall-time target runs and writes the same sections as before; with VERIFY_PERF_CHECK_ENABLED=false a plan with such an item runs as before (A12)
- [ ] Docs (happy): verify SKILL.md documents the perf entry and its rules; the README and SKILL.md flag tables list the three new flags; the plugin version is bumped (A13)

- feature flag: VERIFY_PERF_CHECK_ENABLED (true|false, default true: the time-item refusal only), VERIFY_PERF_RUNS_MIN (whole number >= 3, default 5), VERIFY_PERF_P_MAX (0 < p < 1, default 0.05); all owned by verify (A12)
- backward compat: plans without perf entries run as today; the dev-workflow gate and the section format for other entries do not change; VERIFY_PERF_CHECK_ENABLED=false lets an old plan with a time item run as before (A12)
- non-goals: CPU, memory or other metrics (wall time only), statistical tests other than the one-sided Mann-Whitney U, comparing two machines, perf runs inside CI jobs (A13)
- verify env: [cloud] e2e on a fixture repo in the cloud container plus a dogfood run on this ADR; [ci] CI green (A13)
- test tiers: unit, fuzz, integration, e2e (A13)
