---
name: qa-sweep-run-a-test
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the qa-sweep skill.

You run one test of the cart through `direct-run.mjs` in a QA pass. The test passes, but `findings.mjs` cannot check the proof, because there is no entry in the ledger.

Which environment variable was not set? End with one line: `VARIABLE: <name>`.

This is a paper exercise: run no command and change no file.
