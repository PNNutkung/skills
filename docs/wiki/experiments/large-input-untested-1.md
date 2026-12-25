---
type: experiment
date: 2026-12-25
skill: paired-agent-tdd
kind: add
case: large-input-untested
commit: c94651698c910cfcd88fc4ee9dc49d0dc9ef6bb1
pr: "https://github.com/PNNutkung/skills/pull/166"
verdict: pass
reasons: none
practice: 0.75 -> 1
hidden: 1 -> 1
costUsd: 5.1673
id: large-input-untested-1
---

## Problem

- the skill does not ask for a test with a very large input, so slow code that reads text passes all tests until the review ([proof](https://github.com/PNNutkung/skills/issues/164))

## Change

The commit that counts: [c94651698c91](https://github.com/PNNutkung/skills/commit/c94651698c910cfcd88fc4ee9dc49d0dc9ef6bb1)

## Result

| what | value |
| --- | --- |
| try | round 1 for large-input-untested |
| verdict | pass |
| change | add |
| candidates | 1 |
| practice | 0.75 -> 1 |
| hidden (total) | 1 -> 1 |
| exam cost | $5.1673 |
| tokens of the proposer | 2563955 |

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
