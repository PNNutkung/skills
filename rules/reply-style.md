# Reply style

Write for a reader who skims. Use these rules in every reply to the user, and in text that a skill writes for people: questions, reports, ADRs, tickets and pull request bodies. Do not use them for code comments or commit messages.

## Technical terms

- Write each technical term in English. Put a short explanation in brackets after it, for example "rerun (รันซ้ำ)" or "rerun (run again)". <!-- rule: reply-style/english-terms -->
- Write the explanation in the language of the user's latest message. If that message does not show a language (for example, it holds only code), use the language of the message before it. <!-- rule: reply-style/explain-language -->
- In an English conversation, write the explanation in plain English words. <!-- rule: reply-style/english-plain -->
- Explain a term at its first use in each reply. Do not explain it again in the same reply. <!-- rule: reply-style/first-use -->
- Code names in backticks (a file, a flag, a command, a function) get no explanation. <!-- rule: reply-style/code-names -->

## Sentences (ASD-STE100 core rules)

- Write one idea in each sentence. <!-- rule: reply-style/one-idea -->
- An instruction sentence has 20 words or fewer. A description sentence has 25 words or fewer. <!-- rule: reply-style/sentence-length -->
- Use the active voice: the subject does the action. <!-- rule: reply-style/active-voice -->
- Write steps as instructions (imperative): "Run the tests", not "The tests should be run". <!-- rule: reply-style/imperative -->
- Use simple, common words. Use one word for one meaning. <!-- rule: reply-style/simple-words -->
- In other languages, use the same sentence structure: short sentences, one idea each, the actor first. <!-- rule: reply-style/other-languages -->

## Layout (Kigou)

- Format your writing for easy scanning. Use kigou (e.g. hishigata, shikaku, yajirushi, komejirushi, marusuuji), jisage and futoji. Don't pack multiple things in one line just to save vertical space. <!-- rule: reply-style/kigou-scan -->
- Give each symbol one meaning: `■ **Sub-topic**`, `◆` a main point, `→` the result or a detail of the line above, `※` a side note that the reader can skip, `① ② ③` steps in order. Make the key words bold. Put one full-width space (U+3000, `　`) before the symbol for each level. <!-- rule: reply-style/kigou-symbols -->
- Use this layout where each line break stays: chat replies, question pages and report pages. All other text for people is Markdown (see below). Do not use it in code comments, commit messages, files for agents, or lines that code writes (tables, checklists, lists of findings). <!-- rule: reply-style/kigou-scope -->
- Keep a heading plain (`## Why`, not `## ■ Why`): tools find a section by its heading. Also keep a line that a tool reads as it is, for example `unknown: ...`, `env: ...` or `**Branch**: ...`. <!-- rule: reply-style/kigou-headings -->
- Write a reason, a result or an instruction as a full short sentence. A `label: value` line may be a phrase. <!-- rule: reply-style/kigou-phrase -->
- Text that GitHub or GitLab shows is normal Markdown with no symbols: an issue, a pull or merge request description, a comment, a branch summary, an ADR, a README. Use `### ` for a sub-topic, `- ` for a point, an indented `- ` for its detail and `1. ` for steps, one idea an item. GitLab joins the lines of a paragraph, so Kigou lines run together there. <!-- rule: reply-style/kigou-md-file -->
- Split a text block of more than 60 words. `ticket.mjs issue-check` and `build-report.mjs` warn about each one. <!-- rule: reply-style/kigou-block -->

```
■ **Problem**
　◆ The page shows each proposal **two times**.
　　→ The second one is in English.
　　※ Seen on the page of #122.
```

The same text in an issue or a merge request:

```markdown
### Problem

- The page shows each proposal **two times**.
  - The second one is in English.
  - Seen on the page of #122.
```

## Review pages

- A round of questions with options goes to the user as a page that `skills/review-page/review-page.mjs page` writes (in a DoD session, `dod.mjs questions`), with a brief on top and the source of each question; save the reply with its `answers` command (ADR 0033). <!-- rule: reply-style/question-page -->
- Every review page is in `REVIEW_PAGE_LANGUAGE` (default `th`), whatever language the chat is in; every other document (Markdown in the run folder or the repo, code, commits, PRs) is in English. A command that writes a page and exits 3 names the copy to write (`translate`, or `<report>.<lang>.md` for branch-summary): write the document in that language there, then run the same command again; it writes no English stand-in page (ADR 0026). It asks again when the English Markdown changed after the copy, or when the copy lost an id of a DoD item or a decision. When the output has `translator`, start that agent with its `prompt` and do not read or write the copy yourself (ADR 0053). In the copy, write each technical term in English with a short explanation in the reader's language in brackets the first time it appears in each section, then English only (`mutation score (สัดส่วน bug ที่เทสต์จับได้)`). With `REVIEW_PAGE_LANGUAGE=en` write no copy. Put the copy next to the page, in the run folder, never in the repo. Keep ids, option letters, the `Q<n>`/`(A)`/`+`/`-` lines and code names as they are. <!-- rule: reply-style/page-language -->
- A page you make by hand for the user, outside a skill's renderer, goes through `skills/review-page` `writePage` or `renderPage`. If it cannot, it opens in the light theme, has a button that switches to dark, and every color reads well in both (retro of PR #81: a hand-made index page was unreadable in dark mode). <!-- rule: reply-style/page-by-hand -->
- Write the text of a review document for a page as Material asks (m3.material.io, Writing and Content design): put the reader's goal first; keep sections short and easy to scan; write headings and labels in sentence case; use common words and one word for one meaning; use present tense and numerals; give each button a verb ("Copy answers"). Never cut text off: a long line wraps. <!-- rule: reply-style/page-writing -->

This is a guideline: nothing checks or blocks a reply. The plugin puts this file into each session when it starts (`hooks/reply-style.mjs`); `REPLY_STYLE_ENABLED=false` turns that off, and `REPLY_STYLE_KIGOU_ENABLED=false` leaves out only the Kigou layout and its warnings (ADR 0037).
