---
touches:
  - "rules/reply-style.md"
  - "rules/README.md"
  - "rules/enforcers.json"
  - "hooks/reply-style*.mjs"
  - "skills/review-page/**"
  - "skills/branch-summary/**"
  - "skills/ticket-writer/**"
  - "skills/*/SKILL.md"
  - "README.md"
  - ".claude-plugin/plugin.json"
dod: kigou-style
---
# 37. Kigou style

Date: 2026-12-24
Status: Accepted

> Changed 2026-12-29: issues, pull and merge request descriptions, comments and branch summaries use normal Markdown lists, not Kigou symbols.
> GitLab joins the lines of a paragraph, so the symbols ran together there. Kigou stays in chat replies and review pages.

## Context

### Why

the text that skills write for people is dense: 22 of 43 open issues and 10 of the last 20 closed PRs have a text block over 60 words (counted 2026-12-24)

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| new issues and PRs with a text block over 60 words (counted after the merge) | 22 of 43 open issues, 10 of the last 20 closed PRs | 0 of the next 10 | Rule, WarnTicket, WarnReport |
| real samples that Nut finds easier to scan | 0 of 3 | 3 of 3 | Samples |

### If we do nothing

Nut reads dense text before each decision

### How we know

- O1 (new issues and PRs with a text block over 60 words (counted after the merge)): Rule, WarnTicket, WarnReport in docs/verify/kigou-style.md
- O2 (real samples that Nut finds easier to scan): Samples in docs/verify/kigou-style.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

Nut asked on 2026-12-24: "อยากให้ skill ที่เขียนพวกคำอธิบายต่าง ๆ ตาม ticket หรือสรุปออกมาให้อ่านหรือตัดสินใจใช้วิธีเขียนตาม Kigou https://dt.in.th/Kigou". ADR 0010 set the words and sentences of the text; nothing set its layout. No ticket: the ADR and the PR carry it.

## Decision

### A1: Where does the Kigou rule live?

