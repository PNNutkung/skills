---
touches:
  - "skills/review-page/**"
  - "skills/definition-of-done/*.mjs"
  - "skills/definition-of-done/SKILL.md"
  - "skills/dev-workflow/*.mjs"
  - "skills/dev-workflow/SKILL.md"
  - "skills/verify/*.mjs"
  - "skills/verify/fixtures/realrun.mjs"
  - "skills/verify/SKILL.md"
  - "skills/retro/*.mjs"
  - "skills/retro/SKILL.md"
  - "skills/qa-sweep/*.mjs"
  - "skills/qa-sweep/SKILL.md"
  - "skills/zero-trust-review/*.mjs"
  - "skills/zero-trust-review/fixtures/sandbox-run.mjs"
  - "skills/zero-trust-review/SKILL.md"
  - "rules/checks/**"
  - "README.md"
  - ".claude-plugin/*"
  - "docs/adr/**"
  - "docs/verify/review-html.md"
  - "docs/retro/**"
dod: review-html
---
# 25. Review documents as HTML pages

Date: 2026-12-08
Status: Accepted

## Context

### Why

Nut reviews raw Markdown in the app, which is slow for tables, long lists and options; the coordinator hand-makes HTML pages each time

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| kinds of review document given as an HTML page | 2 of 10 | 10 of 10 | Pages, Board |

### If we do nothing

slower reviews and extra tokens to hand-make pages each time

### How we know

- O1 (kinds of review document given as an HTML page): Pages, Board in docs/verify/review-html.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: Which documents get an HTML page?

