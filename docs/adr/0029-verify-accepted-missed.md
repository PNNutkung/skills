---
touches:
  - "skills/verify/**"
  - "skills/ticket-writer/**"
  - "skills/definition-of-done/**"
  - "lib/outcome/**"
  - "README.md"
dod: verify-accepted-missed
---
# 29. Verify accepted missed

Date: 2026-12-17
Status: Accepted

## Context

### Why

the verify Outcomes table reads met when a proving item was accepted because its target was missed, so it disagrees with the PR description and the only fix is a hand note outside the hashed block

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| Outcome rows that print met while a proving item is an acceptance of a missed target | 1 of 2 outcomes in the run above | 0 | Table, PrTable, E2e |

### If we do nothing

a reader of the verify file sees met and treats a missed key result as delivered; the only repair is a hand-written note next to a generated table that says the opposite

### How we know

- O1 (Outcome rows that print met while a proving item is an acceptance of a missed target): Table, PrTable, E2e in docs/verify/verify-accepted-missed.md

Quoted verbatim from the ticket and the specs this decision rests on:

T1: an outcome whose only non-passing item was accepted because it has no command still renders `met`
T2: an outcome with one passing item and one item accepted as missed renders `not met (accepted)`

## Decision

### A1: How does verify know that an accepted item missed its target?

