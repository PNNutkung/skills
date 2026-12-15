# plan.json: the fields (paired-agent-tdd Step 0)

The lead writes `plan.json` before step 1, with no agent. Moved here from SKILL.md to keep it under its size cap ([ADR 0022](../../docs/adr/0022-skill-size-caps.md)); the validation rules are in [`probes.md`](./probes.md#planjson).

| Field | Rule |
|---|---|
| `dod[]` | One observable behavior each: `{id, text, source, kinds?}`. `id` alphanumeric (`AC1`: it goes into test names). `source` = a **verbatim quote** from the request, else `"assumed"` (list those for the user). `kinds` default `happy, fail, edge`; narrow only with a stated reason. |
| `dodFile` | In place of `dod[]`: the committed ADR of the definition-of-done skill; needed by the test writer (its `## Interface`). With neither, the ADR whose `touches` cover the `src` (`PTDD_ADR_AUTO_FIND_ENABLED`). [`probes.md`](./probes.md#planjson). |
| `groups[]` | `{id, goal, tests[], src[], dod[], after[], mirror?}`: owned files, the DoD ids covered (each id in some group), `after` only when its code imports another group's new code (its GREEN waits), `mirror` = a sibling file to copy. |
| `cmd` | The one-test-file command with `{file}` (`pytest -q {file}`), run by agents and gates; `link`, `env`, `ro`: [`probes.md`](./probes.md). |
| options | `ticket` (DoD quotes are checked against it), `cover` + `coverMin` (lcov command, default 80% of changed lines; `cover` is required while `PTDD_TEST_QUALITY_CHECK_ENABLED` is on, and its lcov must hold branch records), `integration {file, goal}` only across a process, DB or network boundary, `mutation {max, budget, off, accept}` (`off` and each `accept` value: a user answer id, `"A9"`), `rounds` (repair rounds per stage, 1-4, default 3), `maxRepairs` (first-run repairs, default 2 a group), `smoke` (1-3 tests that pass at the base), `sandbox` (true = confined gates), `mode` (`"fast"`/`"paired"`). `src` may hold config files; never a test-like path. |

Mutation covers only these source types (`skills/mutation/mutants.mjs`): `.py`, `.js` `.jsx` `.mjs` `.cjs` `.ts` `.tsx`, and the C-like `.go` `.java` `.c` `.h` `.cc` `.cpp` `.cs` `.rs` `.kt` `.swift` `.php` `.scala`. Any other source (`.sh`, `.txt`, ...) gets 0 mutants: a changed code file of that kind needs `mutation.accept` (data and config files are exempt).

Partition by file ownership, never by chore; the `graph-planner` (opus) only when imports make the groups unclear. A driver that needs another group's file means: merge the groups.
