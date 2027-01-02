---
touches:
  - "lib/review-page/**"
  - "skills/review-page/**"
  - "skills/definition-of-done/dod.mjs"
  - "skills/dev-workflow/workflow.mjs"
  - "skills/qa-sweep/findings.mjs"
  - "skills/retro/retro.mjs"
  - "skills/verify/verify.mjs"
  - "skills/zero-trust-review/report-page.mjs"
  - "skills/branch-summary/build-report.mjs"
  - "skills/*/*.test.mjs"
  - "rules/checks/default-branch.test.mjs"
  - "skills/*/SKILL.md"
  - "rules/**"
  - "README.md"
  - ".claude-plugin/plugin.json"
  - ".ratchet.json"
  - "docs/adr/**"
  - ".github/**"
  - "skills/mutation/mutants.mjs"
  - "skills/mutation/engine.mjs"
  - "skills/test-quality/select.mjs"
  - "skills/test-quality/branch.mjs"
dod: question-page
---
# 31. Review page as its own skill

Date: 2026-12-22
Status: Accepted

## Context

### Why

the page renderer is in lib/, outside every skill folder; the skills CLI copies only a skill's folder, so every npx install gets pageWarning and no HTML page, and no skill can make a question page alone

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| scripts that write a page when the skills are installed with npx (skill folders only) | 0 of 7 | 7 of 7 | NpxAlone, Imports |

### If we do nothing

npx users get no review pages, and threads keep making question pages by hand (the hand-made sample of 2026-12-08 was unreadable in dark mode)

### How we know

- O1 (scripts that write a page when the skills are installed with npx (skill folders only)): NpxAlone, Imports in docs/verify/question-page.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: What becomes the new skill?

