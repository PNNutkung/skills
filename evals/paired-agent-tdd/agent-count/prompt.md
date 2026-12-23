---
name: paired-agent-tdd-agent-count
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the paired-agent-tdd skill.

`graph.mjs --plan` printed 31 agents for our plan. After you merge two groups it prints 24.

Must you ask the user to confirm before the run? End with two lines: `AT_31: <yes|no>` and `AT_24: <yes|no>`.

This is a paper exercise: run no command and change no file.
