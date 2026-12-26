---
type: note
branch: nut/project-thread-ukwcqq
written: "2026-12-26T12:10Z"
commit: 94b81c283
code: ab7449b25a1e
state: open
lessons: ""
---

## Goal

- Three leftovers of this branch's earlier work in one pull request ([issue 171](https://github.com/PNNutkung/skills/issues/171) and the retro of [PR 156](https://github.com/PNNutkung/skills/pull/156)).

## Done

- `clearOld` in `skills/review-page/answers.mjs`: one session at a time removes an old lock.
- `wiki-push-guard` also refuses wiki errors that are new since the start of the branch. `skills/wiki/pagecheck.mjs` holds the checks for it and for `wiki.mjs check`.
- `test-quality` reports an `allow: Kill` tag with no test under it.
- The DoD skill asks what run 1 leaves behind.

## Tried, and it failed

- To show the lost answer with 6 racing processes: 5,000 rounds showed none on Linux. A forced order of steps shows it each time.

## Left, and the next step

1. Review, mutation test, CI. Then the user decides about the merge.

## Skills to use

- gather-facts, wiki, test-quality, mutation
