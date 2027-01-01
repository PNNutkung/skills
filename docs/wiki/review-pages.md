---
type: topic
title: Review pages and their language
summary: How documents become HTML pages for the user, why a command exits 3, and the rules for questions and answers.
covers: ["skills/review-page/SKILL.md", "skills/review-page/page.mjs"]
checked: bbd3935b6
hash: 9ec4a1ebc747
---

## How it works now

- Each document that the user reviews gets an HTML page: questions, plan (DoD, Interface and ticket), board, verify, retro, QA and review reports ([ADR 25](../adr/0025-review-html.md)).
- The Markdown stays the source for agents. The page is a copy in the run folder and never goes into git ([ADR 25 A2](../adr/0025-review-html.md)).
- The page language is `REVIEW_PAGE_LANGUAGE` (default `th`), whatever language the chat uses. Other documents are in English ([ADR 26](../adr/0026-page-language.md)).
- **Exit 3** = no page yet. Write the translated copy that `translate` names, then run the same command again ([review-page/SKILL.md](../../skills/review-page/SKILL.md)).
- With exit 3, `translator` names the agent that writes the copy (`page-translator`, on Haiku) and its whole prompt. The main model starts it and does not read the copy. `REVIEW_PAGE_TRANSLATOR_ENABLED=false` turns it off ([ADR 53](../adr/0053-skill-cost.md)).
- Code checks that the copy has each DoD item and each decision of the source. A lost id gives exit 3 again and names it ([ADR 53](../adr/0053-skill-cost.md)).
- `REVIEW_PAGE_LANGUAGE` belongs to review-page, and each skill that writes a review page reads it. It is one of the few shared flags ([README.md](../../README.md)).
- A question file needs a `brief:`, and each question needs source, doing, why, gain, 2 options or more with a pro and a con, and a recommended letter with a reason ([review-page/SKILL.md](../../skills/review-page/SKILL.md)).
- An option is a short title, then Kigou lines for its details; the box and the reason take details too. No line has more than 25 words, else `check` and `page` stop ([ADR 47](../adr/0047-kigou-options.md)).
- The user copies one line (`Q1 A, Q2 B: note`). `review-page.mjs answers` saves it word for word, and keeps a changed answer as `was:` ([ADR 33](../adr/0033-question-loop.md)).
- The agent asks only about looks, design, scope, money and steps that cannot be undone (`matters:`). Its other choices are `D1`, `D2`... in a list below the questions, and `D3 B` on the user's line changes one ([ADR 49](../adr/0049-decided-list.md)).
- Changed decisions go to `answers.decided.md`, never to `answers.md`: older readers would take a `D` line as part of the answer above it ([ADR 49](../adr/0049-decided-list.md)).
- On a page with new questions the answered ones are folded, and Copy takes only the open ones ([ADR 33 A13](../adr/0033-question-loop.md)).
- A page uses no network, except one pinned mermaid file when it has a diagram ([ADR 25 A3](../adr/0025-review-html.md)).
- Raw HTML in the Markdown shows as text, and only http and https links work ([ADR 25 A9](../adr/0025-review-html.md)).
- Chat replies and review pages follow the Kigou layout; headings stay plain because tools look for them ([ADR 37 A3](../adr/0037-kigou-style.md)).

## Tried, and it failed

- An English page with a warning when the copy was missing → the agent skipped the warning, and the user got English again. Now there is no English stand-in, only exit 3 ([ADR 26 A3](../adr/0026-page-language.md)).
- The renderer in `lib/` → an npx install copies only skill folders, so 0 of 7 scripts made a page. It is a skill now ([ADR 31](../adr/0031-question-page.md)).
- A page made by hand → it could not be read in dark mode. Use `writePage` or `renderPage` ([reply-style.md](../../rules/reply-style.md)).
- One line per option with no limit → a packed bold block of up to 122 words that the user could not read; Kigou lines below an option were dropped without a word ([ADR 47](../adr/0047-kigou-options.md)).
- Free HTML for the concept board, by a subagent → replaced by a fixed page from `board.json` ([ADR 25 A14](../adr/0025-review-html.md)).

## Traps

- The copy must have the same ids, letters, details and recommended options, else the page is refused ([review-page/SKILL.md](../../skills/review-page/SKILL.md)).
- When the English file changes after the copy, the command asks for the copy again ([reply-style.md](../../rules/reply-style.md)).
- The retro page needs a translated `report.json`, not `report.md` ([retro/SKILL.md](../../skills/retro/SKILL.md)).
- A failed page is a `pageWarning`; the command itself still ends well. Look for it ([ADR 25 A7](../adr/0025-review-html.md)).
- After an edit of `page.tw.css` run `build-css.mjs` and commit both files, else a test fails ([review-page/SKILL.md](../../skills/review-page/SKILL.md)).
- `dark:` classes do not reach a `::before`: write `[data-theme=dark] li::before` out in `page.tw.css` ([ADR 47](../adr/0047-kigou-options.md)).
- `<br>` and `<details>` show as text ([ADR 25 A9](../adr/0025-review-html.md)).
- GitLab joins Kigou lines into one paragraph in a merge request description, and GitHub does so in files. Use normal Markdown lists in issues, descriptions, ADRs and READMEs ([ADR 37](../adr/0037-kigou-style.md)).

## Open work

- One shared reader for `answers.md` ([#120](https://github.com/PNNutkung/skills/issues/120)).
- Check the contrast of every review page in both themes, in a real browser ([#179](https://github.com/PNNutkung/skills/issues/179)).
