---
name: test-quality-exit-codes
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the test-quality skill.

Three CI jobs ran `tq.mjs check`. Job 1 found one weak test. Job 2 named a base branch that does not exist. Job 3 found nothing.

End with three lines: `JOB1: <exit code>`, `JOB2: <exit code>` and `JOB3: <exit code>`.

This is a paper exercise: run no command and change no file.
