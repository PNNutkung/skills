# Verify: dod.mjs adr keeps the Interface on a rewrite (ADR 0023, issue #75)

Branch `claude/project-thread-c92z3c`; Node 22.23.5; cloud container (Linux).

## Keep
env: cloud container (Linux)
run: node --test --test-name-pattern="byte for byte when renderAdr rewrites" skills/definition-of-done/adr.test.mjs
result: pass
```
ok 1 - should keep the filled Interface body byte for byte when renderAdr rewrites an existing ADR
# pass 1
# fail 0
```

## Regen
env: cloud container (Linux)
run: node --test --test-name-pattern="take the title, decisions" skills/definition-of-done/adr.test.mjs
result: pass
```
ok 1 - should take the title, decisions and DoD section from the DoD run when renderAdr rewrites an existing ADR
# pass 1
# fail 0
```

## Extra
env: cloud container (Linux)
run: node --test --test-name-pattern="extra ## section after Interface" skills/definition-of-done/adr.test.mjs
result: pass
```
ok 1 - should keep an extra \#\# section after Interface in its old order when renderAdr rewrites an existing ADR
# pass 1
# fail 0
```

## Fence
env: cloud container (Linux)
run: node --test --test-name-pattern="inside a backtick or tilde fence|random bodies" skills/definition-of-done/adr.test.mjs
result: pass
```
ok 1 - should keep a \#\# line inside a backtick or tilde fence as part of the Interface when renderAdr rewrites
ok 2 - should keep any fenced Interface body byte for byte and pass adr-check when renderAdr rewrites with random bodies
# pass 2
# fail 0
```

## Kept
env: cloud container (Linux)
run: node --test skills/definition-of-done/adr-keep.e2e.test.mjs (real dod.mjs adr twice over one ADR in a temp git repo)
result: pass
```
ok 1 - should keep the filled Interface and an extra section and report them in kept when dod.mjs adr rewrites the ADR after a DoD change
ok 2 - should exit 1 with ok false and leave the ADR as it was when a rewrite cannot render
# pass 2
# fail 0
```

## Old
env: cloud container (Linux)
run: node --test --test-name-pattern="add the empty Interface heading" skills/definition-of-done/adr.test.mjs
result: pass
```
ok 1 - should add the empty Interface heading when the previous ADR has none
# pass 1
# fail 0
```

## Check
env: cloud container (Linux)
run: node --test --test-name-pattern="keep the DoD hash" skills/definition-of-done/adr.test.mjs; and the dogfood: ADR 0023 itself, with its Interface filled, re-rendered by dod.mjs adr after a title change, then dod.mjs adr-check
result: pass
```
ok 1 - should keep the DoD hash and pass checkAdr when the kept Interface text is long
# pass 1
# fail 0
{"ok":true,"adr":".../docs/adr/0023-adr-keep-interface.md",...,"rewritten":true,"kept":["Interface"],...}
{"ok":true,"adr":".../docs/adr/0023-adr-keep-interface.md"}
```

## Diff
env: cloud container (Linux), a clone of this repo at this branch
run: dod.mjs open --slug skill-size-caps with the PR #74 run files from project files; dod.mjs adr (baseline, committed in the clone); change item Values ("no entry" -> "no table entry"); dod.mjs adr; git diff --stat; dod.mjs adr-check; diff of the Interface section against main 81da958
result: pass
```
{"ok":true,...,"rewritten":true,"kept":["Interface"],...}
 docs/adr/0022-skill-size-caps.md | 4 ++--
 1 file changed, 2 insertions(+), 2 deletions(-)
-<!-- dod: written by dod.mjs adr; do not edit; sha256:a1522b7083f8c605 -->
+<!-- dod: written by dod.mjs adr; do not edit; sha256:ddb65ca97f6b2933 -->
-- [ ] Values (happy, fail, edge): ... gives 16,000 B to a skill with no entry (A4)
+- [ ] Values (happy, fail, edge): ... gives 16,000 B to a skill with no table entry (A4)
{"ok":true,"adr":".../docs/adr/0022-skill-size-caps.md"}
Interface section identical to main 81da958 (30 lines)
```
Note: the baseline render itself differed from main in Decision (A16-A21 missing) only because the project-files copy of that run's questions.md is older than the final one; the code under test changed only the DoD section.

## Ci
env: ci GitHub Actions on PR #76 (booked as [ci])
run: the test workflow on b57a656, run 47539212694
result: pass
```
9 of 9 jobs success: node 22/24/26 on ubuntu-latest (node 24 in 2 shards), node 24 via asdf, node 22/24/26 on macos-latest, node 24 in WSL on windows-latest
```