Context: an accepted plan entry is only {"id","env","accepted":"A6"} (skills/verify/plan.mjs:23,45); verify.mjs:352 writes result: accepted A6 and never reads why. The issue proposes missed: true, or reading the answer text.
Options considered (the agent's analysis when the question was asked):
- (A) a new boolean key on the accepted entry: {"accepted": "A6", "missed": true}
  - pro: explicit; easy to check in plan; no text parsing
  - con: the agent must remember to set it (see Q2)
- (B) read the answer text for words like missed or not met
  - pro: no new key
  - con: fragile: answers are short ("A") or in Thai; a wrong guess flips the result silently
- (C) a second key instead of accepted: {"acceptedMissed": "A6"}
  - pro: one key says both things
  - con: every reader of accepted (plan.mjs, perf.mjs, seen.mjs, verify.mjs) needs a second name
Recommended: A, it is what the issue proposes and the only option with no guessing; Q2 closes the "forgot to set it" gap
Answer: A (a new boolean key on the accepted entry: {"accepted": "A6", "missed": true})
Trade-off accepted: the agent must remember to set it (see Q2)

### A2: Must every accepted entry say missed true or false?

Context: the bug came from a silent default: the agent accepted LessCpu (docs/verify/ci-cap-58.md:5) and the table said met. plan.json lives in the verify run folder, not in git, so a stricter plan check breaks no committed file.
Options considered (the agent's analysis when the question was asked):
- (A) optional: no key means missed false (met, as today)
  - pro: no change for plans in progress
  - con: an agent can forget it again, and the table says met
- (B) required on every accepted entry: plan refuses an accepted entry with no missed true/false and names the fix
  - pro: the agent must decide each time; the default can never hide a miss
  - con: a plan made before this change must add the key before its next run
- (C) required only on an accepted entry whose DoD item has a target (a time, a number); optional elsewhere
  - pro: less work for plain no-command items
  - con: needs a target detector (only wall time exists today, perf.mjs timeTargets); a number target in words is missed
Recommended: B, it is one simple rule, and the only cost is one key in a short-lived run file
Answer: B (required on every accepted entry: plan refuses an accepted entry with no missed true/false and names the fix)
Trade-off accepted: a plan made before this change must add the key before its next run

### A3: What does the item's own section show for a missed acceptance?

Context: every reader takes the item result from the result: line: section.mjs:104, dodcheck.mjs:352-364 (RESULT_RE keeps the first word), branch-summary/why-sources.mjs:249. The line is inside the sha256 marker.
Options considered (the agent's analysis when the question was asked):
- (A) on the result line: result: accepted A6 (target missed)
  - pro: one line holds the truth; old readers still see "accepted" as the first word
  - con: readers that need the difference must read past the first word
- (B) a new line under result: missed: true
  - pro: result line stays as it is
  - con: two lines to read; a reader that skips the new line still says met
Recommended: A, every reader already parses the result line, so one regex change in each gives the same answer everywhere
Answer: A (on the result line: result: accepted A6 (target missed))
Trade-off accepted: readers that need the difference must read past the first word

### A4: Which tables must say not met (accepted)?

Context: the met rule exists twice: skills/verify/section.mjs:107-111 (verify Outcomes table) and skills/ticket-writer/why.mjs:122-133 (dod.mjs render --pr, the PR body table). branch-summary only copies the verify table's Result cell (why-sources.mjs:265+).
Options considered (the agent's analysis when the question was asked):
- (A) both copies: verify table and ticket-writer outcomeResults (with dodcheck verifyResults reading the new result line); branch-summary needs no change
  - pro: one rule everywhere; the disagreement in the issue cannot happen
  - con: touches 3 skills (verify, ticket-writer, definition-of-done)
- (B) verify table only
  - pro: smallest change
  - con: dod.mjs render --pr still prints met for the same outcome
Recommended: A, the issue's harm is two documents that disagree; only A removes it
Answer: A (both copies: verify table and ticket-writer outcomeResults (with dodcheck verifyResults reading the new result line); branch-summary needs no change)
Trade-off accepted: touches 3 skills (verify, ticket-writer, definition-of-done)

### A5: What wins when an outcome's items mix results?

Context: today: any fail -> not met; all pass or accepted -> met; else not run (section.mjs:107-111).
Options considered (the agent's analysis when the question was asked):
- (A) fail -> not met; else any missed acceptance -> not met (accepted); else all pass or accepted -> met; else not run
  - pro: a miss is known even when another item has not run yet, so the table never says not run for a known miss
  - con: an outcome with an item not run shows not met (accepted) before all items ran
- (B) fail -> not met; else any item not run -> not run; else any missed -> not met (accepted); else met
  - pro: not met (accepted) only shows when the whole outcome ran
  - con: a known miss hides behind not run
Recommended: A, a missed target already decides the outcome, so waiting adds nothing
Answer: A (fail -> not met; else any missed acceptance -> not met (accepted); else all pass or accepted -> met; else not run)
Trade-off accepted: an outcome with an item not run shows not met (accepted) before all items ran

### A6: Feature flag?

Context: Nut's rule: each skill owns its flags; a bug fix in a report label had no flag before (#75, ADR 0023).
Options considered (the agent's analysis when the question was asked):
- (A) no flag: this is a bug fix of a wrong label
  - pro: no new flag to test and document
  - con: no way to get the old label back
- (B) VERIFY_ACCEPTED_MISSED_ENABLED, default true (and a matching flag in ticket-writer)
  - pro: the old behavior can come back
  - con: two flags for one label; the old label is the bug
Recommended: A, nobody needs the wrong label back, and Q2's plan rule has a clear fix message
Answer: A (no flag: this is a bug fix of a wrong label)
Trade-off accepted: no way to get the old label back

### A7: Backward compatibility?

Context: old verify files hold result: accepted A6 with no "(target missed)" (docs/verify/ci-cap-58.md:11). Old PR bodies were rendered from them.
Options considered (the agent's analysis when the question was asked):
- (A) old verify files keep reading met (no rewrite); an old plan with no missed key gets a plan error with the fix (from Q2 B); readers accept both old and new result lines
  - pro: old docs stay byte for byte; one clear error for old plans
  - con: docs/verify/ci-cap-58.md keeps its wrong met row with its hand note
- (B) as A, and also fix docs/verify/ci-cap-58.md by rerunning verify on it
  - pro: the known wrong row is gone
  - con: that run's plan and environment are gone; a hand edit breaks the hash
Recommended: A, the old file has an honest hand note, and its run cannot be repeated
Answer: A (old verify files keep reading met (no rewrite); an old plan with no missed key gets a plan error with the fix (from Q2 B); readers accept both old and new result lines)
Trade-off accepted: docs/verify/ci-cap-58.md keeps its wrong met row with its hand note

### A8: Non-goals?

Context: the issue's proposal is narrow.
Options considered (the agent's analysis when the question was asked):
- (A) no text parsing of answers; no new perf logic; no change to the met rule for pass/fail; no rewrite of old verify files; no number target detector
  - pro: small, clear scope
  - con: none for this issue
- (B) also add a target detector so plan can suggest missed: true
  - pro: helps the agent
  - con: more code; Q2 B already forces the decision
Recommended: A, Q2 B already removes the silent default
Answer: A (no text parsing of answers; no new perf logic; no change to the met rule for pass/fail; no rewrite of old verify files; no number target detector)
Trade-off accepted: none for this issue

### A9: Where do we verify?

Context: verify skill and dev-workflow need booked env names (skills/dev-workflow/SKILL.md step 1).
Options considered (the agent's analysis when the question was asked):
- (A) [cloud] unit + e2e in this cloud container (verify.mjs run on a fixture repo with 2 outcomes, one with a missed acceptance; dod.mjs render --pr on it); [ci] CI green on Ubuntu + macOS
  - pro: all in reach; matches the issue's How we know
  - con: no run on your own machine
- (B) as A plus one run on your WSL
  - pro: a real machine
  - con: needs your time; the change is pure text logic
Recommended: A, the change is pure logic and the e2e runs the real CLI on a real fixture
Answer: A ([cloud] unit + e2e in this cloud container (verify.mjs run on a fixture repo with 2 outcomes, one with a missed acceptance; dod.mjs render --pr on it); [ci] CI green on Ubuntu + macOS)
Trade-off accepted: no run on your own machine

### A10: Test tiers?

Context: Nut's workflow step 4: unit, integration, e2e, fuzz.
Options considered (the agent's analysis when the question was asked):
- (A) unit (section, why.mjs outcomeResults, dodcheck verifyResults, plan check), e2e (verify.mjs plan + run on a fixture; dod.mjs render --pr reads it), fuzz (random mixes of item results always give one of the 4 labels and follow Q5)
  - pro: covers every reader and the CLI flow
  - con: a few more test files
- (B) unit + e2e, no fuzz
  - pro: less work
  - con: the mix rule (Q5) has many combinations; fuzz finds a gap cheaply
Recommended: A, the mix rule is a small pure function, and fuzz on it is cheap
Answer: A (unit (section, why.mjs outcomeResults, dodcheck verifyResults, plan check), e2e (verify.mjs plan + run on a fixture; dod.mjs render --pr reads it), fuzz (random mixes of item results always give one of the 4 labels and follow Q5))
Trade-off accepted: a few more test files

### A11: Expected outcome and cost of inaction: take them from the issue?

Context: ticket #98: metric "Outcome rows that print met while a proving item is an acceptance of a missed target", today 1 (the real run), target 0; cost: a reader treats a missed key result as delivered.
Options considered (the agent's analysis when the question was asked):
- (A) take them from the issue as written; the outcome is proven by the section, outcomeResults and e2e items
  - pro: already stated by you in the ticket
  - con: none
- (B) change the metric or the target
  - pro: you can sharpen it
  - con: more back and forth
Recommended: A, the issue states them clearly
Answer: A (take them from the issue as written; the outcome is proven by the section, outcomeResults and e2e items)
Trade-off accepted: none

### A12: Which paths does the change cover (touches)?

Context: the fix touches verify, ticket-writer and definition-of-done (Q4 A).
Options considered (the agent's analysis when the question was asked):
- (A) skills/verify/**, skills/ticket-writer/**, skills/definition-of-done/**, README.md
  - pro: matches Q4 A
  - con: none
- (B) skills/verify/** only
  - pro: matches Q4 B
  - con: misses two changed skills
Recommended: A, it follows Q4 A
Answer: A (skills/verify/**, skills/ticket-writer/**, skills/definition-of-done/**, README.md)
Trade-off accepted: none

### A13: Where does the outcome rule live (concept board)?

Context: the met rule is copied in skills/verify/section.mjs:107-111 and skills/ticket-writer/why.mjs:122-133; each skill can be installed alone (verify loads lib/review-page only with try/catch, verify.mjs:34).
Options considered (the agent's analysis when the question was asked):
- (A) two copies of the same 4-label rule, and a fuzz test that runs both on random mixes and requires the same label
  - pro: each skill still works alone; small diff
  - con: the rule exists twice; only the test keeps them equal
- (B) dod.mjs render --pr copies the Result cells of the verify Outcomes table instead of computing them
  - pro: one place computes the label
  - con: render --pr then needs the verify table; a verify file with no table (old ADR) gives no results
- (C) one shared module (lib/outcome.mjs) that both skills import
  - pro: one copy of the rule
  - con: verify and ticket-writer can no longer be installed alone without lib/
Recommended: A, it keeps every skill standalone and the fuzz item (Fuzz) already pins both copies to one answer
Answer: C (one shared module (lib/outcome.mjs) that both skills import)
Trade-off accepted: verify and ticket-writer can no longer be installed alone without lib/

## Interface

One shared module, `lib/outcome/outcome.mjs` (A13 C), owns the item states and the 4-label outcome rule. verify and ticket-writer import it by a relative path, the way verify reads `lib/review-page` (`verify.mjs:34`), but as a hard import: the rule has no fallback copy. A13 was chosen on a card after Nut asked "why duplicate? can we reuse?".

```mermaid
flowchart LR
  plan[plan.json<br/>accepted + missed] --> chk[verify plan.mjs checkPlan<br/>missed required on accepted]
  chk --> run[verify.mjs run<br/>acceptedLine]
  run --> md[docs/verify/slug.md<br/>result: accepted A6 target missed]
  md --> sec[verify section.mjs<br/>outcomesSection]
  md --> vs[dodcheck verifyStates]
  vs --> why[ticket-writer why.mjs<br/>outcomeResults]
  why --> pr[dod.mjs render --pr]
  lib[lib/outcome/outcome.mjs<br/>itemState, outcomeLabel, acceptedLine] -.-> run
  lib -.-> sec
  lib -.-> vs
  lib -.-> why
  md --> bs[branch-summary<br/>unchanged: copies the Result cell]
```

### lib/outcome/outcome.mjs (new, pure, no I/O)

| Name | Input | Output | Errors |
|---|---|---|---|
| `LABEL` | - | `{met: 'met', notMet: 'not met', notMetAccepted: 'not met (accepted)', notRun: 'not run'}` | - |
| `MISSED_NOTE` | - | `'(target missed)'` | - |
| `acceptedLine(answerId, missed)` | `A<n>`, boolean | `accepted A6` or `accepted A6 (target missed)` | - |
| `itemState(result)` | the text after `result:` (or a bare word such as `accepted`), any case, extra spaces | `pass`, `fail`, `accepted`, `missed` (accepted with the note at the end), or `null` (missing, `open`, `waiting`, anything else) | never throws |
| `outcomeLabel(states)` | an array of item states (one per proving item, `null` for no result) | a `LABEL` value: any `fail` -> not met; else any `missed` -> not met (accepted); else a non-empty array of only `pass`/`accepted` -> met; else not run (A5) | never throws |

### Changed callers

| Skill | Name | Change |
|---|---|---|
| verify | `plan.mjs` `checkPlan` | an `accepted` entry needs `missed: true` or `missed: false`; else the error `<id>: an accepted entry needs missed: true (the target was missed) or missed: false (no command to run)` (A2 B) |
| verify | `verify.mjs` run, accept kind | writes `result: ${acceptedLine(e.accepted, e.missed)}` |
| verify | `section.mjs` `outcomesSection` | the Result cell is `outcomeLabel(ids.map(id => itemState(results[id])))` |
| ticket-writer | `why.mjs` `outcomeResults(outcomes, itemResults)` | values may be states or whole result texts; each goes through `itemState`, then `outcomeLabel` |
| definition-of-done | `dodcheck.mjs` new `verifyStates(md)` | `{itemId: state}` from the `result:` lines (fences skipped, as `verifyResults`); `dod.mjs render --pr` passes it to `outcomeResults` |
| definition-of-done | `dodcheck.mjs` `verifyResults(md)` | unchanged: branch-summary keeps reading `accepted` for both kinds (A4: branch-summary needs no change) |

Old result lines (`result: accepted A6`) give state `accepted`, so old files still read met (A7). Docs: verify SKILL.md (Kinds and Outcomes lines), README note; plugin version and the next ADR number are taken at lock from main and open pull requests.

## Consequences

Trade-offs we accepted:

- A1: the agent must remember to set it (see Q2)
- A2: a plan made before this change must add the key before its next run
- A3: readers that need the difference must read past the first word
- A4: touches 3 skills (verify, ticket-writer, definition-of-done)
- A5: an outcome with an item not run shows not met (accepted) before all items ran
- A6: no way to get the old label back
- A7: docs/verify/ci-cap-58.md keeps its wrong met row with its hand note
- A8: none for this issue
- A9: no run on your own machine
- A10: a few more test files
- A11: none
- A12: none
- A13: verify and ticket-writer can no longer be installed alone without lib/

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:6ad2179c344d431d -->

- [ ] Missed (happy, fail, edge): verify.mjs run writes result: accepted <A-id> (target missed) for a plan entry with accepted and missed: true (A3)
- [ ] NoMiss (happy, fail, edge): an accepted entry with missed: false writes result: accepted <A-id> as today, and an outcome whose only non-passing item is that entry renders met (T1)
- [ ] Required (happy, fail, edge): verify.mjs plan refuses (exit 1) an accepted entry with no missed key, or with a missed value that is not true or false, and the error names the fix (add missed: true or false) (A2)
- [ ] Table (happy, fail, edge): the verify Outcomes table renders not met (accepted) for an outcome with one passing item and one item accepted as missed (T2)
- [ ] Order (happy, fail, edge): one outcome's result: any fail gives not met; else any missed acceptance gives not met (accepted); else every item pass or accepted gives met; else not run (A5)
- [ ] PrTable (happy, fail, edge): dod.mjs render --pr reads result: accepted <A-id> (target missed) from docs/verify/<slug>.md and its outcome table shows not met (accepted) for that outcome, the same as the verify table (A4)
- [ ] OldLine (happy, fail, edge): an old result line result: accepted <A-id> (no missed note) still counts as met in the verify table and in dod.mjs render --pr (A7)
- [ ] Fuzz (happy, fail, edge): for random mixes of pass, fail, accepted, accepted-missed and missing results, the verify table and ticket-writer outcomeResults give the same label, always one of met, not met, not met (accepted), not run, and follow the Order rule (A10)
- [ ] E2e (happy, fail, edge): on a fixture repo with 2 outcomes (one proven by a pass and an item accepted as missed, one by a pass and an item accepted with missed: false), verify.mjs plan and run write not met (accepted) and met, and dod.mjs render --pr shows the same two results (A9)
- [ ] Ci (happy, fail, edge): the pull request CI is green on Ubuntu and macOS (A9)

- feature flag: none: a bug fix of a wrong label (A6)
- backward compat: old verify files are not rewritten and still read met; an old plan.json with an accepted entry and no missed key gets a plan error that names the fix; readers accept old and new result lines (A7)
- non-goals: no text parsing of answers, no new perf logic, no change to the met rule for pass and fail, no rewrite of old verify files, no number target detector (A8)
- verify env: [cloud] unit and e2e in the cloud container (verify.mjs on a fixture repo, dod.mjs render --pr on it); [ci] the pull request CI green on Ubuntu and macOS (A9)
- test tiers: unit, e2e, fuzz (A10)
