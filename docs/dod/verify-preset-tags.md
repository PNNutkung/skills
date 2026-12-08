# Definition of Done: verify-preset-tags

Ticket: github PNNutkung/skills#68

| ID | Behavior | Kinds | Source |
|---|---|---|---|
| Tag | in a node --test, pytest -v, vitest or jest preset run, a passing test named only should/when with a // <Id> / <kind> tag (# for python) above it credits that item | happy, fail, edge | ticket PNNutkung/skills#68: "a preset run over a test file whose passing tests carry only should/when names and tags closes each tagged item" |
| NoTag | a passing test with no tag and no id in its name credits no item | happy, fail, edge | ticket PNNutkung/skills#68: "a test with no tag and no id still does not" |
| Files | tags are read from the test files the command names; a command that names none reads every test file git tracks | happy, fail, edge | user A1: "A" to "Q1 Which test files does verify read tags from? (A) the test files the command names; when it names none, every test file git tracks" |
| Copy | skills/verify/tags.mjs and skills/verify/testlines.mjs are byte copies of the paired-agent-tdd files; a rules/checks check fails CI when a copy differs | happy, fail, edge | user A2: "A" to "Q2 How does verify get tags.mjs and testlines.mjs? (A) verify keeps a byte copy and a CI check fails when the copies differ from paired-agent-tdd" |
| Flag | VERIFY_PRESET_TAG_ENABLED (default true): false credits only the id in the name, as before; an invalid value stops every command with exit 2 naming the flag and value; the README flags table lists it | happy, fail, edge | user A3: "A" to "Q3 Flag name and default? (A) VERIFY_PRESET_TAG_ENABLED, default true; false = only the id in the name counts, as today" |
| Bad | a bad tag (unknown id, bad kind, no test under it) credits nothing and is listed in the run JSON warnings with file:line and why | happy, fail, edge | user A4: "C" to "Q4 What does verify do with a bad tag? (C) ignore it (credits nothing) plus a warning list (file:line, why) in the run JSON output" |
| Kind | one passing tagged test of any kind credits the item; verify does not check kinds | happy, fail, edge | user A5: "A" to "Q5 Does verify check the tag kind? (A) no: one passing tagged test of any kind credits the item" |
| Path | a named test file that is missing, unreadable or not js/py is skipped and a warning naming its path goes to stderr and the run JSON warnings | happy, fail, edge | user A8: "A แต่ให้ log warning บอก path ที่ผิด" to "Q8 A named test file is missing, unreadable or not js/py? (A) skip it: no tags from it, no error" |
| Whole | a tagged title credits only when the whole title stands on a pass line (after the pass mark, ' > ' or '::'; then line end, a duration or a pytest [param]); a longer title that starts with it, or a template title with ${}, gives no tag credit | happy, fail, edge | user A7: "A" to "Q7 How must a tagged title match the runner output? (A) whole title, after the pass mark or > or ::, followed by line end, a duration or a pytest [param]" |
| Record | verify.mjs record judges relayed output with tags read from this checkout | happy, fail, edge | user A9: "A" to "Q9 Does record (output from another machine) use tags too? (A) yes: tags come from this checkout" |
| Name | a passing test with the id in its name still credits the item with the flag true or false | happy, fail, edge | user A10: "A" to "Q10 Backward compatibility? (A) the id in the name still credits, with the flag true or false; tags only add credit" |
| Docs | verify SKILL.md and rules/test-naming.md show tests grouped by scenario or flow (describe with tagged it('should ... when ...') tests) and no longer tell agents to put the id in the name; the new tests of this change use that shape | happy, fail, edge | user A18: "(A) ส่วน B แยกเป็น issue ได้" to "Q18 How far does group tests by scenario, no AC1 in names (A10) go? (A) docs only: verify SKILL.md and rules/test-naming.md show describe('<scenario or flow>') with tagged it('should ... when ...') tests; this PR's tests use that shape; no new check" |
| Ci | the pull request CI is green | happy, fail, edge | user A11: "A" to "Q11 Where do we verify? (A) [cloud] verify.mjs run on a fixture repo (node --test and pytest -v with tagged should/when tests); [ci] CI green" |

## Feature flag

VERIFY_PRESET_TAG_ENABLED, default true

Source: user A3: "A" to "Q3 Flag name and default? (A) VERIFY_PRESET_TAG_ENABLED, default true; false = only the id in the name counts, as today"

## Backward compatibility

the id in the name still credits with the flag true or false; plugin 2.21.0, ADR 0024

Source: user A10: "A" to "Q10 Backward compatibility? (A) the id in the name still credits, with the flag true or false; tags only add credit"

## Non-goals

- tags for go test (go keeps the id in the name)
- checking tag kinds in verify
- a CI check that new tests sit inside a describe (separate issue, A18)

Source: user A6: "A" to "Q6 What about go test -v? (A) go keeps the id in the name only; a non-goal, written in SKILL.md"

## Verify environment

[cloud] verify.mjs run on a fixture repo with node --test and pytest -v; [ci] the pull request CI green

Source: user A11: "A" to "Q11 Where do we verify? (A) [cloud] verify.mjs run on a fixture repo (node --test and pytest -v with tagged should/when tests); [ci] CI green"

## Test tiers

- unit
- e2e
- fuzz

Source: user A12: "A" to "Q12 Test tiers? (A) unit, e2e (verify.mjs run on a fixture repo, flag on/off), fuzz (random titles and output lines never credit a wrong id)"
