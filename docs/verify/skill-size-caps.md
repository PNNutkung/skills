# Verify: skill-size-caps (ADR 0022)

## Check
env: [cloud] cloud container (Linux, node v22.23.5), branch claude/project-thread-ra38jh
run: node rules/checks/skill-size.mjs; node --test rules/checks/skill-size.test.mjs
result: pass
```
{"ok":true,"errors":[],"warnings":[],"checked":["ai-code-delivery","branch-summary","definition-of-done","dev-workflow","mutation","paired-agent-tdd","qa-sweep","retro","ticket-writer","verify","work-summary-deck","zero-trust-review"]}
exit 0
# pass 31
# fail 0
```

## Message
env: [cloud] cloud container (Linux, node v22.23.5), branch claude/project-thread-ra38jh
run: node --test rules/checks/skill-size.test.mjs
result: pass
```
ok 3 - should fail with the exact message and no warning when the SKILL.md is one byte over its cap
ok 25 - should exit 1 naming the file to move text into when a SKILL.md is over its cap
ok 28 - should exit 0 with the warning on stderr when a SKILL.md is near its cap
```

## Single
env: [cloud] cloud container (Linux, node v22.23.5), branch claude/project-thread-ra38jh
run: grep for the old asserts; node skills/*/graph.mjs --check
result: pass
```
graph.mjs grep exit 1
docs.test.mjs grep exit 1
ok - 18 nodes, 15 layers, embedded blocks current
ok - 14 nodes, 11 layers, embedded blocks current
```

## Values
env: [cloud] cloud container (Linux, node v22.23.5), branch claude/project-thread-ra38jh
run: node --test rules/checks/skill-size.test.mjs
result: pass
```
ok 9 - should keep the ADR caps and freeze every entry when the module loads
ok 13 - should give the default cap when a folder has no CAPS entry
ok 14 - should use the CAPS entry when a folder has one
```

## Lines
env: [cloud] cloud container (Linux, node v22.23.5), branch claude/project-thread-ra38jh
run: node --test rules/checks/skill-size.test.mjs
result: pass
```
ok 5 - should pass at 149 lines and fail with the line message at 150 lines when the cap has linesMax 149
ok 6 - should give both errors when the SKILL.md is over its byte and line caps
ok 7 - should ignore lines when the cap has no linesMax
ok 9 - should keep the ADR caps and freeze every entry when the module loads
```

## Warn
env: [cloud] cloud container (Linux, node v22.23.5), branch claude/project-thread-ra38jh
run: node --test rules/checks/skill-size.test.mjs
result: pass
```
ok 8 - should warn at 1499 bytes of room and not at 1500 when the SKILL.md is near its cap
ok 2 - should pass with no error and a warning when the SKILL.md is exactly at its byte cap
ok 28 - should exit 0 with the warning on stderr when a SKILL.md is near its cap
```

## Zt
env: [cloud] cloud container (Linux, node v22.23.5), branch claude/project-thread-ra38jh
run: wc -c skills/zero-trust-review/SKILL.md
result: pass
```
14438 skills/zero-trust-review/SKILL.md
room under 16000: 1562
```

## Ptdd
env: [cloud] cloud container (Linux, node v22.23.5), branch claude/project-thread-ra38jh
run: wc -c skills/paired-agent-tdd/SKILL.md
result: pass
```
12123 skills/paired-agent-tdd/SKILL.md
```

## Links
env: [cloud] cloud container (Linux, node v22.23.5), branch claude/project-thread-ra38jh
run: node --test skills/paired-agent-tdd/docs.test.mjs skills/zero-trust-review/docs.test.mjs
result: pass
```
ok 1 - should name exactly the file types mutants.mjs mutates when plan-json.md says which sources get mutants
ok 3 - should throw naming what is missing when the LANG table or the plan-json.md line is gone
ok 4 - should keep the Step 0 heading and a link to plan-json.md when the plan.json fields live in plan-json.md
ok 8 - should keep the Step 4 heading and a link to report.md when the report format lives in report.md
ok 9 - should hold the report path, the 8 sections and the verdict rule when report.md is read
# pass 9
# fail 0
```

## Edges
env: [cloud] cloud container (Linux, node v22.23.5), branch claude/project-thread-ra38jh
run: node --test rules/checks/skill-size.test.mjs
result: pass
```
ok 13 - should give the default cap when a folder has no CAPS entry
ok 15 - should report a stale entry when a CAPS folder is missing
ok 16 - should report the folder when it has no SKILL.md
ok 26 - should exit 1 with the stale message when skills lacks a CAPS folder
ok 27 - should exit 1 when a skill folder has no SKILL.md
```

## Bytes
env: [cloud] cloud container (Linux, node v22.23.5), branch claude/project-thread-ra38jh
run: node --test rules/checks/skill-size.test.mjs
result: pass
```
ok 1 - should count UTF-8 bytes and newline-split lines when the text mixes 1-, 2-, 3- and 4-byte chars
ok 4 - should count bytes not characters when the SKILL.md holds multi-byte text
ok 10 - should match the encoded length and error only over the cap when the text is random UTF-8
```

## Ci
env: [ci] GitHub Actions run 47320379154 on head d73b825 (PR #74)
run: .github/workflows/test.yml (run-tests.mjs runs every *.test.mjs, so rules/checks/skill-size.test.mjs runs in each job)
result: pass
```
node 24 in WSL on windows-latest: success
node 24 via asdf on ubuntu-latest: success
node 26 on ubuntu-latest: success
node 24 on ubuntu-latest (shard 2/2): success
node 26 on macos-latest: success
node 24 on macos-latest: success
node 24 on ubuntu-latest (shard 1/2): success
node 22 on ubuntu-latest: success
node 22 on macos-latest: success
shard 1/2 log: ✔ should find no errors and report warnings only as diagnostics when checkRepo runs on this repo (1.65815ms)
```

