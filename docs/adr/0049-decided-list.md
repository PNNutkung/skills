---
touches:
  - "skills/review-page/**"
  - "skills/definition-of-done/**"
  - "rules/ask-dont-assume.md"
dod: decided-list
---
# 49. Question pages ask only what matters and list the other decisions

Date: 2026-12-29
Status: Accepted

## Context

### Why

the question page asks about every point, also when the answer changes nothing: 310 of 324 checked answers matched the recommendation

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| questions for each piece of work | about 18 (722 in 41 files) | 6 or fewer | Matters, Grill |
| open questions that do not say why the user's choice matters | all | 0 | Matters |
| decisions made without a question that the user cannot see | not listed anywhere | 0 | List, Plan |

### If we do nothing

the user answers about 18 questions for each piece of work, and about 17 of them only confirm the recommendation

### How we know

- O1 (questions for each piece of work): Matters, Grill in docs/verify/decided-list.md
- O2 (open questions that do not say why the user's choice matters): Matters in docs/verify/decided-list.md
- O3 (decisions made without a question that the user cannot see): List, Plan in docs/verify/decided-list.md

Quoted verbatim from the ticket and the specs this decision rests on:

T1: Question files with no decision work as before.
T2: A decision that the user does not name stays as it is.
T3: The decisions reach the DoD, the ADR and the plan page.
T4: The grill asks only about looks, design, scope, money and steps that cannot be undone.
T5: A real browser shows the page in light and dark, on a phone and on a computer.
T6: The proposals of `retro` and the questions of `qa-sweep`.

## Decision

### A1: How should the "decided for you" list look on the question page?

Context: source: it is about looks, where the user most often chose differently from the recommendation
Options considered (the agent's analysis when the question was asked):
- (A) The list is below the questions, one row for each decision, press to open
  - detail: Each row has the subject, the choice and the reason
  - detail: An open row shows the other options, and the user can choose another one
  - detail: Copy adds only the changed decisions, such as `D3 B`
  - pro: the questions that need an answer are on top
  - pro: a change needs no typing
  - con: the other options show only after a press
- (B) A table below the questions, everything visible
  - detail: The other options are in the table
  - detail: To change one, the user types `D3 B` after the answers
  - pro: all of it is visible at once
  - con: the table is dense and hard to read on a phone
- (C) Like A, but above the questions
  - pro: the user sees the list before the answer
  - con: the user scrolls past the list to reach the questions
Recommended: A, the questions that need the user are on top, and the list can still be read without a press
Answer: A (The list is below the questions, one row for each decision, press to open)
Trade-off accepted: the other options show only after a press

## Interface

```mermaid
flowchart LR
  file[questions.md: Q and D blocks] --> page[question page]
  page -->|Q1 A, D3 B| save[answers.md and answers.decided.md]
  save --> dod[dod.mjs check]
  dod --> adr[ADR]
  adr --> plan[plan page]
```

### Question file

```
Q1: Which look?
matters: looks
...
D3: Where does a changed decision go?
(A) a file of its own
(B) answers.md
decided: A, older readers of answers.md take the line as a part of the answer above it
```

- `matters:` is one of `looks`, `design`, `scope`, `money`, `undo` (a step that cannot be undone). `review-page.mjs` alone takes a question without it, but refuses another word.
- A decision needs a title, 2 options or more, and `decided: <letter>, <reason>`. `source:`, `+` and `-` lines and Kigou details are optional.
- JSON: `matters` in a question, and `"decisions": [{"id", "title", "source", "options", "decided", "reason"}]`.
- The limit of 25 words a line holds for a decision too. The translated copy has the same decisions, letters and choices.

### Commands

| Command | Change |
|---|---|
| `review-page.mjs check`, `page` | check and show the decisions; a file with decisions and no question is allowed |
| `review-page.mjs answers --line 'Q1 A, D3 B: note'` | also saves the decisions; output `decided: [{id, pick, note, was}]` when there are some |
| `dod.mjs questions` | refuses an open question with no `matters:`, and decisions when the flag is false |
| `dod.mjs check` | takes `{"kind": "decided", "ref": "D3", "quote": "..."}`; the quote is in the option in force, or in the user's own words |
| `dod.mjs adr`, `adr-check`, `plan` | write, keep and show the decisions |

### Files

- `answers.decided.md` is next to `answers.md` (`<name>.decided.md` for another answers file). Its blocks are `D3: B: note`, `time:` and `was:`, as in `answers.md`.
- The ADR part of a decision is `### D3: <title>`, the options, `Decided for the user: A (<option>), <reason>` and, after a change, `Changed by the user: B (<option>)`.

### Errors

- Exit 1 and nothing saved: an unknown D id or letter, or one decision twice in the line.
- Exit 1 and no page: a missing part of a decision, or an open question with no `matters:`.
- Exit 2: `DOD_DECIDED_LIST_ENABLED` is not `true` or `false`.
- `dod.mjs questions` next to an older review-page skill names the install line.

### Decided for the user in this work

The user saw these on the question page and changed none.

| # | Subject | Choice | Reason |
|---|---|---|---|
| D1 | a decision that the user does not name | it stands, and can change later | an answer for each one is the same as asking |
| D2 | a question that does not say why the user must choose | a stop, no page | a warning was skipped before (ADR 0026) |
| D3 | the reasons to ask | looks, design, scope, money, undo | "other" would let every question in |
| D4 | the flag | on by default, false asks everything | the user chose this way, and can turn it off at once |
| D5 | old question files | work as before | open work does not stop |
| D6 | where a change is saved | `answers.decided.md` | readers of `answers.md` would take it as a part of the answer above |
| D7 | after a change | the DoD fails until it follows | code checks it, not memory |
| D8 | decisions made after the question page | on the plan page | nothing hidden and no extra wait |
| D9 | detail of a decision | short: choice, reason, 1 other option or more | the list must be quick to read |
| D10 | target | 6 questions or fewer for each piece of work | later retros can count it |
| D11 | proof | unit, fuzz, integration, e2e, a real browser, CI | the page must read well on a phone |
| D12 | who writes the code | this session, tests first; another agent reviews | cheaper, and it worked for PR 174 |

## Consequences

Trade-offs we accepted:

- A1: the other options show only after a press

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:a3f235299ac2ab66 -->

- [ ] Parse (happy, fail, edge): a question file (Markdown or JSON) can hold decisions D1, D2, ...: a title, 2 options or more, and `decided: A, reason`; pros, cons and a source are optional; the check names each missing or wrong part (A1)
- [ ] Old (happy, fail, edge): a question file with no decision is read, checked and answered as before, and an answered question needs no new field (T1)
- [ ] Matters (happy, fail, edge): `dod.mjs questions` writes no page while an open question has no `matters:` with one of looks, design, scope, money, undo; the page shows that reason next to the title (A1)
- [ ] List (happy, fail, edge): the page shows a list below the questions, one row for each decision with its title, choice and reason; an open row shows every option and lets the user choose another one (A1)
- [ ] Copy (happy, fail, edge): the copied line holds each open question and only the changed decisions, such as `Q1 A, D3 B`; a decision that is not in the line stands (T2)
- [ ] Save (happy, fail, edge): `answers` saves a changed decision in `answers.decided.md` next to the answers file, keeps the older choice as `was:`, and saves nothing at all when a decision id or a letter is not in the file (A1)
- [ ] Follow (happy, fail, edge): a DoD item can have the source kind `decided` with its D id; `dod.mjs check` refuses it when the quote is not in the option that is in force now, so a changed decision stops the DoD until the item follows it (A1)
- [ ] Record (happy, fail, edge): the ADR has one `### D<n>` part for each decision with all options, the choice, the reason and a change by the user; `adr-check` refuses an ADR that dropped one, and paired-agent-tdd and qa-sweep read an item that cites D<n> (T3)
- [ ] Plan (happy, fail, edge): the plan page lists every decision, and its code changes when a decision changes (A1)
- [ ] Flag (happy, fail, edge): `DOD_DECIDED_LIST_ENABLED` is true by default; with false `dod.mjs questions` needs no `matters:` and refuses a decision with the fix to ask it as a question; any other value stops the tool (A1)
- [ ] Grill (happy): the definition-of-done text tells the agent to ask only about looks, design, scope, money and steps that cannot be undone, and to list each other decision; SKILL.md stays under its 16000 byte cap (T4)
- [ ] Look (happy): in a real browser at phone and computer width, in light and dark, the list needs no sideways scroll and its text has a contrast of 4.5:1 or more (T5)
- [ ] Ci (happy): CI is green on Ubuntu and macOS (A1)

- feature flag: DOD_DECIDED_LIST_ENABLED, default true; false asks everything as before (A1)
- backward compat: question files with no decision, answers.md and its readers stay as they are; plugin 2.45.0 (T1)
- non-goals: the proposals of retro and the questions of qa-sweep, the paused cut of definition-of-done/SKILL.md, the exam files (T6)
- verify env: [cloud] cloud container (Linux) with real commands and Chromium; [ci] GitHub Actions on Ubuntu and macOS (A1)
- test tiers: unit, fuzz, integration, e2e (A1)
