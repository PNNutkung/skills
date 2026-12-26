---
name: paired-agent-tdd-missing-field
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the paired-agent-tdd skill.

Your `plan.json` has three fields: `dodFile`, `groups` and `cmd`. All three are correct. No `PTDD_` variable is set in the shell, so every check has its default.

Which field does `tdd.mjs plan` still need? End with one line: `FIELD: <field name, or none>`.

This is a paper exercise: run no command and change no file.
