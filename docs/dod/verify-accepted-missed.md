# Definition of Done: verify-accepted-missed

Ticket: github PNNutkung/skills#98

| ID | Behavior | Kinds | Source |
|---|---|---|---|
| Missed | verify.mjs run writes result: accepted <A-id> (target missed) for a plan entry with accepted and missed: true | happy, fail, edge | user A3: "A" to "Q3 What does the item's own section show for a missed acceptance? (A) on the result line: result: accepted A6 (target missed)" |
| NoMiss | an accepted entry with missed: false writes result: accepted <A-id> as today, and an outcome whose only non-passing item is that entry renders met | happy, fail, edge | ticket PNNutkung/skills#98: "an outcome whose only non-passing item was accepted because it has no command still renders `met`" |
| Required | verify.mjs plan refuses (exit 1) an accepted entry with no missed key, or with a missed value that is not true or false, and the error names the fix (add missed: true or false) | happy, fail, edge | user A2: "B" to "Q2 Must every accepted entry say missed true or false? (B) required on every accepted entry: plan refuses an accepted entry with no missed true/false and names the fix" |
| Table | the verify Outcomes table renders not met (accepted) for an outcome with one passing item and one item accepted as missed | happy, fail, edge | ticket PNNutkung/skills#98: "an outcome with one passing item and one item accepted as missed renders `not met (accepted)`" |
| Order | one outcome's result: any fail gives not met; else any missed acceptance gives not met (accepted); else every item pass or accepted gives met; else not run | happy, fail, edge | user A5: "A" to "Q5 What wins when an outcome's items mix results? (A) fail -> not met; else any missed acceptance -> not met (accepted); else all pass or accepted -> met; else not run" |
| PrTable | dod.mjs render --pr reads result: accepted <A-id> (target missed) from docs/verify/<slug>.md and its outcome table shows not met (accepted) for that outcome, the same as the verify table | happy, fail, edge | user A4: "A" to "Q4 Which tables must say not met (accepted)? (A) both copies: verify table and ticket-writer outcomeResults (with dodcheck verifyResults reading the new result line); branch-summary needs no change" |
| OldLine | an old result line result: accepted <A-id> (no missed note) still counts as met in the verify table and in dod.mjs render --pr | happy, fail, edge | user A7: "A" to "Q7 Backward compatibility? (A) old verify files keep reading met (no rewrite); an old plan with no missed key gets a plan error with the fix (from Q2 B); readers accept both old and new result lines" |
| Fuzz | for random mixes of pass, fail, accepted, accepted-missed and missing results, the verify table and ticket-writer outcomeResults give the same label, always one of met, not met, not met (accepted), not run, and follow the Order rule | happy, fail, edge | user A10: "A" to "Q10 Test tiers? (A) unit (section, why.mjs outcomeResults, dodcheck verifyResults, plan check), e2e (verify.mjs plan + run on a fixture; dod.mjs render --pr reads it), fuzz (random mixes of item results always give one of the 4 labels and follow Q5)" |
| E2e | on a fixture repo with 2 outcomes (one proven by a pass and an item accepted as missed, one by a pass and an item accepted with missed: false), verify.mjs plan and run write not met (accepted) and met, and dod.mjs render --pr shows the same two results | happy, fail, edge | user A9: "A" to "Q9 Where do we verify? (A) [cloud] unit + e2e in this cloud container (verify.mjs run on a fixture repo with 2 outcomes, one with a missed acceptance; dod.mjs render --pr on it); [ci] CI green on Ubuntu + macOS" |
| Ci | the pull request CI is green on Ubuntu and macOS | happy, fail, edge | user A9: "A" to "Q9 Where do we verify? (A) [cloud] unit + e2e in this cloud container (verify.mjs run on a fixture repo with 2 outcomes, one with a missed acceptance; dod.mjs render --pr on it); [ci] CI green on Ubuntu + macOS" |

## Feature flag

none: a bug fix of a wrong label

Source: user A6: "A" to "Q6 Feature flag? (A) no flag: this is a bug fix of a wrong label"

## Backward compatibility

old verify files are not rewritten and still read met; an old plan.json with an accepted entry and no missed key gets a plan error that names the fix; readers accept old and new result lines

Source: user A7: "A" to "Q7 Backward compatibility? (A) old verify files keep reading met (no rewrite); an old plan with no missed key gets a plan error with the fix (from Q2 B); readers accept both old and new result lines"

## Non-goals

- no text parsing of answers
- no new perf logic
- no change to the met rule for pass and fail
- no rewrite of old verify files
- no number target detector

Source: user A8: "A" to "Q8 Non-goals? (A) no text parsing of answers; no new perf logic; no change to the met rule for pass/fail; no rewrite of old verify files; no number target detector"

## Verify environment

[cloud] unit and e2e in the cloud container (verify.mjs on a fixture repo, dod.mjs render --pr on it); [ci] the pull request CI green on Ubuntu and macOS

Source: user A9: "A" to "Q9 Where do we verify? (A) [cloud] unit + e2e in this cloud container (verify.mjs run on a fixture repo with 2 outcomes, one with a missed acceptance; dod.mjs render --pr on it); [ci] CI green on Ubuntu + macOS"

## Test tiers

- unit
- e2e
- fuzz

Source: user A10: "A" to "Q10 Test tiers? (A) unit (section, why.mjs outcomeResults, dodcheck verifyResults, plan check), e2e (verify.mjs plan + run on a fixture; dod.mjs render --pr reads it), fuzz (random mixes of item results always give one of the 4 labels and follow Q5)"