Context: review docs today: DoD questions.md, DoD <slug>.md, ticket text, ADR draft, docs/verify/<slug>.md, retro report.md, qa-sweep report.md, zero-trust-review report; board and branch-summary are already HTML (facts.md)
Options considered (the agent's analysis when the question was asked):
- (A) Every document the user must review or approve, in all skills listed in facts.md
  - pro: one rule, nothing is left as raw Markdown
  - con: more skills change; more tests
- (B) Only the workflow core: DoD questions, DoD confirm page, ADR draft, verify, retro report
  - pro: smaller first PR
  - con: qa-sweep and zero-trust reports stay Markdown for now
- (C) Only the grill questions and the DoD confirm page
  - pro: smallest change; the most frequent review
  - con: ADR, verify and retro still raw Markdown
Recommended: A, the user asked for "any document I review"
Answer: A (Every document the user must review or approve, in all skills listed in facts.md)
Trade-off accepted: more skills change; more tests

### A2: Where does the HTML file go?

Context: run folders live in ~/.cache or /tmp; ADR and docs/verify are committed (facts.md)
Options considered (the agent's analysis when the question was asked):
- (A) Next to the Markdown in the run folder or a temp folder; never in git; the tool prints the path
  - pro: git stays Markdown only, as asked
  - pro: no .gitignore change
  - con: the HTML of a committed doc is a copy that can go stale after a hand edit
- (B) Next to the Markdown everywhere, with *.review.html in .gitignore
  - pro: easy to find
  - con: a stray HTML file in the working tree; another repo's .gitignore may not have the line
Recommended: A
Answer: A (Next to the Markdown in the run folder or a temp folder; never in git; the tool prints the path)
Trade-off accepted: the HTML of a committed doc is a copy that can go stale after a hand edit

### A3: Does the page need the network?

Context: branch-summary loads marked, DOMPurify and mermaid from jsdelivr (report-template.html:12-14); an artifact viewer or an offline laptop may block a CDN
Options considered (the agent's analysis when the question was asked):
- (A) Static page: Node renders the Markdown to HTML before writing; no script, works offline; a mermaid block shows as code plus a link-free note
  - pro: opens anywhere, also in a strict viewer
  - pro: no CDN supply-chain risk
  - con: we write and test our own Markdown subset renderer (no npm deps in this repo)
  - con: diagrams are not drawn
- (B) Static page plus mermaid from the CDN only when the doc has a mermaid block (falls back to code when blocked)
  - pro: diagrams drawn when the network is there
  - con: one pinned CDN script with SRI to maintain
- (C) Same as branch-summary: render in the browser from the CDN
  - pro: reuse existing template code
  - con: blank page with no network or a strict CSP
Recommended: B
Answer: B (Static page plus mermaid from the CDN only when the doc has a mermaid block (falls back to code when blocked))
Trade-off accepted: one pinned CDN script with SRI to maintain

### A4: Can the user answer in the page?

Context: grill answers go to answers.md as "A4: B" (DoD SKILL.md); the user now types them in chat
Options considered (the agent's analysis when the question was asked):
- (A) Read only
  - pro: simplest; no script
  - con: the user still types every answer
- (B) Questions page has an option picker per question and a Copy button that makes one line like "Q1 A, Q2 B, Q3 C: note" to paste in chat
  - pro: fast answers, no typos in ids
  - con: needs a small inline script (CSP by hash); text the user adds still must be pasted
- (C) B plus the same picker on retro proposals (P1 A / P2 B)
  - pro: one way to answer both
  - con: a bit more work
Recommended: C
Answer: C (B plus the same picker on retro proposals (P1 A / P2 B))
Trade-off accepted: a bit more work

### A5: Feature flag

Context: Nut's rule: _ENABLED true|false, each skill reads only its own flags, invalid value is a hard error (README:93)
Options considered (the agent's analysis when the question was asked):
- (A) One flag per skill that writes a page, default true (DOD_REVIEW_HTML_ENABLED, RETRO_REVIEW_HTML_ENABLED, VERIFY_..., QA_..., ZT_...)
  - pro: matches the rule "each skill owns its flags"
  - pro: turn off one skill only
  - con: five new flags in README
- (B) One plugin-wide REVIEW_HTML_ENABLED, default true, owned by a shared hook like REPLY_STYLE_ENABLED
  - pro: one switch
  - con: every skill depends on one shared flag (against the rule)
- (C) Per skill, default false (opt-in)
  - pro: nothing changes for other users
  - con: Nut must set five flags
Recommended: A
Answer: A (One flag per skill that writes a page, default true (DOD_REVIEW_HTML_ENABLED, RETRO_REVIEW_HTML_ENABLED, VERIFY_..., QA_..., ZT_...))
Trade-off accepted: five new flags in README

### A6: Backward compatibility

Options considered (the agent's analysis when the question was asked):
- (A) The Markdown files stay byte-for-byte the same; the HTML is an extra file; with the flag false nothing new is written
  - pro: AI tools, checks and git see no change
  - con: two files per document
- (B) The HTML replaces the Markdown for review-only files in the run folder
  - pro: one file
  - con: breaks dod.mjs questions, retro check and anything that reads them
Recommended: A
Answer: A (The Markdown files stay byte-for-byte the same; the HTML is an extra file; with the flag false nothing new is written)
Trade-off accepted: two files per document

### A7: What if rendering fails or the Markdown is empty?

Options considered (the agent's analysis when the question was asked):
- (A) Write the Markdown as today, print a warning, exit 0; an empty Markdown gives a page that says "empty"
  - pro: the main work never stops for an extra page
  - con: a broken page can go unnoticed (warning only)
- (B) Hard error, exit 1
  - pro: no silent miss
  - con: an extra page can block the grill or the retro
Recommended: A
Answer: A (Write the Markdown as today, print a warning, exit 0; an empty Markdown gives a page that says "empty")
Trade-off accepted: a broken page can go unnoticed (warning only)

### A8: Two sessions write the same page at once?

Options considered (the agent's analysis when the question was asked):
- (A) Write to a temp file and rename (atomic); last writer wins
  - pro: never a half-written page
  - con: one session's page can be replaced
- (B) Lock file per page
  - pro: no lost write
  - con: stale locks; more code
Recommended: A, run folders are per session already
Answer: A (Write to a temp file and rename (atomic); last writer wins)
Trade-off accepted: one session's page can be replaced

### A9: Untrusted text in the Markdown (PR comments, commit messages, ticket text)

Context: rules/untrusted-input.md; branch-summary escapes into JSON and sanitizes
Options considered (the agent's analysis when the question was asked):
- (A) Escape all raw HTML in the Markdown (shown as text); links only http(s); CSP default-src 'none'
  - pro: no script injection, simple to test
  - con: a doc that uses <details> or <br> shows the tags as text
- (B) Allow a small tag list (details, summary, br, kbd) and escape the rest
  - pro: nicer pages
  - con: an allowlist sanitizer to write and fuzz
Recommended: A
Answer: A (Escape all raw HTML in the Markdown (shown as text); links only http(s); CSP default-src 'none')
Trade-off accepted: a doc that uses <details> or <br> shows the tags as text

### A10: Why, outcome, cost of inaction

Context: today the user reads raw Markdown in the app; the coordinator hand-makes HTML pages (board.html files in project files)
Options considered (the agent's analysis when the question was asked):
- (A) Why: raw Markdown is slow to review (tables, long lists, options). Outcome: share of review docs given as HTML, today 2 of 8 kinds (board, branch-summary), target 8 of 8 (or the Q1 scope). Cost: slower reviews and extra tokens to hand-make pages each time
  - pro: measurable by a count of doc kinds
  - con: does not measure review time
- (B) Same, plus a target on review time
  - pro: measures the real goal
  - con: no baseline today; hard to measure
Recommended: A
Answer: A (Why: raw Markdown is slow to review (tables, long lists, options). Outcome: share of review docs given as HTML, today 2 of 8 kinds (board, branch-summary), target 8 of 8 (or the Q1 scope). Cost: slower reviews and extra tokens to hand-make pages each time)
Trade-off accepted: does not measure review time

### A11: Where do we verify?

Options considered (the agent's analysis when the question was asked):
- (A) [cloud] e2e on a fixture run folder for each document kind; [ci] CI green; Nut opens sample pages in the Claude app
  - pro: no setup on your machine
  - con: no run on your own machine
- (B) A plus one real run on your machine (WSL)
  - pro: proves it in your real setup
  - con: needs your time
Recommended: A
Answer: A ([cloud] e2e on a fixture run folder for each document kind; [ci] CI green; Nut opens sample pages in the Claude app)
Trade-off accepted: no run on your own machine

### A12: Test tiers

Options considered (the agent's analysis when the question was asked):
- (A) unit (renderer), fuzz (random Markdown and hostile text), integration (each skill writes its page), e2e (a fixture run per doc kind)
  - pro: full cover as the workflow asks
  - con: more test time in CI (cap 120 s per job)
- (B) unit and e2e only
  - pro: faster
  - con: no fuzz on untrusted text
Recommended: A
Answer: A (unit (renderer), fuzz (random Markdown and hostile text), integration (each skill writes its page), e2e (a fixture run per doc kind))
Trade-off accepted: more test time in CI (cap 120 s per job)

### A13: Non-goals

Options considered (the agent's analysis when the question was asked):
- (A) No publishing from the plugin (the host session publishes or attaches); no PDF; no editing the doc in the page (only the Q4 picker); no HTML in git; work-summary-deck unchanged
  - pro: clear small scope
  - con: the user still needs the session to attach or publish the page
- (B) A, but the plugin also publishes to a host artifact when a tool exists
  - pro: one step less
  - con: plugin code then depends on a host tool it cannot test in CI
Recommended: A
Answer: A (No publishing from the plugin (the host session publishes or attaches); no PDF; no editing the doc in the page (only the Q4 picker); no HTML in git; work-summary-deck unchanged)
Trade-off accepted: the user still needs the session to attach or publish the page

### A14: Board page (dev-workflow step 2) is HTML made freely by a subagent today. Change it?

Options considered (the agent's analysis when the question was asked):
- (A) Keep it as is
  - pro: no change, it works
  - con: every board looks different and costs subagent tokens
- (B) Code renders board.json into a fixed page (same style as the other pages)
  - pro: same look, no subagent, fewer tokens
  - con: less free layout per board
Recommended: B
Answer: B (Code renders board.json into a fixed page (same style as the other pages))
Trade-off accepted: less free layout per board

### A15: Flag names

Context: A5 one flag per skill, default true; prefixes from rules/checks/flag-defaults-e2e.mjs:9 OWNERS
Options considered (the agent's analysis when the question was asked):
- (A) <PREFIX>_REVIEW_HTML_ENABLED: DOD_, VERIFY_, RETRO_, QA_, ZT_; and WORKFLOW_BOARD_HTML_ENABLED for the code-made board (A14)
  - pro: one pattern, easy to grep
  - con: "REVIEW" is a bit long
- (B) <PREFIX>_HTML_PAGE_ENABLED for all six
  - pro: shorter, same name for board
  - con: "page" says less about why it exists
Recommended: A
Answer: A (<PREFIX>_REVIEW_HTML_ENABLED: DOD_, VERIFY_, RETRO_, QA_, ZT_; and WORKFLOW_BOARD_HTML_ENABLED for the code-made board (A14))
Trade-off accepted: "REVIEW" is a bit long

### A16: What does WORKFLOW_BOARD_HTML_ENABLED=false do?

Options considered (the agent's analysis when the question was asked):
- (A) The board goes back to today: a subagent writes the page from board.json
  - pro: nothing lost when the new renderer has a bug
  - con: two board paths to keep
- (B) No board page at all; board.json only
  - pro: one path
  - con: the user gets no board page when it is off
Recommended: A
Answer: A (The board goes back to today: a subagent writes the page from board.json)
Trade-off accepted: two board paths to keep

### A17: Page language

Context: run files (questions.md, report.md) are written in English for AI today; chat replies are in the user's language; dod.mjs adr quotes questions word for word into the git ADR (SKILL.md:127)
Options considered (the agent's analysis when the question was asked):
- (A) The page shows the Markdown as it is (English today); only fixed labels (Copy, recommended) follow the page lang
  - pro: one source of truth; the ADR stays English
  - con: the user reviews English text
- (B) The session also writes <name>.<lang>.md (for example questions.th.md) in the user's language; the page renders that file when it exists, else the English one
  - pro: the user reviews in Thai; AI files and the ADR stay English
  - con: two texts to keep in step; more tokens per round
- (C) Write questions.md itself in the user's language (keys and markers stay English)
  - pro: one file, Thai page
  - con: Thai quotes go into the English ADR in git
Recommended: B
Answer: B (The session also writes <name>.<lang>.md (for example questions.th.md) in the user's language; the page renders that file when it exists, else the English one)
Trade-off accepted: two texts to keep in step; more tokens per round

### A18: Free text with a letter answer (like "A8: A, but log the path")

Options considered (the agent's analysis when the question was asked):
- (A) One note box per question; Copy makes "Q8 A: but log the path"
  - pro: the note stays with its question
  - con: a longer page
- (B) One note box for the whole round (as in the round 1 page)
  - pro: simple
  - con: the AI must guess which question a note is for
Recommended: A
Answer: A (One note box per question; Copy makes "Q8 A: but log the path")
Trade-off accepted: a longer page

### A19: Outcome numbers, corrected

Context: round 1 said "today 2 of 8"; the right count is 10 review doc kinds (8 Markdown + board + branch-summary), 2 already HTML
Options considered (the agent's analysis when the question was asked):
- (A) Today 2 of 10 kinds as HTML; target 10 of 10
  - pro: matches Q1 A
  - con: none
- (B) Count only the 8 new kinds: today 0 of 8, target 8 of 8
  - pro: shows only this work
  - con: hides that board changes too (A14)
Recommended: A
Answer: A (Today 2 of 10 kinds as HTML; target 10 of 10)
Trade-off accepted: none

### A20: Where does the Markdown-to-HTML renderer live?

Context: skills can be installed alone (dodcheck.mjs:5); ADR 0024 copied tag code into verify byte for byte with a CI identity check; no npm deps in the repo
Options considered (the agent's analysis when the question was asked):
- (A) One shared module lib/review-page/ at the repo root; each skill imports it and reads only its own flag; a skill installed alone writes no page and warns
  - pro: one renderer, one test set
  - con: a new root folder; a skill alone loses the page
- (B) The renderer copied byte for byte into each of the 6 skills (review-page.mjs), with a CI check that the copies are identical and one test set run against the copy in each skill
  - pro: every skill works alone, as ADR 0024 did
  - con: 6 copies; a fix must be copied (the CI check catches a miss)
- (C) A new skill review-page with a CLI; each SKILL.md tells the agent to run it after a doc is written
  - pro: skill code does not change
  - con: the agent can forget the step; more SKILL.md text near the size caps; tokens per call
Recommended: B
Answer: A (One shared module lib/review-page/ at the repo root; each skill imports it and reads only its own flag; a skill installed alone writes no page and warns)
Trade-off accepted: a new root folder; a skill alone loses the page

### A21: Is the DoD (15 items in review-html.md) right and complete?

Options considered (the agent's analysis when the question was asked):
- (A) Yes, go on
  - pro: ADR and TDD can start
  - con: none
- (B) Needs changes (the note says which item)
  - pro: fixed before code
  - con: one more round
Recommended: A
Answer: A (Yes, go on)
Trade-off accepted: none

### A22: Diagram text is too small to read (Nut, 09:43 UTC). How does the page show a diagram?

Context: mermaid fits a diagram to the page width by default, so a wide diagram gets small text
Options considered (the agent's analysis when the question was asked):
- (A) Draw it at its natural size in a scroll box, with zoom buttons (-, +, Fit, 100%)
  - pro: text is readable at once; the user zooms in or out
  - con: a wide diagram needs a sideways scroll
- (B) Keep fit to width and add only a zoom-in button
  - pro: the whole diagram is visible at first
  - con: text starts small, as today
Recommended: A
Answer: A (Nut 09:43 UTC: "อยากให้ diagram zoom ได้ ฉันอ่านยากเพราะตัวอักษรเล็กเกิน")
Trade-off accepted: none recorded (the answer picks no single option)

## Interface

Five new `_REVIEW_HTML_ENABLED` flags and `WORKFLOW_BOARD_HTML_ENABLED`, all default `true` (A5, A15, A16). Every Markdown file stays byte for byte the same (A6). Each command that writes a review document gains one output field, `page` (the HTML path) or `pageWarning` (why no page was written). With a flag `false`, that skill writes no page and adds no field.

```mermaid
flowchart LR
  MD[report.md / questions.md / ADR] --> L{lang copy?}
  TH[report.th.md] --> L
  L --> R[lib/review-page/page.mjs renderPage]
  PK[picker items: questions, proposals, variants] --> R
  R --> W[writePage: tmp file + rename]
  W --> H[report.html in the run or temp folder]
  F{skill flag} -->|true| R
  F -->|false| N[no page, no field]
```

- `lib/review-page/page.mjs` (new, A20; no npm deps):
  - `renderMarkdown(md)` -> HTML string (pure). Covers headings, paragraphs, emphasis, inline code, fenced code, lists (nested, task boxes), tables, block quotes, rules and links. Raw HTML is escaped and shown as text; a link is live only for `http:` and `https:` (A9). A `mermaid` fence becomes `<pre class="mermaid">` with the text escaped.
  - `parseQuestions(md)` -> `[{ id: 'Q4', title, context, options: [{ letter, text, pros, cons }], recommended }]` from the `questions.md` format of definition-of-done (pure).
  - `renderPage({ title, markdown, lang, picker })` -> a whole HTML document (pure). `picker = { items: [{ id, title, options: [{ letter, text, pros, cons }], recommended }] }`; each item gets radio options (the recommended one checked), a note box, and the page gets one Copy bar that writes `Q1 A, Q8 B: note` (A4, A18). CSP: `default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'sha256-<page script>'` on every page (the theme button needs it), plus `https://cdn.jsdelivr.net` only when a mermaid block is there; mermaid is one pinned file with an SRI hash; when it does not load, the block stays as code (A3). Fixed labels follow `lang` (`en`, `th`). The page has one inline script, `SCRIPT` (exported, allowed by its hash): it wires the picker, and when mermaid loaded it draws each diagram at its natural size (`useMaxWidth: false`) in a scroll box with zoom buttons `-`, the percent (back to 100%), `+` and Fit, from 25% to 400% (A22).
  - Style: `page.tw.css` (Tailwind 4.3.5 + typography 0.5.20, slate + indigo: Nut chose variant V3 on 2026-12-08) is built by `node lib/review-page/build-css.mjs` into `page.css`, which `renderPage` puts inline. The Markdown body is a `prose` article; the picker keeps its own classes. A test fails when `page.css` was built from another `page.tw.css`. Two themes (Nut, 2026-12-08): the page opens in light (`<html data-theme="light">`); a theme button switches to dark and draws the diagrams again in the mermaid dark theme. Contrast is WCAG AA in both themes, as Material asks: text 4.5:1, large text and control edges 3:1 (checked with a Chromium audit on the sample pages). A list line that starts with `+` or `-` gets a green or red sign; a table takes the page width and scrolls only on a narrow screen, and a column whose cells all fit 24 characters stays on one line so the long column wraps; a cell in a `result`/`status`/`ผล`/`สถานะ` column and a `result:` line of a docs/verify section get a green, red or amber status badge; the theme and Copy buttons are icons with their words in `aria-label` and `title`; labels follow Material writing (sentence case, a verb on each button, rem sizes, no text cut off).
  - `pickSource(mdPath, { lang, copyDir, uid })` -> the path of `<base>.<lang>.md` next to the file (or in `copyDir`) when it exists, else of `<base>.<l>.md` when exactly one such file is there, else `mdPath` (A17). A copy counts only when `uid` (default: this process's user) owns it, since a shared folder such as /tmp lets other users add files.
  - `writePage(mdPath, { outDir, title, picker, lang })` -> `{ page }`, `{ pageWarning }`, or both when a stale copy was skipped. A copy is stale when it is unchanged since the last render that used it and the Markdown changed: `.<copy>.pair.json` next to the page keeps the sha256 of both (mode 0600). Then the page shows the Markdown and `pageWarning` asks for a new translation. Reads the source, renders, writes `<outDir or dir of mdPath>/<base>.html` through a temp file in the same folder and `rename` (A8), mode 0600. An empty Markdown gives a page that says the document is empty. Any error becomes `pageWarning`; it never throws (A7). It refuses an `outDir` inside a git working tree with `pageWarning` (A2).
- Each skill loads the module with `await import('../../lib/review-page/page.mjs')` inside `try`; when it is missing, the output gets `pageWarning: "lib/review-page not installed"` and stderr says the same (A20).
- `skills/definition-of-done`: `DOD_REVIEW_HTML_ENABLED` (`REVIEW_HTML_ENV` in `dod.mjs`). `dod.mjs questions` writes `<run>/questions.html` with the picker over every question. `dod.mjs check` writes `<run>/<slug>.html` (the confirm page). `dod.mjs adr` writes `<run>/<NNNN-slug>.html` from the ADR (the ADR in the repo stays the only Markdown). `dod.mjs render` writes `<run>/ticket-new.html`.
- `skills/verify`: `VERIFY_REVIEW_HTML_ENABLED`; `verify.mjs run` and `record` write `<verify run>/<slug>.html` from `docs/verify/<slug>.md`.
- `skills/retro`: `RETRO_REVIEW_HTML_ENABLED`; `retro.mjs check` writes `<run>/report.html` with the picker over `proposals.json` (letters from `options`, else A = apply, B = skip). Its Copy line `P1 A, P2 B` is the form `approvals.mjs` reads today.
- `skills/qa-sweep`: `QA_REVIEW_HTML_ENABLED`; `findings.mjs` writes `report.html` next to `report.md`.
- `skills/zero-trust-review`: `ZT_REVIEW_HTML_ENABLED`; new `node $SK/report-page.mjs <report.md>` (the lead writes the report with the Write tool, so the CLI makes its page) prints `{ page }` or `{ pageWarning }`.
- `skills/dev-workflow`: `WORKFLOW_BOARD_HTML_ENABLED`; new `workflow.mjs board` renders `<run>/board.json` to `<run>/board.html` (concept, mermaid diagram, variants side by side, picker over the variants under the board question id). `false`: it prints `{ "page": null, "subagent": true }` and SKILL.md keeps today's subagent path.
- SKILL.md of each skill: one line, "give the user the `page` path; publish it as an Artifact when the host has one". README flags table rows, `rules/checks/flag-defaults-e2e.mjs` unchanged (prefixes exist), plugin 2.22.0.

## Consequences

Trade-offs we accepted:

- A1: more skills change; more tests
- A2: the HTML of a committed doc is a copy that can go stale after a hand edit
- A3: one pinned CDN script with SRI to maintain
- A4: a bit more work
- A5: five new flags in README
- A6: two files per document
- A7: a broken page can go unnoticed (warning only)
- A8: one session's page can be replaced
- A9: a doc that uses <details> or <br> shows the tags as text
- A10: does not measure review time
- A11: no run on your own machine
- A12: more test time in CI (cap 120 s per job)
- A13: the user still needs the session to attach or publish the page
- A14: less free layout per board
- A15: "REVIEW" is a bit long
- A16: two board paths to keep
- A17: two texts to keep in step; more tokens per round
- A18: a longer page
- A19: none
- A20: a new root folder; a skill alone loses the page
- A21: none

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:a6c975b4ece0c447 -->

- [ ] Pages (happy, fail, edge): each review document kind (DoD questions, DoD confirm, ticket text, ADR draft, docs/verify, retro report, qa-sweep report, zero-trust-review report, concept board, branch-summary) gets an HTML page and the tool prints its path (A1)
- [ ] Alone (happy, fail, edge): the renderer is one shared module lib/review-page/ at the repo root; each skill imports it and reads only its own flag; a skill installed without it writes no page and prints a warning (A20)
- [ ] NoGit (happy, fail, edge): the HTML is written next to the Markdown in the run folder or a temp folder, never inside the repo working tree (A2)
- [ ] Static (happy, fail, edge): the page is rendered from the Markdown in Node before it is written and opens with no network (A3)
- [ ] Mermaid (happy, fail, edge): a page with a mermaid block loads one pinned mermaid script with SRI from the CDN; when it cannot load, the block shows as code (A3)
- [ ] Zoom (happy, fail, edge): a mermaid diagram is drawn at its natural size in a scroll box with zoom buttons (-, +, Fit, 100%), so its text is readable (A22)
- [ ] Picker (happy, fail, edge): a questions page has an option picker and a note box per question, the recommended option preselected, and a Copy button that makes one line like "Q1 A, Q8 B: note" (A18)
- [ ] RetroPick (happy, fail, edge): the retro report page has the same picker over proposals and its Copy line ("P1 A, P2 B") is accepted by retro approvals (A4)
- [ ] Flags (happy, fail, edge): DOD_REVIEW_HTML_ENABLED, VERIFY_REVIEW_HTML_ENABLED, RETRO_REVIEW_HTML_ENABLED, QA_REVIEW_HTML_ENABLED and ZT_REVIEW_HTML_ENABLED, default true; false writes no page; any other value is a hard error; each is in the README flags table (A15)
- [ ] Board (happy, fail, edge): with WORKFLOW_BOARD_HTML_ENABLED (default true) code renders board.json into the board page; false keeps today's subagent-made page (A16)
- [ ] Compat (happy, fail, edge): every Markdown file is byte for byte the same with the flags true or false (A6)
- [ ] Fail (happy, fail, edge): when rendering fails the Markdown is still written, a warning is printed and the exit code is unchanged; an empty Markdown gives a page that says it is empty (A7)
- [ ] Atomic (happy, fail, edge): a page is written to a temp file and renamed, so a reader never sees a half-written page (A8)
- [ ] Escape (happy, fail, edge): raw HTML in the Markdown shows as text, only http and https links are live, and the page has a CSP with default-src 'none' (A9)
- [ ] Lang (happy, fail, edge): when <name>.<lang>.md (for example questions.th.md) exists next to the Markdown, the page renders it; else the English file (A17)
- [ ] Samples (happy, fail, edge): Nut opens one sample page of each kind in the Claude app and confirms it reads well (A11)
- [ ] Ci (happy, fail, edge): the pull request CI is green (A11)

- feature flag: one flag per skill, default true: DOD_, VERIFY_, RETRO_, QA_, ZT_REVIEW_HTML_ENABLED and WORKFLOW_BOARD_HTML_ENABLED (A15)
- backward compat: Markdown unchanged; HTML is an extra file; false writes nothing new (A6)
- non-goals: publishing from the plugin, PDF, editing the document in the page, HTML in git, work-summary-deck (A13)
- verify env: [cloud] e2e on a fixture run folder per document kind; [ci] CI green; [nut-app] Nut opens sample pages in the Claude app (A11)
- test tiers: unit, fuzz, integration, e2e (A12)

Note (2026-12-21): [ADR 0031](0031-question-page.md) moved the renderer from the repo-root lib folder to `skills/review-page`; the decisions here stand.