Context: lib/review-page is outside every skill folder; 7 skill scripts import ../../lib/review-page/page.mjs. The skills CLI copies only the skill folder, so every npx install gets pageWarning and no page (facts.md).
Options considered (the agent's analysis when the question was asked):
- (A) move the whole renderer into a new skill (skills/review-page) with a questions command; the other skills import ../review-page/page.mjs; lib/review-page goes away
  - pro: one source of the code; also fixes pages for npx installs of the other skills
  - con: a skill that uses pages needs review-page installed next to it (same as today's lib, but now installable)
- (B) a small new skill for questions only, with a byte copy of page.mjs and page.css (CI checks the copy, like rules/checks/copies.mjs)
  - pro: the questions skill is tiny in scope; lib stays as it is
  - con: two copies of 64 KB; npx installs of the other skills still get no page
- (C) a questions-only skill; leave lib and the other skills unchanged; the new skill holds the only copy of the picker code
  - pro: smallest change
  - con: the picker code splits from the lib; two renderers drift
Recommended: A, one copy of the code, and the move also fixes the missing pages for every npx install, which today hits all 7 scripts
Answer: A (move the whole renderer into a new skill (skills/review-page) with a questions command; the other skills import ../review-page/page.mjs; lib/review-page goes away)
Trade-off accepted: a skill that uses pages needs review-page installed next to it (same as today's lib, but now installable)

### A2: What is the skill name?

Context: names in skills/ are kebab-case nouns or verbs (definition-of-done, verify, ticket-writer). The skill name is what you type in "npx skills add --skill".
Options considered (the agent's analysis when the question was asked):
- (A) review-page
  - pro: matches lib/review-page and ADR 0025 words; covers all page kinds
  - con: does not say "questions"
- (B) question-page
  - pro: says the main job you asked for
  - con: wrong word for the other page kinds (DoD, verify, retro) if Q1 is A
- (C) html-page
  - pro: plain
  - con: too wide; says nothing about review or answers
Recommended: A if Q1 is A (it renders every review doc); B if Q1 is B or C
Answer: A (review-page)
Trade-off accepted: does not say "questions"

### A3: What does the skill do with the questions?

Context: today the page has a picker and a Copy answers line "Q1 A, Q2 B: note" that the user pastes back into chat. The format check is in definition-of-done/adr.mjs, not in the lib.
Options considered (the agent's analysis when the question was asked):
- (A) three commands: check (format: 2+ options, a pro and a con each, doing/why/gain, a reason), page (write the HTML), answers (turn the pasted line into answers.md)
  - pro: the whole loop with one skill; bad questions stop before you see them
  - con: moves the check out of definition-of-done (dod.mjs then calls the skill)
- (B) check and page only; the agent writes answers by hand
  - pro: smaller
  - con: each agent writes answers in its own way
- (C) page only
  - pro: smallest
  - con: a question with no why or no pro/con reaches you again
Recommended: A, you asked many times that each question says what/why/gain and a reason; the check makes that true outside the DoD too
Answer: A: อยากให้ใส่ที่มาของคำถามด้วย พอดีฉันจะไม่ได้อ่าน ticket เลย แล้วพอเริ่ม grill ฉันก็จะตามไม่ทันว่า ticket นี้ทำอะไร (add where each question comes from; Nut does not read the ticket, so at grill start Nut cannot tell what the ticket does)
Trade-off accepted: none recorded (the answer picks no single option)

### A4: What input does the skill read?

Context: parseQuestions reads the DoD questions.md format (Q1:, context:, doing:, why:, gain:, (A), + / -, recommended:).
Options considered (the agent's analysis when the question was asked):
- (A) the same questions.md format only
  - pro: no change for dod.mjs; the parser and its tests exist
  - con: an agent must learn the format (SKILL.md shows it)
- (B) the same format, plus a JSON file
  - pro: easy for scripts
  - con: two inputs to test and keep the same
Recommended: A, the format already works and dod.mjs keeps it; JSON can come later if a need shows
Answer: A and B: ทั้งคู่เลยได้ไหม? (both formats: questions.md and JSON)
Trade-off accepted: none recorded (the answer picks no single option)

### A5: Which language is the page in?

Context: REVIEW_PAGE_LANGUAGE (default th) picks the page language; a missing <name>.th.md stops with exit 3 and names the file to write (ADR 0026 A10). Files in git stay English.
Options considered (the agent's analysis when the question was asked):
- (A) the same rule: flag REVIEW_PAGE_LANGUAGE, default th, exit 3 asks for <name>.th.md
  - pro: one rule in the whole plugin
  - con: the agent writes the questions twice (English and Thai)
- (B) the agent writes the questions once in the page language; no English source needed when the skill runs alone
  - pro: half the writing for quick questions
  - con: two rules; the DoD keeps English for the ADR, so the DoD path still needs two files
Recommended: A, one rule is easier to trust; the English file is what the ADR reads later
Answer: A: หน้า Concept board ตรง card คำถามยังเป็นภาษาอังกฤษซึ่งมันซ้ำกับ section คำถามด้านบน (the concept board picker card is still English and repeats the question section above it)
Trade-off accepted: none recorded (the answer picks no single option)

### A6: Is there a new feature flag?

Context: each skill that writes a page has its own flag today (DOD_REVIEW_HTML_ENABLED, VERIFY_REVIEW_HTML_ENABLED and 4 more), default true. Your rule: each skill owns its flags.
Options considered (the agent's analysis when the question was asked):
- (A) no new flag: you call the skill only when you want a page; the 6 flags stay and still turn pages off per skill
  - pro: nothing to set; no flag that turns a skill off by itself
  - con: no global off switch
- (B) REVIEW_PAGE_ENABLED, default true; false makes every page call a no-op
  - pro: one switch for all pages
  - con: a cross-skill flag, against your rule that each skill owns its flags
Recommended: A, the skill only runs when called, and the per-skill flags already give the off switch
Answer: A (no new flag: you call the skill only when you want a page; the 6 flags stay and still turn pages off per skill)
Trade-off accepted: no global off switch

### A7: What about old paths (backward compatibility)?

Context: only files in this repo import lib/review-page (7 scripts and 3 test files). The plugin install copies the whole repo.
Options considered (the agent's analysis when the question was asked):
- (A) remove lib/review-page; a CI check fails if any file still imports it
  - pro: one place for the code
  - con: a script outside the repo that imports lib/ breaks (we know of none)
- (B) keep lib/review-page/page.mjs as a one-line re-export of the skill for one minor version, then remove it
  - pro: nothing breaks for 1 version
  - con: one more file and a later clean-up issue
Recommended: A, no known user outside the repo imports lib/; the plugin and npx both get the new path in one release
Answer: A (remove lib/review-page; a CI check fails if any file still imports it)
Trade-off accepted: a script outside the repo that imports lib/ breaks (we know of none)

### A8: Should every question to you use this skill?

Context: your rule (2026-12-08): any document you review comes as HTML. Hand-made pages had bugs (the 2026-12-08 sample was unreadable in dark mode).
Options considered (the agent's analysis when the question was asked):
- (A) add one line to rules/reply-style.md: a question round with options goes as a page made by this skill
  - pro: same page everywhere; no hand-made pages
  - con: the rule loads into each session (a few tokens)
- (B) no rule; the skill is there when an agent picks it
  - pro: no change to the rule
  - con: agents keep making pages by hand
Recommended: A, it is the reason you asked for the skill; the cost is one short line
Answer: A (add one line to rules/reply-style.md: a question round with options goes as a page made by this skill)
Trade-off accepted: the rule loads into each session (a few tokens)

### A9: Why do this and what do we measure?

Context: today a question page needs an open DoD session (dod.mjs questions) and the plugin install; npx installs get no page at all (facts.md).
Options considered (the agent's analysis when the question was asked):
- (A) outcome: skills needed for a question page 2 (definition-of-done + plugin lib, plus an open DoD session) -> 1 (this skill alone, no session); pages on npx installs 0 of 7 scripts -> 7 of 7; cost of inaction: threads keep making pages by hand and npx users get no pages
  - pro: measurable in an e2e test (install the skill folder alone)
  - con: does not measure how often you use it
- (B) not measurable; the outcome is only "works alone"
  - pro: simple
  - con: no number for verify
Recommended: A, both numbers come from a real install test, so verify can prove them
Answer: A (outcome: skills needed for a question page 2 (definition-of-done + plugin lib, plus an open DoD session) -> 1 (this skill alone, no session); pages on npx installs 0 of 7 scripts -> 7 of 7; cost of inaction: threads keep making pages by hand and npx users get no pages)
Trade-off accepted: does not measure how often you use it

### A10: Where do we verify, with which tests, and what is out of scope?

Context: required sections: verify environment, test tiers, non-goals.
Options considered (the agent's analysis when the question was asked):
- (A) verify: [cloud] copy only skills/review-page (and once with dod next to it) into a temp skills dir, run check/page/answers on a fixture; [ci] green; [nut-app] you open one sample page in the Claude app. Tests: unit + fuzz (parser, answers line) + e2e (installed alone). Non-goals: no new page look, no new input format, no native Windows
  - pro: covers the real install path
  - con: one manual step for you
- (B) the same without the [nut-app] step
  - pro: no work for you
  - con: nobody looks at the real page in the app
Recommended: A, the page is for your eyes, so one real look is worth it
Answer: A Note (Nut, 2026-12-21T05:38:46Z, with round 1): "ยังขาด HTML ตอนให้ approve interface, ticket check" (no HTML page yet when Nut approves the Interface and the ticket check). "ตอนที่มี update คำถามเพิ่มเข้ามาในหน้าเดิม ฉันดูไม่ออกว่าตอบไปถึงข้อไหนแล้ว รวมถึงตอน copy คำตอบก็ได้อันเดิมที่ตอบไปแล้วรวมไปด้วย" (when new questions are added to the same page, Nut cannot see which ones are answered, and Copy also copies the old answers).
Trade-off accepted: none recorded (the answer picks no single option)

### A11: How does each page show where the questions come from?

Context: source: Nut's note on A3 ("I will not read the ticket; at grill start I cannot tell what the ticket does"). Today the page shows only the questions; context: holds a fact and a file, but no summary of the work.
Options considered (the agent's analysis when the question was asked):
- (A) a required brief block at the top of the file (what the work is in 2-3 lines, why, a link to the ticket or the request) and a required source: line per question (the ticket line, Nut's message, a file:line); check fails without them
  - pro: every page explains itself; the check makes it true for every agent
  - con: each round has one more block to write
- (B) the brief only, required
  - pro: less to write
  - con: a single question still may not say where it comes from
- (C) source: per question only
  - pro: small
  - con: no summary of the work on top
Recommended: A, you said you will not read the ticket, so both the work summary and each question's origin must be on the page
Answer: A (a required brief block at the top of the file (what the work is in 2-3 lines, why, a link to the ticket or the request) and a required source: line per question (the ticket line, Nut's message, a file:line); check fails without them)
Trade-off accepted: each round has one more block to write

### A12: What does the JSON input look like (your A4 answer: both formats)?

Context: source: A4. parseQuestions returns { id, title, context, doing, why, gain, options [{ letter, text, pros, cons }], recommended, reason }.
Options considered (the agent's analysis when the question was asked):
- (A) JSON = { brief, questions: [ the same fields as the parser output, plus source ] }; both inputs go through one check and one page code; a test proves the same questions give the same page from both
  - pro: one model, one check
  - con: the JSON keys are fixed now; a change later needs a version
- (B) JSON is free; the skill maps known keys and ignores the rest
  - pro: flexible
  - con: a typo in a key silently drops a field
Recommended: A, one model with a hard error on unknown keys matches your rule that a bad value is a hard error
Answer: A (JSON = { brief, questions: [ the same fields as the parser output, plus source ] }; both inputs go through one check and one page code; a test proves the same questions give the same page from both)
Trade-off accepted: the JSON keys are fixed now; a change later needs a version

### A13: How does a page show answered questions when new ones come?

Context: source: Nut's note with round 1 ("when new questions come on the same page I cannot see which ones I answered, and Copy copies the old answers too"). Today the page has no answered state; answers.md is not read.
Options considered (the agent's analysis when the question was asked):
- (A) the page reads answers.md when it is built: answered questions show folded at the top with the answer and note ("answered: A"), new questions are open and marked new, and Copy takes only unanswered questions; a round number is on top
  - pro: one page for the whole grill; no old answers in Copy
  - con: the page must be rebuilt after each answer (the skill does it in the answers command)
- (B) a new page per round with only the new questions
  - pro: simple
  - con: the earlier answers are in another page; no full view
- (C) keep picks in the browser (localStorage)
  - pro: no rebuild
  - con: works only in one browser; the agent does not see it
Recommended: A, it fixes both problems you saw and keeps the whole grill on one page
Answer: A (the page reads answers.md when it is built: answered questions show folded at the top with the answer and note ("answered: A"), new questions are open and marked new, and Copy takes only unanswered questions; a round number is on top)
Trade-off accepted: the page must be rebuilt after each answer (the skill does it in the answers command)

### A14: How do we fix the concept board page?

Context: source: Nut's note on A5 (the board question card is English and repeats the section above). skills/dev-workflow/workflow.mjs:44-66: board.md lists the variants, and the picker is built again from board.json (English); the Thai copy covers only board.md.
Options considered (the agent's analysis when the question was asked):
- (A) the board page shows the variants only in the picker card, built from the translated file (board.th.json beside board.json, checked to have the same ids); the body keeps the concept and the diagram
  - pro: no repeat; all Thai
  - con: one more translated file per board
- (B) keep the body list, drop the picker; Nut types the answer
  - pro: no translation of the JSON
  - con: loses the Copy line
Recommended: A, the picker is the part you use, so it must be the one in Thai
Answer: A (the board page shows the variants only in the picker card, built from the translated file (board.th.json beside board.json, checked to have the same ids); the body keeps the concept and the diagram)
Trade-off accepted: one more translated file per board

### A15: Which pages do the Interface approval and the ticket check get?

Context: source: Nut's note with round 1 ("no HTML yet when I approve the Interface and the ticket check"). dev-workflow step 3: the agent writes ## Interface in the ADR and asks Nut to approve it; definition-of-done step 6: ticket-check, then Nut approves the new ticket text. Neither command writes a page today.
Options considered (the agent's analysis when the question was asked):
- (A) dod.mjs adr-check writes interface.html (the Interface section with its diagram and zoom, plus a picker: approve / change with a note), and ticket-check writes ticket.html (the new ticket text, the changes from the old text marked, and the same picker); both through the review-page skill
  - pro: the agent cannot skip the page; same look as the others
  - con: two more page kinds to test
- (B) a generic doc command in review-page; SKILL.md tells the agent to run it at both steps
  - pro: less code
  - con: a text step the agent can skip
Recommended: A, a page made by the command cannot be forgotten; rules alone were skipped before
Answer: A (dod.mjs adr-check writes interface.html (the Interface section with its diagram and zoom, plus a picker: approve / change with a note), and ticket-check writes ticket.html (the new ticket text, the changes from the old text marked, and the same picker); both through the review-page skill)
Trade-off accepted: two more page kinds to test

### A16: One PR or two?

Context: source: this round. Round 1 is the skill move; Q11-Q15 add the brief, JSON, answered state, the board fix and 2 new page kinds.
Options considered (the agent's analysis when the question was asked):
- (A) one PR, one DoD, ADR 0031 / plugin 2.31.0
  - pro: one verify, one retro; all page fixes ship together
  - con: a big diff (a folder move plus features)
- (B) PR 1: move lib to skills/review-page with no behavior change; PR 2: the new features (Q3, Q11-Q15)
  - pro: PR 1 is easy to review (a move); a bug in features does not block the move
  - con: two rounds of verify and retro; the features wait for PR 1
Recommended: B, the move touches 7 scripts, so a pure move first makes the feature diff small and easy to read
Answer: B (PR 1: move lib to skills/review-page with no behavior change; PR 2: the new features (Q3, Q11-Q15))
Trade-off accepted: two rounds of verify and retro; the features wait for PR 1

### A17: Approve the Interface of ADR 0031?

Context: source: dev-workflow step 3. The Interface table and diagram of PR 1 (interface page).
Options considered (the agent's analysis when the question was asked):
- (A) approve as it is
  - pro: TDD starts at once
  - con: a later change needs an ADR edit
- (B) ask for a change (in the note)
  - pro: the Interface is as Nut wants before work starts
  - con: one more round
Recommended: A, it matches the answers to Q1, Q2, Q7 and Q16
Answer: A (approve as it is)
Trade-off accepted: a later change needs an ADR edit

### A18: How should the gates treat code that PR 1 only moved?

Context: source: the mutation gate run on PR #113. skills/mutation/engine.mjs:205, skills/dev-workflow/workflow.mjs:197 and skills/test-quality/select.mjs:74 call git diff --no-renames, so a moved file looks all new: about 60 test-quality findings and 200 mutants on code that did not change.
Options considered (the agent's analysis when the question was asked):
- (A) gates follow renames, in PR 1: mutation and test-quality read git renames; a moved file counts only its changed lines
  - pro: fixes the cause; PR 2 and future moves need it too
  - con: one new DoD item and tests; PR 1 grows a little
- (B) accept the moved code's findings for PR 1 and open an issue for A
  - pro: PR 1 stays a pure move
  - con: the gap stays for the next move
- (C) add tests for all moved code until it passes as new code
  - pro: more tests on old code
  - con: a much bigger PR 1 that is no longer a move
Recommended: A, it fixes the cause, and PR 2 and future moves need it too
Answer: A: ย้าย code ย้าย test ตามไปด้วยกันก็พอ ไม่ต้อง gate เรื่องชื่อ file (moving the code and its tests together is enough; do not gate on the file name)
Trade-off accepted: none recorded (the answer picks no single option)

## Interface

PR 1 of 2 (A16 B): a move with no new behavior. PR 2 adds the commands, the brief, JSON input, the answered state, the board fix and the Interface and ticket pages.

| Module | Before | After |
|---|---|---|
| Renderer | `lib/review-page/page.mjs`, `page.css`, `page.tw.css`, `build-css.mjs` + `page.test.mjs`, `page.script.test.mjs`, `language.test.mjs` | the same files in `skills/review-page/` (git mv; only paths in comments and messages change) |
| Skill entry | none | `skills/review-page/SKILL.md`: `name: review-page`; says it renders review documents and question pages as HTML for the other skills, and how to install it next to them |
| Exports | `esc`, `inline`, `renderMarkdown`, `parseQuestions`, `answerLine`, `SCRIPT`, `renderPage`, `PAGE_LANGUAGE_ENV`, `DEFAULT_PAGE_LANGUAGE`, `pageLanguage`, `pickSource`, `writePage`, `pageFor` | unchanged (same names, inputs, outputs) |
| 7 callers | `import('../../lib/review-page/page.mjs')` | `import('../review-page/page.mjs')` (the sibling skill folder, as the skills CLI and the plugin both lay it out) |
| Missing renderer | `pageWarning: 'lib/review-page not installed'` | `pageWarning: 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page'` (same exit codes, same stderr prefix per script) |
| CI check | none | `rules/checks/no-lib-review-page.mjs [--root DIR]`: prints one JSON line `{ ok, hits: [{ file, line }] }`; exit 0 none, 1 a tracked file (outside `docs/adr`, `docs/verify`) names `lib/review-page`, 2 a bad argument |
| Changed lines of a move (A18) | `git diff --no-renames` in skills/mutation/engine.mjs, skills/dev-workflow/workflow.mjs (no-test path) and skills/test-quality/select.mjs: a moved file is all new | `touchedLines(repo, base, head, paths)` in skills/mutation/mutants.mjs (`git diff -U0 -M`, whole tree, kept for `paths`) for both mutation callers, and `-M` in select.mjs: a pure move has no changed line; an edit after a move counts its own lines. `changes()` keeps `--no-renames`, since `restore()` needs the old and the new path as a delete and an add. The test-quality branch check reads only the repo's own file from lcov (an exact path wins; a `../` path is a copy a test ran elsewhere) |
| Flag owner | `REVIEW_PAGE_LANGUAGE` owned by `lib/review-page` (`rules/checks/flag-defaults-e2e.mjs` OWNERS) | owned by `review-page` |

```mermaid
flowchart LR
  subgraph skills["skills/ (each folder installs alone)"]
    dod[definition-of-done/dod.mjs]
    wf[dev-workflow/workflow.mjs]
    qa[qa-sweep/findings.mjs]
    re[retro/retro.mjs]
    ve[verify/verify.mjs]
    zt[zero-trust-review/report-page.mjs]
    bs[branch-summary/build-report.mjs]
    rp[review-page/page.mjs + page.css]
  end
  dod & wf & qa & re & ve & zt & bs -->|"import ../review-page/page.mjs"| rp
  rp -->|missing| warn["pageWarning: install review-page"]
  ci[rules/checks/no-lib-review-page.mjs] -.->|fails on any lib/review-page path| skills
```

Out of scope, noted for a follow-up issue: `lib/outcome` (ADR 0029) and `lib/wait-for` (ADR 0030) have the same npx gap; this PR does not move them.

## Consequences

Trade-offs we accepted:

- A1: a skill that uses pages needs review-page installed next to it (same as today's lib, but now installable)
- A2: does not say "questions"
- A6: no global off switch
- A7: a script outside the repo that imports lib/ breaks (we know of none)
- A8: the rule loads into each session (a few tokens)
- A9: does not measure how often you use it
- A11: each round has one more block to write
- A12: the JSON keys are fixed now; a change later needs a version
- A13: the page must be rebuilt after each answer (the skill does it in the answers command)
- A14: one more translated file per board
- A15: two more page kinds to test
- A16: two rounds of verify and retro; the features wait for PR 1
- A17: a later change needs an ADR edit
- After PR 1, 6 of the 7 page scripts write a page on an npx install; `verify` still crashes on load there because of `lib/outcome` (issue #116)

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:f7c804eb701eb98f -->

- [ ] Move (happy, fail, edge): lib/review-page (page.mjs, page.css, page.tw.css, build-css.mjs and its 3 test files) moves to skills/review-page with git mv; the code inside is unchanged except paths; lib/review-page no longer exists (A1)
- [ ] Skill (happy, fail, edge): skills/review-page/SKILL.md has name review-page and a description that says it renders review documents and question pages as HTML for the other skills; rules/checks/skill-size.mjs passes (A2)
- [ ] Imports (happy, fail, edge): the 7 scripts (definition-of-done/dod.mjs, dev-workflow/workflow.mjs, qa-sweep/findings.mjs, retro/retro.mjs, verify/verify.mjs, zero-trust-review/report-page.mjs, branch-summary/build-report.mjs) import ../review-page/page.mjs; when it is missing, pageWarning says the review-page skill is not installed and names the install line npx skills add PNNutkung/skills --skill review-page (A1)
- [ ] NoLib (happy, fail, edge): a CI check fails with the file and line when a tracked file imports or names lib/review-page, except docs/adr and docs/verify (records of past decisions and runs, never rewritten) (A7)
- [ ] NpxAlone (happy, fail, edge): an e2e test copies only skills/definition-of-done and skills/review-page into an empty skills folder, as the skills CLI does, and dod.mjs questions writes questions.html there; the same copy without review-page gives the pageWarning with the install line (A9)
- [ ] Same (happy, fail, edge): every page the 7 scripts wrote before the move is byte for byte the same after it, for the existing fixtures (the existing review-html e2e tests pass with only path changes) (A16)
- [ ] Docs (happy, fail, edge): README (install table, flags table text), plugin.json description and version, ADR index and the rules that name lib/review-page point to skills/review-page; ADR 0025 and 0026 keep their text and get a note that ADR 0031 moved the code (A16)
- [ ] Renames (happy, fail, edge): the mutation gate (skills/mutation engine and dev-workflow next) and the test-quality check read the branch diff with git rename detection: a file moved with no change gives no mutants and no test-quality findings; a moved file with edits counts only its edited lines; an added file counts every line as before (A18)
- [ ] Ci (happy, fail, edge): CI is green on the pull request on every job (A10)

- feature flag: none: no new flag; the 6 per-skill page flags stay as they are (A6)
- backward compat: lib/review-page is removed with no shim; only files in this repo imported it; every page stays byte for byte the same (A7)
- non-goals: any new behavior: the commands check/page/answers, the brief and source lines, JSON input, the answered state, the board fix and the Interface and ticket pages are PR 2, a new page look, native Windows (A16)
- verify env: [cloud] copy skill folders alone into a temp skills dir and run the 7 scripts' page paths; [ci] CI green (the look at a sample page in the Claude app is in PR 2, since PR 1 changes no page) (A10)
- test tiers: unit, e2e (A10)
