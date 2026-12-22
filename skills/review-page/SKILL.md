---
name: review-page
description: "Renders review documents (definition of done, grill questions with an answer picker and a Copy answers line, concept board, ADR, verify, retro, QA and review reports) as one static HTML page in the reader's language (REVIEW_PAGE_LANGUAGE, default th), with a light and dark theme and zoomable mermaid diagrams. The shared renderer that definition-of-done, dev-workflow, verify, retro, qa-sweep, zero-trust-review and branch-summary call; install it next to them. Use for 'make this review doc a page', 'show the questions as HTML'."
---

# review-page

The page renderer of the review documents (design: [ADR 0025](../../docs/adr/0025-review-html.md), language: [ADR 0026](../../docs/adr/0026-page-language.md), a skill of its own since [ADR 0031](../../docs/adr/0031-question-page.md)). No npm dependency; Node 22+.

**Reply style:** each technical term in English, then a short note in brackets in the user's language; ASD-STE100 sentences ([rule](../../rules/reply-style.md)).

## Install

The skills that write pages import `../review-page/page.mjs`, so this folder must sit next to theirs:

```bash
npx skills add PNNutkung/skills --skill review-page
```

The plugin install has it already. Without it each of those skills still does its work and prints `pageWarning: review-page skill not installed: npx skills add PNNutkung/skills --skill review-page`.

## Use from a script

```js
const page = await import('../review-page/page.mjs');
const lang = page.pageLanguage(process.env);           // REVIEW_PAGE_LANGUAGE; a bad value throws
const r = page.writePage('/abs/run/questions.md', { picker: 'questions', lang });
// r.page: the HTML path; r.translate: write that <name>.<lang>.md copy, then call again (exit 3 in the CLIs); r.pageWarning: no page
```

- `writePage(md, { outDir, title, picker, lang })` writes `<name>.html` next to the Markdown (or in `outDir`). It never throws: an error becomes `{ pageWarning }`.
- `picker: 'questions'` reads the grill format of [definition-of-done](../definition-of-done/SKILL.md) (`Q1:`, `context:`, `doing:`, `why:`, `gain:`, `(A)` options with `+` and `-` lines, `recommended: A reason`) and shows only the answer picker; the reader copies a line such as `Q1 A, Q2 B: note`.
- `renderPage({ title, markdown, lang, picker })` returns the HTML string; `pageFor(on, md, opts)` is `writePage` behind a skill's own page flag.
- Markdown is untrusted: raw HTML shows as text, only http and https links are live, and the page's CSP allows no network except one pinned mermaid file when a diagram is there.

## Change the look

Edit `page.tw.css`, then `node skills/review-page/build-css.mjs` (needs npm and the network) and commit both it and `page.css`; `page.test.mjs` fails when `page.css` was built from another `page.tw.css`.
