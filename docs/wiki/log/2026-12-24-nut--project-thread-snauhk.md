---
type: note
branch: nut/project-thread-snauhk
written: "2026-12-24T18:09Z"
commit: 88f51a53a
code: e3b0c44298fc
state: closed
lessons: "none: the result is in docs/verify/wiki-pages.md; no topic page covers it"
---

## Goal

- Ten topic pages for this wiki, and a test that shows if they help ([ADR 38](../../adr/0038-llm-wiki.md)).

## Done

- 10 pages, each statement compared with its source by another agent → 26 of 262 corrected ([wiki-pages.md](../../verify/wiki-pages.md)).
- The test: 10 of 10 right with the wiki, 18.7 % fewer tokens → the target of 50 % is missed ([wiki-pages.md](../../verify/wiki-pages.md)).

## Tried, and it failed

- Pages alone, with a link to the index in `AGENTS.md` → 9.9 % fewer tokens: sessions read the index, the page and the code ([wiki-pages.md](../../verify/wiki-pages.md)).

## Left, and the next step

1. The user accepted the missed token target on 2026-12-24. Merge when CI is green.
2. Exam cases for the `wiki` skill, in a pull request of their own ([exam/README.md](../../../tools/exam/README.md)).

## Skills to use

- `wiki`, to keep the pages up to date.
