# Definition of Done: no-sleep-wait

| ID | Behavior | Kinds | Source |
|---|---|---|---|
| Deny | with WAIT_GUARD_ENABLED unset or true, hooks/wait-guard.mjs denies a Bash call that has a shell sleep command word anywhere the parser can see: alone, after &&, ;, \|\|, \|, &, inside a loop body, inside $( ) or backticks, inside a bash -c or sh -c string, after timeout, nice or env; any number, also sleep 0 | happy, fail, edge | user A19: "B" to "Q19 Which sleep forms does the hook deny? (B) every shell sleep command word the parser can see (after && ; \|\| \| &, in $( ) and backticks, in bash -c / sh -c, after timeout, nice, env; any number, also sleep 0), and also time.sleep( and setTimeout( inside -c and -e strings" |
| Inline | it also denies a Bash call whose -c or -e code string (python -c, node -e and the like) has time.sleep( or setTimeout( | happy, fail, edge | user A19: "B" to "Q19 Which sleep forms does the hook deny? (B) every shell sleep command word the parser can see (after && ; \|\| \| &, in $( ) and backticks, in bash -c / sh -c, after timeout, nice, env; any number, also sleep 0), and also time.sleep( and setTimeout( inside -c and -e strings" |
| NoFalse | a call where sleep is only text is allowed: inside a quoted argument of a command other than bash -c / sh -c / -c / -e (echo "sleep 5", grep sleep, git commit -m "no sleep"), or part of a longer word or a file name (sleepy, sleep.log) | happy, fail, edge | user A19: "B" to "Q19 Which sleep forms does the hook deny? (B) every shell sleep command word the parser can see (after && ; \|\| \| &, in $( ) and backticks, in bash -c / sh -c, after timeout, nice, env; any number, also sleep 0), and also time.sleep( and setTimeout( inside -c and -e strings" |
| Next | the deny reason names the next step: run lib/wait-for/wait-for.mjs (in the background) or the Monitor tool to wait on the state | happy, fail, edge | user A18: "A" to "Q18 Where does polling go now that the hook denies every sleep? (A) the hook checks Bash only: poll with wait-for.mjs or the Monitor tool; the deny message names both" |
| BashOnly | the hook checks Bash calls only; a Monitor call or another tool with sleep in its input is allowed | happy, fail, edge | user A18: "A" to "Q18 Where does polling go now that the hook denies every sleep? (A) the hook checks Bash only: poll with wait-for.mjs or the Monitor tool; the deny message names both" |
| NoEscape | a marker comment such as # wait-ok on the line does not allow a sleep | happy, fail, edge | user A8: "A" to "Q8 Is there a way to allow one sleep on purpose? (A) no escape in the command; turn the flag off, or use a poll loop that checks the state" |
| Flag | WAIT_GUARD_ENABLED=false allows every call; a value other than true or false stops the hook with an error that names the fix; the flag is in the README flags table and its owner in rules/checks/flag-defaults-e2e.mjs | happy, fail, edge | user A7: "A" to "Q7 Feature flag and its default? (A) WAIT_GUARD_ENABLED, default true" |
| Hooks | hooks/hooks.json has one new PreToolUse entry for hooks/wait-guard.mjs on Bash; the other guards and their tests are unchanged | happy, fail, edge | user A9: "A" to "Q9 Backward compatibility and where the hook lives? (A) a new file hooks/wait-guard.mjs with its own entry in hooks.json; nothing else changes" |
| WaitFor | lib/wait-for/wait-for.mjs waits on --file <path> (exists), --pid <n> (ended), --cmd '<shell test>' (exits 0) or --ci <sha> (every check run on the commit completed); it exits 0 as soon as the state is reached and non-zero with a message at --timeout | happy, fail, edge | user A4: "A" to "Q4 Do we add a wait script that ends as soon as the state is reached? (A) add lib/wait-for/wait-for.mjs: --ci <sha> (all check runs completed), --file <path>, --pid <n>, --cmd '<shell test>', with --timeout" |
| VerifyMsg | verify: a ci entry whose check run is not completed still fails, and its why line names wait-for.mjs --ci <sha> to run in the background, then verify run again | happy, fail, edge | user A5: "A" to "Q5 What does verify do with a CI check that is not done yet? (A) keep the fail; the message names the wait command (wait-for.mjs --ci <sha>) to run in the background, then run verify again" |
| Workflow | dev-workflow SKILL.md: for CI reruns the agent runs wait-for.mjs --ci in the background (or PR events where the host has them) and starts the next rerun when it ends; no reminder by time | happy, fail, edge | user A6: "A" to "Q6 What replaces "set a reminder" for CI reruns in dev-workflow? (A) run wait-for.mjs --ci in the background (or subscribe to PR events where the host has them) and start the next rerun when it ends" |
| TestWaits | the 3 fixed waits for a state in skills/test-quality/blank.test.mjs (two) and skills/test-quality/kill.test.mjs (one) wait for the state with a timeout as the upper limit; slow-child and timing sleeps stay | happy, fail, edge | user A15: "A" to "Q15 Which test-code sleeps change? (A) only the 3 fixed waits for a state (skills/test-quality/blank.test.mjs:132,161, skills/test-quality/kill.test.mjs:87) poll until the state, with a timeout; slow-child and timing sleeps stay" |
| Ratchet | .ratchet.json counts lines in *.test.mjs with a fixed wait (setTimeout(r, N) or sleep(N), N >= 10) and no while or for on the line; the count can only go down; rules/enforcers.json marks flaky-tests/poll-start partial | happy, fail, edge | user A17: "A" to "Q17 How do we keep new fixed waits out of test code? (A) a ratchet entry that counts lines in *.test.mjs with setTimeout(r, N) or sleep(N) (N >= 10 ms) and no while or for on the same line; poll-start becomes partial" |
| Fuzz | fuzz: random shell lines never crash the sleep parser (it returns allow or deny) | happy, fail, edge | user A12: "A" to "Q12 Test tiers? (A) unit (the sleep parser), e2e (the hook and wait script as processes), fuzz (random shell lines never crash the parser)" |
| E2e | e2e: the hook runs as a process with real PreToolUse payloads, and wait-for.mjs runs as a process for file, pid, cmd and timeout | happy, fail, edge | user A12: "A" to "Q12 Test tiers? (A) unit (the sleep parser), e2e (the hook and wait script as processes), fuzz (random shell lines never crash the parser)" |
| Ci | the pull request CI is green | happy, fail, edge | user A11: "A" to "Q11 Where do we verify? (A) [cloud] hook and wait script runs with real payloads in this container; [ci] CI green" |

## Feature flag

WAIT_GUARD_ENABLED, default true

Source: user A7: "A" to "Q7 Feature flag and its default? (A) WAIT_GUARD_ENABLED, default true"

## Backward compatibility

a new hook file with its own hooks.json entry; no other guard changes; WAIT_GUARD_ENABLED=false restores the old behavior

Source: user A9: "A" to "Q9 Backward compatibility and where the hook lives? (A) a new file hooks/wait-guard.mjs with its own entry in hooks.json; nothing else changes"

## Non-goals

- a sleep inside a script file that a command runs
- waits in other tools (Monitor, MCP, Agent)
- timeouts that kill a child
- slow-child and timing sleeps in tests

Source: user A16: "A" to "Q16 A1 B and A10 A disagree. Which one wins? (A) A1 B wins: drop "test code sleeps" from the non-goals; the other non-goals stay"

## Verify environment

[cloud] hook and wait script runs with real payloads in this container; [ci] CI green

Source: user A11: "A" to "Q11 Where do we verify? (A) [cloud] hook and wait script runs with real payloads in this container; [ci] CI green"

## Test tiers

- unit
- e2e
- fuzz

Source: user A12: "A" to "Q12 Test tiers? (A) unit (the sleep parser), e2e (the hook and wait script as processes), fuzz (random shell lines never crash the parser)"
