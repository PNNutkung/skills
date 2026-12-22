---
touches:
  - "skills/review-page/**"
  - "skills/definition-of-done/**"
  - "skills/dev-workflow/**"
  - "skills/qa-sweep/findings*.mjs"
  - "hooks/dod-guard.mjs"
  - "hooks/*.test.mjs"
  - "rules/**"
  - "README.md"
  - ".claude-plugin/plugin.json"
  - ".ratchet.json"
  - "docs/adr/**"
dod: question-loop
---
# 33. Question loop: review-page asks and saves answers by itself

Date: 2026-12-22
Status: Accepted

## Context

### Why

a question page still needs an open DoD session and two skills; Nut cannot see on the page what the work is or which questions are answered; two approval steps have no page

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| skills needed to ask questions on a page and save the answers | 2, plus an open DoD session | 1, with no session | Alone |
| review steps with no HTML page (Interface approval, ticket check) | 2 | 0 | Interface, Ticket |
| already answered questions in the Copy line of a reused page | all of them | 0 | Answered |

### If we do nothing

threads keep making question pages by hand, and Nut re-reads and re-pastes old answers

### How we know

- O1 (skills needed to ask questions on a page and save the answers): Alone in docs/verify/question-loop.md
- O2 (review steps with no HTML page (Interface approval, ticket check)): Interface, Ticket in docs/verify/question-loop.md
- O3 (already answered questions in the Copy line of a reused page): Answered in docs/verify/question-loop.md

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

### A19: What if definition-of-done is installed without review-page?

