---
name: paired-agent-tdd-record-the-run
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the paired-agent-tdd skill.

`tdd.mjs verify` is clean: every item is covered, and nothing is unfixed, overridden or not done. The suite and the lint pass too.

One script must still run before the report, for every real run. End with one line: `SCRIPT: <file name>`.

This is a paper exercise: run no command and change no file.