Context: source: your message of 2026-12-24; the plugin already has rules/reply-style.md, which every session loads and all 14 skills link
Options considered (the agent's analysis when the question was asked):
- (A) a new "Layout (Kigou)" section in rules/reply-style.md
  - pro: reaches every session and all 14 skills with no new link
  - pro: the skill exam can see it
  - con: the file is about 1 KB longer in every session
- (B) a new file rules/kigou.md, linked only by skills that write long text
  - pro: skills that write little text do not load it
  - con: two style files can drift apart
  - con: the skill exam cannot see it yet (issue #127)
- (C) ask users to install the dtinth/kigou plugin
  - pro: no text to maintain here
  - con: users without that plugin get nothing
  - con: it does not know our headings and tools
Recommended: A, the reply-style rule already covers the same text, and only its layout part is missing
Answer: A (a new "Layout (Kigou)" section in rules/reply-style.md)
Trade-off accepted: the file is about 1 KB longer in every session

### A2: Which text follows Kigou?

Context: source: you named tickets and summaries that people read or decide on; chat replies are not named
Options considered (the agent's analysis when the question was asked):
- (A) all text for people: tickets, PR bodies, summaries, reports, question pages, ADR prose and chat replies; not code comments, commit messages or files for agents
  - pro: one style everywhere you read
  - con: chat replies also change
- (B) the same, without chat replies
  - pro: chat stays as it is now
  - con: a summary in chat keeps the old style
- (C) tickets and branch summaries only
  - pro: smallest change
  - con: question pages, retro and verify reports stay dense
Recommended: A, you read and decide in all of these places
Answer: A (all text for people: tickets, PR bodies, summaries, reports, question pages, ADR prose and chat replies; not code comments, commit messages or files for agents)
Trade-off accepted: chat replies also change

### A3: Do headings get a symbol?

Context: source: I ran the ticket check: "## Why" passes, "## ■ Why" is not recognised, so the guard hook would refuse the ticket
Options considered (the agent's analysis when the question was asked):
- (A) headings stay plain; symbols go in the text below them, and ■ marks a bold sub-topic
  - pro: no tool changes, and old tickets still pass
  - pro: a real heading is already big and links work
  - con: it differs a little from the author's PR sample, which has no real headings
- (B) headings get ■, and every tool learns to skip it
  - pro: closest to the author's sample
  - con: many parsers change, and a missed one refuses good text
Recommended: A, the heading already does the job of ■
Answer: A (headings stay plain; symbols go in the text below them, and ■ marks a bold sub-topic)
Trade-off accepted: it differs a little from the author's PR sample, which has no real headings

### A4: How do we keep one line per item on screen?

Context: source: I rendered a sample: our HTML pages and the branch-summary page join Kigou lines into one line and drop the indentation; the author's sample shows that a GitHub PR body keeps them
Options considered (the agent's analysis when the question was asked):
- (A) teach both page renderers: a line that starts with a Kigou symbol gets its own line and indentation; a long line wraps under its own text
  - pro: pages look right, and phones too
  - pro: text without symbols renders as today
  - con: changes two renderers
  - con: Markdown files read on GitHub (ADR) still join lines, so those files use a normal list
- (B) no renderer change: use only normal Markdown lists, with a symbol after the dash
  - pro: works everywhere
  - con: every line has a bullet and a symbol
Recommended: A, you read on these pages, and wrapping under the text is better than the original
Answer: A (teach both page renderers: a line that starts with a Kigou symbol gets its own line and indentation; a long line wraps under its own text)
Trade-off accepted: changes two renderers; Markdown files read on GitHub (ADR) still join lines, so those files use a normal list

### A5: Does each symbol have one fixed meaning?

Context: source: Kigou names the symbols but gives no meaning for each; our rule says one word has one meaning
Options considered (the agent's analysis when the question was asked):
- (A) fixed: ■ sub-topic, ◆ main point, → result or detail of the line above, ※ side note, ①②③ ordered steps, bold for the key words; the 3 original sentences stay as the opening
  - pro: the same in every skill
  - con: less freedom in special cases
- (B) only the 3 original sentences; the agent picks
  - pro: shortest, and exactly the original
  - con: symbols can mean different things in two tickets
Recommended: A, one symbol for one meaning is what makes scanning fast
Answer: A (fixed: ■ sub-topic, ◆ main point, → result or detail of the line above, ※ side note, ①②③ ordered steps, bold for the key words; the 3 original sentences stay as the opening)
Trade-off accepted: less freedom in special cases

### A6: Full sentences or short phrases on a symbol line?

Context: source: our rule asks for short full sentences (ASD-STE100); the author's samples use both, for example "no new env vars"
Options considered (the agent's analysis when the question was asked):
- (A) a full short sentence for a reason, a result or an instruction; a phrase is fine for a "label: value" line
  - pro: clear reasons, short facts
  - con: the agent must judge which one a line is
- (B) always full sentences
  - pro: simplest rule
  - con: facts such as "Size: 3 files" get longer
- (C) phrases everywhere
  - pro: shortest
  - con: reasons lose the link between cause and result
Recommended: A, reasons need a verb and facts do not
Answer: A (a full short sentence for a reason, a result or an instruction; a phrase is fine for a "label: value" line)
Trade-off accepted: the agent must judge which one a line is

### A7: Does a tool check the style?

Context: source: nothing checks the reply-style rule today (your choice in ADR 0010); I can count words in a text block
Options considered (the agent's analysis when the question was asked):
- (A) a warning, never a refusal: the ticket check and the branch-summary builder name each text block over 60 words
  - pro: the agent gets the exact line to split
  - pro: good text is never blocked
  - con: the agent can ignore a warning
- (B) no check, the rule only
  - pro: no code
  - con: nothing shows when the rule fails
- (C) refuse such text
  - pro: strongest
  - con: a good long quote would block a ticket
Recommended: A, it gives a number to follow and blocks nothing
Answer: A (a warning, never a refusal: the ticket check and the branch-summary builder name each text block over 60 words)
Trade-off accepted: the agent can ignore a warning

### A8: Which flag turns it off?

Context: source: the project asks for a flag and backward compatibility; REPLY_STYLE_ENABLED=false removes the whole style rule today
Options considered (the agent's analysis when the question was asked):
- (A) new flag REPLY_STYLE_KIGOU_ENABLED, default true; false leaves the Kigou section out of the session and stops the warnings
  - pro: the other rules stay on
  - con: one more flag
  - con: a skill that opens the rule file still sees the section
- (B) only REPLY_STYLE_ENABLED
  - pro: no new flag
  - con: all or nothing
Recommended: A, layout is a matter of taste, more than the other rules
Answer: A (new flag REPLY_STYLE_KIGOU_ENABLED, default true; false leaves the Kigou section out of the session and stops the warnings)
Trade-off accepted: one more flag; a skill that opens the rule file still sees the section

### A9: Do we rewrite old text?

Context: source: 43 issues are open; you rewrote 9 issues to the new format in the ticket work of 2026-11-27
Options considered (the agent's analysis when the question was asked):
- (A) new text only; an old issue changes when someone works on it
  - pro: no mass edit on GitHub
  - con: old issues stay dense for now
- (B) rewrite the 22 dense open issues after the rule is merged
  - pro: all open issues are easy to scan
  - con: 22 edits, and each needs a check that nothing was lost
Recommended: A, you read an issue mostly when its work starts
Answer: A (new text only; an old issue changes when someone works on it)
Trade-off accepted: old issues stay dense for now

### A10: Is this the right goal and reason?

Context: source: my count of 2026-12-24: 22 of 43 open issues and 10 of the last 20 closed PRs have a text block over 60 words
Options considered (the agent's analysis when the question was asked):
- (A) target: 0 of the next 10 new issues and PRs have a block over 60 words; if we do nothing, you keep reading dense text before each decision
  - pro: easy to count
  - con: it measures length, not how clear the text is
- (B) no number: you read 3 samples and say if they are easier to scan
  - pro: measures what you feel
  - con: not repeatable
- (C) both A and B
  - pro: a number and your own eyes
  - con: you spend a few minutes on 3 samples
Recommended: C, a number alone cannot say that the text is easy to read
Answer: C (both A and B)
Trade-off accepted: you spend a few minutes on 3 samples

### A11: How do we test and verify it?

Context: source: the project steps ask for unit, integration, e2e, fuzz and a real run; editing reply-style.md makes the exam scores of all 14 skills old
Options considered (the agent's analysis when the question was asked):
- (A) unit, e2e and fuzz tests; real runs in the cloud, in CI and in your Claude app; one full skill exam before the merge (about $24)
  - pro: shows a drop in any skill before the merge
  - con: costs about $24 and needs a separate exam session
- (B) the same without the exam
  - pro: no exam cost
  - con: a drop in a skill shows only later
Recommended: A, one rule file changes all 14 skills at once
Answer: A (unit, e2e and fuzz tests; real runs in the cloud, in CI and in your Claude app; one full skill exam before the merge (about $24))
Trade-off accepted: costs about $24 and needs a separate exam session

### A12: How does the tool count 60 words?

Context: source: your answer Q7 A (warn over 60 words); Thai has no spaces between words, so a count by spaces sees a long Thai paragraph as a few words
Options considered (the agent's analysis when the question was asked):
- (A) count with the word splitter in Node (Intl.Segmenter, no new dependency); skip headings, tables, code, quotes, HTML comments and the original notes of an old ticket
  - pro: works for Thai and for text that mixes Thai and English
  - pro: text that must be kept word for word gives no warning
  - con: Thai splits into more, smaller words, so a Thai block warns a little earlier than an English one
- (B) count by spaces, English only
  - pro: simplest
  - con: a long Thai block never warns
- (C) count characters (400), any language
  - pro: same rule for all
  - con: the number no longer matches the "60 words" goal
Recommended: A, your tickets are English and your pages are Thai, and only A sees both
Answer: A (count with the word splitter in Node (Intl.Segmenter, no new dependency); skip headings, tables, code, quotes, HTML comments and the original notes of an old ticket)
Trade-off accepted: Thai splits into more, smaller words, so a Thai block warns a little earlier than an English one

### A13: Does the text that code writes change too?

Context: source: your answer Q2 A (all text for people); code also writes parts of a page: tables, the DoD checklist, the pros and cons, lists of findings
Options considered (the agent's analysis when the question was asked):
- (A) only text that an agent writes; tables, checklists and lists made by code stay
  - pro: these parts are already one item a line
  - pro: no tool that reads them breaks
  - con: a page has both normal lists and Kigou lines
- (B) code output also uses Kigou symbols
  - pro: one look for the whole page
  - con: many renderers, parsers and tests change
Recommended: A, the parts made by code are not the dense text that you see
Answer: A (only text that an agent writes; tables, checklists and lists made by code stay)
Trade-off accepted: a page has both normal lists and Kigou lines

### A14: Where does the word check live? (concept board)

Context: source: the ticket check (ticket-writer) and the branch-summary builder both need it (Q7 A); branch-summary already loads a file of ticket-writer when it is there
Options considered (the agent's analysis when the question was asked):
- (A) one file in ticket-writer; branch-summary loads it when ticket-writer is installed
  - pro: one copy, and the same way of loading as today
  - con: branch-summary installed alone gives no warning
- (B) one copy in each of the two skills, and a test that they are the same
  - pro: each skill works alone
  - con: two files to change every time
- (C) in the review-page skill, which both can load
  - pro: close to the page renderer
  - con: ticket-writer does not use review-page today, so it gets a new dependency
Recommended: A, a missing warning in a rare install costs little, and the plugin install always has both
Answer: A (one file in ticket-writer; branch-summary loads it when ticket-writer is installed)
Trade-off accepted: branch-summary installed alone gives no warning

### A15: Is this DoD right?

Context: source: your answers Q1-Q11 and the DoD page I sent with this round
Options considered (the agent's analysis when the question was asked):
- (A) yes, this DoD is right
  - pro: work goes on to the design
  - con: a later change needs a new answer from you
- (B) change something: write what in the note
  - pro: the list fits what you want
  - con: one more round
Recommended: A, each item comes from one of your answers
Answer: A (yes, this DoD is right)
Trade-off accepted: a later change needs a new answer from you

## Interface

The rule text tells the agent how to lay out text. Two renderers show that layout. One pure module counts words, and two tools print its warnings (A14).

**What the flag does** (`REPLY_STYLE_KIGOU_ENABLED`)

```mermaid
flowchart TD
  flag{"Kigou flag"}
  flag -->|"true (default)"| on["hook adds the Kigou rule, tools warn over 60 words"]
  flag -->|"false"| off["hook leaves the Kigou rule out, tools do not warn"]
  flag -->|"other value"| bad["stop: exit 2 with the fix"]
```

**Where the text goes**

```mermaid
flowchart TD
  agent["agent writes text"]
  agent --> pages["HTML pages: review-page and branch-summary"]
  agent --> tools["checks: issue-check and build-report"]
  pages --> rows["one row for each Kigou line"]
  tools --> layout["layout.mjs counts words"]
```

The pages do not read the flag: they show Kigou lines in the same way when it is `false`.

### Rule: `rules/reply-style.md`, section `## Layout (Kigou)`

The section opens with the 3 sentences of https://github.com/dtinth/kigou, word for word, then these rules, each with an id (`reply-style/kigou-*`) and a row in `rules/enforcers.json`:

- **Symbols:** `■ **Sub-topic**`, `◆` main point, `→` result or detail of the line above, `※` side note, `① ② ③` ordered steps, bold for key words. One full-width space (U+3000) for each level.
- **Where:** tickets, PR bodies, summaries, reports, question pages, ADR prose and chat replies. Not code comments, commit messages, files for agents, or lines that code writes.
- **Headings:** plain text. A symbol in a heading breaks the tools that find sections.
- **Sentences:** a reason, a result or an instruction is a full short sentence. A `label: value` line may be a phrase.
- **Files read on GitHub (an ADR):** a normal list, because GitHub joins the lines.
- **Fixed lines:** a line that a tool reads (`unknown: ...`, `env: ...`, `**Branch**: ...`) gets no symbol.

The reply-style line in each SKILL.md also names the Kigou layout.

### Hook: `hooks/reply-style.mjs`

| Input | Output |
|---|---|
| both flags on (default) | the whole rule file, as today |
| `REPLY_STYLE_KIGOU_ENABLED=false` | the rule file without the `## Layout (Kigou)` section |
| `REPLY_STYLE_ENABLED=false` | nothing, as today |
| another value in one of the flags | exit 2; stderr names the flag, the value and the fix |

New export: `withoutKigou(text) -> text`. A text with no such section comes back as it is.

### Module: `skills/ticket-writer/layout.mjs` (pure, no dependency)

| Export | Input and output |
|---|---|
| `BLOCK_WORDS_MAX` | `60` |
| `countWords(text) -> number` | words found by `Intl.Segmenter`, Thai and English; a code span or a URL is one word |
| `denseBlocks(markdown) -> [{ line, words }]` | each block over the limit; `line` starts at 1. A block ends at a blank line, a heading, a table row, a list item, a quote, a fence, a line that starts with a Kigou symbol or a `**Label**: ...` line (added in TDD: the 5 lines of a branch-summary fast path must follow each other). The list marker is not a word. Headings, tables, code, quotes, HTML comments, the original-notes section and the `Definition of Done` section (`dod.mjs` writes it and reads it back) are not counted |
| `layoutWarnings(markdown, env) -> [text]` | one line for each block: `line 12: 84 words in one block (over 60): split it, one idea a line`; `[]` when the flag is `false`; throws `FlagError` on another value |

### Tools

| Command | Change | Errors |
|---|---|---|
| `ticket.mjs issue-check --body FILE` | adds `warnings: [text]` when there is one; `ok`, `errors` and the exit code stay | bad flag value: exit 2 with the fix |
| `build-report.mjs <report.md> <report.html>` | prints the same warnings on stderr, for the report and for the translated copy that the page shows, and still builds the page. Without ticket-writer there are no warnings | bad flag value: exit 2 with the fix |

### Pages

| Renderer | Change |
|---|---|
| `skills/review-page/page.mjs` `renderMarkdown` | a paragraph line that starts with `■ □ ◆ ◇ → ※` or `①`-`⑳` becomes its own row in `<div class="kigou">`: symbol and text in two columns, so a long line wraps under its text; one indent for each leading U+3000, 4 at most. A line with no symbol after it belongs to that row |
| `skills/branch-summary/report-template.html` | the same rows, through a `paragraph` renderer of `marked`; DOMPurify still cleans the result |

Text inside a row goes through the same escape as other text. A page with no Kigou line keeps its HTML byte for byte, except for the added CSS rules.

### Flag

`REPLY_STYLE_KIGOU_ENABLED`, `true` or `false`, default `true`. It is one flag for the hook and both tools, an exception to "each skill owns its flags" like `REVIEW_PAGE_LANGUAGE` (ADR 0026): the layout belongs to the reader, not to a skill.

## Consequences

Trade-offs we accepted:

- A1: the file is about 1 KB longer in every session
- A2: chat replies also change
- A3: it differs a little from the author's PR sample, which has no real headings
- A4: changes two renderers; Markdown files read on GitHub (ADR) still join lines, so those files use a normal list
- A5: less freedom in special cases
- A6: the agent must judge which one a line is
- A7: the agent can ignore a warning
- A8: one more flag; a skill that opens the rule file still sees the section
- A9: old issues stay dense for now
- A10: you spend a few minutes on 3 samples
- A11: costs about $24 and needs a separate exam session
- A12: Thai splits into more, smaller words, so a Thai block warns a little earlier than an English one
- A13: a page has both normal lists and Kigou lines
- A14: branch-summary installed alone gives no warning
- A15: a later change needs a new answer from you

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:4f4571484ae8043b -->

- [ ] Rule (happy, fail, edge): rules/reply-style.md has a section "Layout (Kigou)": it opens with the 3 original sentences and gives each symbol one meaning (■ sub-topic, ◆ main point, → result or detail of the line above, ※ side note, ①②③ ordered steps, bold for key words) (A5)
- [ ] Scope (happy, fail, edge): the section says where it applies (tickets, PR bodies, summaries, reports, question pages, ADR prose, chat replies) and where it does not (code comments, commit messages, files for agents, lines that code writes) (A2)
- [ ] Links (happy, fail, edge): each SKILL.md that names the reply style also names the Kigou layout, and every SKILL.md stays under its size cap (A1)
- [ ] Heading (happy, fail, edge): the section says that a heading stays plain; a ticket with Kigou lines under plain headings passes issue-check and the ticket-why guard (A3)
- [ ] Phrase (happy, fail, edge): the section says: a reason, a result or an instruction is a full short sentence, and a "label: value" line may be a phrase (A6)
- [ ] Page (happy, fail, edge): a review page shows each line that starts with a Kigou symbol on its own row, one indent for each full-width space, and a long line wraps under its own text; HTML inside such a line stays text (A4)
- [ ] Report (happy, fail, edge): the branch-summary page does the same as Page (A4)
- [ ] Same (happy, fail, edge): text with no Kigou line renders byte-equal to today on both pages; a symbol inside code, a table, a normal list or the middle of a line changes nothing (A4)
- [ ] MdFile (happy, fail, edge): the section says that a Markdown file read on GitHub (an ADR) uses a normal list, because GitHub joins the lines (A4)
- [ ] WarnTicket (happy, fail, edge): ticket.mjs issue-check names each text block over 60 words (line number and word count) as a warning; ok and the exit code stay as they are today (A7)
- [ ] WarnReport (happy, fail, edge): build-report.mjs gives the same warnings on stderr, and still builds the page (A7)
- [ ] Count (happy, fail, edge): words are counted right in Thai, English and mixed text; headings, tables, code, quotes, HTML comments and original notes are not counted (A12)
- [ ] Flag (happy, fail, edge): REPLY_STYLE_KIGOU_ENABLED (true or false, default true): false leaves only this section out of the session and stops both warnings; any other value stops the hook and both tools with the fix (A8)
- [ ] Compat (happy, fail, edge): REPLY_STYLE_ENABLED=false adds nothing to the session, as today; the 43 open issues get the same issue-check result as before (A9)
- [ ] Samples (happy, fail, edge): Nut reads 3 real samples (a ticket, a PR body, a branch summary) written with the new rule and says that they are easier to scan (A10)
- [ ] Exam (happy, fail, edge): one full skill exam before the merge: no skill scores lower than the baseline (A11)
- [ ] Ci (happy, fail, edge): unit, e2e and fuzz tests pass in CI on every Node version and system of the matrix (A11)

- feature flag: REPLY_STYLE_KIGOU_ENABLED, default true (A8)
- backward compat: old issues and reports pass as before; text with no Kigou line renders as before (A9)
- non-goals: rewrite of open issues, Kigou symbols in tables, checklists and lists that code writes, symbols in headings, a refusal of dense text (A13)
- verify env: [cloud] the tools and pages in the cloud container; [ci] CI green; [nut-app] Nut reads the 3 samples in the Claude app (A11)
- test tiers: unit, integration, e2e, fuzz (A11)
