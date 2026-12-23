---
name: branch-summary-huge-branch
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the branch-summary skill.

You summarize a branch against `main`. `git diff main...HEAD --stat` lists 96 changed files.

How deep do you go? End with two lines: `LEVEL: <per-file|directory>` and `FILES_IN_DETAIL: <number>`.

This is a paper exercise: run no command and change no file.
