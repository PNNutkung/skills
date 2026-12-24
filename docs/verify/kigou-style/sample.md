# Kigou layout for tickets, summaries and reports

**Branch**: `nut/project-thread-9jnj6u` | **Base**: `origin/main` | **PR**: #129 (draft)

## Why

◆ The text that skills write for people is **dense**.
　→ **22 of 43** open issues have a text block over 60 words.
　→ **10 of the last 20** closed PRs have one too.

_(source: PR #129 body)_

## Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| new issues and PRs with a text block over 60 words | 22 of 43 issues, 10 of 20 PRs | 0 of the next 10 | Rule, WarnTicket, WarnReport |
| real samples that Nut finds easier to scan | 0 of 3 | 3 of 3 | Samples |

_(source: PR #129 body)_

## If we do nothing

→ Nut reads dense text before each decision. _(source: PR #129 body)_

## How we know

◆ **Tests:** 115 new tests, in 5 files.
◆ **Real run:** `docs/verify/kigou-style.md` will hold the 17 DoD items.

_(source: ADR 0037)_

## Feature flag

◆ `REPLY_STYLE_KIGOU_ENABLED`: `true` by default.
　→ `false` leaves out the layout rule and the warnings. _(source: ADR 0037)_

## Out of scope

◆ The open issues stay as they are.
◆ Tables, checklists and headings get no symbols. _(source: ADR 0037)_

## Summary

■ **Rule**
　◆ `rules/reply-style.md` has a new section, **Layout (Kigou)**.
　　→ Each session gets it at the start, and every `SKILL.md` names it.

■ **Pages**
　◆ Both page renderers keep **one row for each line**.
　　→ A long line wraps under its text, not under its symbol.
　　※ Before this branch, the page joined all lines into one paragraph.

■ **Warning for dense text**
　◆ `ticket.mjs issue-check` and `build-report.mjs` count the words of each text block.
　　→ Over **60 words**, they name the line. They never refuse the text.

## Diagrams

### Decision Paths

```mermaid
flowchart TD
  A[Ticket or report text] --> B{REPLY_STYLE_KIGOU_ENABLED}
  B -->|false| C[No warning]
  B -->|true| D{Block over 60 words?}
  D -->|no| C
  D -->|yes| E[Warning with the line number]
```

## Test Coverage

### Tests Added/Modified

| File | What it checks |
|---|---|
| `skills/ticket-writer/layout.test.mjs` | word count in Thai and English, blocks, random texts |
| `skills/ticket-writer/layout.cli.test.mjs` | the warning of `issue-check`, the ticket guard |
| `hooks/reply-style.kigou.test.mjs` | the rule text and the flag |
| `skills/review-page/kigou.test.mjs` | the rows on a review page, no HTML injection |
| `skills/branch-summary/kigou.test.mjs` | the rows and the warnings of this report |

### Coverage Gaps

◆ No test opens the pages in a real browser.
　→ The look is checked by hand with screenshots.
