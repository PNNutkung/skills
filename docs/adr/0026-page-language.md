---
touches:
  - "skills/review-page/**"
  - "skills/definition-of-done/*.mjs"
  - "skills/definition-of-done/SKILL.md"
  - "skills/*/SKILL.md"
  - "skills/*/*.test.mjs"
  - "rules/checks/default-branch.test.mjs"
  - "skills/branch-summary/*.mjs"
  - "skills/dev-workflow/*.mjs"
  - "skills/verify/*.mjs"
  - "skills/verify/fixtures/realrun.mjs"
  - "skills/retro/*.mjs"
  - "skills/qa-sweep/*.mjs"
  - "skills/zero-trust-review/*.mjs"
  - "skills/zero-trust-review/fixtures/sandbox-run.mjs"
  - "rules/reply-style.md"
  - "rules/enforcers.json"
  - "rules/checks/**"
  - "README.md"
  - ".claude-plugin/*"
  - "docs/adr/**"
  - "docs/verify/page-language.md"
  - "docs/retro/**"
dod: page-language
---
# 26. Page language

Date: 2026-12-09
Status: Accepted; amended 2026-12-09 by A10 (no English stand-in page: exit 3 and the copy to write)

## Context

### Why

review pages come in English unless the agent remembers to translate, so Nut asks for Thai pages again

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| times Nut must ask for a Thai review page | 2 (2026-12-08, 2026-12-09) | 0 | Default, AllSkills |

### If we do nothing

Nut keeps asking, and reads English pages until then

### How we know

- O1 (times Nut must ask for a Thai review page): Default, AllSkills in docs/verify/page-language.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: Who owns the language flag?

