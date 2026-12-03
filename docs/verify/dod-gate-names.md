# Verify: dod-gate-names (ADR 0019, issue #63)

## TagAccepted
env: cloud container (Linux, node v22.23.5)
run: cd skills/paired-agent-tdd && node --test tags.test.mjs gates.tags.test.mjs testlines.test.mjs e2e.tags.test.mjs
result: pass
```
# tests 34
# pass 34
# fail 0
```

## TagPlace
env: cloud container (Linux, node v22.23.5)
run: cd skills/paired-agent-tdd && node --test tags.test.mjs testlines.test.mjs
result: pass
```
# tests 20
# pass 20
# fail 0
```

## TagAnchor
env: cloud container (Linux, node v22.23.5)
run: cd skills/paired-agent-tdd && node --test e2e.tags.test.mjs gates.tags.test.mjs
result: pass
```
# tests 14
# pass 14
# fail 0
```

## TagNoRow
env: cloud container (Linux, node v22.23.5)
run: cd skills/paired-agent-tdd && node --test --test-name-pattern=from its tag e2e.tags.test.mjs
result: pass
```
# tests 1
# pass 1
# fail 0
```

## OnePair
env: cloud container (Linux, node v22.23.5)
run: cd skills/paired-agent-tdd && node --test tags.test.mjs gates.tags.test.mjs
result: pass
```
# tests 22
# pass 22
# fail 0
```

## BadTag
env: cloud container (Linux, node v22.23.5)
run: cd skills/paired-agent-tdd && node --test --test-name-pattern=bad tag|not in the DoD|kind is not|last line|stray tags tags.test.mjs e2e.tags.test.mjs
result: pass
```
# tests 5
# pass 5
# fail 0
```

## OldNames
env: cloud container (Linux, node v22.23.5)
run: cd skills/paired-agent-tdd && node --test gates.tags.test.mjs e2e.tags.test.mjs
result: pass
```
# tests 14
# pass 14
# fail 0
```

## FlagOff
env: cloud container (Linux, node v22.23.5)
run: cd skills/paired-agent-tdd && node --test flags.test.mjs e2e.tags.test.mjs
result: pass
```
# tests 15
# pass 15
# fail 0
```

## AgentsTag
env: cloud container (Linux, node v22.23.5)
run: cd skills/paired-agent-tdd && node --test docs.test.mjs workflow.test.mjs
result: pass
```
# tests 7
# pass 7
# fail 0
```

## RenameE2E

The test asserts verify's `dod.covered` 21, `dod.total` 21, `dod.gaps` [] and `dod.phantom` [] (before: 6 of 21, 15 gaps, 13 phantom names in the issue's run), and that the renamed group ran exactly the gate commands of an unrenamed group (0 extra; before: 4).

env: cloud container (Linux, node v22.23.5)
run: cd skills/paired-agent-tdd && node --test --test-name-pattern=cover all 21 pairs e2e.tags.test.mjs
result: pass
```
# tests 1
# pass 1
# fail 0
```

## TagFuzz
env: cloud container (Linux, node v22.23.5)
run: cd skills/paired-agent-tdd && node --test --test-name-pattern=random|not a string tags.test.mjs
result: pass
```
# tests 2
# pass 2
# fail 0
```

## CiGreen
env: ci (GitHub Actions, PR #67, head d88a47a)
run: gh api repos/PNNutkung/skills/commits/d88a47aa9343d75a4406420d8475d3e687862b90/check-runs
result: pass
```
success node 22 on macos-latest
success node 22 on ubuntu-latest
success node 24 in WSL on windows-latest
success node 24 on macos-latest
success node 24 on ubuntu-latest (shard 1/2)
success node 24 on ubuntu-latest (shard 2/2)
success node 24 via asdf on ubuntu-latest
success node 26 on macos-latest
success node 26 on ubuntu-latest
```

## VerifyIssue
env: cloud container (Linux)
run: node skills/ticket-writer/ticket.mjs issue-check --body verify-issue.md, then gh api repos/PNNutkung/skills/issues (Nut approved the target: "A", 2026-12-03)
result: pass
```
{"ok":true,"errors":[]}
68 https://github.com/PNNutkung/skills/issues/68
verify: the test-runner presets need the DoD id in a passing test name, which the should/when naming rule forbids
```
