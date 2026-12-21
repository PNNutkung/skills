# Tool discipline

- Read, Edit, Write, Grep and Glob are for files. Bash is for test commands, gate and skill scripts, read-only git and linters. <!-- rule: tool-discipline/file-tools -->
- Never edit a file with `sed -i`, a heredoc or a redirect. The file tools show the change and keep hooks able to check it. <!-- rule: tool-discipline/no-shell-edit -->
- Run tests through the skill's runner (`direct-run.mjs` or `sandbox-run.mjs`) so the run is recorded in the ledger and the proof can be checked. <!-- rule: tool-discipline/test-runner -->
- Run lint on the changed files only, never the whole repo. <!-- rule: tool-discipline/lint-changed -->
- Do not wait with `sleep` (or `time.sleep(` / `setTimeout(` in `python -c` / `node -e`): the work often ends long before the sleep. Wait on the state: run `node <plugin>/lib/wait-for/wait-for.mjs --ci <sha> | --file <path> | --pid <n> | --cmd '<test>'` in the background, or use the Monitor tool. The `wait-guard` hook denies a Bash sleep (`WAIT_GUARD_ENABLED=false` turns it off; ADR 0030). <!-- rule: tool-discipline/no-sleep-wait -->
