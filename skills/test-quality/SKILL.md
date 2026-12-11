---
name: test-quality
description: "Checks that added or edited tests check behavior: finds tautologies (an assert on a test-local constant or literal), an imported constant pinned or copied as a literal, tests with no assert, added skip/only/todo marks, asserts a catch swallows, a mock of the module under test, UI tests that assert section order or do no user action, HTTP smoke tests that check only the status, and uncovered branches on changed source lines from lcov. Reads JS/TS (node --test, jest, vitest, Playwright, Cypress) and Python (pytest) with its own parser, no npm dependency. The shared code that paired-agent-tdd, dev-workflow and qa-sweep call; use alone for 'are my new tests real', 'check my tests for cheats', 'which branches have no test'."
---

# test-quality

Reads the tests a branch adds or edits and fails on each test that can pass without checking behavior. Design: [ADR 0028](../../docs/adr/0028-test-quality-guard.md). Rule text: [rules/test-design.md](../../rules/test-design.md).

**Reply style:** each technical term in English, then a short note in brackets in the user's language; ASD-STE100 sentences ([rule](../../rules/reply-style.md)).

## Modules (phase 1)

| Module | Call | Gives |
|---|---|---|
| `parse.mjs` | `parseTests(source, lang)`; `lang` is `js`, `ts`, `jsx`, `tsx`, `mjs`, `cjs` or `py` | tests (name, lines, asserts, actions, fixtures, marks, catches, mocks), imports, literal constants, helpers; never throws: bad text gives `error: {line, message}` |
| `static.mjs` | `checkStatic({file, parsed, changed, sourceConsts, allow})` | findings `{check, file, line, message, fix}` for Taut, Trivial, Pin, Copy, NoAssert, Skip, Swallow, SelfMock, Order, UiState, Smoke (and AllowId, Parse) |
| `allow.mjs` | `validIds(adrTexts)`, `allowTags(parsed)`, `allowedAt`, `badTags` | the DoD item ids and `A<n>` answer ids an ADR makes valid; the `// allow: <check> <id>` tags |
| `branch.mjs` | `parseLcovBranches(text)`, `branchFindings({lcov, changed, min, ignores, allow})`, `ignoreComments(text, lang)` | `{pct, findings}`: Branch per uncovered branch on a changed line under the target, NoData, Ignore |
| `results.mjs` | `testResults(text, 'junit' \| 'jest-json')` | `[{name, file, status}]` |

`changed` is the set of added or edited lines (`null` = every line); only tests that touch it are checked. `sourceConsts` is `{spec: {NAME: value}}` of the imported source modules (from `parseTests(source).consts`). `allow` is the set from `validIds` of the ADRs whose `touches` cover the file.

```js
import { parseTests } from './parse.mjs';
import { checkStatic } from './static.mjs';
const findings = checkStatic({ file: 'test/cart.test.js', parsed: parseTests(text, 'js'), changed: null, sourceConsts: {}, allow: new Set(['A6']) });
```

## Opting out

A pattern a DoD item asks for (a sorted table, a fixed API version) takes `// allow: <check> <id>` (`# allow: ...` in Python) in the comment block above the test or the line. The id must be a DoD item id or an answer id of the ADR; any other id is a finding (AllowId).

## Coming in phase 2

`blank.mjs` (run each changed test file with its imported source modules stubbed), `kill.mjs` (each added test kills a mutant), the `tq.mjs` CLI with its stub loaders, and the calls from paired-agent-tdd, dev-workflow and qa-sweep with their flags.