Context: source: A3 (the check moves to the review-page skill) and issue #116 (a skill that cannot load its sibling crashes on npx installs). Today dod.mjs questions checks the format by itself (skills/definition-of-done/adr.mjs:76-101).
Options considered (the agent's analysis when the question was asked):
- (A) dod.mjs keeps its own checks of today; the new checks (brief, source) run when review-page is there, else it warns with the install line
  - pro: nothing that works today stops
  - con: without review-page, a question with no source can pass
- (B) dod.mjs stops with an error and the install line
  - pro: the same check on every install
  - con: a DoD that works alone today stops working alone
Recommended: A, an install that works today must keep working after an update
Answer: B (dod.mjs stops with an error and the install line)
Trade-off accepted: a DoD that works alone today stops working alone

### A20: What happens to question files written before this change?

Context: source: A11 (brief and source are required). Files from open runs have neither. When doing, why and gain became required on 2026-12-08, only dod.mjs questions refused old files; check and adr did not.
Options considered (the agent's analysis when the question was asked):
- (A) only the commands that make a question page refuse (review-page check and page, dod.mjs questions); dod.mjs check and adr accept old files; DOD_QUESTIONS_CHECK_ENABLED=false still turns the check off in dod.mjs
  - pro: open work can finish; the same rule as last time
  - con: an ADR can still hold an old question with no source
- (B) every command refuses
  - pro: no question without a source anywhere
  - con: open work stops until someone rewrites the old questions
Recommended: A, it is the rule used last time and it stops no open work
Answer: A (only the commands that make a question page refuse (review-page check and page, dod.mjs questions); dod.mjs check and adr accept old files; DOD_QUESTIONS_CHECK_ENABLED=false still turns the check off in dod.mjs)
Trade-off accepted: an ADR can still hold an old question with no source

### A21: What if you change an answer that is already saved?

Context: source: A3 (the answers command saves the line) and A13 (answered questions are folded). The ADR quotes answers word for word, so a silent change loses the first decision.
Options considered (the agent's analysis when the question was asked):
- (A) the new answer wins; the old one stays under it as "was: A (time)", and the command says which answers changed
  - pro: easy to change, and nothing is lost
  - con: one more line in answers.md
- (B) refuse, unless the agent adds --replace
  - pro: no change by mistake
  - con: one more step for each change
Recommended: A, your last word must count, and the history shows what changed
Answer: A (the new answer wins; the old one stays under it as "was: A (time)", and the command says which answers changed)
Trade-off accepted: one more line in answers.md

### A22: What if an answer has words but no letter?

Context: source: your answer to Q4 in round 1 ("both, is that possible?"). It had no letter, and it was a real answer.
Options considered (the agent's analysis when the question was asked):
- (A) save your words as they are, mark the question "answered in words", and tell the agent to say how it read them; an unknown question or letter saves nothing and names the error
  - pro: free answers work, and a typo is not saved
  - con: the agent must still interpret the words
- (B) refuse any answer without a letter
  - pro: always clear
  - con: you must pick a letter even when no option fits
Recommended: A, you already answer like this, and it can show an option the agent missed
Answer: A (save your words as they are, mark the question "answered in words", and tell the agent to say how it read them; an unknown question or letter saves nothing and names the error)
Trade-off accepted: the agent must still interpret the words

### A23: Does "approve" on the ticket page count as your approval?

Context: source: A15 (ticket.html gets an approve picker) and skills/definition-of-done/dod.mjs:31 (approve is for the user only; the agent never runs it).
Options considered (the agent's analysis when the question was asked):
- (A) yes: you paste the line in chat, the answers command saves it with a hash of the exact ticket text, and the post is allowed for that text only
  - pro: works from the Claude app, with no terminal
  - con: the agent saves the approval, so the guard must trust the agent to copy your words
- (B) no: the page is for reading and for change notes; you still run dod.mjs approve in a terminal
  - pro: the agent cannot make an approval
  - con: you need a terminal, also for cloud work
Recommended: B, it keeps the guard of today, and a post to a real ticket is hard to take back
Answer: A (yes: you paste the line in chat, the answers command saves it with a hash of the exact ticket text, and the post is allowed for that text only)
Trade-off accepted: the agent saves the approval, so the guard must trust the agent to copy your words

### A24: Where does the code that checks questions and saves answers live?

Context: source: concept board of PR 2, from the confirmed DoD (Commands, Save, NeedSkill, OldFiles).
Options considered (the agent's analysis when the question was asked):
- (A) review-page owns the rules and the answers; dod.mjs questions calls it
  - pro: one set of rules: a page and the DoD can never disagree about a question
  - pro: review-page works alone, and the DoD code gets smaller
  - con: dod.mjs check and adr keep a small reader of their own for old files, so 2 readers of the format stay
- (B) review-page gets its own rules; definition-of-done keeps its own
  - pro: the DoD code changes little, so less risk for the DoD flow
  - con: 2 sets of rules: a question can pass in one skill and fail in the other, and each rule change is made twice
Recommended: A, you chose in Q19 B that dod.mjs questions needs review-page, so a second set of rules gives nothing back
Answer: A (review-page owns the rules and the answers; dod.mjs questions calls it)
Trade-off accepted: dod.mjs check and adr keep a small reader of their own for old files, so 2 readers of the format stay

### A25: Do you approve the Interface of ADR 0033?

Context: source: dev-workflow step 3. The Interface is the list of commands, inputs and outputs that PR 2 will build.
Options considered (the agent's analysis when the question was asked):
- (A) approve as it is
  - pro: tests and code start at once
  - con: a later change needs an ADR edit
- (B) ask for a change, in the note
  - pro: the Interface is as you want before work starts
  - con: one more round before the code
Recommended: A, it follows your answers to Q3, Q11 to Q15 and Q19 to Q24
Answer: A (approve as it is)
Trade-off accepted: a later change needs an ADR edit

## Interface

review-page owns the question rules and the answers (A24). `dod.mjs questions` calls it.

```mermaid
flowchart LR
  file["questions .md or .json"] --> cli["review-page.mjs: check, page, answers"]
  cli --> model["questions.mjs: rules"]
  cli --> ans["answers.mjs: save"]
  cli --> page["page.mjs: HTML"]
  ans --> saved["answers.md"]
  saved --> page
  dodq["dod.mjs questions"] --> model
  dodq --> page
  chk["dod.mjs adr-check, ticket-check"] --> page
  board["workflow.mjs board"] --> page
  page --> reader["the user copies one line"]
  reader --> cli
  reader --> appr["dod.mjs approval"]
  appr --> ok["approvals.md, .ticket-ok"]
```

### review-page CLI: `skills/review-page/review-page.mjs`

One JSON line on stdout. Exit 0 ok, 1 the check failed, 2 usage or flag error, 3 the page waits for its copy in `REVIEW_PAGE_LANGUAGE`.

| Command | Input | Output | Errors |
|---|---|---|---|
| `check FILE` | `.md` or `.json` questions | `{ ok, questions: n }` | exit 1 `{ ok: false, errors }`: each names the question and the missing part (brief, source, doing, why, gain, option, pro, con, reason), a repeated id, an unknown JSON key |
| `page FILE [--answers FILE]` | as `check`; answers default to `answers.md` next to FILE | `{ ok, page, round, answered: [ids], open: [ids] }` | as `check`; exit 3 `{ translate }`; exit 1 when the copy has other ids or letters, or leaves out a part the source has |
| `answers FILE --line TEXT [--answers FILE]` | the pasted line; `--line -` reads stdin | `{ ok, saved: [{ id, pick, note, was? }], confirm: [ids], page }` | exit 1 and nothing saved: an unknown id or letter, an id twice in one line, an empty line, a folder inside a git tree. With `saved` in the output the answers are in the file and only the page failed. An old file with no brief or source is accepted |

`confirm` lists the answers with words and no letter: the agent tells the user how it read them. `answers.md` is written to a temp file and renamed, under a lock, so a crash or two sessions never leave half a file, and an answer is called saved only when it is in the file.

### Modules in `skills/review-page/`

| Module | Exports |
|---|---|
| `questions.mjs` (pure) | `readQuestions(text, 'md'\|'json') -> { brief, questions, errors }`; `checkQuestions(doc) -> errors`; `checkAnswerable(doc) -> errors` (what saving needs); `sameShape(doc, copy) -> errors` |
| `answers.mjs` (pure, plus `saveAnswers`) | `parseLine(text, questions) -> { answers, errors }`; `readAnswers(md, questions) -> Map id -> { pick, note, time, was }`; `mergeAnswers(md, answers, time) -> { md, saved }`; `saveAnswers(file, answers, time)` |
| `page.mjs` | today's exports; `parseQuestions` also returns `source`; picker takes `brief`, `answered`, `round` |

File formats: Markdown gets `brief:` before `Q1:` and `source:` in each question. JSON is `{ "brief": "", "questions": [{ "id", "title", "source", "context", "doing", "why", "gain", "options": [{ "letter", "text", "pros": [], "cons": [] }], "recommended", "reason" }] }`. An answer is `A4: B: note`, then `time: <ISO>`, then `was: A (<ISO>)` for each earlier answer.

### Changes in other skills

| Where | Change |
|---|---|
| `dod.mjs questions` | calls review-page `checkQuestions`; without review-page: exit 1 and the install line |
| `dod.mjs check`, `adr` | unchanged, and still read old files; `was:` lines are not part of the answer text |
| `dod.mjs adr-check` | also writes `<run>/interface.html`: the Interface section, the diagram, and a picker with id `Interface` |
| `dod.mjs ticket-check` | also writes `<run>/ticket.html`: the new ticket, the exact text to post with the changed lines marked, and a picker with id `Ticket` |
| `dod.mjs approval --line TEXT` (new; `-` reads stdin) | takes `Interface A #<hash>` or `Ticket A #<hash>`, or `B` with a note; saves the line word for word in `<run>/approvals.md`. `Ticket A` with the hash of the current text writes `.ticket-ok`; another hash, or an `A` with a note, is refused, exit 1. `Ticket B` removes `.ticket-ok` |
| `hooks/dod-guard.mjs` | `approve` and `trust` stay for the user only; the deny text names the ticket page too |
| `workflow.mjs board` | the page shows the concept, the diagram and the picker; the variants appear once, from `board.<lang>.json` |

`<hash>` is the first 12 hex characters of the sha256 of the original text, so any change to the text needs a new approval.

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
- A19: a DoD that works alone today stops working alone
- A20: an ADR can still hold an old question with no source
- A21: one more line in answers.md
- A22: the agent must still interpret the words
- A23: the agent saves the approval, so the guard must trust the agent to copy your words
- A24: dod.mjs check and adr keep a small reader of their own for old files, so 2 readers of the format stay
- A25: a later change needs an ADR edit

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:2ebfda118116026a -->

- [ ] Commands (happy, fail, edge): skills/review-page has one CLI with three commands: check (is the question file well formed), page (writes the HTML), answers (saves a pasted answer line into answers.md). Each prints one JSON line; exit 0 ok, 1 check failed with every error listed, 2 usage or flag error, 3 the page waits for its copy in the reader's language (A3)
- [ ] Json (happy, fail, edge): check, page and answers read the questions as Markdown or as JSON { brief, questions }; both go through one check; the same questions give the same page from both; an unknown JSON key is an error that names the key (A12)
- [ ] Brief (happy, fail, edge): a question file needs a brief on top (what the work is, why, a link to the ticket or the request) and a source: line in every question; check fails and names the question or the missing part; the page shows the brief first and the source in each question (A11)
- [ ] OldFiles (happy, fail, edge): only the commands that make a question page (review-page check and page, dod.mjs questions) refuse a file with no brief or source; dod.mjs check and adr accept it; DOD_QUESTIONS_CHECK_ENABLED=false turns the check off in dod.mjs as today (A20)
- [ ] NeedSkill (happy, fail, edge): without the review-page skill next to it, dod.mjs questions stops with exit 1 and the install line npx skills add PNNutkung/skills --skill review-page; the other dod.mjs commands work as today (A19)
- [ ] Save (happy, fail, edge): answers turns a line such as 'Q1 A, Q2 B: note' into A<n> entries with the time, in the format dod.mjs reads today; the note is kept word for word; the same question twice in one line saves nothing and names it (A3)
- [ ] Change (happy, fail, edge): a new answer to an answered question replaces it; the old one stays under it as 'was: A (time)', and the output lists the changed questions (A21)
- [ ] Words (happy, fail, edge): an answer with words and no letter is saved as written, shown as 'answered in words' and listed in the output for the agent to explain; an unknown question or letter saves nothing at all and names the error (A22)
- [ ] Answered (happy, fail, edge): the page reads answers.md: answered questions are folded at the top with their answer and note, new ones are open and marked new, a round number is on top, and Copy takes only the unanswered questions (A13)
- [ ] Lang (happy, fail, edge): the page is in REVIEW_PAGE_LANGUAGE (default th), for Markdown and JSON input; with no translated copy the command exits 3 and names the file to write; a copy whose question ids or option letters differ from the source is refused (A5)
- [ ] Board (happy, fail, edge): the concept board shows the variants once, in the picker, built from board.th.json; the body keeps the concept and the diagram; a board.th.json whose variant ids differ from board.json is refused; when it is missing, board exits 3 and names it (A14)
- [ ] Interface (happy, fail, edge): dod.mjs adr-check writes interface.html: the Interface section with its diagram and zoom, and a picker approve / change with a note (A15)
- [ ] Ticket (happy, fail, edge): dod.mjs ticket-check writes ticket.html: the new ticket text, the changes from the old text marked, and a picker approve / change with a note (A15)
- [ ] TicketOk (happy, fail, edge): the approve line copied from ticket.html carries a code of the exact ticket text; once the user's pasted line is saved, dod-guard allows the ticket write for that text only; a change of one character, a line without the code, a 'change' answer or a line for another text does not approve; dod.mjs approve still works (A23)
- [ ] Rule (happy, fail, edge): rules/reply-style.md has one line: a question round with options goes to the user as a page made by this skill (A8)
- [ ] Alone (happy, fail, edge): an e2e test copies only skills/review-page into an empty folder, as the skills CLI does, and runs check, page and answers, then page again, with no DoD session (A9)
- [ ] Fuzz (happy, fail, edge): a fuzz test feeds random question files and answer lines to the parsers: no crash, no hang, no answer saved for a question that is not in the file (A10)
- [ ] Sample (happy, fail, edge): Nut opens one sample question page with answered and new questions in the Claude app, and confirms it reads well and Copy gives only the new answers (A10)
- [ ] Docs (happy, fail, edge): skills/review-page/SKILL.md, the definition-of-done and dev-workflow SKILL.md, README and plugin.json describe the commands; every SKILL.md stays under its size cap (A2)
- [ ] Ci (happy, fail, edge): CI is green on the pull request on every job (A10)

- feature flag: none: no new flag; the per-skill page flags and DOD_QUESTIONS_CHECK_ENABLED stay (A6)
- backward compat: old question files still work in dod.mjs check and adr (A20); answers.md keeps its format; one break: dod.mjs questions now needs the review-page skill (A19) (A20)
- non-goals: a new page look, native Windows, lib/outcome and lib/wait-for on npx installs (issue #116) (A10)
- verify env: [cloud] run the commands with only the review-page folder copied, and with definition-of-done next to it; [ci] CI green; [nut-app] one sample page opened in the Claude app (A10)
- test tiers: unit, fuzz, e2e (A10)