Context: Nut's flag rule (2026-11-22): each skill owns its own flags, no cross-skill flag deps. Six skills write pages; lib/review-page is the shared renderer (Q20 A of ADR 0025).
Options considered (the agent's analysis when the question was asked):
- (A) one flag REVIEW_PAGE_LANGUAGE, owned by lib/review-page; every skill reads it through the lib
  - pro: one setting for all pages; a reader language is the same for every page
  - con: an exception to "each skill owns its flags": the lib, not a skill, owns it
- (B) one flag per skill: DOD_REVIEW_HTML_LANGUAGE, VERIFY_..., RETRO_..., QA_..., ZT_..., WORKFLOW_BOARD_HTML_LANGUAGE
  - pro: keeps the rule exactly
  - con: six flags to set for one choice; they can drift apart
- (C) both: a per-skill flag, and when it is unset, REVIEW_PAGE_LANGUAGE
  - pro: one place, and a skill can still differ
  - con: seven flags and an order to explain; most complex
Recommended: A, the language is a reader setting, not a skill setting, and one flag cannot drift
Answer: A (one flag REVIEW_PAGE_LANGUAGE, owned by lib/review-page; every skill reads it through the lib)
Trade-off accepted: an exception to "each skill owns its flags": the lib, not a skill, owns it

### A2: What values does the flag take?

Context: Nut's flag rule: an invalid value or old flag name is a hard error. LABELS has en and th today.
Options considered (the agent's analysis when the question was asked):
- (A) a language code: two or three lowercase letters (th, en, ja); anything else is a hard error (exit 2)
  - pro: the same code names the copy file (report.th.md); short and standard (BCP 47)
  - con: you must know the code, not the language name
- (B) a name or a code: thai, th, english, en ...
  - pro: easy to type
  - con: a table of names to keep; two spellings for one language
Recommended: A, the code is already the file suffix, so one value means one file
Answer: A (a language code: two or three lowercase letters (th, en, ja); anything else is a hard error (exit 2))
Trade-off accepted: you must know the code, not the language name

### A3: What happens when the copy in the chosen language is missing?

Context: the agent writes <name>.<lang>.md (rule reply-style/page-language); a stale copy already falls back to English with a pageWarning.
Options considered (the agent's analysis when the question was asked):
- (A) English page plus a pageWarning naming the missing copy; the command does not fail
  - pro: a page always comes; the warning tells the agent to write the copy
  - con: an English page can still reach you when the agent ignores the warning
- (B) no page until the copy exists; the command prints the error
  - pro: you never get the wrong language
  - con: a missing copy blocks the step; the agent must translate before anything shows
- (C) English page, no warning
  - pro: quiet
  - con: nobody sees that the translation was skipped
Recommended: A, it matches your fallback to English and keeps the stale-copy behaviour of ADR 0025
Answer: A (English page plus a pageWarning naming the missing copy; the command does not fail). Replaced by A10 on 2026-12-09: the agent skipped the warning.
Trade-off accepted: an English page can still reach you when the agent ignores the warning

### A4: Labels (buttons, "Recommended", "Copy answers") in a language with no label set?

Context: LABELS has en and th. A code such as ja is valid in Q2 A but has no labels.
Options considered (the agent's analysis when the question was asked):
- (A) English labels, body from the copy; no error
  - pro: every valid code works today
  - con: a mixed page: Japanese text with English buttons
- (B) only codes with a label set are valid (en, th); others are a hard error
  - pro: never a mixed page
  - con: adding a language needs a code change first
Recommended: A, it is the English fallback you asked for, applied to the labels
Answer: A (English labels, body from the copy; no error)
Trade-off accepted: a mixed page: Japanese text with English buttons

### A5: How are technical terms written in a Thai page?

Context: reply-style rules english-terms and first-use already apply to replies: English term with a short explanation in brackets at first use.
Options considered (the agent's analysis when the question was asked):
- (A) English term with Thai in brackets the first time in each section; English only after that
  - pro: less noise in long pages; a reader who jumps to a section still sees it once
  - con: a term without brackets later in the same section
- (B) English term with Thai in brackets every time
  - pro: no reader misses the meaning
  - con: long pages get cluttered; tables get wide
- (C) the first time in the page only (as reply-style/first-use)
  - pro: the least noise; same as replies
  - con: a reader who jumps to a later section sees no explanation
Recommended: A, pages are long and read by section, so once per section keeps meaning with little noise
Answer: A (English term with Thai in brackets the first time in each section; English only after that)
Trade-off accepted: a term without brackets later in the same section

### A6: Default, compatibility, scope, verify and tests: is this right?

Context: the five required DoD sections.
Options considered (the agent's analysis when the question was asked):
- (A) default th; Markdown files stay byte for byte the same; English page when no copy (as today); not in scope: machine translation, translating docs in git, new label sets; verify in this cloud session + CI + you open a Thai sample page in the Claude app; tests unit + e2e
  - pro: small, matches your request
  - con: users who do not read Thai must set the flag to en, or they get English pages with a warning each time
- (B) same, but default en (Thai only when the flag is th)
  - pro: no change for other users
  - con: not what you asked: you must set the flag
Recommended: A, you asked for Thai as the default; the warning shows others the flag
Answer: A (default th; Markdown files stay byte for byte the same; English page when no copy (as today); not in scope: machine translation, translating docs in git, new label sets; verify in this cloud session + CI + you open a Thai sample page in the Claude app; tests unit + e2e)
Trade-off accepted: users who do not read Thai must set the flag to en, or they get English pages with a warning each time

### A7: Why do this, what outcome, and what if we do nothing?

Context: every DoD needs a why, a measured outcome and the cost of inaction from you (ADR 0012); you asked for Thai pages on 2026-12-08 and again today.
Options considered (the agent's analysis when the question was asked):
- (A) Why: review pages come in English unless the agent remembers to translate, so you ask for Thai again. Outcome: times you must ask for a Thai page, today 2 (2026-12-08, 2026-12-09), target 0. Cost: you keep asking, and you read English pages until you do
  - pro: a number we can check in later threads
  - con: small sample; it counts asks, not reading speed
- (B) Same why; outcome not measurable, accepted as "pages are Thai by default"
  - pro: no counting
  - con: nothing to check after merge
Recommended: A, it counts the exact thing you had to do twice
Answer: A (Why: review pages come in English unless the agent remembers to translate, so you ask for Thai again. Outcome: times you must ask for a Thai page, today 2 (2026-12-08, 2026-12-09), target 0. Cost: you keep asking, and you read English pages until you do)
Trade-off accepted: small sample; it counts asks, not reading speed

### A8: How does each skill get the language?

Context: Q1 A one flag owned by lib/review-page; your flag rule says a bad value is a hard error (exit 2). writePage today never fails a command: errors become pageWarning.
Options considered (the agent's analysis when the question was asked):
- (A) lib exports pageLanguage(env); each of the 6 skills calls it with its other flags at start (exit 2 on a bad value) and passes lang to writePage
  - pro: hard error as your rule says; each call is visible and tested
  - con: six call sites to change
- (B) writePage reads the env itself; a bad value gives English pages and a pageWarning
  - pro: one place to change
  - con: a typo never stops anything; breaks the hard-error rule
Recommended: A, it keeps your hard-error rule and the cost is six small call sites
Answer: A (lib exports pageLanguage(env); each of the 6 skills calls it with its other flags at start (exit 2 on a bad value) and passes lang to writePage)
Trade-off accepted: six call sites to change

### A9: Is the DoD draft (dod.html in this page set) right and complete?

Context: 10 items built from A1-A8; dod.html shows them.
Options considered (the agent's analysis when the question was asked):
- (A) yes, as written
  - pro: work starts now
  - con: a later change needs a new question
- (B) change something (write it in the note)
  - pro: you shape the scope
  - con: one more round
Recommended: A, each item comes from your answers in Q1-Q8
Answer: A (yes, as written)
Trade-off accepted: a later change needs a new question

### A10: Make review pages always come out in Thai: which fix?

Context: Nut used a skill on plugin 2.23.0 and got an English page: the agent skipped the pageWarning and wrote no <name>.th.md (2026-12-09 09:58 UTC); branch-summary did not read REVIEW_PAGE_LANGUAGE at all.
Options considered (the agent's analysis when the question was asked):
- (A) no English stand-in: the command writes no page, removes an old one, exits 3 and names the copy to write; branch-summary does the same
  - pro: the agent cannot skip the step; you never get the wrong language
  - con: one more step for each page; a stale copy blocks the page until it is written again
- (B) keep the English page and the warning, and add the step to each SKILL.md
  - pro: no step stops
  - con: it still depends on the agent reading the warning
- (C) drop the copy: the agent writes each review document in Thai
  - pro: one file per document
  - con: files for AI become Thai; against your rule that other documents stay English
Recommended: A, the warning of A3 is what the agent skipped; only a stop makes the Thai page certain
Answer: A, "อยากให้ใส่ HTML gen ตาม default language ตาม config ไปเลย โดยไม่สนใจภาษาที่คุยอยู่ ส่วน document อื่น ๆ ให้ใช้ English"
Trade-off accepted: none recorded (the answer picks no single option)

## Interface

One new flag, `REVIEW_PAGE_LANGUAGE`, default `th`, owned by `lib/review-page` (A1: an exception to "each skill owns its flags", because the language belongs to the reader). Its value is a language code, 2 or 3 lowercase letters (A2). Every Markdown file stays byte for byte the same (A6).

```mermaid
flowchart LR
  env[REVIEW_PAGE_LANGUAGE] --> PL["pageLanguage(env)"]
  PL -- not a code --> X[skill exits 2 with the fix]
  PL -- th --> W["writePage(md, { lang })"]
  TH[report.th.md] --> W
  MD[report.md] --> W
  W -- copy there --> P[Thai page, Thai labels]
  W -- copy missing or stale --> E["no page, old page removed: translate = the copy to write; exit 3 (A10)"]
  W -- lang en --> EN[English page, no warning]
```

- `lib/review-page/page.mjs`:
  - `PAGE_LANGUAGE_ENV = 'REVIEW_PAGE_LANGUAGE'`, `DEFAULT_PAGE_LANGUAGE = 'th'`.
  - `pageLanguage(env)` -> the code (pure). Unset gives `th`. A value that does not match `^[a-z]{2,3}$` (`thai`, `TH`, `th-TH`, empty) throws an `Error` whose message names the flag, the value and the fix (`set REVIEW_PAGE_LANGUAGE to a language code such as th or en`) (A2).
  - `writePage(mdPath, { lang })`: with `lang` given, it renders `<base>.<lang>.md` when that copy is there (owned by this user and not stale, as in ADR 0025), with the labels of `lang` (English labels when `LABELS` has no set for it, A4). `lang: 'en'` renders the English Markdown with no warning. A missing or stale copy for any other `lang` gives no page and removes an old one: `{ translate: <dir>/<base>.<lang>.md, pageWarning: "no page yet: write <path> in <lang> (REVIEW_PAGE_LANGUAGE), then run the command again" }` (stale: `"<base>.<lang>.md is older than <base>.md: write it again in <lang> ..."`) (A10, which replaces A3's English page). With no `lang` (a caller outside the 6 skills), the ADR 0025 rule stays: the only copy, else English. `sourceLang` (default `en`) names the language the Markdown itself is written in: when it equals `lang` (`dod.mjs render --lang th`), the Markdown is the page, with its labels and no warning.
- The 6 callers read the flag with their other flags when they start, so a bad value stops the command (exit 2, the skill's usual flag error, nothing written) before any work (A8): `dod.mjs`, `workflow.mjs` (board), `verify.mjs`, `retro.mjs`, `qa-sweep` `findings.mjs` and `zero-trust-review` `report-page.mjs`. Each passes `lang` to `writePage`, and its CLI exits 3 (after its other work, with `ok` unchanged) when the output holds `translate` (A10); the dev-workflow board then returns `ok: true` with no subagent. A skill whose `*_REVIEW_HTML_ENABLED` is `false` writes no page and does not read the flag.
- `rules/checks/flag-defaults-e2e.mjs`: `OWNERS` gains `REVIEW: 'lib/review-page'`.
- `rules/reply-style.md` `reply-style/page-language`: the agent writes the copy in the flag's language (default Thai) for every review document; technical terms stay in English with a short explanation in that language in brackets, the first time in each section (A5).
- `skills/branch-summary/build-report.mjs` (A10): reads the flag through the lib (exit 2 on a bad value); for a code other than `en` it renders `<report>.<lang>.md` with `<html lang>`, and with that copy missing or older than the report it writes no HTML, removes an old one, and exits 3 naming the copy. The format check still reads the English report.
- Each of the 7 SKILL.md files has a **Page language** line: exit 3 means write the file it names in `REVIEW_PAGE_LANGUAGE`, whatever language the chat is in, then run the same command again; other documents stay English (A10).
- README flags table: one row. Plugin 2.23.0; the A10 amendment 2.24.0.

## Consequences

Trade-offs we accepted:

- A1: an exception to "each skill owns its flags": the lib, not a skill, owns it
- A2: you must know the code, not the language name
- A3: an English page can still reach you when the agent ignores the warning
- A4: a mixed page: Japanese text with English buttons
- A5: a term without brackets later in the same section
- A6: users who do not read Thai must set the flag to en, or they get English pages with a warning each time
- A7: small sample; it counts asks, not reading speed
- A8: six call sites to change
- A9: a later change needs a new question

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:542171e8bc053079 -->

- [ ] Default (happy, fail, edge): with REVIEW_PAGE_LANGUAGE unset, a page renders <name>.th.md when it is there, with Thai labels and <html lang="th"> (A6)
- [ ] Flag (happy, fail, edge): REVIEW_PAGE_LANGUAGE, one flag owned by lib/review-page, picks <name>.<code>.md; en gives the English page with no warning; it has a row in the README flags table (A1)
- [ ] BadValue (happy, fail, edge): a value that is not 2-3 lowercase letters (thai, TH, empty) stops each of the 6 skills with exit 2 and the fix, before it writes anything (A2)
- [ ] Fallback (happy, fail, edge): when the copy in the chosen language is missing or older than the English Markdown, no page is written, an old page is removed, the result names the copy to write (translate) and the command exits 3 after its other work (A10)
- [ ] Labels (happy, fail, edge): a code with no label set (ja) gets English labels and the body from its copy, with no error (A4)
- [ ] AllSkills (happy, fail, edge): definition-of-done, dev-workflow board, verify, retro, qa-sweep and zero-trust-review read the flag through pageLanguage(env) at start and pass the language to writePage (A8)
- [ ] BranchSum (happy, fail, edge): branch-summary build-report.mjs reads REVIEW_PAGE_LANGUAGE: it renders <report>.<lang>.md with <html lang>, exits 3 naming that copy when it is missing or older than the report, and exits 2 on a bad value (A10)
- [ ] SkillDocs (happy, fail, edge): each of the 7 SKILL.md files and rule reply-style/page-language say: exit 3 means write the copy it names in REVIEW_PAGE_LANGUAGE, whatever the chat language, then run the same command again; other documents stay English (A10)
- [ ] Terms (happy, fail, edge): rule reply-style/page-language: the agent writes the copy in the flag's language (default Thai), technical terms in English with the explanation in brackets the first time in each section (A5)
- [ ] Compat (happy, fail, edge): every Markdown file is byte for byte the same whatever the flag value (A6)
- [ ] Samples (happy, fail, edge): Nut opens a Thai sample page in the Claude app and confirms it reads well (A6)
- [ ] Ci (happy, fail, edge): the pull request CI is green (A6)

- feature flag: REVIEW_PAGE_LANGUAGE, default th, a 2-3 letter lowercase code; any other value is a hard error (A1)
- backward compat: Markdown unchanged; REVIEW_PAGE_LANGUAGE=en gives the English page as before; with th a missing copy now exits 3 with no page (was: English page + warning) (A10)
- non-goals: machine translation, translating docs in git, new label sets (A6)
- verify env: [cloud] this cloud session; [ci] CI green; [nut-app] Nut opens a Thai sample page in the Claude app (A6)
- test tiers: unit, e2e (A6)

Note (2026-12-21): [ADR 0031](0031-question-page.md) moved the renderer from the repo-root lib folder to `skills/review-page`; the decisions here stand.
