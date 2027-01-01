---
name: review-page
description: "Asks the user questions on one static HTML page and saves the answers, with no other skill needed: check a question file (Markdown or JSON), make the page (what the work is, where each question comes from, options with pros and cons, a picker with a Copy answers line, answered questions folded), and save the pasted line to answers.md. Also the shared renderer of the review documents (definition of done, concept board, ADR, verify, retro, QA and review reports) that definition-of-done, dev-workflow, verify, retro, qa-sweep, zero-trust-review and branch-summary call; install it next to them. Pages are in REVIEW_PAGE_LANGUAGE (default th), light and dark, with zoomable mermaid diagrams. Use for 'ask me on a page', 'show the questions as HTML', 'make a question page', 'make this review doc a page'."
---

# review-page

Asks questions on a page and saves the answers ([ADR 0033](../../docs/adr/0033-question-loop.md)), and renders the review documents (design: [ADR 0025](../../docs/adr/0025-review-html.md), language: [ADR 0026](../../docs/adr/0026-page-language.md), a skill of its own since [ADR 0031](../../docs/adr/0031-question-page.md)). No npm dependency; Node 22+.

**Reply style:** each technical term in English, then a short note in brackets in the user's language; ASD-STE100 sentences; Kigou layout ([rule](../../rules/reply-style.md)).

## Ask questions and save the answers

```bash
export RP=${RP:-$HOME/.claude/skills/review-page}   # this skill's folder, absolute (the skill loader prints it)
node "$RP/review-page.mjs" check questions.md                              # every part a reader needs is there
node "$RP/review-page.mjs" page questions.md                               # writes questions.html next to it
node "$RP/review-page.mjs" answers questions.md --line 'Q1 A, Q2 B: note'  # saves answers.md, then writes the page again
```

1. Write the question file in a folder outside any git repo (`page` and `answers` take `--out DIR` for the page, `--answers FILE` for the answers). The user may know nothing about the work, so the brief and each source must stand alone:

   ```
   brief: We add a CSV export to the report pages, because staff retype reports into Excel. Ticket: https://example.com/42

   Q1: Over 10,000 rows?
   source: the ticket does not say (line 3)
   doing: set what the export does with a big report
   why: the code has no limit, and a big export can hang the server
   gain: exports finish, and the user knows what a big report gives
   (A) export all, streamed
     + nothing is lost
     - a long request can time out
   (B) cap at 10,000 and warn
     ◆ **Limit**: the first 10,000 rows, newest first
     ◆ **Warning**: a line above the table
     　→ it says how many rows are left out
     + fast and predictable
     - big reports get a partial file
   recommended: B, a long request would time out
   ```

   **Decisions you made for the user** go in the same file, listed below the questions ([ADR 0049](../../docs/adr/0049-decided-list.md)). The user changes one with `D1 B` on the same line; no answer means your choice stands:

   ```
   D1: Which encoding does the file get?
   (A) UTF-8 with BOM
   (B) UTF-8
   decided: A, Excel shows Thai text wrong without the BOM
   ```

   A decision needs a title, 2 options or more and a reason; `source:`, pros and cons are optional. `matters:` below the title of a question says why it is asked (`looks`, `design`, `scope`, `money` or `undo`), and the page shows it.

   Keep each line at 25 words or less ([ADR 0047](../../docs/adr/0047-kigou-options.md)): a short option title, then one Kigou line for each detail (`◆` a point, one full-width space and `→` for its result). A detail also goes below `source:`, `context:`, `doing:`, `why:`, `gain:` and `recommended:`. `check` and `page` name each longer line of an open question; `REPLY_STYLE_KIGOU_ENABLED=false` turns the limit off. The copy needs the same number of details.

   `context:` is optional. The same as `questions.json`: `{"brief": "", "questions": [{"id": "Q1", "title": "", "source": "", "context": "", "doing": "", "why": "", "gain": "", "options": [{"letter": "A", "text": "", "pros": [""], "cons": [""]}], "recommended": "B", "reason": "", "matters": "scope"}], "decisions": [{"id": "D1", "title": "", "options": [{"letter": "A", "text": ""}, {"letter": "B", "text": ""}], "decided": "A", "reason": ""}]}`; an unknown key is an error, and a detail is a new line in the text (`"cap at 10,000\n◆ newest first"`).
2. Run `page`. Exit 3 means it waits for the copy in the reader's language: start the agent that `translator` names with its `prompt` and do not read the copy, or with no such agent write the file `translate` names yourself (same ids, letters, details and recommended option), then run it again. Send the user the page, as an Artifact when the host has one, else the file.
3. The user copies one line and sends it. Save it word for word with `answers` (`--line - <<'EOF'` when it holds a quote). An unknown question or letter, or one question twice, saves nothing; `saved` in the output means they are in the file. `confirm` lists answers in words: tell the user how you read them. A changed answer keeps the old one as `was:`. A changed decision goes to `answers.decided.md`, next to the answers file.
4. For a new round add questions to the same file and run `page` again: answered questions are folded, new ones are marked, and Copy takes only the new ones.

Every command prints one JSON line. Exit 0 ok, 1 the check failed (`errors` lists all of it), 2 a usage or flag error, 3 the page waits for its copy.

## Install

The skills that write pages import `../review-page/page.mjs`, so this folder must sit next to theirs:

```bash
npx skills add PNNutkung/skills --skill review-page
```

The plugin install has it already. Without it `dod.mjs questions` stops with that install line; each other command still does its work and prints `pageWarning: review-page skill not installed: npx skills add PNNutkung/skills --skill review-page`.

## Use from a script

```js
const page = await import('../review-page/page.mjs');
const lang = page.pageLanguage(process.env);           // REVIEW_PAGE_LANGUAGE; a bad value throws
const r = page.writePage('/abs/run/questions.md', { picker: 'questions', lang });
// r.page: the HTML path; r.translate: write that <name>.<lang>.md copy, then call again (exit 3 in the CLIs); r.translator: the agent that writes it (REVIEW_PAGE_TRANSLATOR_ENABLED); r.pageWarning: no page
```

- `writePage(md, { outDir, title, picker, lang })` writes `<name>.html` next to the Markdown (or in `outDir`). It never throws: an error becomes `{ pageWarning }`.
- `picker: 'questions'` reads the grill format of [definition-of-done](../definition-of-done/SKILL.md) (`Q1:`, `source:`, `context:`, `doing:`, `why:`, `gain:`, `(A)` options with `+` and `-` lines, `recommended: A reason`) and shows only the answer picker; the reader copies a line such as `Q1 A, Q2 B: note`.
- `renderPage({ title, markdown, lang, picker })` returns the HTML string; `pageFor(on, md, opts)` is `writePage` behind a skill's own page flag.
- `writePage(file, { name, compose })` takes a `.json` document too: `compose(text, { lang, source })` returns the `renderPage` options from the reader's copy, or `{ errors }`. `approvalItem(id, code, lang)` is the approve or change picker of one exact text.
- Markdown is untrusted: raw HTML shows as text, only http and https links are live, and the page's CSP allows no network except one pinned mermaid file when a diagram is there.

## Change the look

Edit `page.tw.css`, then `node skills/review-page/build-css.mjs` (needs npm and the network) and commit both it and `page.css`; `page.test.mjs` fails when `page.css` was built from another `page.tw.css`.
