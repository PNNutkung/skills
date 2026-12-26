---
touches:
  - "skills/review-page/**"
  - "skills/definition-of-done/**"
  - "skills/ticket-writer/**"
  - "rules/checks/copies.mjs"
dod: kigou-options
---
# 47. Options on a question page follow the Kigou layout

Date: 2026-12-26
Status: Accepted

## Context

### Why

an option on a question page is one bold paragraph, packed and hard to read; 253 of 1,662 options in 41 old question files have more than 25 words

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| options over 25 words in new question files | 253 of 1,662 | 0 | Stop, Copy |

### If we do nothing

about 1 of 7 options stays hard to read each time the user decides

### How we know

- O1 (options over 25 words in new question files): Stop, Copy in docs/verify/kigou-options.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: What happens when an agent still packs a long text into the title of an option?

Context: source: my count of 41 old question files. The Kigou rule is there since 2026-12-24, but nothing checks an option, and Q8 of issue #160 came after it
Options considered (the agent's analysis when the question was asked):
- (A) Stop: no page until the title is short
  - detail: The check names the option and its number of words.
  - detail: The agent moves the details to Kigou lines, then runs the command again.
  - detail: 25 words is the limit of a sentence in our style rule.
  - pro: a packed option never reaches you
  - con: the agent writes the file 1 more time when it forgets
- (B) Warn: the page still comes
  - detail: The same count, but only as a warning, as tickets do today (ADR 0037).
  - pro: a page is never late
  - con: the agent can skip the warning, and you get the same page as in the screenshot
Recommended: A, an English page with a warning was skipped before, and only a stop fixed it (ADR 0026)
Answer: A (Stop: no page until the title is short)
Trade-off accepted: the agent writes the file 1 more time when it forgets

### A2: Which parts of a question follow the new rule?

Context: source: you wrote "option". A question also has the box above the options (where it comes from, what, why, gain)
Options considered (the agent's analysis when the question was asked):
- (A) The option only
  - detail: The **title**: 25 words or less.
  - detail: The **details**: Kigou lines, each 25 words or less.
  - detail: Each **+ and - line**: 25 words or less.
  - detail: This holds for each page with questions, also when the option is folded after your answer.
  - pro: small, and it is the part in your screenshot
  - con: a long text in the box above the options stays as it is
- (B) The option and the box above it
  - detail: All of A.
  - detail: The 4 texts of the box and the reason also take Kigou lines and the limit.
  - pro: the whole question has one layout
  - con: more to write for each question, and a bigger change
Recommended: A, only 6 of 3,452 old + and - lines are over the limit, and the box is short in your screenshot
Answer: B (The option and the box above it)
Trade-off accepted: more to write for each question, and a bigger change

### A3: When is this done, and how do we prove it?

Context: source: my count of 41 old question files, and your screenshot
Options considered (the agent's analysis when the question was asked):
- (A) These targets
  - detail: **Target**
    - detail: 0 options over 25 words in new question files. Today: 253 of 1,662.
  - detail: **Proof**
    - detail: Q8 of issue #160 in the new layout, on your phone. You say if it is easy to read.
    - detail: A real browser in the cloud: light, dark, phone and computer width.
    - detail: CI on Ubuntu and macOS.
  - detail: **Tests**
    - detail: unit, random input, integration and e2e.
  - detail: **Left out**
    - detail: old pages, tickets and the retro page. No paid exam of the skills.
  - detail: **If we do nothing**
    - detail: about 1 of 7 options stays hard to read each time you decide.
  - pro: a number and your own check
  - con: no measure of the time that you save
- (B) A, and the paid exam of the skills
  - detail: All of A.
  - detail: One full exam of all skills before the merge.
  - pro: shows that no other skill gets worse
  - con: about $26, and no exam case tests a question page
Recommended: A, the exam cannot see this change
Answer: A (These targets)
Trade-off accepted: no measure of the time that you save

### A4: Does this need a flag?

Context: source: the project rule: always think of old versions and a flag. The flag REPLY_STYLE_KIGOU_ENABLED is there for the Kigou layout
Options considered (the agent's analysis when the question was asked):
- (A) Use the flag that is there
  - detail: `REPLY_STYLE_KIGOU_ENABLED=false` turns the new check off.
  - detail: The default stays `true`.
  - detail: An old question file with short options gives the same page as today.
  - pro: no new name to learn
  - con: you cannot turn off only this check
- (B) A new flag for this check only
  - detail: For example `REVIEW_PAGE_OPTION_CHECK_ENABLED`, default `true`.
  - pro: each check has its own switch
  - con: one more flag for a small thing
Recommended: A, both are the same choice: Kigou or not
Answer: A (Use the flag that is there)
Trade-off accepted: you cannot turn off only this check

### A5: Who writes the tests and the code?

Context: source: our workflow uses paired agents (one writes tests, one writes code) and needs your word for the short way
Options considered (the agent's analysis when the question was asked):
- (A) This session writes both, tests first
  - detail: Each test fails before the code is there.
  - detail: A **different agent** reviews the code.
  - detail: The mutation gate (it puts bugs in the code to test the tests) still runs.
  - pro: faster, with the same gates at the end
  - con: the same agent writes the tests and the code
- (B) Paired agents
  - detail: One agent writes the tests, another writes the code.
  - pro: the tests come from another head
  - con: more time and tokens for about 4 files
Recommended: A, the change is small, and the review and the mutation gate stay
Answer: A (This session writes both, tests first)
Trade-off accepted: the same agent writes the tests and the code

### A6: How should the details of an option look?

Context: source: your screenshot. Each option below shows the same text of Q8, with nothing left out
Options considered (the agent's analysis when the question was asked):
- (A) Kigou lines, all visible
  - pro: you see everything at one look, in the layout that you know from tickets
  - con: the longest card on a phone
- (B) A table: the name on the left, the text on the right
  - pro: easy to compare 2 options part by part
  - con: narrow text on a phone, and each detail needs a name
- (C) Only the title; tap to open the details
  - pro: the shortest page
  - con: you can choose without seeing a detail that matters
Recommended: A, you asked for Kigou, and nothing is hidden
Answer: A (Kigou lines, all visible)
Trade-off accepted: the longest card on a phone

## Interface

**The file format.** A text of a question can go on with Kigou lines below its first line. This holds for an option, `source`, `context`, `doing`, `why`, `gain` and the reason of `recommended`.

```
why: the check is slow
  ◆ It takes 30 minutes.
(A) Keep the old rule
  ◆ **Target**
  　→ 0 missed bugs
  + nothing to learn
  - slow
recommended: A, it is safe
  ◆ PR #152 shows it.
```

- The first line of an option is its **title**. Each Kigou line below it is a **detail**.
- A Kigou line starts with one of `■ □ ◆ ◇ → ※ ①`-`⑳`. One full-width space before it is one level.
- A plain line below a detail belongs to that detail.
- JSON has no new key: the same text with line breaks, `"text": "Keep the old rule\n◆ **Target**"`.

**Modules**

| Module | New or changed | Input and output |
|---|---|---|
| `review-page/page.mjs` | `parseQuestions(md)` | the same shape; a text can now hold line breaks and Kigou lines |
| `review-page/page.mjs` | `splitText(text)` | `{ lead, rows: [{ level, sign, text }] }`; a text with no Kigou line below its first line is all `lead` |
| `review-page/page.mjs` | the picker | the lead as today, then one row for each detail; the options stand in one column when one of them has a detail |
| `review-page/words.mjs` | new: `countWords(text)`, moved out of `ticket-writer/layout.mjs` | a number; Thai and English, a code span or a URL is one word |
| `ticket-writer/words.mjs` | new: a byte copy, in `rules/checks/copies.mjs` | CI fails when the copy differs |
| `review-page/questions.mjs` | `LINE_WORDS_MAX = 25`, `layoutErrors(questions)` | one error for each line over the limit |
| `review-page/questions.mjs` | `sameShape(doc, copy)` | also compares the number of details in each part |
| `review-page/review-page.mjs` | `check`, `page` | run `layoutErrors` on the open questions, and `page` also on the copy |
| `review-page/review-page.mjs` | `answers` | does not run `layoutErrors` |
| `definition-of-done/dod.mjs` | `questions` | the same rule as `page` |
| `definition-of-done/adr.mjs` | `parseQuestions`, `renderAdr`, `checkAdrSources` | a detail becomes `  - detail: <text>` under its option, one more indent for each level, with no symbol; details of `source`, `context` and `recommended` join their line with `; ` |

**Errors** (exit 1, no page)

- `Q8 (A) title: 122 words, the limit is 25. Keep a short title and put each detail on its own Kigou line below it (◆ ...)`
- `Q8 (A) detail 2: 31 words, the limit is 25. Split it, one idea a line`
- `Q8 why: 40 words, the limit is 25. Split it, one idea a line`
- `the copy: Q8 (A) title: 137 words, ...` for the translated copy
- `Q8 (A): the copy has 3 details but the source has 5`

**Flag.** `REPLY_STYLE_KIGOU_ENABLED` (default `true`). `false`: no `layoutErrors`; the rows still show. Another value: exit 2 with the fix. `DOD_QUESTIONS_CHECK_ENABLED=false` also turns the limit off in `dod.mjs questions`.

**Also fixed.** In the dark theme the `+` and `-` signs keep the dark colors of the light theme and are hard to see. They get the light green and light red that the style sheet names already.

```mermaid
flowchart TD
  file["questions.md or .json"] --> read["readQuestions"]
  read --> flag{"REPLY_STYLE_KIGOU_ENABLED"}
  flag -->|"true (default)"| limit{"open question: a line over 25 words?"}
  limit -->|yes| stop["exit 1: names the line and its words"]
  limit -->|no| copy{"translated copy: same details, same limit?"}
  flag -->|false| shape{"translated copy: same details?"}
  copy -->|no| stop
  shape -->|no| stop
  copy -->|yes| page["page: title, then one row for each detail"]
  shape -->|yes| page
  page --> answer["answers.md"]
  answer --> adr["ADR: a normal list"]
```

## Consequences

Trade-offs we accepted:

- A1: the agent writes the file 1 more time when it forgets
- A2: more to write for each question, and a bigger change
- A3: no measure of the time that you save
- A4: you cannot turn off only this check
- A5: the same agent writes the tests and the code
- A6: the longest card on a phone

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:ec8906e4ca99c26f -->

- [ ] Rows (happy, fail, edge): an option shows its short title in bold, and each Kigou line below it on its own row in normal weight, before the + and - lines; the same for an open and for an answered question (A6)
- [ ] Box (happy, fail, edge): source, context, doing, why, gain and the reason also take Kigou lines, and the page shows each on its own row (A2)
- [ ] Stop (happy, fail, edge): no page is made while an open question has a title, a detail line, a + or - line, or a line of the box or the reason with more than 25 words; the error names the question, the part and its number of words (A1)
- [ ] Copy (happy, fail, edge): the translated copy is held to the same limit, and to the same number of detail lines in each part as its source (A1)
- [ ] Sent (happy, fail, edge): saving an answer never fails because of the limit, and a question that has an answer is not checked again (A4)
- [ ] Flag (happy, fail, edge): REPLY_STYLE_KIGOU_ENABLED=false turns the limit off and the page still shows the rows; a value that is not true or false stops the command with the fix (A4)
- [ ] Json (happy, fail, edge): a JSON question file with the same texts gives the same page and the same errors as the Markdown file (A2)
- [ ] Adr (happy, fail, edge): the ADR keeps each detail line word for word, as a normal list under its option (A2)
- [ ] Same (happy, fail, edge): a question file with no Kigou line gives the same page as before, except for the style sheet (A4)
- [ ] Browser (happy, fail, edge): in a real browser at phone and computer width, light and dark: no text is cut off, nothing scrolls sideways, and a tap on a detail line picks the option (A3)
- [ ] Phone (happy, fail, edge): the user reads Q8 of issue #160 in the new layout on a phone and says that it is easy to read (A3)
- [ ] Ci (happy, fail, edge): all CI jobs of the pull request are green (A3)

- feature flag: REPLY_STYLE_KIGOU_ENABLED=true|false, default true (the flag that is there; no new one) (A4)
- backward compat: an old question file with short options gives the same page as before (A4)
- non-goals: old pages, tickets, the retro page, the paid exam of the skills (A3)
- verify env: [cloud] this container with a real browser; [ci] the GitHub Actions run of the pull request; [nut-phone] the page on the phone of the user (A3)
- test tiers: unit, fuzz, integration, e2e (A3)
