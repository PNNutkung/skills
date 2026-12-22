# Definition of Done: question-page

| ID | Behavior | Kinds | Source |
|---|---|---|---|
| Move | lib/review-page (page.mjs, page.css, page.tw.css, build-css.mjs and its 3 test files) moves to skills/review-page with git mv; the code inside is unchanged except paths; lib/review-page no longer exists | happy, fail, edge | user A1: "A" to "Q1 What becomes the new skill? (A) move the whole renderer into a new skill (skills/review-page) with a questions command; the other skills import ../review-page/page.mjs; lib/review-page goes away" |
| Skill | skills/review-page/SKILL.md has name review-page and a description that says it renders review documents and question pages as HTML for the other skills; rules/checks/skill-size.mjs passes | happy, fail, edge | user A2: "A" to "Q2 What is the skill name? (A) review-page" |
| Imports | the 7 scripts (definition-of-done/dod.mjs, dev-workflow/workflow.mjs, qa-sweep/findings.mjs, retro/retro.mjs, verify/verify.mjs, zero-trust-review/report-page.mjs, branch-summary/build-report.mjs) import ../review-page/page.mjs; when it is missing, pageWarning says the review-page skill is not installed and names the install line npx skills add PNNutkung/skills --skill review-page | happy, fail, edge | user A1: "A" to "Q1 What becomes the new skill? (A) move the whole renderer into a new skill (skills/review-page) with a questions command; the other skills import ../review-page/page.mjs; lib/review-page goes away" |
| NoLib | a CI check fails with the file and line when a tracked file imports or names lib/review-page, except docs/adr and docs/verify (records of past decisions and runs, never rewritten) | happy, fail, edge | user A7: "A" to "Q7 What about old paths? (A) remove lib/review-page; a CI check fails if any file still imports it" |
| NpxAlone | an e2e test copies only skills/definition-of-done and skills/review-page into an empty skills folder, as the skills CLI does, and dod.mjs questions writes questions.html there; the same copy without review-page gives the pageWarning with the install line | happy, fail, edge | user A9: "A" to "Q9 Why do this and what do we measure? (A) outcome: skills needed for a question page 2 -> 1; pages on npx installs 0 of 7 scripts -> 7 of 7; cost of inaction: threads keep making pages by hand and npx users get no pages" |
| Same | every page the 7 scripts wrote before the move is byte for byte the same after it, for the existing fixtures (the existing review-html e2e tests pass with only path changes) | happy, fail, edge | user A16: "B" to "Q16 One PR or two? (B) PR 1: move lib to skills/review-page with no behavior change; PR 2: the new features (Q3, Q11-Q15)" |
| Docs | README (install table, flags table text), plugin.json description and version, ADR index and the rules that name lib/review-page point to skills/review-page; ADR 0025 and 0026 keep their text and get a note that ADR 0031 moved the code | happy, fail, edge | user A16: "B" to "Q16 One PR or two? (B) PR 1: move lib to skills/review-page with no behavior change; PR 2: the new features (Q3, Q11-Q15)" |
| Ci | CI is green on the pull request on every job | happy, fail, edge | user A10: "A" to "Q10 Where do we verify, with which tests, and what is out of scope? (A) verify: [cloud] copy only skills/review-page (and once with dod next to it) into a temp skills dir; [ci] green; [nut-app] Nut opens one sample page. Tests: unit + fuzz + e2e (installed alone). Non-goals: no new page look, no new input format, no native Windows" |

## Feature flag

none: no new flag; the 6 per-skill page flags stay as they are

Source: user A6: "A" to "Q6 Is there a new feature flag? (A) no new flag: you call the skill only when you want a page; the 6 flags stay and still turn pages off per skill"

## Backward compatibility

lib/review-page is removed with no shim; only files in this repo imported it; every page stays byte for byte the same

Source: user A7: "A" to "Q7 What about old paths? (A) remove lib/review-page; a CI check fails if any file still imports it"

## Non-goals

- any new behavior: the commands check/page/answers, the brief and source lines, JSON input, the answered state, the board fix and the Interface and ticket pages are PR 2
- a new page look
- native Windows

Source: user A16: "B" to "Q16 One PR or two? (B) PR 1: move lib to skills/review-page with no behavior change; PR 2: the new features (Q3, Q11-Q15)"

## Verify environment

[cloud] copy skill folders alone into a temp skills dir and run the 7 scripts' page paths; [ci] CI green (the [nut-app] look at a sample page is in PR 2, since PR 1 changes no page)

Source: user A10: "A" to "Q10 Where do we verify, with which tests, and what is out of scope? (A) verify: [cloud] copy only skills/review-page (and once with dod next to it) into a temp skills dir; [ci] green; [nut-app] Nut opens one sample page. Tests: unit + fuzz + e2e (installed alone). Non-goals: no new page look, no new input format, no native Windows"

## Test tiers

- unit
- e2e

Source: user A10: "A" to "Q10 Where do we verify, with which tests, and what is out of scope? (A) verify: [cloud] copy only skills/review-page (and once with dod next to it) into a temp skills dir; [ci] green; [nut-app] Nut opens one sample page. Tests: unit + fuzz + e2e (installed alone). Non-goals: no new page look, no new input format, no native Windows"
