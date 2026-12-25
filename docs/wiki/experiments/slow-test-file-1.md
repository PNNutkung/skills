---
type: experiment
date: 2026-12-25
skill: dev-workflow
kind: add
case: slow-test-file
commit: 8cb59f8ef5762ada70bf2cba23901564b9ec8859
pr: "https://github.com/PNNutkung/skills/pull/161"
verdict: pass
reasons: none
practice: 0.75 -> 1
hidden: 1 -> 1
costUsd: 2.6857
id: slow-test-file-1
---

## Problem

- probelib.test took 72 s: spawn's timeout option keeps its timer after a spawn error, so a runner that cannot start held node open for timeout+10 s; no check flags a slow test file ([proof](https://github.com/PNNutkung/skills/pull/24))
- The full local suite took 156 s on 4 cores; unchanged files ran over the 20 s warn level locally (tdd.gates 33.2 s, CI 16.4 s) ([proof](https://github.com/PNNutkung/skills/pull/99))
- the skill does not say that a test file over 20 s gets a note and one over 30 s is refused, so the agent splits slow test files after the refusal ([proof](https://github.com/PNNutkung/skills/issues/157))

## Change

The commit that counts: [8cb59f8ef576](https://github.com/PNNutkung/skills/commit/8cb59f8ef5762ada70bf2cba23901564b9ec8859)

## Result

| what | value |
| --- | --- |
| try | round 1 for slow-test-file |
| verdict | pass |
| change | add |
| candidates | 1 |
| practice | 0.75 -> 1 |
| hidden (total) | 1 -> 1 |
| exam cost | $2.6857 |
| tokens of the proposer | 10299337 |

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
