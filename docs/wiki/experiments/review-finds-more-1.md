---
type: experiment
date: 2026-12-25
skill: paired-agent-tdd
kind: none
case: review-finds-more
commit: none
pr: none
verdict: stopped
reasons: "no fair case fails today: in a short exercise the model names these tests by itself (4 drafts, 3 runs each)"
practice: not measured
hidden: not measured
costUsd: 2.08
id: review-finds-more-1
---

## Problem

- The independent review found 2 bugs that let a wrong number pass or a right one fail, after TDD, the full suite and the TDD mutation run were green ([proof](https://github.com/PNNutkung/skills/pull/114))
- The design read a merge with git show --remerge-diff after a test with text conflicts only; the review found that it hides a conflict closed by keeping one side whole. Fixed before the mutation gate, so no long run was repeated ([proof](https://github.com/PNNutkung/skills/pull/121))
- Three new text scans were quadratic (up to 94 s on 1 MB); only the reviewer found them, in two rounds ([proof](https://github.com/PNNutkung/skills/pull/129))
- the first independent review found 17 problems in the finished code, 5 of them high; its tests had passed ([proof](https://github.com/PNNutkung/skills/pull/148))
- 4 independent reviews found 25 problems in the finished code, 12 of them in the reader of shell commands; its example tests had passed ([proof](https://github.com/PNNutkung/skills/pull/145))

## Change

None.

## Result

| what | value |
| --- | --- |
| try | round 1 for review-finds-more |
| verdict | stopped |
| change | none |
| candidates | 0 |
| practice | not measured |
| hidden (total) | not measured |
| exam cost | $2.08 |
| tokens of the proposer | unknown |

## Needs code

| problem | skill | pull requests | newest proof |
| --- | --- | --- | --- |
| local-checks-miss-ci | wiki | 4 | [proof](https://github.com/PNNutkung/skills/pull/156) |
| ci-time-cap | none | 4 | [proof](https://github.com/PNNutkung/skills/pull/141) |
| skill-size-room | none | 4 | [proof](https://github.com/PNNutkung/skills/pull/121) |
| flaky-test | none | 4 | [proof](https://github.com/PNNutkung/skills/pull/83) |
| kill-check-false-alarm | test-quality | 3 | [proof](https://github.com/PNNutkung/skills/pull/128) |
| adr-number-clash | definition-of-done | 3 | [proof](https://github.com/PNNutkung/skills/pull/114) |
| gate-tool-limits | mutation | 3 | [proof](https://github.com/PNNutkung/skills/pull/90) |
| slow-mutation-gate | mutation | 2 | [proof](https://github.com/PNNutkung/skills/pull/130) |
| branch-check-copies | test-quality | 2 | [proof](https://github.com/PNNutkung/skills/pull/113) |
| npx-install-gap | none | 2 | [proof](https://github.com/PNNutkung/skills/pull/113) |
| 27 more |  |  | `improve.mjs next` lists them |
